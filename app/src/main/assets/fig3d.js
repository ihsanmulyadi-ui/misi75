/* ============================================================
   Ilustrasi gerakan 3D — figur mainan (three.js, offline).
   Memakai titik sendi yang sama dengan ilustrasi 2D (FIG di
   figures.js) dan menambahkan kedalaman kiri/kanan, jadi semua
   gerakan otomatis punya versi 3D. Geser figur untuk memutar.
   ============================================================ */
(function(){
const W=288,H=144;                 // resolusi render (diperbesar ala pixel-art)
const SIDE_LYING=['sideplank','sideplankK'];
const C={shirt:0x4fa3e0,pants:0x33405e,skin:0xf1c08f,shoe:0x3a2a1c,hair:0x2b2118,floor:0x3d4566,mat:0x6b4fa0,
  wood:0x8a5a2b,woodD:0x6b4423,metal:0x7a8296,metalL:0xa7afc2,plate:0x5d6585,wall:0x4a5270,belt:0x2a2f45,water:0x3b7dd8,pillow:0xb07ad8,accent:0x4fa3e0};

let R=null,scene,cam,ok=null;
const V3=(x,y,z)=>new THREE.Vector3(x,y,z);
function init(){
  if(ok!==null)return ok;
  try{
    if(!window.THREE)throw 0;
    const cv=document.createElement('canvas');cv.width=W;cv.height=H;
    R=new THREE.WebGLRenderer({canvas:cv,antialias:false,alpha:false,preserveDrawingBuffer:true,powerPreference:'low-power'});
    R.setPixelRatio(1);R.setSize(W,H,false);R.setClearColor(0x1b1f2e);
    scene=new THREE.Scene();
    cam=new THREE.PerspectiveCamera(28,W/H,1,2000);
    scene.add(new THREE.HemisphereLight(0xfff4e0,0x303650,1.6));
    const d=new THREE.DirectionalLight(0xffffff,1.5);d.position.set(40,90,70);scene.add(d);
    build();ok=true;
  }catch(e){ok=false}
  return ok;
}

/* ---------- bahan & bentuk dasar ---------- */
const mats={};
const M=c=>mats[c]||(mats[c]=new THREE.MeshLambertMaterial({color:c}));
let CYL,SPH,BOX;
function mesh(geo,col){const m=new THREE.Mesh(geo,M(col));m.matrixAutoUpdate=false;return m}

/* letakkan silinder dari a ke b; rx = jari-jari ke samping, rz = jari-jari tebal, lat = arah samping */
const _y=V3(),_z=V3(),_x=V3(),_m=new THREE.Matrix4();
function seg(m,a,b,rx,rz,lat){
  _y.subVectors(b,a);const L=_y.length()||.001;_y.divideScalar(L);
  _z.copy(lat).addScaledVector(_y,-lat.dot(_y));
  if(_z.lengthSq()<1e-6)_z.set(1,0,0).addScaledVector(_y,-_y.x);
  _z.normalize();_x.crossVectors(_y,_z);
  _m.makeBasis(_x.multiplyScalar(rz),_y.multiplyScalar(L),_z.multiplyScalar(rx));
  _m.setPosition((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);
  m.matrix.copy(_m);m.matrixWorldNeedsUpdate=true;m.visible=true;
}
function ball(m,p,sx,sy,sz){m.matrix.makeScale(sx,sy===undefined?sx:sy,sz===undefined?sx:sz).setPosition(p.x,p.y,p.z);m.matrixWorldNeedsUpdate=true;m.visible=true}

/* ---------- figur ---------- */
const F={};
function build(){
  CYL=new THREE.CylinderGeometry(1,1,1,10);SPH=new THREE.SphereGeometry(1,12,9);BOX=new THREE.BoxGeometry(1,1,1);
  const add=(k,geo,col)=>{F[k]=mesh(geo,col);scene.add(F[k])};
  add('hips',CYL,C.pants);add('belly',CYL,C.shirt);add('chest',SPH,C.shirt);add('pelvis',SPH,C.pants);
  add('neck',CYL,C.skin);add('head',SPH,C.skin);add('hair',SPH,C.hair);
  ['R','L'].forEach(s=>{
    add('sh'+s,SPH,C.shirt);add('ua'+s,CYL,C.shirt);add('el'+s,SPH,C.skin);add('fa'+s,CYL,C.skin);add('hd'+s,SPH,C.skin);
    add('th'+s,CYL,C.pants);add('kn'+s,SPH,C.pants);add('sn'+s,CYL,C.skin);add('ft'+s,SPH,C.shoe);
    add('dbBar'+s,CYL,C.metalL);add('dbA'+s,CYL,C.plate);add('dbB'+s,CYL,C.plate);
  });
  buildProps();
}

/* ---------- properti (lantai, kursi, dll.) dari kotak-kotak 2D ---------- */
const PROPS={};
const box=(g,x,y,w,h,z0,z1,col)=>{const m=mesh(BOX,col);m.matrix.makeScale(w,h,z1-z0).setPosition(x+w/2,90-(y+h/2),(z0+z1)/2);g.add(m);return m};
function buildProps(){
  const P=(k,fn)=>{const g=new THREE.Group();fn(g);g.visible=false;scene.add(g);PROPS[k]=g};
  P('floor',g=>{box(g,-200,92,500,3,-160,160,C.floor);box(g,20,91,120,1.2,-14,14,C.mat)});
  P('chair',g=>{box(g,44,65,24,4,-11,11,C.wood);[[46,-9],[46,7],[64,-9],[64,7]].forEach(([x,z])=>box(g,x,69,3,21,z,z+2,C.woodD));
    [-9,7].forEach(z=>box(g,43,38,3,27,z,z+2,C.woodD));box(g,43,38,2.5,12,-9,9,C.wood)});
  P('table',g=>{box(g,86,72,40,4,-18,18,C.wood);[[89,-16],[89,14],[120,-16],[120,14]].forEach(([x,z])=>box(g,x,76,3,14,z,z+2,C.woodD))});
  P('bench',g=>{box(g,44,72,50,5,-8,8,C.wood);[[48,-7],[48,5],[88,-7],[88,5]].forEach(([x,z])=>box(g,x,77,3,13,z,z+2,C.woodD))});
  P('post',g=>{[-9,7].forEach(z=>box(g,98,38,4,52,z,z+2,C.woodD));box(g,94,36,12,5,-11,11,C.wood);box(g,99,46,2,14,-9,9,C.wood)});
  P('step',g=>{box(g,86,80,40,10,-16,16,C.metal);box(g,86,79,40,1.5,-16,16,C.metalL)});
  P('wall',g=>box(g,102,0,8,90,-40,40,C.wall));
  P('tread',g=>{box(g,34,87,88,5,-11,11,C.belt);box(g,34,86.5,88,1,-9,9,C.plate);[-11,9].forEach(z=>box(g,116,46,3,41,z,z+2,C.metal));box(g,108,42,16,6,-12,12,C.accent)});
  P('water',g=>{const m=box(g,-60,54,260,42,-50,50,C.water);m.material=new THREE.MeshLambertMaterial({color:C.water,transparent:true,opacity:.35,depthWrite:false});m.renderOrder=2});
  P('pillow',g=>{const m=mesh(SPH,C.pillow);m.matrix.makeScale(10,4,8).setPosition(96,90-86,0);g.add(m)});
}

/* ---------- pose: titik 2D → 3D ---------- */
/* sudut pandang awal per gerakan (radian; negatif = dari belakang) */
const YAW={calf:-0.75,rowcs:-0.5,hipflex:0.9};
const DEPTH={hip:4.5,sh:7};
function pts(f,t){
  const A=f.A,B=f.B,o={};
  const g=(O,k)=>O[k]||(k==='m'?[(O.p[0]+O.n[0])/2,(O.p[1]+O.n[1])/2]:null);
  ['h','n','p','m','kR','aR','kL','aL','eR','wR','eL','wL'].forEach(k=>{
    const a=g(A,k);if(!a)return;const b=g(B,k)||a;
    o[k]=V3(a[0]+(b[0]-a[0])*t,90-(a[1]+(b[1]-a[1])*t),0);
  });
  return o;
}
function pose(id,t){
  const f=FIG[id];const q=pts(f,t);
  const sideLying=SIDE_LYING.includes(id);
  const lat=sideLying?V3(0,1,0):V3(0,0,1);
  const off=(s,d)=>sideLying?(s==='R'?0:d*1.6):(s==='R'?d:-d);
  const hip={},sh={};
  ['R','L'].forEach(s=>{
    hip[s]=q.p.clone().addScaledVector(lat,off(s,DEPTH.hip));
    sh[s]=q.n.clone().addScaledVector(lat,off(s,DEPTH.sh)).lerp(q.p,.06);
  });
  const mid=q.m;
  // badan
  seg(F.hips,q.p,mid,6.2,4.4,lat);
  seg(F.belly,mid,q.n,7.2,4.6,lat);
  const el=(m,p,w,t)=>sideLying?ball(m,p,t,w,t):ball(m,p,t,t,w);
  el(F.chest,q.n,7.2,4.6);el(F.pelvis,q.p,6.2,4.4);
  const hd=q.h,nk=q.n.clone().lerp(hd,.45);
  seg(F.neck,q.n,nk,2.4,2.4,lat);
  ball(F.head,hd,6);
  const crown=V3().subVectors(hd,q.n).normalize();
  ball(F.hair,hd.clone().addScaledVector(crown,1.6),5.6);
  // anggota badan
  ['R','L'].forEach(s=>{
    const e=q['e'+s].clone().addScaledVector(lat,off(s,DEPTH.sh)),w=q['w'+s].clone().addScaledVector(lat,off(s,DEPTH.sh));
    const k=q['k'+s].clone().addScaledVector(lat,off(s,DEPTH.hip)),a=q['a'+s].clone().addScaledVector(lat,off(s,DEPTH.hip));
    ball(F['sh'+s],sh[s],3);seg(F['ua'+s],sh[s],e,2.6,2.6,lat);ball(F['el'+s],e,2.2);
    seg(F['fa'+s],e,w,2.1,2.1,lat);ball(F['hd'+s],w,2.5);
    seg(F['th'+s],hip[s],k,3.3,3.3,lat);ball(F['kn'+s],k,3);seg(F['sn'+s],k,a,2.4,2.4,lat);
    // sepatu memanjang ke depan (+x) bila berdiri, ke atas bila kaki terangkat
    const shin=V3().subVectors(a,k).normalize(),fw=V3(1,0,0).addScaledVector(shin,-shin.x).normalize();
    const toe=a.clone().addScaledVector(fw,2.5);
    seg(F['ft'+s],a.clone().addScaledVector(fw,-1.5),toe,2.4,2.0,lat);
    // dumbel
    const has=f=>(FIG[id].db||'').includes(s);
    ['dbBar','dbA','dbB'].forEach(n=>F[n+s].visible=false);
    if(has()){
      let ax=id==='floorpress'?V3(0,0,1):id==='boxsquat'?V3(0,1,0):V3(1,0,0);
      const c=id==='boxsquat'?w.clone().lerp(q['w'+(s==='R'?'L':'R')].clone(),.5).setZ(0):w;
      seg(F['dbBar'+s],c.clone().addScaledVector(ax,-5),c.clone().addScaledVector(ax,5),.9,.9,lat);
      seg(F['dbA'+s],c.clone().addScaledVector(ax,-6.5),c.clone().addScaledVector(ax,-3.5),3.2,3.2,lat);
      seg(F['dbB'+s],c.clone().addScaledVector(ax,3.5),c.clone().addScaledVector(ax,6.5),3.2,3.2,lat);
    }
  });
  return q;
}

/* ---------- kamera: muat semua titik di layar ---------- */
const bboxCache={};
function bounds(id){
  if(bboxCache[id])return bboxCache[id];
  const f=FIG[id],mn=V3(1e9,1e9,1e9),mx=V3(-1e9,-1e9,-1e9);
  const grow=(x,y,r)=>{mn.min(V3(x-r,y-r,-12));mx.max(V3(x+r,y+r,12))};
  [f.A,f.B].forEach(O=>Object.keys(O).forEach(k=>{const v=O[k];if(Array.isArray(v))grow(v[0],90-v[1],k==='h'?7:4)}));
  const pr=f.props||[];
  if(pr.includes('chair'))grow(44,90-38,2);
  if(pr.includes('post'))grow(100,90-36,2);
  if(pr.includes('wall'))grow(104,90-8,2);
  if(pr.includes('table'))grow(126,90-72,2);
  if(pr.includes('step'))grow(126,90-80,2);
  if(pr.includes('tread')){grow(34,0,2);grow(122,90-42,2)}
  mn.y=Math.min(mn.y,-2);
  return bboxCache[id]={mn,mx,c:V3().addVectors(mn,mx).multiplyScalar(.5)};
}
function placeCam(id,yaw,pitch){
  const b=bounds(id),c=b.c;
  const dir=V3(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch));
  const fwd=dir.clone().negate(),right=V3().crossVectors(fwd,V3(0,1,0)).normalize(),up=V3().crossVectors(right,fwd);
  const tV=Math.tan(cam.fov*Math.PI/360),tH=tV*cam.aspect;let d=0;
  for(let i=0;i<8;i++){
    const p=V3(i&1?b.mx.x:b.mn.x,i&2?b.mx.y:b.mn.y,i&4?b.mx.z:b.mn.z).sub(c);
    const x=p.dot(right),y=p.dot(up),z=p.dot(dir);
    d=Math.max(d,z+Math.abs(x)/tH,z+Math.abs(y)/tV);
  }
  d*=1.06;
  cam.position.copy(c).addScaledVector(dir,d);cam.lookAt(c);
}

/* ---------- daftar penampil (setiap <canvas data-fig3d>) ---------- */
const views=new Set();
const io=('IntersectionObserver' in window)?new IntersectionObserver(es=>es.forEach(e=>{if(e.target._v)e.target._v.vis=e.isIntersecting})):null;
function register(cv){
  if(cv._v)return;
  cv.width=W;cv.height=H;
  const id0=cv.dataset.fig3d;
  cv._v={id:id0,yaw:YAW[id0]||0.62,pitch:0.3,vis:!io,ctx:cv.getContext('2d'),t0:performance.now()};
  views.add(cv);if(io)io.observe(cv);
  let sx=null,sy=0,y0=0;
  cv.addEventListener('pointerdown',e=>{sx=e.clientX;y0=cv._v.yaw;sy=e.clientY;try{cv.setPointerCapture(e.pointerId)}catch(_){} });
  cv.addEventListener('pointermove',e=>{if(sx===null)return;cv._v.yaw=y0-(e.clientX-sx)*0.012});
  const up=()=>sx=null;cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  cv.addEventListener('dblclick',()=>cv._v.yaw=YAW[id0]||0.62);
}
function scan(root){(root.querySelectorAll?root:document).querySelectorAll('canvas[data-fig3d]').forEach(register)}
/* siklus otomatis seperti ilustrasi 2D: diam di awal, bergerak, tahan, kembali */
function loopT(ms){
  const u=(ms%3200)/3200,e=x=>x<.5?2*x*x:1-2*(1-x)*(1-x);
  return u<.35?0:u<.5?e((u-.35)/.15):u<.85?1:1-e((u-.85)/.15);
}
let lastF=0;
function frame(now){
  requestAnimationFrame(frame);
  if(document.hidden||!views.size||now-lastF<33)return;lastF=now;
  views.forEach(cv=>{
    if(!cv.isConnected){views.delete(cv);if(io)io.unobserve(cv);return}
    const v=cv._v;if(!v.vis||!FIG[v.id])return;
    let t;
    if(cv.dataset.drive&&window.TIMER&&TIMER.isOpen())t=TIMER.poseT();
    else if(['tread','walkeasy','carry','swim'].includes(v.id))t=.5-.5*Math.cos(2*Math.PI*(now-v.t0)/(v.id==='swim'?1800:1200));
    else t=loopT(now-v.t0);
    Object.keys(PROPS).forEach(k=>PROPS[k].visible=(FIG[v.id].props||[]).includes(k));
    pose(v.id,t);placeCam(v.id,v.yaw,v.pitch);
    R.render(scene,cam);
    v.ctx.drawImage(R.domElement,0,0);
  });
}

/* HTML ilustrasi: 3D bila tersedia & dipilih, selain itu 2D */
window.figHTML=function(id,drive){
  if(!FIG[id])return'';
  const want=typeof S==='undefined'||!S||S.fig3d!==false;
  if(want&&init())return`<div class="f3w"><canvas class="fig3d" data-fig3d="${id}"${drive?' data-drive="1"':''}></canvas><span>⟲ geser</span></div>`;
  return figSVG(id);
};
window.FIG3D={available:()=>init(),scan};
new MutationObserver(ms=>{if(ok)ms.forEach(m=>m.addedNodes.forEach(n=>{if(n.nodeType===1){if(n.matches&&n.matches('canvas[data-fig3d]'))register(n);else scan(n)}}))}).observe(document.documentElement,{childList:true,subtree:true});
requestAnimationFrame(frame);
})();
