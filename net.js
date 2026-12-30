// Pengganti PeerJS: pesan diteruskan lewat broker MQTT, jadi tidak butuh koneksi langsung antarperangkat.
const URL_BROKER = 'wss://broker.emqx.io:8084/mqtt';
const emitter = () => { const h = {}; return { on: (e, f) => { h[e] = f; }, emit: (e, x) => h[e]?.(x) }; };

export default class Peer {
  constructor(id) {
    const ev = emitter(); this.on = ev.on; this.emit = ev.emit;
    this.isHost = !!id;
    this.id = id || 'c' + Math.random().toString(36).slice(2, 10);
    this.conns = {};
    const base = 'jk3d-v121/' + this.id;
    if (this.isHost) this.start(base + '/h', base + '/all', { t: 'bye' });
    else setTimeout(() => this.emit('open'), 0);
  }
  start(mine, willTopic, willMsg, extra) {
    const c = this.mq = mqtt.connect(URL_BROKER, { keepalive: 30, connectTimeout: 10000, reconnectPeriod: this.isHost ? 2000 : 0, will: { topic: willTopic, payload: JSON.stringify(willMsg), qos: 1 } });
    let opened = false;
    c.on('connect', () => c.subscribe(extra ? [mine, extra] : [mine], { qos: 1 }, () => { if (!opened) { opened = true; if (this.isHost) this.emit('open'); this.ready?.(); } }));
    c.on('message', (_, buf) => { try { this.receive(JSON.parse(buf.toString())); } catch (e) { console.error(e); } });
    c.on('error', () => this.emit('error', { type: 'jaringan' }));
    c.on('close', () => { if (!this.isHost) this.drop(); });
    addEventListener('pagehide', () => { c.publish(willTopic, JSON.stringify(willMsg), { qos: 1 }); c.end(); });
  }
  pub(topic, msg) { this.mq.publish(topic, JSON.stringify(msg), { qos: 1 }); }
  conn(send) { const ev = emitter(); return { on: ev.on, emit: ev.emit, send }; }
  drop() { const k = this.link; this.link = null; clearTimeout(this.timer); k?.emit('close'); }
  connect(hostId) {
    const base = 'jk3d-v121/' + hostId, me = this.id;
    this.link = this.conn(d => this.pub(base + '/h', { t: 'd', from: me, d }));
    this.ready = () => this.pub(base + '/h', { t: 'join', from: me });
    this.start(`${base}/c/${me}`, base + '/h', { t: 'bye', from: me }, base + '/all');
    this.timer = setTimeout(() => this.emit('error', { type: 'peer-unavailable' }), 12000);
    return this.link;
  }
  receive(m) {
    if (!this.isHost) {
      if (m.t === 'ok') { clearTimeout(this.timer); this.link?.emit('open'); }
      else if (m.t === 'd') this.link?.emit('data', m.d);
      else if (m.t === 'bye') this.drop();
      return;
    }
    let k = this.conns[m.from];
    if (m.t === 'join') {
      const to = `jk3d-v121/${this.id}/c/${m.from}`;
      k = this.conns[m.from] = this.conn(d => this.pub(to, { t: 'd', d }));
      this.emit('connection', k);
      this.pub(to, { t: 'ok' });
    } else if (m.t === 'd') k?.emit('data', m.d);
    else if (m.t === 'bye' && k) { delete this.conns[m.from]; k.emit('close'); }
  }
}

