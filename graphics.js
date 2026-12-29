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
  const height = new Float32Array(n * n).map((_, i) => Math.random() * .5 + .5 * Math.sin(Math.floor(i / n / sy) * 1.7 + Math.floor((i % n) / (sx * 6)) * .4));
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
      c = mix(vec3(l), c, 1.14);                                        // saturasi
      c += mix(vec3(-.015,.008,.04), vec3(.035,.012,-.025), smoothstep(.2,.8,l)); // bayangan biru, terang hangat
      c = (c - .5) * 1.07 + .5;                                         // kontras
      c *= 1. - .22 * smoothstep(.45, .85, distance(u, vec2(.5)));      // vignette
      gl_FragColor = vec4(c, 1.);
    }`
};

export function createGraphics(renderer, scene, camera) {
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMappingExposure = 1;

  // Kolam pemantul di sekeliling tugu
  const mirror = new Reflector(new THREE.PlaneGeometry(9, 9), { textureWidth: 512, textureHeight: 512, color: 0x6f8ea8 });
  mirror.rotation.x = -Math.PI / 2; mirror.position.y = .08; scene.add(mirror);
  const water = new THREE.Mesh(mirror.geometry, new THREE.MeshStandardMaterial({ color: '#168184', transparent: true, opacity: .52, roughness: .15 }));
  water.rotation.x = -Math.PI / 2; water.position.y = .09; scene.add(water);

  // Berkas cahaya: dua lampu sorot kota dan satu sorot pemain aktif
  const beam = (color, r, h) => { const g = new THREE.ConeGeometry(r, h, 32, 1, true); g.translate(0, -h / 2, 0); const m = new THREE.Mesh(g, beamMat(color)); scene.add(m); return m; };
  const search = [[-7, '#7fb4ff'], [7, '#ffcf7a']].map(([x, c]) => { const b = beam(c, 3, 20); b.position.set(x, 0, -5); return b; });
  search.forEach(b => b.geometry.rotateX(Math.PI)); // mengarah ke atas
  const spot = beam('#ffe6a0', 1.1, 7); spot.material.uniforms.power.value = .07;

  const size = renderer.getSize(new THREE.Vector2());
  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(size.x, size.y, { type: THREE.HalfFloatType, samples: 2 }));
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(new UnrealBloomPass(size, .18, .3, 1.35));
  composer.addPass(new OutputPass());
  composer.addPass(new ShaderPass(Grade));

  let high = !(matchMedia('(pointer: coarse)').matches);
  try { const saved = localStorage.getItem('jk-gfx'); if (saved) high = saved === 'high'; } catch {}
  const button = document.getElementById('gfx');
  const apply = () => {
    water.material.transparent = high; water.material.opacity = high ? .52 : 1; water.material.needsUpdate = true; mirror.visible = high; search.forEach(b => b.visible = high);
    renderer.setPixelRatio(Math.min(devicePixelRatio, high ? 1.5 : 1));
    renderer.domElement.style.filter = high ? '' : 'saturate(1.12) contrast(1.05)';
    const sun = scene.children.find(light => light.isDirectionalLight);
    const resolution = high ? 2048 : 768;
    if (sun && sun.shadow.mapSize.x !== resolution) {
      sun.shadow.map?.dispose();
      sun.shadow.map = null;
      sun.shadow.mapSize.set(resolution, resolution);
    }
    composer.setPixelRatio(high ? renderer.getPixelRatio() : 1);
    composer.setSize(high ? innerWidth : 1, high ? innerHeight : 1);
    button.textContent = `✨ Grafis: ${high ? 'Tinggi' : 'Hemat'}`;
  };
  button.onclick = () => { high = !high; try { localStorage.setItem('jk-gfx', high ? 'high' : 'low'); } catch {} apply(); };
  addEventListener('resize', apply);
  apply();

  return (t, active) => {
    search.forEach((b, i) => { b.rotation.z = Math.sin(t / 2600 + i * 3) * .45; b.rotation.x = Math.cos(t / 3400 + i) * .25; });
    spot.visible = !!active;
    if (active) spot.position.set(active.x, active.y + 7, active.z);
    high ? composer.render() : renderer.render(scene, camera);
  };
}

