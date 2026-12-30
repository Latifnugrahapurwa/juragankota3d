// Layar duel suit dan hasil kartu.
import { rp, duit } from './money.js';
const $ = id => document.getElementById(id);
const HANDS = [['✊', 'Batu'], ['✋', 'Kertas'], ['✌️', 'Gunting']];
let duelKey = '', resultN = 0, hideTimer;

export function duel(c, s) {
  const d = s.duel, box = $('duel');
  box.hidden = !d;
  if (!d) { duelKey = ''; return; }
  const key = [d.n, d.stage, ...d.picked].join(':');
  if (key === duelKey) return;
  duelKey = key;
  const me = c.me(), side = me === d.a ? 0 : me === d.b ? 1 : -1, done = d.stage === 'result';
  const fighter = (i, k) => `<div class="fighter${done && d.winner === i ? ' win' : ''}"><span>${s.players[i].name}</span>
    <i class="${done ? 'reveal' : d.picked[k] ? 'ready' : 'wait'}">${done ? `<u>✊</u><em>${HANDS[d.hands[k]][0]}</em>` : d.picked[k] ? '✅' : '🤔'}</i>
    <small>${done ? HANDS[d.hands[k]][1] + (d.auto[k] ? ' (otomatis)' : '') : d.stage === 'offer' ? (k ? 'Pemilik tanah' : 'Penantang') : d.picked[k] ? 'Sudah memilih' : 'Sedang memilih...'}</small></div>`;
  const result = !done ? '' : d.winner === d.a ? `${s.players[d.a].name} menang, sewa gratis!` : d.winner === d.b ? `${s.players[d.b].name} menang, sewa jadi ${rp(d.rent * 2)}` : `Seri, bayar sewa ${rp(d.rent)}`;
  box.innerHTML = `<small>DUEL SEWA · ${c.TILES[d.pos].name}</small><div class="arena">${fighter(d.a, 0)}<b>VS</b>${fighter(d.b, 1)}</div>${done ? `<h2 class="verdict">${result}</h2>` : `<p>Sewa ${rp(d.rent)}. Menang gratis, kalah bayar dua kali.</p>`}${done?'':'<b id="duelTimer"></b>'}<div class="choices"></div>`;
  const add = (label, v) => { const b = document.createElement('button'); b.textContent = label; b.onclick = () => { b.parentNode.querySelectorAll('button').forEach(x => x.disabled = true); c.send({ type: 'duel', v, n: d.n }); }; box.querySelector('.choices').append(b); };
  if (d.stage === 'offer' && side === 0) { add(`Bayar ${rp(d.rent)}`, 0); add('⚔️ Tantang duel', 1); }
  if (d.stage === 'pick' && side >= 0 && !d.picked[side]) HANDS.forEach(([h, n], v) => add(`${h} ${n}`, v));
}

export function notice(html) {
  const box = $('result');
  box.innerHTML = html + '<small>Ketuk untuk menutup</small>';
  box.hidden = false; box.onclick = () => box.hidden = true;
  clearTimeout(hideTimer); hideTimer = setTimeout(() => box.hidden = true, 9500);
}
export function result(c, s) {
  const r = s.result;
  if (!r || r.n === resultN) return;
  resultN = r.n;
  const box = $('result');
  box.innerHTML = duit(`<small>HASIL KARTU</small><h2>${r.title}</h2>${r.dice.length ? `<div class="dice">${r.dice.map(v => `<span><u>🎲</u><em>${v}</em></span>`).join('')}</div>` : ''}<p>${r.text}</p>`)
    + `<ul>${r.delta.map((v, i) => v ? `<li class="${v > 0 ? 'up' : 'down'}">${s.players[i].name}: ${v > 0 ? '+' : ''}${rp(v)}</li>` : '').join('')}</ul><small>Ketuk untuk menutup</small>`;
  box.hidden = false; box.onclick = () => box.hidden = true;
  clearTimeout(hideTimer); hideTimer = setTimeout(() => box.hidden = true, 12500);
}

