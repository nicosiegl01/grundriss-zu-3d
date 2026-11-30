{
// ---------- Grundmaße (alles in Fuß, wie im Plan; Szene wird auf Meter skaliert) ----------
const FT=0.3048, W=51.98, D=30, WH=8.5, E=0.65, I=0.4;
const canvas=document.getElementById('c');
let renderer;try{renderer=new THREE.WebGLRenderer({canvas,antialias:true});}catch(e){document.getElementById('err').style.display='grid';throw e;}
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputEncoding=THREE.sRGBEncoding;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(42,1,0.1,400);
const controls=new THREE.OrbitControls(camera,canvas);
controls.enableDamping=true;controls.maxPolarAngle=1.48;controls.minDistance=2;controls.maxDistance=60;

const hemi=new THREE.HemisphereLight('#eaf4ff','#6d7f5a',0.75);scene.add(hemi);
const sun=new THREE.DirectionalLight('#fff3df',1.15);sun.position.set(-10,18,12);sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-16,right:16,top:16,bottom:-16,near:1,far:60});
sun.shadow.bias=-0.0004;sun.shadow.normalBias=0.03;scene.add(sun);

const R=new THREE.Group();R.scale.setScalar(FT);R.position.set(-W/2*FT,0,-(D/2+3)*FT);scene.add(R);

// ---------- Helfer ----------
const MC={};
function M(c,o={}){const k=c+JSON.stringify(o);if(MC[k])return MC[k];
  const m=new THREE.MeshStandardMaterial({color:c,roughness:o.r??0.8,metalness:o.m??0,transparent:!!o.t,opacity:o.t??1,map:o.map||null});
  if(o.e){m.emissive=new THREE.Color(o.e);m.emissiveIntensity=0;}
  if(o.t)m.depthWrite=false;return MC[k]=m;}
function G(x,z,r=0,p=R){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=r;p.add(g);return g;}
function B(p,w,h,d,x,y,z,c,o={}){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),c.isMaterial?c:M(c,o));m.position.set(x,y+h/2,z);m.castShadow=o.cs!==false;m.receiveShadow=true;p.add(m);return m;}
function C(p,r1,r2,h,x,y,z,c,o={}){const m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,o.seg||20),c.isMaterial?c:M(c,o));m.position.set(x,y+h/2,z);m.castShadow=o.cs!==false;m.receiveShadow=true;p.add(m);return m;}
function S(p,r,x,y,z,c,sy=1){const m=new THREE.Mesh(new THREE.SphereGeometry(r,18,14),M(c));m.position.set(x,y,z);m.scale.y=sy;m.castShadow=true;p.add(m);return m;}

// Canvas-Texturen für Böden
function tex(draw,s=512){const cv=document.createElement('canvas');cv.width=cv.height=s;draw(cv.getContext('2d'),s);const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return t;}
let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const woodT=tex((g,s)=>{const rows=8,h=s/rows;for(let r=0;r<rows;r++){let x=-rnd()*s;while(x<s){const L=s*(0.45+rnd()*0.5),l=58+rnd()*12;g.fillStyle=`hsl(30,${38+rnd()*10}%,${l}%)`;g.fillRect(x,r*h,L,h);g.fillStyle='rgba(80,50,30,.08)';for(let i=0;i<6;i++)g.fillRect(x,r*h+rnd()*h,L,1);g.fillStyle='rgba(60,40,25,.35)';g.fillRect(x,r*h,2,h);x+=L;}g.fillRect(0,r*h,s,1.5);}});
const tileT=c=>tex((g,s)=>{g.fillStyle=c;g.fillRect(0,0,s,s);for(let i=0;i<4;i++)for(let j=0;j<4;j++){g.fillStyle=`rgba(0,0,0,${rnd()*0.05})`;g.fillRect(i*s/4,j*s/4,s/4,s/4);}g.fillStyle='rgba(0,0,0,.18)';for(let i=0;i<=4;i++){g.fillRect(i*s/4-1,0,2,s);g.fillRect(0,i*s/4-1,s,2);}},256);
const T={wood:[woodT,8],tile:[tileT('#e6e3dd'),6],tileK:[tileT('#d5d2cb'),5],tileG:[tileT('#c9ccc9'),6]};
function floor(kind,x1,z1,x2,z2,y=0.01){const[t0,rep]=T[kind];const t=t0.clone();t.needsUpdate=true;t.repeat.set((x2-x1)/rep,(z2-z1)/rep);
  const m=new THREE.Mesh(new THREE.PlaneGeometry(x2-x1,z2-z1),new THREE.MeshStandardMaterial({map:t,roughness:kind==='wood'?0.6:0.35}));
  m.rotation.x=-Math.PI/2;m.position.set((x1+x2)/2,y,(z1+z2)/2);m.receiveShadow=true;R.add(m);}

// ---------- Gelände ----------
const ground=new THREE.Mesh(new THREE.PlaneGeometry(600,600),M('#8db46a',{r:1}));ground.rotation.x=-Math.PI/2;ground.position.y=-0.6;ground.receiveShadow=true;R.add(ground);
B(R,W+1,0.6,D+1,W/2,-0.6,D/2,'#9a9a94');
for(let i=0;i<7;i++)B(R,3.2,0.08,1.6,26,-0.6,40+i*2.3,'#cfc8ba',{cs:false});
function tree(x,z,s=1){const g=G(x,z);C(g,0.5*s,0.7*s,5*s,0,-0.6,0,'#6e5138');S(g,3.4*s,0,6.2*s,0,'#5f8f45');S(g,2.6*s,1.4*s,8*s,0.6*s,'#6fa04f');}
[[-9,-6,1.2],[61,-5,1],[-8,34,1],[63,36,1.3],[4,48,0.9],[50,47,1.1],[28,-13,1.1],[-12,15,1]].forEach(a=>tree(...a));
[[2,32],[5.5,32.4],[9,32],[42.5,32],[46,32.4],[49.5,32]].forEach(([x,z])=>S(R,1.3,x,0.2,z,'#4f7d3c',0.8));

// ---------- Böden ----------
[['wood',0,0,12.75,13.36],['wood',0,13.36,4.67,22.09],['wood',4.67,13.36,12.75,22.09],['tile',0,22.09,12.75,30],
 ['wood',12.75,0,32.31,30],['tile',32.31,0,39.23,8.73],['tile',32.31,8.73,35,17.47],['wood',35,8.73,39.23,21.78],['wood',32.31,17.47,35,21.78],
 ['tileG',32.31,21.78,39.23,30],['wood',39.23,0,W,15.1],['wood',39.23,15.1,W,30]].forEach(f=>floor(...f));
floor('tileK',12.75,16.95,21.5,30,0.02);

// ---------- Wände mit Fenster- und Türöffnungen ----------
const win=(a,b,lo=3,hi=7)=>({a,b,lo,hi,glass:true}), door=(a,b,hi=7)=>({a,b,lo:0,hi});
const walls=[
 [0,0,W,0,E,[win(17.5,23.5,0,7.2),win(34.6,37,4.5,6.8)]],
 [0,D,W,D,E,[win(4.5,7.5,4,7),win(15,18.5,3.7,7),door(24.5,27.5),win(28.6,31.4),win(40.5,43.5)]],
 [0,0,0,D,E,[win(3.5,8.5)]],
 [W,0,W,D,E,[win(4.5,9.5),win(17.4,21.4)]],
 [12.75,0,12.75,D,I,[door(9.5,12.5)]],
 [4.67,13.36,12.75,13.36,I,[]],
 [4.67,13.36,4.67,22.09,I,[door(15.5,18)]],
 [0,22.09,12.75,22.09,I,[door(1.2,3.8)]],
 [32.31,0,32.31,D,I,[door(17.7,21.6,7.5)]],
 [32.31,8.73,39.23,8.73,I,[door(35.8,38.4)]],
 [35,8.73,35,17.47,I,[door(12,14.6)]],
 [32.31,17.47,35,17.47,I,[]],
 [32.31,21.78,39.23,21.78,I,[door(33.2,35.8)]],
 [39.23,0,39.23,D,I,[door(10.8,13.6),door(17.8,20.6)]],
 [39.23,14.59,44.16,14.59,I,[]],[44.16,14.59,44.16,15.62,I,[]],[44.16,15.62,W,15.62,I,[]],
 [12.75,16.95,14.3,16.95,I,[]],
];
const wallG=new THREE.Group();R.add(wallG);let wallH=WH;
const wallM=M('#f5f2ec',{r:0.9}),capM=M('#3b3f3d'),glassM=M('#bfe3f2',{t:0.28,r:0.05,m:0.1}),sillM=M('#ffffff');
function buildWalls(){
  while(wallG.children.length){const c=wallG.children.pop();c.geometry.dispose();}
  const H=wallH;
  for(const[x1,z1,x2,z2,t,ops]of walls){
    const hz=z1===z2,L1=hz?x1:z1,L2=hz?x2:z2;
    const seg=(a,b,y0,y1,mat=wallM,th=t)=>{if(y1-y0<=0.01)return;const aa=a===L1?a-t/2:a,bb=b===L2?b+t/2:b,len=bb-aa,c=(aa+bb)/2;
      const m=hz?B(wallG,len,y1-y0,th,c,y0,z1,mat):B(wallG,th,y1-y0,len,x1,y0,c,mat);if(mat===glassM)m.castShadow=false;
      if(y1===H&&mat===wallM)hz?B(wallG,len,0.06,th+0.02,c,H,z1,capM,{cs:false}):B(wallG,th+0.02,0.06,len,x1,H,c,capM,{cs:false});};
    let cur=L1;
    for(const o of[...ops].sort((p,q)=>p.a-q.a)){
      seg(cur,o.a,0,H);
      if(o.lo>0){seg(o.a,o.b,0,Math.min(o.lo,H));if(o.lo<H)seg(o.a,o.b,o.lo,o.lo+0.08,sillM,t+0.25);}
      if(o.hi<H)seg(o.a,o.b,o.hi,H);
      if(o.glass&&o.lo<H)seg(o.a,o.b,o.lo,Math.min(o.hi,H),glassM,0.08);
      cur=o.b;}
    seg(cur,L2,0,H);
  }
  doorG.visible=H>7;
}
// Türblätter
const doorG=new THREE.Group();R.add(doorG);
function leaf(hx,hz,dx,dz,w,c='#ffffff'){const g=G(hx,hz,Math.atan2(-dz,dx),doorG);B(g,w,6.9,0.14,w/2,0,0,c);C(g,0.06,0.06,0.25,w-0.3,3.4,0.15,'#888',{m:0.8,r:0.3,seg:8});}
leaf(12.55,12.5,-1,-0.2,3);leaf(4.87,18,1,-0.15,2.5);leaf(38.4,8.53,-0.15,-1,2.6);leaf(35.2,14.6,1,-0.12,2.6);
leaf(33.2,21.98,0.15,1,2.6);leaf(39.43,13.6,1,-0.1,2.8);leaf(39.43,17.8,1,0.1,2.8);leaf(24.5,29.6,0.25,-1,3,'#2f4a43');
B(doorG,2.7,6.9,0.12,5.3,0,22.4,'#e8e2d6');// Schiebetür Hauptbad
// Terrassentür-Sprossen
for(const x of[17.5,20.5,23.5])B(R,0.18,7.2,0.7,x,0,0,'#ffffff');B(R,6.2,0.18,0.7,20.5,7.1,0,'#ffffff');

// ---------- Möbel ----------
const lampPts=[],shadeM=M('#f6ead2',{e:'#ffcf80'});
function lampTop(g,x,y,z){C(g,0.25,0.3,0.12,x,y,z,'#333');C(g,0.04,0.04,0.7,x,y+0.1,z,'#333');C(g,0.32,0.5,0.6,x,y+0.7,z,shadeM);}
function floorLamp(x,z){const g=G(x,z);C(g,0.5,0.55,0.12,0,0,0,'#333');C(g,0.05,0.05,5,0,0.1,0,'#333',{m:0.6});C(g,0.6,0.9,1,0,5,0,shadeM);}
function bed(x,z,r,w,l,bl){const g=G(x,z,r),wd='#6b4a33';
  B(g,w+0.3,1.1,l+0.2,0,0,0,wd);B(g,w,0.8,l-0.1,0,1.1,0.05,'#f4f1ea');B(g,w+0.08,0.24,l*0.62,0,1.72,l*0.19,bl);
  B(g,w+0.08,0.26,0.7,0,1.75,l*0.19-l*0.31+0.35,'#f4f1ea');
  B(g,w+0.3,3.6,0.3,0,0,-l/2-0.05,wd);const pw=(w-0.7)/2;
  for(const s of[-1,1]){B(g,pw,0.45,1.2,s*(pw/2+0.15),1.9,-l/2+0.9,'#ffffff');const nx=s*(w/2+1.15);B(g,1.6,1.9,1.4,nx,0,-l/2+0.75,'#b98a5e');lampTop(g,nx,1.9,-l/2+0.75);}
  return g;}
function rug(x,z,w,d,c){B(R,w,0.04,d,x,0.02,z,c,{cs:false});}
function sofa(x,z,r,w,c,ac){const g=G(x,z,r);B(g,w,1.3,3,0,0,0,c);B(g,w,1.5,0.7,0,1.3,-1.15,c);B(g,0.6,0.8,3,-w/2+0.3,1.3,0,c);B(g,0.6,0.8,3,w/2-0.3,1.3,0,c);
  const n=Math.max(1,Math.round((w-1.2)/2.4)),cw=(w-1.2)/n;for(let i=0;i<n;i++){B(g,cw-0.08,0.35,2.2,-w/2+0.6+cw*(i+0.5),1.3,0.3,c);}
  if(ac&&w>4){B(g,1.3,1.1,0.35,-w/2+1.4,1.6,-0.6,ac);B(g,1.3,1.1,0.35,w/2-1.4,1.6,-0.6,ac);}return g;}
function table(x,z,r,w,d,h=2.5,top='#b98a5e',leg='#3a3a3a'){const g=G(x,z,r);B(g,w,0.15,d,0,h-0.15,0,top);for(const sx of[-1,1])for(const sz of[-1,1])B(g,0.15,h-0.15,0.15,sx*(w/2-0.3),0,sz*(d/2-0.3),leg);return g;}
function chair(x,z,r,c='#3d3d3d',seat='#d9cbb5'){const g=G(x,z,r);B(g,1.5,0.2,1.5,0,1.4,0,seat);for(const sx of[-1,1])for(const sz of[-1,1])B(g,0.1,1.4,0.1,sx*0.65,0,sz*0.65,c);B(g,1.5,1.5,0.12,0,1.6,-0.7,c);return g;}
function stool(x,z){const g=G(x,z);C(g,0.6,0.6,0.15,0,2.5,0,'#2f4a43');C(g,0.07,0.07,2.5,0,0,0,'#555',{m:0.7});C(g,0.45,0.45,0.05,0,0,0,'#555',{m:0.7});}
function plant(x,z,s=1){const g=G(x,z);C(g,0.55*s,0.4*s,1.2*s,0,0,0,'#d7cfc4');S(g,0.9*s,0,2*s,0,'#4f8a43');S(g,0.7*s,0.4*s,2.7*s,0.2*s,'#5f9a4f');S(g,0.6*s,-0.35*s,2.5*s,-0.2*s,'#467c3b');}
function wardrobe(x,z,r,w,h=7,d=2,c='#e9e4da'){const g=G(x,z,r);B(g,w,h,d,0,0,0,c);const n=Math.max(2,Math.round(w/2));for(let i=1;i<n;i++)B(g,0.04,h-0.3,0.04,-w/2+w*i/n,0.15,d/2,'#b9b2a5',{cs:false});
  for(let i=0;i<n;i++)B(g,0.06,0.9,0.08,-w/2+w*(i+0.5)/n+(i%2?-0.3:0.3),3.3,d/2+0.04,'#888',{m:0.7});return g;}
function shelf(x,z,r,w,h,d=1){const g=G(x,z,r);B(g,w,h,0.1,0,0,-d/2,'#b98a5e');for(const s of[-1,1])B(g,0.1,h,d,s*w/2,0,0,'#b98a5e');const n=Math.floor(h/1.3);
  for(let i=0;i<=n;i++){B(g,w,0.1,d,0,i*h/n-(i===n?0.1:0),0,'#b98a5e');if(i<n){let bx=-w/2+0.15;while(bx<w/2-0.5){const bw=0.15+rnd()*0.2,bh=0.7+rnd()*0.4;B(g,bw,bh,d*0.75,bx+bw/2,i*h/n+0.1,0,['#2f4a43','#c47a5a','#e2c290','#5d7fa3','#ddd','#8b5e3c'][Math.floor(rnd()*6)],{cs:false});bx+=bw+0.02;if(rnd()<0.12)bx+=0.5;}}}return g;}
function toilet(x,z,r){const g=G(x,z,r);B(g,1.5,1.3,0.6,0,0,-0.95,'#ffffff');C(g,0.5,0.4,1.3,0,0,0,'#ffffff',{r:0.3});C(g,0.55,0.55,0.08,0,1.3,0,'#f2f2f2',{r:0.3});return g;}
function vanity(x,z,r,w,basins=1){const g=G(x,z,r);B(g,w,2.6,1.8,0,0.3,0,'#7b5a3f');B(g,w+0.1,0.15,1.9,0,2.9,0,'#f1efe9',{r:0.3});
  for(let i=0;i<basins;i++){const bx=-w/2+w*(i+0.5)/basins;C(g,0.55,0.45,0.25,bx,3.05,0.1,'#ffffff',{r:0.2});C(g,0.04,0.04,0.6,bx,3.05,-0.6,'#aaa',{m:0.9,r:0.2});B(g,1.8,2.2,0.06,bx,4.2,-0.9,'#cfe1e8',{r:0.05,m:0.4});}return g;}
function tub(x,z,r,w,d){const g=G(x,z,r);B(g,w,1.8,d,0,0,0,'#ffffff',{r:0.3});B(g,w-0.5,0.02,d-0.5,0,1.8,0,'#d9ecf2',{r:0.1,cs:false});return g;}
function shower(x,z,r,w,d){const g=G(x,z,r);B(g,w,0.2,d,0,0,0,'#f0f0f0');B(g,w,7,0.05,0,0.2,d/2,glassM,{cs:false});B(g,0.05,7,d,-w/2,0.2,0,glassM,{cs:false});
  C(g,0.35,0.35,0.06,w/2-1,6.6,-d/2+0.6,'#999',{m:0.9,r:0.2});return g;}
function counter(x,z,r,w,c='#2f4a43'){const g=G(x,z,r);B(g,w,2.85,2,0,0.15,0,c);B(g,w,0.15,2,0,0,0.05,'#1f2b27');B(g,w+0.02,0.15,2.15,0,3,0.05,'#ece8e0',{r:0.3});
  const n=Math.max(1,Math.round(w/1.8));for(let i=0;i<n;i++)B(g,0.8,0.06,0.06,-w/2+w*(i+0.5)/n,2.6,1.02,'#bbb',{m:0.8});return g;}

// Hauptschlafzimmer
rug(6.6,5.6,9,7.5,'#d8c9b4');bed(6.6,4.1,0,5.5,7,'#c47a5a');
sofa(11,7.6,-Math.PI/2,2.8,'#8a9a8c');floorLamp(11.6,5.4);
wardrobe(7.8,12.6,Math.PI,4,3,1.3,'#b98a5e');plant(1.4,12.3,0.9);
// Ankleide
wardrobe(11.58,17.7,-Math.PI/2,8.2);wardrobe(7.6,14.53,0,5.2);
C(R,1,1,1.4,8,0,18.6,'#c47a5a');rug(8,18.6,4,3.5,'#efe5d6');B(R,1.8,6,0.1,6.6,0,21.8,'#cfe1e8',{r:0.05,m:0.4});
// Hauptbad
tub(3.35,28.35,0,5.4,2.4);shower(11,28.1,0,3.1,3.1);vanity(11.6,24.3,-Math.PI/2,3.6,2);toilet(7.6,23.3,0);
rug(3.4,26.3,3,1.6,'#a8c3cf');plant(1.1,23.2,0.7);
// Wohnbereich
rug(26.4,6.3,9.5,8,'#c9b9a2');sofa(21.8,6.3,Math.PI/2,8,'#8f9aa3','#c47a5a');table(26.3,6.3,Math.PI/2,4,2.2,1.4,'#7b5a3f');
B(R,1.4,1.8,6,31.25,0,6.3,'#7b5a3f');B(R,0.15,2.8,5,31.98,3.6,6.3,'#111',{r:0.3});
sofa(27.5,1.6,0.35,2.8,'#2f4a43');floorLamp(20.7,1.7);shelf(13.6,4,Math.PI/2,5,6,1);
plant(31.4,12.6,1.1);plant(13.7,14.6,1);plant(24,1.1,0.8);
// Essplatz
rug(27,17.5,8,6.5,'#ddd2c2');table(27,17.5,0,5.8,3.4);
for(const x of[25.5,28.5]){chair(x,15.4,0);chair(x,19.6,Math.PI);}
for(const x of[25.6,28.4]){C(R,0.02,0.02,1.4,x,6.9,17.5,'#333',{cs:false});C(R,0.25,0.6,0.5,x,6.4,17.5,'#2f2f2f',{cs:false});}
// Küche
counter(13.95,23.6,Math.PI/2,12.3);counter(17.9,28.65,Math.PI,6.2);
B(R,2.7,6.3,2.4,14.2,0,18.6,'#c5c9cc',{m:0.6,r:0.35});
B(R,2,0.06,2.4,13.95,3.15,23.6,'#222',{r:0.4});for(const [dx,dz] of[[-0.5,-0.6],[0.5,-0.6],[-0.5,0.6],[0.5,0.6]])C(R,0.3,0.3,0.03,13.95+dx,3.21,23.6+dz,'#555',{cs:false});
B(R,1.6,1.4,2.4,13.55,5.4,23.6,'#bbb',{m:0.7,r:0.3});
B(R,2.4,0.1,1.6,16.75,3.12,28.6,'#a6abae',{m:0.8,r:0.2});C(R,0.05,0.05,0.9,16.75,3.15,29.3,'#ccc',{m:0.9});
for(const z of[20.6,26.6])B(R,1.2,2.4,3.3,13.55,4.9,z,'#e9e4da');
counter(19,22.75,Math.PI/2,4.5,'#e9e4da');for(const z of[21.4,22.75,24.1])stool(21,z);
C(R,0.45,0.25,0.6,19,6.6,21.6,shadeM,{cs:false});C(R,0.45,0.25,0.6,19,6.6,23.9,shadeM,{cs:false});
plant(20.4,28.7,0.5);
B(R,3.4,0.04,2,26,0.02,28.6,'#8a7a66',{cs:false});
// Bad
shower(37.6,1.85,0,2.85,2.95);vanity(33.4,3,Math.PI/2,2.6);toilet(33.3,6.6,Math.PI/2);rug(36,5.5,2.6,1.6,'#a8c3cf');
// WC
toilet(33.65,9.95,0);vanity(33.25,15.8,Math.PI/2,1.4);
// Flur
rug(37.1,15.3,2.6,9,'#7f8f86');plant(38.4,9.7,0.7);
// Technik
for(const[x,c]of[[34.2,'#f4f4f4'],[36.9,'#f4f4f4']]){const g=G(x,28.55,Math.PI);B(g,2.4,2.9,2.2,0,0,0,c);C(g,0.75,0.75,0.08,0,1.5,1.12,'#9fb4bd',{r:0.1,cs:false}).rotation.x=Math.PI/2;B(g,2.4,0.4,0.05,0,2.4,1.12,'#ddd',{cs:false});}
C(R,0.95,0.95,5.5,38.1,0,23,'#e8e8e8',{r:0.4});B(R,2.2,2.6,1.2,33.3,4.5,22.6,'#d4d6d8');shelf(33,25.8,Math.PI/2,3.2,6,1.1);
// Schlafzimmer 2
rug(46,5.6,8.5,7,'#cfd8e0');bed(46,3.9,0,5,6.8,'#5d7fa3');wardrobe(40.5,4,Math.PI/2,5.5);
table(50.7,12,-Math.PI/2,4,1.9,2.5,'#e9e4da','#e9e4da');chair(49.4,12,Math.PI/2,'#3d3d3d','#5d7fa3');plant(50.8,1.2,0.8);
// Schlafzimmer 3
rug(47.4,24.4,7.5,7,'#e2d8c3');bed(47.4,26.15,Math.PI,4.5,6.7,'#7f9f7c');wardrobe(47.6,16.82,0,5.2);
table(42,28.65,Math.PI,3.6,1.9,2.5,'#e9e4da','#e9e4da');chair(42,27.2,0,'#3d3d3d','#7f9f7c');
shelf(39.95,24.5,Math.PI/2,4,6,1);S(R,1.3,43.3,0.8,22.4,'#e2c290',0.6);floorLamp(51,22.6);

// Veranda
B(R,26.5,0.5,6.6,26,-0.6,33.65,'#a57a52');for(let z=30.5;z<37;z+=0.55)B(R,26.5,0.02,0.04,26,-0.1,z,'#8a6343',{cs:false});
B(R,4,0.25,2,26,-0.6,37.9,'#a57a52');
for(const x of[13.2,20.5,31.5,38.8])B(R,0.5,8.3,0.5,x,-0.1,36.6,'#f5f2ec');B(R,26.5,0.6,0.6,26,8.2,36.6,'#f5f2ec');
for(const x of[16.5,20.5])sofa(x,33,0.15*(x<18?1:-1),2.6,'#e9e4da');table(18.5,33.6,0,1.4,1.4,1.5,'#7b5a3f');
plant(23.2,36.2,0.9);plant(28.8,36.2,0.9);B(R,3,0.04,1.8,26,-0.08,31.6,'#6d5e4d',{cs:false});

// Raumlichter (Nacht)
const rooms=[
 {n:'Hauptschlafzimmer',a:187.68,x:6.4,z:8.5,r:[0,0,12.75,22.09]},
 {n:'Ankleide',a:61.63,x:8.4,z:19.8,r:[4.67,13.36,12.75,22.09]},
 {n:'Hauptbad',a:87.57,x:6.4,z:25.8,r:[0,22.09,12.75,30]},
 {n:'Wohnen & Essen',a:453.56,x:25.5,z:11,r:[12.75,0,32.31,30]},
 {n:'Küche',a:106.78,x:16.8,z:25.5,r:[12.75,16.95,21.5,30]},
 {n:'Bad',a:63.99,x:35.8,z:4.6,r:[32.31,0,39.23,8.73]},
 {n:'WC',a:18.41,x:33.7,z:13,r:[32.31,8.73,35,17.47]},
 {n:'Flur',a:43.24,x:37,z:19.8,r:[32.31,8.73,39.23,21.78]},
 {n:'Technik',a:46.53,x:35.8,z:25.2,r:[32.31,21.78,39.23,30]},
 {n:'Schlafzimmer 2',a:180.62,x:45.6,z:10.5,r:[39.23,0,W,14.59]},
 {n:'Schlafzimmer 3',a:160.99,x:46,z:20.5,r:[39.23,15.62,W,30]},
];
const nightLights=rooms.map(rm=>{const l=new THREE.PointLight('#ffc47e',0,(Math.max(rm.r[2]-rm.r[0],rm.r[3]-rm.r[1])*FT)*1.3+3,1.6);
  l.position.set((rm.r[0]+rm.r[2])/2,7,(rm.r[1]+rm.r[3])/2);R.add(l);return l;});
const porchL=new THREE.PointLight('#ffc47e',0,8,1.6);porchL.position.set(26,7,34);R.add(porchL);nightLights.push(porchL);

buildWalls();

// ---------- UI ----------
const fmt=a=>(a*0.092903).toLocaleString('de-DE',{minimumFractionDigits:1,maximumFractionDigits:1});
const lblBox=document.getElementById('labels');
rooms.forEach(rm=>{const d=document.createElement('div');d.className='lbl';d.innerHTML=`${rm.n}<span>${fmt(rm.a)} m²</span>`;lblBox.appendChild(d);rm.el=d;rm.p=new THREE.Vector3();});
const wp=(x,y,z)=>R.localToWorld(new THREE.Vector3(x,y,z));
R.updateMatrixWorld(true);rooms.forEach(rm=>rm.p.copy(wp(rm.x,3,rm.z)));

let fly=null;
function flyTo(p,t){fly={p0:camera.position.clone(),t0:controls.target.clone(),p1:p,t1:t,s:performance.now()};}
const zoom=()=>{const r=innerWidth/innerHeight;return r<0.8?2.1:r<1.3?1.35:1;};
const views={over:()=>[new THREE.Vector3(9,13.5,17).multiplyScalar(zoom()),new THREE.Vector3(0,0,0.6)],top:()=>[new THREE.Vector3(0,24*zoom(),1.2),new THREE.Vector3(0,0,1.1)]};
const roomBox=document.getElementById('rooms');
const all=[];
function press(btn){all.forEach(b=>b.setAttribute('aria-pressed',b===btn));}
rooms.forEach(rm=>{const b=document.createElement('button');b.innerHTML=`${rm.n}<small>${fmt(rm.a)} m²</small>`;roomBox.appendChild(b);all.push(b);
  b.onclick=()=>{const[x1,z1,x2,z2]=rm.r,c=wp((x1+x2)/2,0,(z1+z2)/2),s=Math.max(x2-x1,z2-z1)*FT;
    flyTo(c.clone().add(new THREE.Vector3(s*0.35,s*1.15+3.2,s*0.75+2.2)),c);press(b);};});
const bOver=document.getElementById('bOver'),bTop=document.getElementById('bTop');all.push(bOver,bTop);
bOver.onclick=()=>{flyTo(...views.over());press(bOver);};
bTop.onclick=()=>{flyTo(...views.top());press(bTop);};
const tog=(id,f)=>{const b=document.getElementById(id);b.onclick=()=>{const v=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',v);f(v);};};
tog('bWall',v=>{wallH=v?3:WH;buildWalls();});
let labelsOn=true;tog('bLbl',v=>{labelsOn=v;lblBox.hidden=!v;});
function setNight(n){scene.background=new THREE.Color(n?'#0d1422':'#cfe2ec');scene.fog=new THREE.Fog(n?'#0d1422':'#cfe2ec',45,120);
  hemi.intensity=n?0.07:0.75;sun.intensity=n?0.12:1.15;sun.color.set(n?'#9db4ff':'#fff3df');
  nightLights.forEach(l=>l.intensity=n?1.3:0);shadeM.emissiveIntensity=n?1.4:0;glassM.color.set(n?'#ffd28a':'#bfe3f2');}
tog('bNight',setNight);setNight(false);

camera.position.copy(views.over()[0]);controls.target.copy(views.over()[1]);

function resize(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);camera.aspect=w/h;
  camera.updateProjectionMatrix();}
addEventListener('resize',resize);resize();
camera.position.copy(views.over()[0]);
controls.addEventListener('start',()=>{fly=null;});

// ---------- Rundgang (Kamerafahrt auf Augenhöhe) ----------
// Decke nur von unten sichtbar (einseitige Fläche), damit man beim Rundgang nicht in den Himmel schaut.
const ceil=new THREE.Mesh(new THREE.PlaneGeometry(W,D),new THREE.MeshLambertMaterial({color:'#ffffff',emissive:'#d8d4cc'}));ceil.rotation.x=Math.PI/2;ceil.position.set(W/2,WH-0.02,D/2);ceil.visible=false;R.add(ceil);
const EYE=5.2;
// [Kamera x,y,z], [Blickziel x,y,z], Dauer bis hierher (s), Untertitel
const K=[
 [[26,34,82],[26,0,15],0,'Willkommen'],
 [[26,12,52],[26,4,28],5,'Veranda & Eingang'],
 [[26,EYE,38],[26,4.5,28],4],
 [[26.3,EYE,31.6],[25.5,4,20],3],
 [[26.4,EYE,26],[24,4,8],3.2,'Wohnen & Essen'],
 [[30.9,EYE,18.5],[24,3,6],3.6],
 [[28.5,EYE,12],[21.8,2.6,6.3],3.4],
 [[24.3,EYE,13.5],[15,3.4,25],3.4,'Küche mit Kochinsel'],
 [[23,EYE,21.5],[14,3.4,24],3.2],
 [[21.8,EYE,14.5],[13,4.5,11],3.4],
 [[16,EYE,10.8],[6,3,5],3,'Hauptschlafzimmer'],
 [[10.6,EYE,10.4],[4,2.6,3.5],3],
 [[9.8,EYE,9.8],[1.5,3.4,6],3.2],
 [[16,EYE,10.6],[30,4.5,14],3.4,''],
 [[21.5,EYE,11.6],[30,4.5,16],2.8],
 [[29.2,EYE,13.8],[31,4.5,22],3],
 [[30,EYE,19.6],[40,4.5,19.6],2.4,'Flur, Bad & WC'],
 [[35.6,EYE,19.6],[37.2,4.5,8],2.6],
 [[37.4,EYE,12.2],[46,3,5],1.8,'Schlafzimmer 2'],
 [[42.3,EYE,12],[46.5,2.5,3],2.6],
 [[44.5,EYE,11.5],[49,3,6],2.6],
 [[37.3,EYE,15.8],[37.5,4.5,26],3.4,''],
 [[37.4,EYE,19.3],[47,3,26],1.8,'Schlafzimmer 3'],
 [[42.6,EYE,19.4],[47.5,2.5,26.5],2.6],
 [[44.8,EYE,20.6],[48,2.2,28],2.6],
 [[44.8,17,21.5],[40,0,18],4,''],
 [[64,34,62],[26,0,15],5,'Haus in 3D · ca. 145 m²'],
];
const V3=a=>new THREE.Vector3(...a);
const pc=new THREE.CatmullRomCurve3(K.map(k=>V3(k[0])),false,'centripetal'),tc=new THREE.CatmullRomCurve3(K.map(k=>V3(k[1])),false,'centripetal');
const kt=[];K.reduce((a,k,i)=>(kt[i]=a+k[2]),0);const TOUR_LEN=kt[kt.length-1];
const capEl=document.getElementById('caption'),bTour=document.getElementById('bTour');
let tour=null,lastCap='';
function tourAt(sec){
  sec=Math.max(0,Math.min(TOUR_LEN,sec));let i=1;while(i<kt.length-1&&kt[i]<sec)i++;
  const f=(sec-kt[i-1])/(kt[i]-kt[i-1]||1),e=f<.5?2*f*f:1-2*(1-f)*(1-f),u=(i-1+e)/(K.length-1);
  camera.position.copy(R.localToWorld(pc.getPoint(u)));controls.target.copy(R.localToWorld(tc.getPoint(u)));camera.lookAt(controls.target);
  let cap='';for(let j=0;j<K.length;j++){if(K[j][3]!==undefined&&kt[j]<=sec+1.2)cap=K[j][3];}
  if(cap!==lastCap){lastCap=cap;capEl.textContent=cap;capEl.hidden=!cap;}
}
function startTour(manual=false){fly=null;tour={s:performance.now(),manual};document.body.classList.add('touring');
  if(wallH!==WH){wallH=WH;buildWalls();document.getElementById('bWall').setAttribute('aria-pressed',false);}
  ceil.visible=true;controls.enabled=false;camera.fov=62;camera.updateProjectionMatrix();lblBox.hidden=true;bTour.textContent='Rundgang beenden';bTour.setAttribute('aria-pressed',true);}
function stopTour(){tour=null;document.body.classList.remove('touring');ceil.visible=false;controls.enabled=true;camera.fov=42;camera.updateProjectionMatrix();
  lblBox.hidden=!labelsOn;capEl.hidden=true;lastCap='';bTour.textContent='Rundgang starten';bTour.setAttribute('aria-pressed',false);flyTo(...views.over());}
bTour.onclick=()=>tour?stopTour():startTour();
// Für die Videoaufnahme: Zeit wird von außen Bild für Bild vorgegeben
window.tour={length:TOUR_LEN,start:()=>startTour(true),at:s=>{tourAt(s);renderer.render(scene,camera);}};

const v=new THREE.Vector3();
function loop(t){
  if(tour){if(!tour.manual){const sec=(t-tour.s)/1000;tourAt(sec);if(sec>TOUR_LEN+1.5)stopTour();}}
  else{
  if(fly){let k=Math.min(1,(t-fly.s)/1100);k=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;
    camera.position.lerpVectors(fly.p0,fly.p1,k);controls.target.lerpVectors(fly.t0,fly.t1,k);if(k>=1)fly=null;}
  controls.update();}
  if(!(tour&&tour.manual))renderer.render(scene,camera);
  if(labelsOn&&!tour){const w=innerWidth,h=innerHeight;for(const rm of rooms){v.copy(rm.p).project(camera);
    const ok=v.z<1&&Math.abs(v.x)<1.1&&Math.abs(v.y)<1.1;rm.el.hidden=!ok;if(ok)rm.el.style.transform=`translate(${(v.x+1)/2*w}px,${(1-v.y)/2*h}px) translate(-50%,-50%)`;}}
  requestAnimationFrame(loop);}
requestAnimationFrame(loop);
if(/[?&]rundgang\b/.test(location.search)||location.hash==='#rundgang')startTour();
}
