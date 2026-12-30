// Layar duel suit dan hasil kartu.
import { rp, duit } from "./money.js";
const $ = (id) => document.getElementById(id);
export { duel } from "./fair.js";
let resultN = 0,
  hideTimer;
export function notice(html) {
  const box = $("result");
  box.innerHTML = html + "<small>Ketuk untuk menutup</small>";
  box.hidden = false;
  box.onclick = () => (box.hidden = true);
  clearTimeout(hideTimer);
  hideTimer = setTimeout(() => (box.hidden = true), 9500);
}
export function result(c, s) {
  const r = s.result;
  if (!r || r.n === resultN) return;
  resultN = r.n;
  const box = $("result");
  box.innerHTML =
    duit(
      `<small>HASIL KARTU</small><h2>${r.title}</h2>${r.dice.length ? `<div class="dice">${r.dice.map((v) => `<span><u>🎲</u><em>${v}</em></span>`).join("")}</div>` : ""}<p>${r.text}</p>`,
    ) +
    `<ul>${r.delta.map((v, i) => (v ? `<li class="${v > 0 ? "up" : "down"}">${s.players[i].name}: ${v > 0 ? "+" : ""}${rp(v)}</li>` : "")).join("")}</ul><small>Ketuk untuk menutup</small>`;
  box.hidden = false;
  box.onclick = () => (box.hidden = true);
  if(r.dice.length){
    window.dispatchEvent(new Event("shake10"));
    box.querySelectorAll(".dice u").forEach(e=>e.animate?.([{transform:"rotate(0deg)"},{transform:"rotate(720deg)"}],1100));
  }
  clearTimeout(hideTimer);
  hideTimer = setTimeout(() => (box.hidden = true), 6500);
}
