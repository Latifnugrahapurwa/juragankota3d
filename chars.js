// Kostumisasi karakter: bentuk dan warna pion.
export const SHAPES = [['pion','♟️','Pion'],['mobil','🚗','Mobil'],['kucing','🐱','Kucing'],['ayam','🐔','Ayam'],['robot','🤖','Robot'],['caping','👒','Petani'],['perahu','⛵','Perahu'],['roket','🚀','Roket']];
export const TINTS = ['#e63946','#2196f3','#ffbe0b','#8338ec','#06d6a0','#fb5607','#ff4fa3','#f4f4f4'];
const pick = { shape: 0, color: 0 };
try { Object.assign(pick, JSON.parse(localStorage.getItem('jk-look'))); } catch {}
export const look = () => ({ ...pick });
export function picker() {
  const host = document.getElementById('picker');
  const row = (label, list, key, paint) => {
    const d = document.createElement('div'); d.className = 'pick'; d.setAttribute('aria-label', label); host.append(d);
    list.forEach((item, i) => {
      const b = document.createElement('button'); b.type = 'button'; paint(b, item); d.append(b);
      b.setAttribute('aria-pressed', pick[key] === i);
      b.onclick = () => { pick[key] = i; [...d.children].forEach((x, j) => x.setAttribute('aria-pressed', j === i)); try { localStorage.setItem('jk-look', JSON.stringify(pick)); } catch {} };
    });
  };
  row('Bentuk karakter', SHAPES, 'shape', (b, [, icon, name]) => { b.textContent = icon; b.title = name; });
  row('Warna', TINTS, 'color', (b, c) => { b.style.background = c; b.title = c; });
}
export function figure(THREE, mesh, g, shape, color) {
  const box = (w, h, d, c, x, y, z) => mesh(new THREE.BoxGeometry(w, h, d), c, x, y, z, g);
  const ball = (r, c, x, y, z) => mesh(new THREE.SphereGeometry(r, 20, 14), c, x, y, z, g);
  const cone = (r, h, c, x, y, z, n = 20) => mesh(new THREE.ConeGeometry(r, h, n), c, x, y, z, g);
  const dark = '#20242c';
  switch (SHAPES[shape][0]) {
    case 'mobil': box(.8, .25, .45, color, 0, .28, 0); box(.4, .22, .4, color, -.05, .5, 0); for (const x of [-.26, .26]) for (const z of [-.24, .24]) ball(.11, dark, x, .14, z); break;
    case 'kucing': ball(.28, color, 0, .3, 0); ball(.22, color, 0, .72, .05); for (const x of [-.13, .13]) { cone(.08, .2, color, x, .97, .05, 4); ball(.035, dark, x * .6, .76, .26); } break;
    case 'ayam': ball(.3, color, 0, .42, 0); ball(.17, color, 0, .8, .14); cone(.07, .18, '#f29c1f', 0, .8, .34).rotation.x = Math.PI / 2; box(.06, .14, .16, '#d7263d', 0, 1, .12); for (const x of [-.1, .1]) box(.05, .22, .05, '#f29c1f', x, .1, 0); break;
    case 'robot': box(.45, .45, .3, color, 0, .35, 0); box(.34, .3, .3, color, 0, .76, 0); for (const x of [-.08, .08]) ball(.045, dark, x, .78, .16); box(.04, .18, .04, dark, 0, 1, 0); ball(.06, '#ffbe0b', 0, 1.11, 0); break;
    case 'caping': cone(.27, .6, color, 0, .3, 0); ball(.18, '#e8b98a', 0, .7, 0); cone(.4, .24, '#c99b4b', 0, .93, 0); break;
    case 'perahu': box(.75, .2, .34, color, 0, .2, 0); box(.05, .8, .05, dark, 0, .65, 0); cone(.3, .6, '#fff7e6', .14, .72, 0, 3); break;
    case 'roket': mesh(new THREE.CylinderGeometry(.18, .18, .6, 20), color, 0, .5, 0, g); cone(.18, .35, '#f4f4f4', 0, .97, 0); for (const x of [-.22, .22]) cone(.1, .3, '#d7263d', x, .25, 0, 4); break;
    default: cone(.25, .8, color, 0, .4, 0); ball(.2, color, 0, .9, 0);
  }
  g.scale.setScalar(1.25);
}

