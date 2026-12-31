import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {surface} from './collection.js';
// Papan premium: bingkai kayu ber-bevel, lis emas, petak membulat, dan sorotan petak aktif.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { pbr } from './graphics.js';

export default function buildBoard(scene, { TILES, xz, COLORS, icons }) {
  const add = (geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; scene.add(m); return m; };
  const rounded = (s, r, path = new THREE.Shape()) => { const h = s / 2; path.moveTo(-h + r, -h); path.lineTo(h - r, -h); path.quadraticCurveTo(h, -h, h, -h + r); path.lineTo(h, h - r); path.quadraticCurveTo(h, h, h - r, h); path.lineTo(-h + r, h); path.quadraticCurveTo(-h, h, -h, h - r); path.lineTo(-h, -h + r); path.quadraticCurveTo(-h, -h, -h + r, -h); return path; };
  // cincin persegi ber-bevel, dari ketinggian y0 ke y1
  const ring = (outer, inner, y0, y1, bevel, mat) => {
    const shape = rounded(outer, .7); shape.holes.push(rounded(inner, .2, new THREE.Path()));
    const g = new THREE.ExtrudeGeometry(shape, { depth: y1 - y0 - bevel * 2, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 4, curveSegments: 8 });
    g.rotateX(-Math.PI / 2);
    return add(g, mat, 0, y0 + bevel, 0);
  };
  const walnut = surface('timber',0xb55a3c,.38,.12); walnut.roughness = .38; walnut.normalScale.set(.35, .35); walnut.map.repeat.set(.12, .12); walnut.normalMap.repeat.set(.12, .12); walnut.roughnessMap.repeat.set(.12, .12);
  const gold = new THREE.MeshStandardMaterial({ color: '#e0b552', metalness: .55, roughness: .3 });
  add(new THREE.BoxGeometry(29, .5, 29), walnut, 0, -.75);      // alas
  ring(31.4, 28.2, -1.05, .42, .2, walnut);                     // bingkai tebal
  ring(28.5, 28.1, .1, .3, .05, gold);                          // lis luar
  add(new THREE.BoxGeometry(28.2, .4, 28.2), new THREE.MeshStandardMaterial({ color: '#8a6a2c', metalness: .5, roughness: .45 }), 0, -.3);
  const felt = surface('hide',0x317f70,.86,5); add(new THREE.BoxGeometry(23.9, .2, 23.9), felt, 0, -.1);
  ring(24.2, 23.7, -.1, .12, .04, gold);                        // lis dalam

  // Tatahan kawung, satu geometri bersama untuk empat sisi bingkai.
  const ornament=new THREE.TorusGeometry(.142,.016,5,16);
  ornament.scale(.67,1,1);ornament.rotateX(-Math.PI/2);
  const brassLeaves=new THREE.InstancedMesh(ornament,gold,4*29*4);
  const stamp=new THREE.Object3D();
  let instance=0;
  for(let side=0;side<4;side++)for(let i=-14;i<=14;i++)for(let j=0;j<4;j++){
    const a=side*Math.PI/2,b=a+(j+.5)*Math.PI/2;
    stamp.position.set(i*Math.cos(a)+14.98*Math.sin(a)+.16*Math.sin(b),.423,14.98*Math.cos(a)-i*Math.sin(a)+.16*Math.cos(b));
    stamp.rotation.y=b;stamp.updateMatrix();brassLeaves.setMatrixAt(instance++,stamp.matrix);
  }
  scene.add(brassLeaves);
  // bayangan lembut di tepi kain (pengganti ambient occlusion)
  const ao = document.createElement('canvas'); ao.width = ao.height = 256;
  const a = ao.getContext('2d'); a.shadowColor = '#000c'; a.shadowBlur = 22; a.lineWidth = 30; a.strokeStyle = '#000'; a.strokeRect(-15, -15, 286, 286);
  const shade = add(new THREE.PlaneGeometry(23.7, 23.7), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(ao), transparent: true, opacity: .55, depthWrite: false }), 0, .012);
  shade.rotation.x = -Math.PI / 2; shade.castShadow = false;

  // badan petak (instanced) dan muka petak bertekstur tajam
  const bodies = new THREE.InstancedMesh(new RoundedBoxGeometry(1.94, .34, 1.94, 4, .124), new THREE.MeshStandardMaterial({ color:'#ba894a',roughness:.32,metalness:.47 }), TILES.length);
  bodies.castShadow = bodies.receiveShadow = true; scene.add(bodies);
  const face = new THREE.PlaneGeometry(1.76, 1.76); face.rotateX(-Math.PI / 2);
  const dummy = new THREE.Object3D();
  const accent = { card: ['#c8323f', '#6d35c4'], tax: '#59606e', start: '#1f8a5b', visit: '#2d4f8f', free: '#3f7d3c', gojail: '#a3342b' };
  // Satu atlas per 16 petak. Margin memisahkan warna saat mipmap aktif.
  let atlas,panels;
  const maps=[], previous=[];
  TILES.forEach((t, i) => {
    if(i%16===0){
      atlas=document.createElement('canvas');atlas.width=2048;atlas.height=Math.ceil(Math.min(16,TILES.length-i)/4)*512;
      panels=[];
    }
    const [x, z] = xz(i);
    dummy.position.set(x, .02, z); dummy.updateMatrix(); bodies.setMatrixAt(i, dummy.matrix);
    const c = document.createElement('canvas'); c.width = c.height = 512;
    const g = c.getContext('2d'), band = t.type === 'city' ? COLORS[t.group] : t.type === 'card' ? accent.card[t.deck] : accent[t.type];
    const paper=g.createLinearGradient(0,0,512,512);
    paper.addColorStop(0,'#fcf4da');paper.addColorStop(.53,'#fffbed');paper.addColorStop(1,'#ebd8b0');
    g.fillStyle=paper; g.fillRect(0, 0, 512, 512);
    g.fillStyle = band; g.fillRect(0, 0, 512, 112);
    g.fillStyle = '#0003'; g.fillRect(0, 104, 512, 8);
    g.save();
    g.fillStyle='#fff5df';g.textAlign='center';g.textBaseline='middle';g.font='bold 48px Georgia';
    g.fillText(String(i+1).padStart(2,'0'),256,54);
    g.strokeStyle='#ffedc298';g.lineWidth=4;
    for(const x of [56,456]){
      g.beginPath();g.moveTo(x,54);g.lineTo(x<256?185:327,54);g.stroke();
      g.save();g.translate(x,54);g.rotate(Math.PI/4);g.fillRect(-10,-10,20,20);g.restore();
    }
    g.strokeStyle='#b88c43';g.lineWidth=4;g.strokeRect(17,16,478,478);
    g.restore();
    g.strokeStyle = '#3b2c17'; g.lineWidth = 10; g.strokeRect(5, 5, 502, 502);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#231a0d';
    g.font = '104px sans-serif';
    g.fillText(icons[t.name] || { card: ['🎲', '🎭'][t.deck], tax: '🧾', start: '🚩', visit: '🚔', free: '🌳', gojail: '🚨' }[t.type], 256, 196);
    const words = t.name.length > 9 && t.name.includes(' ') ? [t.name.slice(0, t.name.lastIndexOf(' ')), t.name.split(' ').pop()] : [t.name];
    g.font = `800 ${words.length > 1 ? 72 : 88}px 'Plus Jakarta Sans', sans-serif`;
    words.forEach((w, n) => g.fillText(w.toUpperCase(), 256, (words.length > 1 ? 290 : 326) + n * 72, 470));
    if (t.price) { g.fillStyle = '#7a4a10'; g.font = "800 80px 'Plus Jakarta Sans', sans-serif"; g.fillText(`Rp${t.price}rb`, 256, 440); }
    const ax=(i%4)*512,ay=Math.floor((i%16)/4)*512;
    atlas.getContext('2d').drawImage(c,ax,ay);
    const part=face.clone().translate(x,.2,z),uv=part.attributes.uv;
    for(let k=0;k<uv.count;k++)uv.setXY(k,(ax+4+uv.getX(k)*504)/atlas.width,1-(ay+508-uv.getY(k)*504)/atlas.height);
    panels.push(part);
    if(i%16===15||i===TILES.length-1){
      const map=new THREE.CanvasTexture(atlas);maps.push(map);
      map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
      add(mergeGeometries(panels),new THREE.MeshStandardMaterial({map,roughness:.51})).castShadow=false;
      panels.forEach(g=>g.dispose());
    }
  });

  // sorotan petak tempat pemain aktif
  const glow = new THREE.MeshStandardMaterial({ color: '#ffd54a', emissive: '#ffbf1f', emissiveIntensity: 1.6 });
  const mark = ring(2.2, 1.86, .18, .3, .03, glow); mark.visible = false; mark.castShadow = false;
  const odd = v => 2 * Math.floor(v / 2) + 1;
  const draw = (t, active) => {
    mark.visible = !!active;
    if (!active) return;
    mark.position.set(odd(active.x), mark.position.y, odd(active.z));
    glow.emissiveIntensity = 1.3 + Math.sin(t / 220) * .6;
  };

  draw.prices = quote => {
    const changed=new Set();
    TILES.forEach((tile,i)=>{
      if(!tile.price)return;
      const price=quote(i);
      if(previous[i]===price)return;
      previous[i]=price;
      const map=maps[Math.floor(i/16)],g=map.image.getContext("2d");
      g.save();g.translate((i%4)*512,Math.floor((i%16)/4)*512);
      g.fillStyle="#faf2d8";g.fillRect(24,400,464,79);
      g.font="800 67px sans-serif";g.textAlign="center";g.textBaseline="middle";
      g.fillStyle=price>tile.price?"#156746":price<tile.price?"#983c23":"#7a4a10";
      g.fillText((price===tile.price?"":price>tile.price?"▲ ":"▼ ")+"Rp"+price+"rb",256,442,450);
      g.restore();changed.add(map);
    });
    changed.forEach(map=>map.needsUpdate=true);
  };
  return draw;
}
