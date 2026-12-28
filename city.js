// Lingkungan kota: jalan, gedung, pohon, dan alun-alun di tengah papan.
export default function buildCity(THREE, mesh, box) {
  const cone = (r, h, n = 4) => new THREE.ConeGeometry(r, h, n), cyl = (a, b, h) => new THREE.CylinderGeometry(a, b, h, 16);
  const wall = ['#d9c7a5','#b5563f','#cfd3d6','#e3b778','#8fa3b0','#a9745a'].map(color => {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d'); g.fillStyle = color; g.fillRect(0, 0, 64, 64); g.fillStyle = '#33485f';
    for (let x = 6; x < 60; x += 14) for (let y = 6; y < 58; y += 14) g.fillRect(x, y, 8, 9);
    const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace;
    return new THREE.MeshStandardMaterial({ map });
  });
  const tree = (x, z) => { mesh(cyl(.1, .14, .7), '#6b4a2f', x, .2, z); mesh(new THREE.IcosahedronGeometry(.55, 1), '#4f8f45', x, .95, z); };
  const house = (x, z, h, i, roof) => { mesh(box(1.9, h, 1.9), wall[i % 6], x, h / 2 - .4, z); if (roof) mesh(cone(1.55, .9), '#b9482f', x, h + .05, z).rotation.y = Math.PI / 4; else mesh(box(2, .18, 2), '#6d727b', x, h - .35, z); };
  mesh(box(110, .2, 110), '#777b80', 0, -1.15, 0);
  let n = 0;
  for (let x = -36; x <= 36; x += 6) for (let z = -36; z <= 36; z += 6) {
    if (Math.max(Math.abs(x), Math.abs(z)) < 18) continue;
    mesh(box(5, .25, 5), '#bdb8ae', x, -.95, z);
    for (const [dx, dz] of [[-1.2, -1.2], [1.2, 1.2]]) house(x + dx, z + dz, 1.6 + (n * 7 % 5) * .7, n++, n % 3 === 0);
    tree(x + 1.5, z - 1.5);
  }
  // alun-alun dan tugu
  mesh(box(8, .1, 8), '#d8d2c4', 0, .05, 0);
  mesh(box(2.4, .7, 2.4), '#cfc8b8', 0, .4, 0); mesh(cyl(.22, .55, 5), '#efe9da', 0, 3.2, 0); mesh(cone(.45, 1, 12), '#f2b134', 0, 6.2, 0);
  [[-7,-7],[7,-7],[-7,0],[7,0],[0,-8],[-3.5,-8],[3.5,-8]].forEach(([x, z], i) => { house(x, z, 1.4 + i % 2 * .5, i, i < 6); tree(x + 1.7, z + 1.2); });
  [[-4,4],[4,4],[-8,8],[8,8],[0,9],[-9,4],[9,4]].forEach(([x, z]) => tree(x, z));
}
