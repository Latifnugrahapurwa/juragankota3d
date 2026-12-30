import {sound} from "./ambience.js";
// Animasi presentasi saja: membaca perubahan state, tidak pernah mengubahnya.
import * as THREE from 'three';

export default function createAnim({ scene, tween:run, mode, xz, houses, marks, invalidate, PC, setFocus }) {
  const tween=(ms,f)=>run(mode()===1?ms*.62:ms,f);
  const bit = new THREE.BoxGeometry(.14, .14, .14), hoop = new THREE.TorusGeometry(1, .07, 8, 48);
  const basic = (color, extra) => new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false, ...extra });
  const tilePos = i => { const [x, z] = xz(+i); return new THREE.Vector3(x, .35, z); };

  function burst(pos, color, n = 22, lift = 2.2) {
    if(mode()>=2)return Promise.resolve();
    if(scene.userData.low)n=Math.min(n,8);
    const mat = basic(color), parts = Array.from({ length: n }, () => {
      const m = new THREE.Mesh(bit, mat); scene.add(m);
      const a = Math.random() * 6.3, r = .4 + Math.random() * 1.3;
      return { m, dx: Math.cos(a) * r, dz: Math.sin(a) * r, up: lift * (.5 + Math.random()) };
    });
    return tween(1550, k => {
      parts.forEach(p => { p.m.position.set(pos.x + p.dx * k, pos.y + p.up * 4 * k * (1 - k), pos.z + p.dz * k); p.m.rotation.set(k * 6, k * 8, 0); });
      mat.opacity = 1 - k * k;
    }).then(() => { parts.forEach(p => scene.remove(p.m)); mat.dispose(); });
  }
  function wave(pos, color, size = 2.6) {
    if(mode()>=2)return Promise.resolve();
    const m = new THREE.Mesh(hoop, basic(color)); m.rotation.x = -Math.PI / 2; m.position.copy(pos); scene.add(m);
    return tween(1200, k => { m.scale.setScalar(.4 + k * size); m.material.opacity = 1 - k; }).then(() => { scene.remove(m); m.material.dispose(); });
  }
  // sertifikat naik dari petak lalu berputar ke arah kamera
  function deed(pos, color) {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(new THREE.BoxGeometry(1.5, 2, .08), new THREE.MeshBasicMaterial({ color: '#fbf4e2' })));
    const band = new THREE.Mesh(new THREE.BoxGeometry(1.3, .45, .12), new THREE.MeshBasicMaterial({ color })); band.position.y = .6; g.add(band);
    scene.add(g);
    return tween(1550, k => {
      const up = Math.min(1, k * 1.8);
      g.position.set(pos.x, pos.y + 2.8 * (1 - (1 - up) ** 3), pos.z);
      g.rotation.set(-.45, (1 - up) * Math.PI * 2, 0);
      g.scale.setScalar(k < .82 ? up : Math.max(.01, (1 - k) / .18));
    }).then(() => {scene.remove(g);g.children.forEach(m=>{m.geometry.dispose();m.material.dispose()})});
  }
  async function bought(i, owner) {
    const pos = tilePos(i), mark = marks[i];
    if (mark) tween(700, k => { mark.scale.x = Math.max(.01, k);invalidate(); });
    await Promise.all([deed(pos, PC[owner]), wave(pos, PC[owner]), burst(pos, PC[owner])]);
  }
  async function built(i) {
    const g = houses[i];
    if(g){
      g.userData.building=true;
      await tween(2200,k=>{
        g.scale.y=.01+.99*(k*k*(3-2*k));
        invalidate();
      });
      g.userData.building=false;g.scale.y=1;invalidate();
    }
    wave(tilePos(i), "#fff3c4", 1.8);burst(tilePos(i), "#c9a77a", 18, 1);
  }
  async function changes(prev, s) {
    if(mode()>=2||s.duel||s.party||s.trust?.window||s.rescue||s.phase==="over")return;
    const sold = Object.keys(s.owner).filter(i => s.owner[i] !== prev.owner[i]);
    const up = Object.keys(s.level).filter(i => s.level[i] > (prev.level[i] || 0));
    const down = [...new Set([...Object.keys(prev.level).filter(i => (s.level[i] || 0) < prev.level[i]),
      ...Object.keys(prev.owner).filter(i => s.owner[i] === undefined)])];
    if (!sold.length && !up.length && !down.length) return;
    const premium=sold.some(i=>s.lots?.[i]?.price>=275),tower=up.some(i=>s.level[i]===4);
    if(up.length)sound("build");else if(sold.length)sound("deed");
    setFocus(tilePos(sold[0] ?? up[0] ?? down[0])); // zoom ke petak, lalu kembali ke seluruh papan
    await tween(tower?1200:premium?950:150,()=>{});
    await Promise.all([...sold.map(i => bought(i, s.owner[i])), ...up.map(built), ...down.slice(0,scene.userData.low?1:4).map(i => burst(tilePos(i), '#6b6b6b', 30, 1.4))]);
    await tween(tower?1150:premium?900:150,()=>{});
    setFocus(null);
  }
  function float(pos, text, color) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 128;
    const g = c.getContext('2d'); g.font = '800 72px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineWidth = 12; g.strokeStyle = '#10151f'; g.strokeText(text, 256, 64); g.fillStyle = color; g.fillText(text, 256, 64);
    const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthTest: false })); m.scale.set(5, 1.25, 1); scene.add(m);
    return tween(2800, k => { m.position.set(pos.x, pos.y + .8 + k * 2, pos.z); m.material.opacity = k < .7 ? 1 : (1 - k) / .3; }).then(() => { scene.remove(m); m.material.dispose(); map.dispose(); });
  }
  const select = i => { wave(tilePos(i), '#ffd54a', 2).then(() => wave(tilePos(i), '#ffd54a', 2)); };
  return { changes, burst, wave, float, select };
}

