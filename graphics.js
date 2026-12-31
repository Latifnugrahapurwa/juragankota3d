import {profiles} from "./traffic.js";
import { environment } from './collection.js';
// Tekstur PBR, pantulan planar, bloom, cahaya volumetrik, dan color grading.
import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

// Peta warna, normal, dan kekasaran dibuat dari noise, tanpa file gambar.
const LOOK = { wood: ['#6b3f22', 6, 1, .45, 0, 3], felt: ['#1d6b58', 2, 2, .95, 0, 8], asphalt: ['#3a3d47', 3, 3, .8, 0, 14], stone: ['#b9b1a0', 4, 4, .6, .05, 4] };
export function pbr(kind) {
  const [color, sx, sy, rough, metal, repeat] = LOOK[kind], n = 128;
  const height=new Float32Array(n*n).map((_,i)=>{
    const x=(i%n)/n*6.283,y=Math.floor(i/n)/n*6.283;
    if(kind==='wood')return .22*Math.sin(18*y+1.6*Math.sin(x*2+y))+.24*Math.sin(44*y+3*Math.cos(x+y*2))+.23*Math.random();
    return .42*Math.random()+.08*Math.sin(57*x)*Math.cos(57*y);
  });
  const map = (paint, srgb) => {
    const c = document.createElement('canvas'); c.width = c.height = n;
    const g = c.getContext('2d'), img = g.createImageData(n, n), base = new THREE.Color(color).convertLinearToSRGB();
    for (let i = 0; i < n * n; i++) img.data.set([...paint(i, base), 255], i * 4);
    g.putImageData(img, 0, 0);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat, repeat); t.anisotropy = 4;
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  const h = (x, y) => height[((y + n) % n) * n + ((x + n) % n)];
  return new THREE.MeshStandardMaterial({
    map: map((i, c) => [c.r, c.g, c.b].map(v => v * 255 * (.85 + height[i] * .3)), true),
    normalMap: map(i => { const x = i % n, y = Math.floor(i / n); return [128 + (h(x - 1, y) - h(x + 1, y)) * 90, 128 + (h(x, y + 1) - h(x, y - 1)) * 90, 255]; }),
    roughnessMap: map(i => { const v = 190 + height[i] * 60; return [v, v, v]; }),
    roughness: rough, metalness: metal
  });
}

const beamMat = color => new THREE.ShaderMaterial({
  uniforms: { color: { value: new THREE.Color(color) }, power: { value: .05 } },
  vertexShader: 'varying vec2 u; varying vec3 n; varying vec3 v; void main(){ u=uv; n=normalize(normalMatrix*normal); vec4 p=modelViewMatrix*vec4(position,1.); v=-p.xyz; gl_Position=projectionMatrix*p; }',
  fragmentShader: 'uniform vec3 color; uniform float power; varying vec2 u; varying vec3 n; varying vec3 v; void main(){ float edge=pow(abs(dot(normalize(n),normalize(v))),2.); gl_FragColor=vec4(color, power*edge*u.y*u.y); }',
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide
});

const Grade = {
  uniforms: { tDiffuse: { value: null } },
  vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `uniform sampler2D tDiffuse; varying vec2 u;
    void main(){
      vec3 c = texture2D(tDiffuse, u).rgb;
      float l = dot(c, vec3(.299,.587,.114));
      c = mix(vec3(l), c, 1.025);                                        // saturasi
      c += mix(vec3(-.015,.008,.04), vec3(.035,.012,-.025), smoothstep(.2,.8,l)); // bayangan biru, terang hangat
      c = (c - .5) * 1.07 + .5;                                         // kontras
      c *= 1. - .22 * smoothstep(.45, .85, distance(u, vec2(.5)));      // vignette
      gl_FragColor = vec4(c, 1.);
    }`
};

export function createGraphics(renderer, scene, camera) {
  scene.environment=environment;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMappingExposure = 1.12;

  // Kolam pemantul di sekeliling tugu
  const mirror = new Reflector(new THREE.PlaneGeometry(9, 9), { textureWidth: 512, textureHeight: 512, color: 0x6f8ea8 });
  mirror.rotation.x = -Math.PI / 2; mirror.position.y = .08; scene.add(mirror);
  const water = new THREE.Mesh(mirror.geometry, new THREE.MeshStandardMaterial({ color:'#116266',transparent:true,opacity:.53,roughness:.18,metalness:.34 }));
  water.rotation.x = -Math.PI / 2; water.position.y = .09; scene.add(water);

  const ripple=document.createElement('canvas');ripple.width=ripple.height=128;
  const ctx=ripple.getContext('2d'),data=ctx.createImageData(128,128);
  for(let i=0;i<16384;i++){
    const u=(i%128)*Math.PI/64,v=(i>>7)*Math.PI/64;
    data.data.set([128+21*Math.cos(4*u+3*v+Math.sin(6*v)+Math.sin(u+v))+13*Math.sin(12*v+5*u),128+21*Math.sin(13*v+Math.cos(3*u)+2*Math.sin(4*v-u))+12*Math.sin(25*v+4*u),252,255],4*i);
  }
  ctx.putImageData(data,0,0);
  const normals=new THREE.CanvasTexture(ripple);normals.wrapS=normals.wrapT=THREE.RepeatWrapping;normals.repeat.set(1.8,2.6);
  water.material.normalMap=normals; water.material.normalScale.set(.28,.26);water.material.roughness=.27;
  // Berkas cahaya: dua lampu sorot kota dan satu sorot pemain aktif
  const beam = (color, r, h) => { const g = new THREE.ConeGeometry(r, h, 32, 1, true); g.translate(0, -h / 2, 0); const m = new THREE.Mesh(g, beamMat(color)); scene.add(m); return m; };
  const search = [[-7, '#7fb4ff'], [7, '#ffcf7a']].map(([x, c]) => { const b = beam(c, 3, 20); b.position.set(x, 0, -5); return b; });
  search.forEach(b => b.geometry.rotateX(Math.PI)); // mengarah ke atas
  const spot = beam('#ffe6a0', 1.1, 7); spot.material.uniforms.power.value = .07;

  let composer;
  function compose(){
    const size=renderer.getSize(new THREE.Vector2());
    const chain=new EffectComposer(renderer,new THREE.WebGLRenderTarget(size.x,size.y,{type:THREE.HalfFloatType,samples:2}));
    chain.addPass(new RenderPass(scene,camera));chain.addPass(new UnrealBloomPass(size,.14,.26,1.42));
    chain.addPass(new OutputPass());chain.addPass(new ShaderPass(Grade));return chain;
  }
  const presets=['low','balanced','high','ultra'];
  let level=matchMedia('(pointer: coarse)').matches?0:1;
  try{const saved=presets.indexOf(localStorage.getItem('jk-gfx'));if(saved>=0)level=saved}catch{}
  const button=document.querySelector('#gfx');
  const sun=scene.children.find(l=>l.isDirectionalLight);
  let adaptive=true,step=0,frames=0,elapsed=0,previous=0,slow=0,fast=0;
  try{adaptive=localStorage.getItem("jk-adaptive11")!=="off"}catch{}
  const option=document.querySelector("#adapt11");
  const apply=()=>{
    const effective=Math.max(0,level-step);
    option.textContent="Adaptif · "+(adaptive?"aktif":"mati");
    const profile=profiles[effective],high=effective>=2;
    scene.userData.profile=profile;scene.userData.tier=effective;
    mirror.getRenderTarget().setSize(effective===3?768:384,effective===3?768:384);
    scene.userData.high=high;scene.userData.low=effective===0;
    water.material.transparent=high;water.material.opacity=high ? .49:1;water.material.needsUpdate=true;
    mirror.visible=high;search.forEach(b=>b.visible=false);
    renderer.setPixelRatio(Math.min(devicePixelRatio,profile.ratio)*(step>level ? .78 : 1));
    const resolution=profile.shadow;
    if(sun.shadow.mapSize.x!==resolution){
      sun.shadow.map?.dispose();sun.shadow.map=null;sun.shadow.mapSize.set(resolution,resolution);
    }
    if(high){
      composer??=compose();composer.setPixelRatio(renderer.getPixelRatio());composer.setSize(innerWidth,innerHeight);
    } else if(composer){
      composer.passes.forEach(p=>p.dispose?.());composer.dispose();composer=null;
    }
    button.textContent='Grafis: '+profile.name+(step?' ↓':'');
  };
  function reset(){step=slow=fast=frames=elapsed=0}
  option.onclick=()=>{adaptive=!adaptive;reset();try{localStorage.setItem("jk-adaptive11",adaptive?"on":"off")}catch{}apply()};
  button.onclick=()=>{reset();level=(level+1)%4;try{localStorage.setItem('jk-gfx',presets[level])}catch{}apply()};
  addEventListener('resize',apply);apply();
  return(t,active)=>{
    const now=performance.now(),delta=now-previous;previous=now;
    if(adaptive&&!document.hidden&&!document.body.classList.contains("home")&&delta>0&&delta<350){
      elapsed+=delta;frames++;
      if(elapsed>=3500){
        const fps=frames*1000/elapsed;
        slow=fps<27?slow+1:0;fast=fps>51?fast+1:0;
        if((slow>=2&&step<=level)||(fast>=5&&step>0)){
          step+=slow>=2?1:-1;slow=fast=0;apply();
        }
        frames=elapsed=0;
      }
    }
    search.forEach((b,i)=>{
      b.visible=scene.userData.tier>=2&&scene.userData.celebrate;
      if(b.visible)b.rotation.z=(i?1:-1)*(.28+.16*Math.sin(t*.001));
    });
    normals.offset.set(t*.000036,t*.000015);
    spot.visible=!!active;
    if(active)spot.position.set(active.x,active.y+7,active.z);
    if(composer)composer.render();else renderer.render(scene,camera);
  };
}
