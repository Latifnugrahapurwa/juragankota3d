// Panel kendali bawah: uang, posisi, aset, dan tombol aksi.
const $ = id => document.getElementById(id);
const el = (tag, cls, text, parent) => { const e = document.createElement(tag); e.className = cls; e.textContent = text; parent?.append(e); return e; };
let sheet = null, state;

export default function hud(c, s) {
  state = s;
  const me = c.me(), p = s.players[me >= 0 ? me : s.turn], who = me >= 0 ? me : s.turn, root = $('hud'), box = $('sheet');
  if (!p || s.phase === 'lobby') { root.hidden = box.hidden = true; return; }
  root.hidden = false; root.innerHTML = '';
  const mine = Object.keys(s.owner).map(Number).filter(i => s.owner[i] === who);
  const wealth = p.money + mine.reduce((t, i) => t + c.TILES[i].price + (s.level[i] || 0) * c.cost(i), 0);
  const myTurn = me === s.turn && !s.ask && s.phase !== 'over';
  const info = el('div', 'row', '', root);
  const cash = el('div', 'cash', '', info); el('b', '', p.money, cash); el('small', '', `Kekayaan ${wealth}`, cash);
  const face = el('div', 'face', p.name[0] || '?', info); face.style.background = c.PC[who];
  const pos = el('div', 'pos', '', info); el('small', '', p.name, pos); el('b', '', c.TILES[p.pos].name, pos);
  const assets = el('div', 'assets', '', info);
  mine.forEach(i => { const b = el('button', 'chip', c.ICON(i) + (s.level[i] ? s.level[i] : ''), assets); b.style.borderColor = c.COLORS[c.TILES[i].group]; b.title = c.TILES[i].name; b.onclick = () => c.showTile(i); });
  if (!mine.length) el('small', '', 'Belum punya tanah', assets);
  const bar = el('div', 'bar', '', root);
  const btn = (label, on, fn, cls = '') => { const b = el('button', cls, label, bar); b.disabled = !on; b.onclick = fn; };
  const here = c.TILES[p.pos];
  btn('🛒 Beli', myTurn && s.phase === 'act' && here.type === 'city' && s.owner[p.pos] === undefined, () => c.showHere());
  const buildable = myTurn ? mine.filter(i => c.full(i, me) && (s.level[i] || 0) < 3 && !(s.noBuild[i] > s.tc) && p.money >= c.cost(i)) : [];
  btn('🔨 Bangun', buildable.length, () => { sheet = sheet === 'build' ? null : 'build'; draw(); });
  if (s.phase === 'act') btn('✅ Selesai', myTurn, () => c.send({ type: 'end' }), 'main');
  else btn('🎲 Lempar dadu', myTurn && s.phase === 'roll', e => { e.target.disabled = true; c.send({ type: 'roll' }); }, 'main');
  btn('🔁 Tukar', myTurn, () => { sheet = sheet === 'trade' ? null : 'trade'; draw(); });
  btn('🗺️ Kamera', true, () => $('cam').click());
  if (!myTurn) sheet = null;

  function draw() {
    box.hidden = !sheet; box.innerHTML = '';
    if (!sheet) return;
    const close = () => { sheet = null; draw(); };
    if (sheet === 'build') {
      el('h2', '', 'Bangun di mana?', box);
      buildable.forEach(i => { el('button', '', `${c.ICON(i)} ${c.TILES[i].name}, biaya ${c.cost(i)}`, box).onclick = () => { c.send({ type: 'build', tile: i }); close(); }; });
    } else {
      el('h2', '', 'Tawarkan pertukaran', box);
      const pick = (label, options) => { el('small', '', label, box); const q = el('select', '', '', box); options.forEach(([v, t]) => { el('option', '', t, q).value = v; }); return q; };
      const land = o => [[-1, 'Tidak ada'], ...Object.keys(state.owner).map(Number).filter(i => state.owner[i] === o && !state.level[i]).map(i => [i, c.TILES[i].name])];
      const to = pick('Kepada', state.players.map((x, i) => [i, x.name]).filter(([i]) => i !== me && !state.players[i].out));
      const give = pick('Tanah yang kamu beri', land(me)), take = pick('Tanah yang kamu minta', land(+to.value));
      to.onchange = () => { take.innerHTML = ''; land(+to.value).forEach(([v, t]) => { el('option', '', t, take).value = v; }); };
      const money = pick('Uang tambahan darimu', [0, 50, 100, 200, 300, 500].filter(m => m <= p.money).map(m => [m, m]));
      el('button', 'main', 'Kirim tawaran', box).onclick = () => { c.send({ type: 'trade', to: +to.value, give: +give.value, take: +take.value, money: +money.value || 0 }); close(); };
    }
    el('button', '', 'Batal', box).onclick = close;
  }
  // formulir tukar yang sedang diisi tidak digambar ulang
  if (!(sheet === 'trade' && !box.hidden)) draw();
}
addEventListener('keydown', e => {
  if (/INPUT|SELECT|BUTTON/.test(e.target.tagName)) return;
  const k = { Space: 'main', KeyB: 0, KeyG: 1, KeyT: 3 }[e.code], bar = document.querySelector('#hud .bar');
  if (k === undefined || !bar) return;
  e.preventDefault();
  (k === 'main' ? bar.querySelector('.main') : bar.children[k])?.click();
});
