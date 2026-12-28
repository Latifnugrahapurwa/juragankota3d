// Peristiwa Nasional, Misi Rahasia, panel kartu, dan chat.
import { duit } from './money.js';
export const island = n => /^Jawa|Jakarta|Yogya|Banten/.test(n) ? 'Jawa' : /Kalimantan/.test(n) ? 'Kalimantan' : /Sulawesi|Gorontalo/.test(n) ? 'Sulawesi' : /Papua/.test(n) ? 'Papua' : /Maluku/.test(n) ? 'Maluku' : /Bali|Nusa/.test(n) ? 'Nusa' : 'Sumatera';
export const EVENTS = [
  { id: 'mudik', title: 'Musim Mudik', desc: 'Sewa provinsi di Jawa 2x.' },
  { id: 'libur', title: 'Libur Panjang', desc: 'Sewa Bali, Nusa Tenggara, dan DI Yogyakarta 3x.' },
  { id: 'krisis', title: 'Krisis Ekonomi', desc: 'Semua sewa turun separuh.' },
  { id: 'subsidi', title: 'Subsidi Pembangunan', desc: 'Biaya bangun separuh.' },
  { id: 'panen', title: 'Panen Raya', desc: 'Semua pemain dapat 100.' },
  { id: 'blt', title: 'Bantuan Tunai', desc: 'Pemain termiskin dapat 200.' },
  { id: 'pajak', title: 'Operasi Pajak', desc: 'Yang uangnya di atas 1000 bayar 10%.' },
  { id: 'banjir', title: 'Banjir Besar', desc: 'Satu provinsi berbangunan turun 1 tingkat.' }
];
export const rentMul = (news, n) => news?.id === 'mudik' && island(n) === 'Jawa' ? 2 : news?.id === 'libur' && /Bali|Nusa|Yogya/.test(n) ? 3 : news?.id === 'krisis' ? .5 : 1;
export function applyEvent(S, e) {
  const alive = S.players.filter(p => !p.out);
  if (e.id === 'panen') alive.forEach(p => p.money += 100);
  if (e.id === 'blt') alive.sort((a, b) => a.money - b.money)[0].money += 200;
  if (e.id === 'pajak') alive.forEach(p => { if (p.money > 1000) p.money -= Math.round(p.money / 10); });
  if (e.id === 'banjir') { const b = Object.keys(S.level).filter(t => S.level[t]); if (b.length) S.level[b[Math.floor(Math.random() * b.length)]]--; }
}
const owned = (S, i) => Object.keys(S.owner).map(Number).filter(t => S.owner[t] === i);
export const MISSIONS = [
  ['Kuasai 4 provinsi', (S, i) => owned(S, i).length >= 4],
  ['Punya tanah di 3 pulau berbeda', (S, i, T) => new Set(owned(S, i).map(t => island(T[t].name))).size >= 3],
  ['Miliki 3 bangunan', (S, i) => owned(S, i).reduce((a, t) => a + (S.level[t] || 0), 0) >= 3],
  ['Kumpulkan uang 2200', (S, i) => S.players[i].money >= 2200],
  ['Menangkan 2 duel sewa', (S, i) => S.players[i].wins >= 2],
  ['Punya 2 provinsi di satu pulau', (S, i, T) => { const a = owned(S, i).map(t => island(T[t].name)); return new Set(a).size < a.length; }]
];
export const REWARD = 400;

const el = (tag, cls, text, parent) => { const e = document.createElement(tag); e.className = cls; e.textContent = duit(text); parent.append(e); return e; };
const SAVED = [['ins', '🛡️ Asuransi', 'Batalkan 1 ganti rugi'], ['law', '👔 Pengacara', 'Perkuat gugatan'], ['vote', '🌅 Serangan fajar', '+1 suara'], ['inside', '🕴️ Orang dalam', 'Lolos tilang / penjara'], ['ref', '↩️ Putar balik', 'Pantulkan serangan'], ['discount', '🏗️ Pelicin', 'Diskon bangun 50%']];
export function side(c, s) {
  const me = c.me(), p = s.players[me], left = document.getElementById('kartu'), right = document.getElementById('tanah');
  left.hidden = right.hidden = !p || s.phase === 'lobby';
  if (left.hidden) return;
  left.innerHTML = right.innerHTML = '';
  el('h3', '', 'Kartuku', left);
  if (p.mission) { const m = el('div', 'mini secret', '', left); el('b', '', p.mission.done ? '✅ Misi selesai' : '🎯 Misi rahasia', m); el('small', '', `${MISSIONS[p.mission.id][0]} (+${REWARD})`, m); }
  SAVED.filter(([k]) => p[k]).forEach(([, name, effect]) => { const m = el('div', 'mini', '', left); el('b', '', name, m); el('small', '', effect, m); });
  el('h3', '', 'Tanahku', right);
  const mine = owned(s, me);
  if (!mine.length) el('small', '', 'Belum punya tanah', right);
  mine.forEach(i => { const b = el('button', 'mini', '', right); b.style.borderTopColor = c.COLORS[c.TILES[i].group]; el('b', '', `${c.ICON(i)} ${c.TILES[i].name}`, b); el('small', '', '🏠'.repeat(s.level[i] || 0) || 'Tanah kosong', b); b.onclick = () => c.showTile(i); });
}
let lastMsg = 0;
export function chat(list = [], send) {
  const box = document.getElementById('chat'), log = document.getElementById('chatlog'), form = document.getElementById('chatform');
  box.hidden = false;
  form.onsubmit = e => { e.preventDefault(); const i = form.firstElementChild; if (i.value.trim()) send({ type: 'chat', text: i.value }); i.value = ''; i.blur(); };
  list.filter(m => m.n > lastMsg).forEach(m => {
    lastMsg = m.n;
    const atEnd = log.scrollHeight - log.scrollTop - log.clientHeight < 40;
    const row = document.createElement('p'), name = document.createElement('b');
    name.textContent = m.name + ': '; row.append(name, m.text); log.append(row);
    while (log.children.length > 100) log.firstChild.remove();
    if (atEnd) log.scrollTop = log.scrollHeight;
  });
}
addEventListener('keydown', e => { if (e.code === 'Enter' && !/INPUT|SELECT|BUTTON/.test(e.target.tagName)) { e.preventDefault(); document.querySelector('#chatform input')?.focus(); } });
