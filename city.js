import {roadAt} from "./traffic.js";
import {place,surface} from './collection.js';
import { garden } from './surfaces.js';
import { festival } from './festival.js';
// Lingkungan bernuansa Indonesia, dibuat prosedural lalu digabung per material agar ringan.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export default function buildCity(scene, mesh, box) {
  let seed = 11;
  const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647; // sama di semua perangkat

  // ---------- material bertekstur ----------
  const tex = (base, paint, repeat = 1) => {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const g = c.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, 128, 128);
    paint?.(g);
    for (let i = 0; i < 900; i++) { g.fillStyle = rand() < .5 ? '#0000001a' : '#ffffff14'; g.fillRect(rand() * 128, rand() * 128, 3, 3); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat, repeat);
    return new THREE.MeshStandardMaterial({ map: t, bumpMap: t, bumpScale: .6, roughness: .8 });
  };
  const rows = (step, gap) => g => { g.fillStyle = '#0005'; for (let y = 0; y < 128; y += step) { g.fillRect(0, y, 128, 2); for (let x = (y / step % 2) * gap / 2; x < 128; x += gap) g.fillRect(x, y, 2, step); } };
  const streaks = g => { for (let i = 0; i < 500; i++) { g.fillStyle = rand() < .5 ? '#0004' : '#fff2'; g.fillRect(rand() * 128, rand() * 128, 1, 8 + rand() * 18); } };
  const windows = g => { for (let x = 10; x < 120; x += 30) for (let y = 30; y < 110; y += 46) { g.fillStyle = '#5a3a22'; g.fillRect(x - 2, y - 2, 20, 28); g.fillStyle = '#8fc0d8'; g.fillRect(x, y, 16, 24); g.fillStyle = '#5a3a22'; g.fillRect(x + 7, y, 2, 24); } };
  const M = {
    tile: tex('#a8452c', rows(12, 14), 2), dark: tex('#4a4440', rows(12, 14), 2), thatch: tex('#8a6a3a', streaks), wood: tex('#7b4a26', rows(20, 64)),
    red: tex('#8e2f23', windows), white: tex('#e8e1d2', windows), cream: tex('#d9b98a', windows), stone: tex('#8d877c', rows(16, 28), 2), brick: tex('#a5573b', rows(12, 26), 2),
    plain: tex('#eee8da'), gold: new THREE.MeshStandardMaterial({ color: '#d9a72e', metalness: .6, roughness: .3 }), teal: new THREE.MeshStandardMaterial({ color: '#2f8f86', roughness: .35, metalness: .3 }),
    trunk: tex('#6f5236', rows(10, 128)), leaf: new THREE.MeshStandardMaterial({ color: '#3f8a3a', roughness: .75, side: THREE.DoubleSide }), leaf2: tex('#2f6e38'),
    grass: tex('#5f8a48', null, 30), road: tex('#41444c', null, 4), water: new THREE.MeshStandardMaterial({ color: '#1f6f93', roughness: .12, metalness: .35 }),
    rice: tex('#8fb53f', streaks), rice2: tex('#c4b64a', streaks), rock: tex('#4d5a55', streaks, 3)
  };

  Object.assign(M,{
    wood:surface('timber'),stone:surface('paving'),trunk:surface('bark'),road:surface('road',0xffffff,.93,3),
    tile:surface('tile'),dark:surface('slate',0x534339),brick:surface('plaster',0xaf493b)
  });
  // ---------- pembuat bentuk ----------
  const landmarksBase=new Map();
  const bins = new Map(), base = new THREE.Object3D();
  let target=bins;
  let origin = new THREE.Matrix4();
  const at = (x, z, ry = 0, s = 1, y = 0) => { base.position.set(x, y, z); base.rotation.set(0, ry, 0); base.scale.setScalar(s); base.updateMatrix(); origin = base.matrix.clone(); };
  const add = (geo, mat, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0, sx = 1, sy = 1, sz = 1) => {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new THREE.Vector3(sx, sy, sz));
    g.applyMatrix4(m.premultiply(origin));
    (target.get(mat) || target.set(mat, []).get(mat)).push(g);
  };
  const B = (w, h, d, m, x = 0, y = 0, z = 0) => add(new THREE.BoxGeometry(w, h, d), m, x, y + h / 2, z);
  const C = (rt, rb, h, m, x = 0, y = 0, z = 0, n = 20, ry = 0) => add(new THREE.CylinderGeometry(rt, rb, h, n), m, x, y + h / 2, z, ry);
  const dome = (r, m, x, y, z, sy = 1) => add(new THREE.SphereGeometry(r, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), m, x, y, z, 0, 0, 0, 1, sy, 1);
  const hip = (w, d, h, top, m, y, x = 0, z = 0) => { const g = new THREE.CylinderGeometry(top * .707, .707, h, 4); g.rotateY(Math.PI / 4); add(g, m, x, y + h / 2, z, 0, 0, 0, w, 1, d); };
  const prism = (shape, d, m, y, x = 0, z = 0) => add(new THREE.ExtrudeGeometry(shape, { depth: d, bevelEnabled: false, curveSegments: 16 }), m, x, y, z - d / 2);
  const gable = (w, d, h, m, y) => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); prism(s, d, m, y); };
  const saddle = (w, d, h, m, y, z = 0) => { const s = new THREE.Shape(); s.moveTo(-w / 2, h); s.quadraticCurveTo(0, -h * .5, w / 2, h); s.quadraticCurveTo(0, h * .55, -w / 2, h); prism(s, d, m, y, 0, z); };
  const stilts = (w, d, h) => { for (const x of [-w / 2, 0, w / 2]) for (const z of [-d / 2, d / 2]) C(.07, .07, h, M.wood, x, 0, z, 8); };

  // ---------- bangunan khas ----------
  const gadang = () => { stilts(2.4, 1.1, .5); B(2.7, .9, 1.4, M.red, 0, .5); saddle(3.4, 1.6, .9, M.dark, 1.3); saddle(2.2, 1.2, 1, M.dark, 1.55); B(.8, .5, .6, M.wood, 0, 0, 1); };
  const joglo = () => { B(2.8, .2, 2.4, M.stone); for (const x of [-1.1, 1.1]) for (const z of [-.9, .9]) C(.07, .07, 1, M.wood, x, .2, z, 8); B(1.8, .9, 1.5, M.cream, 0, .2); hip(3.2, 2.8, .55, .55, M.tile, 1.15); hip(1.7, 1.5, .8, .35, M.tile, 1.65); B(.8, .1, .2, M.dark, 0, 2.45); };
  const tongkonan = () => { stilts(1, 1.6, .7); B(1.3, .8, 2, M.red, 0, .7); add(new THREE.ExtrudeGeometry((() => { const s = new THREE.Shape(); s.moveTo(-1.8, 1.2); s.quadraticCurveTo(0, -.6, 1.8, 1.2); s.quadraticCurveTo(0, .5, -1.8, 1.2); return s; })(), { depth: 1.5, bevelEnabled: false }), M.thatch, -.75, 1.4, 0, Math.PI / 2); C(.09, .09, 2.3, M.wood, 0, 0, 1.45, 8); };
  const honai = () => { for (const [x, z, s] of [[-.7, 0, 1], [.8, .4, .75]]) { C(.8 * s, .85 * s, .75 * s, M.wood, x, 0, z, 24); dome(1.02 * s, M.thatch, x, .7 * s, z, .95); C(.02, .12, .3, M.thatch, x, 1.6 * s, z, 8); } };
  const pura = () => { B(3, .35, 3, M.brick); B(2, .3, 2, M.stone, 0, .35); B(.8, .7, .8, M.brick, 0, .65); for (let i = 0; i < 7; i++) hip(1.9 - i * .19, 1.9 - i * .19, .3, .4, M.thatch, 1.35 + i * .38); C(.03, .08, .4, M.gold, 0, 4, 0, 8); for (const x of [-1.2, 1.2]) { B(.45, 1.4, .45, M.brick, x, .35, 1.3); hip(.6, .6, .5, .05, M.stone, 1.75, x, 1.3); } };
  const masjid = () => { B(2.4, 1.2, 2, M.white); B(2.6, .12, 2.2, M.teal, 0, 1.2); dome(.8, M.teal, 0, 1.32, 0, 1.15); C(.02, .05, .4, M.gold, 0, 2.2, 0, 8); for (const x of [-1.35, 1.35]) { C(.17, .2, 2.7, M.plain, x, 0, .9, 16); dome(.24, M.teal, x, 2.7, .9, 1.4); C(.015, .03, .3, M.gold, x, 3, .9, 6); } };
  const candi = () => { [3.2, 2.6, 2, 1.4].forEach((w, i) => { B(w, .4, w, M.stone, 0, i * .4); if (i < 3) for (let k = -1; k <= 1; k++) for (const [x, z] of [[k, 1], [k, -1], [1, k], [-1, k]]) { const px = x * (w / 2 - .2), pz = z * (w / 2 - .2), y = (i + 1) * .4; dome(.15, M.stone, px, y, pz, 1.3); C(.01, .05, .2, M.stone, px, y + .18, pz, 6); } }); dome(.6, M.stone, 0, 1.6, 0, 1.1); B(.3, .2, .3, M.stone, 0, 2.2); C(.02, .12, .7, M.stone, 0, 2.4, 0, 12); };
  const jam = () => { B(1.4, .4, 1.4, M.stone); B(1, 2.6, 1, M.white, 0, .4); B(1.2, .9, 1.2, M.plain, 0, 3); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, x = Math.sin(a) * .62, z = Math.cos(a) * .62; add(new THREE.CircleGeometry(.34, 24), M.gold, x, 3.45, z, a); add(new THREE.CircleGeometry(.27, 24), M.plain, x * 1.01, 3.45, z * 1.01, a); add(new THREE.BoxGeometry(.04, .22, .02), M.dark, x * 1.03, 3.52, z * 1.03, a); } saddle(1.7, .9, .7, M.tile, 3.9); };
  const sate = () => { B(3.4, 1.3, 1.6, M.white); hip(3.7, 1.9, .6, .6, M.tile, 1.3); B(1, 1, 1, M.white, 0, 1.6); hip(1.5, 1.5, .5, .5, M.tile, 2.6); hip(.9, .9, .4, .5, M.tile, 3.05); C(.02, .02, .7, M.dark, 0, 3.4, 0, 6); for (let i = 0; i < 4; i++) add(new THREE.SphereGeometry(.09 - i * .012, 10, 8), M.gold, 0, 3.6 + i * .16, 0); };
  const pasar = () => { for (let i = -1; i <= 1; i++) { const x = i * 1.15; B(.9, .55, .6, M.wood, x, 0); for (const px of [-.45, .45]) C(.03, .03, 1.2, M.wood, x + px, 0, .35, 6); add(new THREE.BoxGeometry(1.05, .06, 1), i ? M.tile : M.teal, x, 1.25, .1, 0, .25); for (let f = 0; f < 9; f++) add(new THREE.SphereGeometry(.09, 10, 8), [M.gold, M.leaf2, M.brick][(f + i + 3) % 3], x - .3 + (f % 3) * .3, .64, -.18 + Math.floor(f / 3) * .18); } };
  const rumah = () => { const w = 1.3 + rand() * .8, d = 1.2 + rand() * .6; B(w, .9, d, rand() < .5 ? M.cream : M.white); gable(w + .3, d + .3, .6 + rand() * .3, rand() < .75 ? M.tile : M.dark, .9); };
  const landmarks = [gadang, joglo, tongkonan, honai, pura, masjid, candi];

  // Lis kayu, panel ukiran, tangga panggung dan pagar teras.
  function carve(){
    for(const x of [-1.25,-.76,-.3,.3,.76,1.25]){
      B(.065,.94,.13,M.wood,x,.48,.74);
      for(let j=0;j<4;j++)add(new THREE.BoxGeometry(.082,.082,.04),M.gold,x,.59+j*.194,.82,0,0,.785);
    }
    for(const y of [.49,1.26])B(2.77,.074,.15,M.gold,0,y,.73);
    for(let i=0;i<5;i++)B(.7,.106,.18,M.wood,0,.4-i*.095,1+i*.147);
    for(const sign of [-1,1])for(let k=0;k<8;k++){
      const x=sign*(.45+k*.108);
      B(.035,.26,.055,M.wood,x,.47,.931);
      B(.108,.04,.068,M.gold,x,.73,.931);
    }
  }
  // ---------- pohon ----------
  const leafGeo=new THREE.PlaneGeometry(1.55,.46,18,4);
  const pos=leafGeo.attributes.position;
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i)+.775,u=x/1.55,v=pos.getY(i);
    pos.setXYZ(i,x,1.36*u-1.82*u*u-Math.abs(v)*.47,v*Math.sin(Math.PI*u)**.64);
  }
  leafGeo.computeVertexNormals();
  const leafTex=document.createElement('canvas');leafTex.width=512;leafTex.height=128;
  const brush=leafTex.getContext('2d');
  brush.fillStyle='#779535';brush.fillRect(0,61,512,6);
  for(let i=0;i<59;i++)for(const sign of [-1,1]){
    const x=i*8.5;
    brush.fillStyle=['#366b32','#678d37','#678b2f','#477e34'][i%4];
    brush.beginPath();brush.moveTo(x,64);brush.quadraticCurveTo(x+10,64+sign*42,x+38,64+sign*68);brush.lineTo(x+9,64);brush.fill();
  }
  const fronds=new THREE.MeshStandardMaterial({map:new THREE.CanvasTexture(leafTex),side:THREE.DoubleSide,alphaTest:.39,roughness:.6});
  fronds.map.colorSpace=THREE.SRGBColorSpace;
  const palm = (x, z, y=0) => { at(x, z, rand() * 6, .8 + rand() * .4, y); for (let i = 0; i < 5; i++) C(.1 - i * .01, .12 - i * .01, .48, M.trunk, i * i * .02, i * .46, 0, 10); for (let i = 0; i < 8; i++) add(leafGeo, fronds, .32, 2.35, 0, i * .785, 0, -.3 - (i % 2) * .25); for (const k of [-.12, .12]) add(new THREE.SphereGeometry(.12, 10, 8), M.trunk, .32 + k, 2.2, k); };
  const tree = (x, z) => { at(x, z, rand() * 6, .7 + rand() * .5); C(.1, .15, .8, M.trunk, 0, 0, 0, 10); for (const [a, b, c, r] of [[0, 1.3, 0, .6], [.35, 1.05, .15, .4], [-.35, 1.1, -.1, .42], [.05, 1.7, -.1, .4]]) add(new THREE.IcosahedronGeometry(r, 2), M.leaf2, a, b, c); };

  // ---------- tata letak ----------
  // Kain meja bermotif kawung dan garis kuningan
  const cloth = tex('#12403d', g => {
    g.strokeStyle = '#9fcfba25'; g.lineWidth = 2;
    for (let x=0;x<=128;x+=64) for(let z=0;z<=128;z+=64) {
      g.beginPath(); g.ellipse(x,z,30,12,Math.PI/4,0,Math.PI*2); g.stroke();
      g.beginPath(); g.ellipse(x,z,30,12,-Math.PI/4,0,Math.PI*2); g.stroke();
    }
  }, 38);
  cloth.bumpScale = .035;
  at(0,0); B(46.6,.12,46.6,cloth,0,-1.15);
  B(46.85,.69,46.85,M.wood,0,-1.84);
  B(46.96,.05,46.96,M.gold,0,-1.38);
  for(let k=0;k<4;k++){
    at(0,0,k*Math.PI/2);
    B(46.65,.15,.16,M.gold,0,-1.08,23.22);
    B(46.3,.2,.52,M.wood,0,-1.07,22.86);
  }
  for (let i=0;i<4;i++) {
    at(0,0,i*Math.PI/2);
    B(36,.06,2,M.road,0,-1.02,17);
    for(let k=-3;k<=3;k++)B(1.65,.012,.135,M.plain,0,-.95,17+k*.247);
    B(.08,.012,.9,M.plain,-1.42,-.95,17.5);
    B(.08,.012,.9,M.plain,1.42,-.95,16.5);
    for(const x of [-1.25,1.25]){
      B(.06,1.85,.06,M.dark,x,-.95,18.14);
      B(.25,.68,.18,M.dark,x,.4,18.14);
    }
    B(.044,2.8,.044,M.gold,8.4,-.9,18.32);
    for(const z of [15.9,18.1]) B(36.3,.04,.06,M.gold,0,-.97,z);
    for(let j=-15;j<=15;j+=1.5) B(.64,.012,.04,M.plain,j,-.955,17);
  }
  // di dalam papan: alun-alun, Monas, dan 7 rumah adat / tempat ibadah
  at(0, 0); B(9.8, .07, 9.8, M.stone); target=landmarksBase; B(2.6, .5, 2.6, M.plain, 0, .05); hip(1.8, 1.8, .6, 1.4, M.plain, .55); C(.2, .42, 4.6, M.plain, 0, 1.15, 0, 4, Math.PI / 4); B(.9, .3, .9, M.plain, 0, 5.75); C(.1, .25, .3, M.gold, 0, 6.05);target=bins;
  [[-7, -7], [7, -7], [-7, 0], [7, 0], [0, -8.4], [-3.8, -8.4], [3.8, -8.4]].forEach(([x, z], i) => { at(x, z, Math.atan2(-x, -z), .85); B(3.95,.1,3.65,M.stone,0,-.015);
    if(i<2){place(i?'joglo':'gadang',x,.091,z,Math.atan2(-x,-z),.98);return}
    if(i===6)target=landmarksBase;
    landmarks[i]();target=bins;
    for(let j=0;j<4;j++) B(1,.045,.24,M.cream,0,.092,1.64+j*.28);
    if(i===0 || i===1 || i===2) {
      for(const sign of [-1,1]){
        const offset=i===2 ? .53 : 1.16;
        B(.09,.98,.13,M.gold,sign*offset,.45,i===2?1.03:.73);
        for(let j=0;j<6;j++) B(.14,.045,.12,M.gold,sign*(.18+j*.16),1.08,.74);
      }
    } });
  [[-10, -3.5], [10, -3.5], [-10, -10], [10, -10]].forEach(([x, z]) => palm(x, z));
  for(let side=0;side<4;side++) {
    const a=side*Math.PI/2;
    at(0,0,a);
    B(37,.14,4.2,surface('paving',0xffffff,.82,5),0,-1.03,-20.5);
    B(37,.08,.1,M.gold,0,-.89,-18.45);
    for(let j=-5;j<=5;j++) {
      const q=j*3.32, x=q*Math.cos(a)-20.5*Math.sin(a), z=-q*Math.sin(a)-20.5*Math.cos(a);
      if(j%3===0) { palm(x,z,-.89); continue; }
      at(x,z,a,side === 2 ? .76 : 1,-.89);
      const variant=(j+5+side)%6;
      if(variant===0) pasar();
      else if(variant===1) place("joglo",x,-.89,z,a,.93);
      else if(variant===2) place("gadang",x,-.89,z,a,.91);
      else if(variant===3 && side!==2) jam();
      else place("arcade",x,-.89,z,a,side===2 ? .82 : 1);
    }
  }
  for (const [x,z,r,model] of [[-20,-20,.78,sate],[20,-20,-.78,tongkonan],[-20,20,2.35,honai],[20,20,-2.35,pura]]) {
    at(x,z,r,1,-1.01); C(2.35,2.5,.21,M.stone,0,0,0,12);
    at(x,z,r,1.23,-.8); model();
  }
  // Teras alun-alun dan jalur pejalan kaki
  for(let k=0;k<4;k++) {
    at(0,0,k*Math.PI/2);
    B(10.2,.06,.13,M.gold,0,.075,4.98);
    for(let n=-9;n<=9;n++) B(.44,.04,.38,M.plain,n*.52,.012,5.32);
    for(const x of [-3.6,3.6]) {
      if((k===1&&x>0)||(k===3&&x<0))continue;
      B(1.8,.28,.55,M.wood,x,.02,5.93);
      B(1.65,.29,.47,M.leaf2,x,.29,5.93);
    }
  }
  // Gerobak bakso di sisi pasar. Gunakan material yang sudah ada di batch kota.
  for(let side=0;side<4;side++){
    const a=side*Math.PI/2;
    at(5.1*Math.cos(a)+19.52*Math.sin(a),19.52*Math.cos(a)-5.1*Math.sin(a),a,.77,-.88);
    B(1.35,.48,.57,M.wood,0,.29);
    B(1.39,.16,.59,M.red,0,.47);
    B(1.53,.048,.68,M.cream,0,.77);
    for(const z of [-.32,.32]){
      add(new THREE.TorusGeometry(.27,.036,6,20),M.dark,.31,.27,z);
      for(let k=0;k<5;k++)add(new THREE.BoxGeometry(.51,.018,.018),M.gold,.31,.27,z,0,0,k*Math.PI/5);
    }
    C(.04,.04,.32,M.wood,-.5,0,0);
    C(.19,.17,.22,M.plain,-.38,.81,0);
    C(.045,.2,.076,M.gold,-.38,1.03,0);
    for(const j of [0,1,2])C(.085,.052,.084,M.white,.06+j*.185,.81,-.14);
    for(const x of [-.6,.6])C(.026,.026,.72,M.wood,x,.78,.15);
    for(let n=-4;n<=4;n++)add(new THREE.BoxGeometry(.181,.058,.87),n%2?M.red:M.cream,n*.18,1.5,0,0,-.16);
    C(.16,.18,.5,M.teal,0,.35,.63);
    add(new THREE.SphereGeometry(.15,10,7),M.wood,0,1,.63);
    C(.05,.23,.13,M.cream,0,1.08,.63);
    for(const x of [-.085,.085])C(.06,.06,.43,M.dark,x,.01,.63);
  }
  const animateGarden=garden(scene,{at,add,B,C,M,rand});
  const animateFestival=festival(scene,{at,B,C,hip,add,M,rand});
  const original=new THREE.Group();original.name="landmarksBase";scene.add(original);
  landmarksBase.forEach((list,mat)=>mesh(mergeGeometries(list),mat,0,0,0,original));
  bins.forEach((list, mat) => { const m = new THREE.Mesh(mergeGeometries(list), mat); m.castShadow = m.receiveShadow = true; scene.add(m); });

  const glow = new THREE.MeshStandardMaterial({ color: '#fff1c4', emissive: '#ffd27a', emissiveIntensity: 2 });
  mesh(new THREE.ConeGeometry(.28, .8, 16), new THREE.MeshStandardMaterial({ color: '#ffc14d', emissive: '#ff9d1f', emissiveIntensity: 1.8 }), 0, 6.75, 0);
  for (const x of [-5.4, 5.4]) for (const z of [-5.4, 0, 2]) { mesh(box(.08, 1.4, .08), M.dark, x, .7, z); mesh(new THREE.SphereGeometry(.14, 10, 8), glow, x, 1.45, z); }

  // ---------- angkot berkeliling ----------
  const cars = ['#2e9e5b', '#2f6fd1', '#e0a21c'].map((color, i) => {
    const g = new THREE.Group(), paint = new THREE.MeshStandardMaterial({ color, roughness: .3, metalness: .3 });
    mesh(box(1.5, .5, .8), paint, 0, .45, 0, g); mesh(box(1.1, .35, .76), M.water, -.1, .87, 0, g); mesh(box(1.15, .1, .82), paint, -.1, 1.09, 0, g);
    for (const x of [-.5, .5]) for (const z of [-.4, .4]) mesh(new THREE.CylinderGeometry(.19, .19, .14, 14), M.dark, x, .2, z, g).rotation.x = Math.PI / 2;
    for(const side of [-1,1]){
      mesh(box(1.45,.08,.025),M.plain,0,.59,.405*side,g);
      for(const x of [-.41,0,.33]) mesh(box(.055,.36,.8),paint,x,.87,0,g);
      mesh(box(.07,.13,.15),glow,.75,.48,.26*side,g);
    }
    const grouped=new Map();
    for(const piece of [...g.children]){
      piece.updateMatrix();piece.geometry.applyMatrix4(piece.matrix);
      if(!grouped.has(piece.material))grouped.set(piece.material,[]);
      grouped.get(piece.material).push(piece.geometry);g.remove(piece);
    }
    grouped.forEach((parts,m)=>mesh(mergeGeometries(parts),m,0,0,0,g));
    g.name="fleet1255-"+(12+i);scene.add(g); return { g, offset: [0,42,83][i] };
  });
  return function drive(t,env) {
    M.road.roughness=env.wet ? .21 : .93;
    M.road.color.set(env.wet?0x677989:0xffffff);
    glow.emissiveIntensity=env.night?2.1:env.dusk?1.1:.18;
    M.road.envMapIntensity=env.wet?1.45:.48;
    M.road.normalScale.setScalar(env.wet?.25:.65);
    animateGarden(t);animateFestival(t);
    cars.forEach((c,i) => {
      c.g.visible=i<Math.ceil(3*env.density);if(!c.g.visible)return;
      const {x,z,yaw}=roadAt(env.junction,i,true);
      c.g.position.set(x,-.97,z);c.g.rotation.y=yaw;
      env.vehicles.push({x,z,yaw,length:.77,slot:12+i,model:5});
    });
  };
}
