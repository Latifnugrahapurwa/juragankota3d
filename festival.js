// Diorama pekan budaya. Semua koordinat relatif terhadap pusat papan.
import * as T from 'three';

export function festival(scene, kit) {
  const {at,B,C,hip,add,M,rand} = kit;
  const paint = (color, emissive=0, power=0) => new T.MeshStandardMaterial({color,emissive,emissiveIntensity:power});
  const gold=paint(0xf2ad42,0xeb7f15,.24), lacquer=paint(0x992323), ink=paint(0x232139);
  const flame=paint(0xffdb8a,0xff992a,1.5), jade=paint(0x338865), blush=paint(0xfa8976);
  const sphere=new T.SphereGeometry(1,10,7);
  const oval=(m,x,y,z,w,h,d)=>add(sphere,m,x,y,z,0,0,0,w,h,d);
  // Pendopo dengan ukiran belah ketupat dan lis berlapis.
  at(0,8.65);
  B(6.4,.19,2.6,M.stone);
  B(6,.23,2.4,lacquer,0,.19);
  B(6.1,.06,2.48,gold,0,.4);
  for(let i=-9;i<=9;i++) add(new T.BoxGeometry(.12,.12,.05),gold,i*.3,.29,1.21,0,0,.785);
  for(const x of [-2.65,-2.21,2.21,2.65]) {
    C(.09,.12,2.46,lacquer,x,.46,.36,12);
    for(const y of [.48,.68,2.42,2.62]) C(.15,.15,.11,gold,x,y,.36,12);
  }
  for(let i=0;i<3;i++){
    const w=7-i*1.7,d=3.1-i*.74,y=2.75+i*.58;
    hip(w,d,.11,.97,gold,y);
    hip(w,d,.57,.63,ink,y+.1);
    for(const sign of [-1,1]) {
      add(new T.BoxGeometry(.72,.09,.12),gold,sign*(w/2-.06),y+.19,d/2,0,0,sign*.48);
      oval(gold,sign*(w/2+.24),y+.36,d/2,.08,.17,.08);
    }
  }
  C(.02,.15,.55,gold,0,4.5,0,8);
  B(4.36,2.18,.1,ink,0,.49,.2);
  // Kelir bercahaya dan dua figur kulit bergaya, digambar sebagai potongan terpisah.
  function panel(w,h,x,y,z,draw) {
    const c=document.createElement('canvas');c.width=768;c.height=768;
    draw(c.getContext('2d'));
    const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
    const plane=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,side:T.DoubleSide,toneMapped:false,depthWrite:false}));
    plane.renderOrder=z>8.94 ? 3 : 2;plane.position.set(x,y,z);scene.add(plane);return plane;
  }
  panel(4.19,2.03,0,1.59,8.92,g=>{
    const glow=g.createRadialGradient(384,400,12,384,400,490);
    glow.addColorStop(0,'#fff7cb');glow.addColorStop(1,'#ee9341');
    g.fillStyle=glow;g.fillRect(0,0,768,768);
    g.strokeStyle='#9e401d';g.lineWidth=7;g.strokeRect(11,16,746,736);
    for(let i=0;i<24;i++)g.strokeRect(20+i*30,40,16,22);
    g.fillStyle='#ba5c27';g.fill(new Path2D('M384 128 Q475 407 448 572 L384 684 L320 572 Q293 407 384 128'));
    g.strokeStyle='#ffdb79';g.beginPath();g.moveTo(384,239);g.lineTo(384,630);g.stroke();
    for(let i=0;i<5;i++) for(const s of [-1,1]){
      g.beginPath();g.moveTo(384,395+i*51);g.lineTo(384+s*(22+i*6),322+i*52);g.stroke();
    }
  });
  const figures=[-1,1].map(sign=>panel(1.58,1.89,sign*1.03,1.56,8.97,g=>{
    if(sign===1){g.translate(768,0);g.scale(-1,1)}
    const path=(d,color='#30151b')=>{g.fillStyle=color;g.fill(new Path2D(d))};
    path('M271 749 L282 609 L198 600 Q284 525 315 425 L267 310 L299 254 Q157 300 152 168 Q137 36 338 77 L399 20 L407 93 L472 59 L459 127 L511 161 L633 250 L501 209 L488 248 L427 233 L381 210 L345 274 Q420 363 371 429 L434 600 L363 612 L401 730 L475 744 L352 750 L313 617 L298 749Z');
    path('M292 288 Q152 337 102 483 L209 566 L251 546 L150 469 L324 331 M352 302 L487 467 L637 347 L642 308 L678 345 L480 514 L330 366');
    path('M278 157 Q207 196 227 111 Q146 174 252 228 L404 107 L328 126 L362 77Z M260 558 L327 445 L386 568Z M416 161 L473 179 L431 184Z M272 299 L363 273 L376 302 L296 342Z','#d59137');
    for(const [x,y] of [[305,323],[486,487],[127,476],[336,400],[334,521]]){g.beginPath();g.arc(x,y,12,0,7);g.fillStyle='#f4c567';g.fill()}
    g.fillStyle='#4a2421';g.fillRect(315,594,5,174);g.fillRect(641,353,4,415);
  }));
  // Gong gantung dan bilah keris dekoratif di dua panggung.
  for(const sign of [-1,1]){
    at(sign*5.6,8.5,-sign*.24);
    C(1.38,1.55,.24,ink,0,0,0,8); C(1.39,1.39,.08,gold,0,.24,0,8);
    for(const x of [-1.04,1.04]) {
      B(.17,2.74,.2,lacquer,x,.32);
      for(const y of [.36,.69,2.67,2.99]) B(.27,.09,.27,gold,x,y);
    }
    B(2.76,.16,.28,lacquer,0,2.98); B(2.88,.08,.31,gold,0,3.14);
    if(sign<0){
      for(const x of [-.38,.38]) B(.04,.6,.04,gold,x,2.38);
      for(const [r,z,m] of [[.92,0,gold],[.85,.1,ink],[.66,.16,M.gold],[.57,.21,ink]])
        add(new T.CylinderGeometry(r,r,.15,40),m,0,1.57,z,0,Math.PI/2);
      oval(gold,0,1.57,.31,.26,.26,.22);
    }else{
      const blade=new T.Shape();
      blade.moveTo(-.36,.91);blade.lineTo(.39,.91);
      blade.bezierCurveTo(-.22,1.17,.49,1.39,.12,1.76);
      blade.bezierCurveTo(-.13,2.02,.32,2.15,0,2.85);
      blade.bezierCurveTo(.09,2.24,-.36,2.08,-.09,1.7);
      blade.bezierCurveTo(.20,1.35,-.42,1.23,-.36,.91);
      add(new T.ExtrudeGeometry(blade,{depth:.05,bevelSize:.03,bevelThickness:.04,bevelSegments:2}),paint(0xb9c8cf));
      const spine=new T.CatmullRomCurve3([[0,.94],[-.065,1.2],[.115,1.49],[.01,1.76],[-.088,1.98],[.036,2.32],[.025,2.65]].map(([x,y])=>new T.Vector3(x,y,.1)));
      add(new T.TubeGeometry(spine,32,.018,6,false),gold);
      B(.96,.1,.22,gold,0,.83);C(.1,.14,.46,M.wood,0,.37);oval(gold,0,.45,0,.25,.12,.15);
    }
  }
  // Taman, bunga dan lampion pada kabel melengkung.
  at(0,0);
  for(const sign of [-1,1]){
    for(const z of [-7,-3,1,5,9]){
      const x=sign*10.65;
      B(1.25,.23,3.7,M.wood,x,0,z);
      for(let i=0;i<9;i++){
        const xx=x+rand()-.5,zz=z+rand()*3.4-1.7;
        C(.014,.015,.44,jade,xx,.22,zz,6);
        for(let j=0;j<5;j++)oval(i%2?blush:gold,xx+.063*Math.cos(j*1.257),.65,zz+.063*Math.sin(j*1.257),.06,.047,.062);
      }
    }
    for(let k=0;k<=3;k++){
      const z=-9+k*6,x=sign*9.68;
      C(.04,.075,3.4,M.wood,x,0,z,8);
      if(k===3)continue;
      for(let i=0;i<10;i++){
        const h=n=>3.4-.65*Math.sin(n*Math.PI/10);
        add(new T.BoxGeometry(.024,.024,.65),ink,x,(h(i)+h(i+1))/2,z+.6*i+.3,0,-Math.atan2(h(i+1)-h(i),.6));
        if(i%2===1){
          oval(flame,x,h(i)-.21,z+.6*i,.15,.22,.15);
          C(.08,.08,.13,lacquer,x,h(i)-.54,z+.6*i,8);
        }
      }
    }
  }
  // Daun teratai dan riak air dalam satu instanced mesh.
  for(let i=0;i<26;i++){
    const x=(i%2?1:-1)*(2.7+rand()*1.4), z=(rand()-.5)*7.8;
    C(.24,.22,.025,jade,x,.12,z,12);
    if(i%3===0)for(let j=0;j<6;j++)oval(blush,x+.1*Math.sin(j*1.047),.22,z+.1*Math.cos(j*1.047),.065,.12,.065);
  }
  const rings=new T.InstancedMesh(new T.RingGeometry(.965,1,32),new T.MeshBasicMaterial({color:0x9ee9d9,transparent:true,opacity:.47,depthWrite:false}),14);
  scene.add(rings);rings.frustumCulled=false;
  const part=new T.Object3D();
  return t=>{
    const s=t*.001;
    figures.forEach((fig,i)=>{
      fig.rotation.z=.09*Math.sin(2*s+i*2);
      fig.position.x=(i?1:-1)*(1.03+.14*Math.cos(1.5*s+i));
      fig.position.y=1.56+.045*Math.sin(3*s+i);
    });
    for(let i=0;i<14;i++){
      const a=i*2.4,r=2.7+.55*Math.sin(i*13);
      part.position.set(r*Math.cos(a),.128,r*Math.sin(a));
      part.rotation.x=-Math.PI/2;
      part.scale.setScalar(.05+.7*((i*.38+s*.38)%1));
      part.updateMatrix();rings.setMatrixAt(i,part.matrix);
    }
    rings.instanceMatrix.needsUpdate=true;
  };
}
