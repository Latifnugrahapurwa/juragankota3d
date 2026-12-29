// Kota prosedural dengan InstancedMesh: ratusan objek, hanya beberapa draw call.
import * as THREE from 'three';
import { pbr } from './graphics.js';

export default function buildCity(scene, mesh, box) {
  let seed = 7;
  const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647; // sama di semua perangkat
  const d = new THREE.Object3D(), col = new THREE.Color();
  const instances = (geo, mat, list) => {
    const m = new THREE.InstancedMesh(geo, mat, list.length);
    list.forEach(([x, y, z, sx, sy, sz, c, ry = 0], i) => { d.position.set(x, y, z); d.scale.set(sx, sy, sz); d.rotation.y = ry; d.updateMatrix(); m.setMatrixAt(i, d.matrix); if (c) m.setColorAt(i, col.set(c)); });
    m.castShadow = m.receiveShadow = true; scene.add(m); return m;
  };
  const windows = (bg, lit) => {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, 64, 64);
    for (let x = 5; x < 60; x += 12) for (let y = 4; y < 60; y += 12) { g.fillStyle = lit ? (rand() < .4 ? '#ffc766' : '#000') : '#2a3c58'; g.fillRect(x, y, 7, 8); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  };
  const glass = seedBg => new THREE.MeshStandardMaterial({ map: windows(seedBg), emissiveMap: windows('#000', true), emissive: '#ffffff', emissiveIntensity: .9, roughness: .5, metalness: 0 });
  const unit = new THREE.BoxGeometry(1, 1, 1);
  const towers = [[], [], []], roofs = [], trunks = [], crowns = [], poles = [], lamps = [];
  const ground = mesh(box(110, .2, 110), pbr('asphalt'), 0, -1.15, 0); ground.castShadow = false;
  const tree = (x, z, s = 1) => { trunks.push([x, .2 * s, z, s, s, s]); crowns.push([x, .95 * s, z, s, s * (1 + rand() * .4), s, ['#3f7d3c', '#56994a', '#2f6b45'][Math.floor(rand() * 3)]]); };
  for (let x = -36; x <= 36; x += 6) for (let z = -36; z <= 36; z += 6) {
    if (Math.max(Math.abs(x), Math.abs(z)) < 18) continue;
    for (const [dx, dz] of [[-1.3, -1.3], [1.3, 1.3], [-1.3, 1.3]]) {
      const h = 1 + rand() * rand() * (Math.hypot(x, z) > 28 ? 7 : 3), w = 1.7 + rand() * .5;
      towers[Math.floor(rand() * 3)].push([x + dx, h / 2 - 1, z + dz, w, h, w]);
      roofs.push([x + dx, h - .92, z + dz, w * 1.05, .16, w * 1.05, rand() < .35 ? '#b9482f' : '#4d525d']);
    }
    tree(x + 1.5, z - 1.5);
    poles.push([x - 3, 0, z, .07, 2, .07]); lamps.push([x - 3, 1.1, z, 1, 1, 1]);
  }
  ['#c9b48f', '#a9553f', '#9aa9b8'].forEach((bg, i) => instances(unit, glass(bg), towers[i]));
  instances(unit, new THREE.MeshStandardMaterial({ roughness: .6 }), roofs);
  // alun-alun, tugu, dan rumah di dalam papan
  const stone = pbr('stone');
  mesh(box(9.8, .14, 9.8), stone, 0, 0, 0);
  mesh(box(2.4, .7, 2.4), stone, 0, .4, 0); mesh(new THREE.CylinderGeometry(.22, .55, 5, 24), stone, 0, 3.2, 0);
  mesh(new THREE.ConeGeometry(.45, 1.1, 16), new THREE.MeshStandardMaterial({ color: '#ffc14d', emissive: '#ff9d1f', emissiveIntensity: 1.8, metalness: .2, roughness: .25 }), 0, 6.2, 0);
  const homes = [[-7,-7],[7,-7],[-7,0],[7,0],[0,-8],[-3.5,-8],[3.5,-8]];
  instances(unit, glass('#d9c7a5'), homes.map(([x, z]) => [x, .8, z, 1.8, 1.5, 1.8]));
  instances(new THREE.ConeGeometry(1.5, .9, 4), new THREE.MeshStandardMaterial({ color: '#b9482f', roughness: .55 }), homes.map(([x, z]) => [x, 2, z, 1, 1, 1, null, Math.PI / 4]));
  homes.forEach(([x, z]) => tree(x + 1.7, z + 1.2));
  [[-4,7.5],[4,7.5],[-8,8],[8,8],[-9,4],[9,4]].forEach(([x, z]) => tree(x, z));
  for (const x of [-5.4, 5.4]) for (const z of [-5.4, 0, 2]) { poles.push([x, .7, z, .07, 1.4, .07]); lamps.push([x, 1.5, z, 1, 1, 1]); }
  instances(new THREE.CylinderGeometry(.1, .14, .7, 8), new THREE.MeshStandardMaterial({ color: '#6b4a2f' }), trunks);
  instances(new THREE.IcosahedronGeometry(.55, 1), new THREE.MeshStandardMaterial({ roughness: .8, flatShading: true }), crowns);
  instances(unit, new THREE.MeshStandardMaterial({ color: '#2b2f36', metalness: .2, roughness: .5 }), poles);
  instances(new THREE.SphereGeometry(.16, 10, 8), new THREE.MeshStandardMaterial({ color: '#fff1c4', emissive: '#ffd27a', emissiveIntensity: 2.2 }), lamps);
}
