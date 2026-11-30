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
const T={wood:[woodT,8],tile:[tileT('#e6e3dd'),6],tileK:[tex((g,s)=>{g.fillStyle='#d9d5ce';g.fillRect(0,0,s,s);for(let i=0;i<500;i++){g.fillStyle=`rgba(${150+rnd()*60},${145+rnd()*60},${140+rnd()*60},.06)`;g.beginPath();g.arc(rnd()*s,rnd()*s,8+rnd()*40,0,7);g.fill();}g.fillStyle='rgba(0,0,0,.14)';for(const x of[0,s/2])g.fillRect(x-1,0,2,s);g.fillRect(0,-1,s,2);g.fillRect(0,s-1,s,2);},512),4],tileG:[tileT('#c9ccc9'),6]};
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
const glowMats=[];
// Küche (Detailmodell): Calacatta-Marmor, grifflose Fronten in Anthrazit, Eichenfurnier, Messing, Thermomix
{
const env=new THREE.PMREMGenerator(renderer).fromScene(new THREE.RoomEnvironment(),0.04).texture;
const KM=(o)=>new THREE.MeshPhysicalMaterial(Object.assign({envMap:env,envMapIntensity:0.7},o));
// Marmor-Textur: weißer Grund, feine graue und goldene Adern
const marbleT=tex((g,s)=>{g.fillStyle='#f3f1ed';g.fillRect(0,0,s,s);
  for(let i=0;i<900;i++){g.fillStyle=`rgba(${200+rnd()*30},${195+rnd()*30},${190+rnd()*30},.08)`;const r=10+rnd()*60;g.beginPath();g.arc(rnd()*s,rnd()*s,r,0,7);g.fill();}
  const vein=(w,a,c)=>{let x=rnd()*s,y=-20;g.strokeStyle=c;g.lineWidth=w;g.globalAlpha=a;g.beginPath();g.moveTo(x,y);
    while(y<s+20){x+=(rnd()-0.45)*38;y+=12+rnd()*22;g.lineTo(x,y);}g.stroke();g.globalAlpha=1;};
  for(let i=0;i<5;i++)vein(1+rnd()*2.5,0.5,'#9a958c');for(let i=0;i<3;i++)vein(1+rnd()*2,0.45,'#b89a68');for(let i=0;i<14;i++)vein(0.6,0.25,'#a9a49c');},1024);
const oakT=tex((g,s)=>{g.fillStyle='#b98f62';g.fillRect(0,0,s,s);
  for(let i=0;i<420;i++){let x=rnd()*s;g.strokeStyle=`rgba(${90+rnd()*40},${60+rnd()*25},${35},${0.05+rnd()*0.09})`;g.lineWidth=0.6+rnd()*1.4;g.beginPath();g.moveTo(x,0);
    for(let y=0;y<=s;y+=32){x+=(rnd()-0.5)*2.2;g.lineTo(x,y);}g.stroke();}
  for(let i=0;i<6;i++){const cx=rnd()*s,cy=rnd()*s;for(let r=4;r<40;r+=5){g.strokeStyle='rgba(110,75,40,.06)';g.beginPath();g.ellipse(cx,cy,r*0.35,r*2.2,0,0,7);g.stroke();}}},1024);
const marble=KM({map:marbleT,roughness:0.16,clearcoat:0.5,clearcoatRoughness:0.08});
const front=KM({color:'#1c1e20',roughness:0.45,envMapIntensity:0.3});
const oak=KM({map:oakT,roughness:0.55,envMapIntensity:0.4});
const steel=KM({color:'#cfd2d4',metalness:1,roughness:0.28,envMapIntensity:1});
const brass=KM({color:'#c19a5b',metalness:1,roughness:0.3,envMapIntensity:1});
const blackGlass=KM({color:'#0b0c0d',roughness:0.05,metalness:0.1,clearcoat:1,envMapIntensity:1});
const whiteGloss=KM({color:'#f5f5f3',roughness:0.22,clearcoat:0.6});
const greyPl=KM({color:'#8d9296',roughness:0.35});
const leather=KM({color:'#4a2716',roughness:0.45,clearcoat:0.2,envMapIntensity:0.25});
const opal=KM({color:'#fbfaf6',roughness:0.3,emissive:new THREE.Color('#ffd9a0'),emissiveIntensity:0});glowMats.push(opal);
const glass=KM({color:'#ffffff',roughness:0.02,transmission:0.9,transparent:true,opacity:0.35,envMapIntensity:1});
const led=M('#fff2d6',{e:'#ffd9a0'});glowMats.push(led);
const RB=(p,w,h,d,x,y,z,mat,rad=0.03,cs=true)=>{const m=new THREE.Mesh(new THREE.RoundedBoxGeometry(w,h,d,3,Math.min(rad,w/2,h/2,d/2)),mat);m.position.set(x,y+h/2,z);m.castShadow=cs;m.receiveShadow=true;p.add(m);return m;};
const CY=(p,r1,r2,h,x,y,z,mat,cs=false,seg=32)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,seg),mat);m.position.set(x,y+h/2,z);m.castShadow=cs;m.receiveShadow=true;p.add(m);return m;};
const SP=(p,r,x,y,z,mat,sy=1)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(r,24,16),mat);m.position.set(x,y,z);m.scale.y=sy;m.castShadow=false;p.add(m);return m;};
const TOP=2.9,TH=0.1;
// Unterschrank-Zeile in lokalen Koordinaten: Länge entlang x, Front zeigt nach +z
function baseRun(x,z,r,len,cells,opt={}){const g=G(x,z,r);
  RB(g,len,0.3,1.75,0,0,-0.1,M('#1d1e1f'),0.01);                                   // zurückgesetzter Sockel
  let cx=-len/2;for(const c of cells){const w=c.w;                                   // Fronten mit 3 mm Fugen
    if(c.drawers){const hs=[0.75,0.9,0.92];let y=0.33;for(const h of hs){RB(g,w-0.03,h-0.03,0.07,cx+w/2,y,0.96,front,0.015);y+=h;}}
    else RB(g,w-0.03,2.54,0.07,cx+w/2,0.33,0.96,front,0.015);
    cx+=w;}
  RB(g,len,2.6,1.9,0,0.3,0,M('#2a2c2e'),0.01);                                      // Korpus
  RB(g,len+(opt.ext||0),TH,2.1,(opt.ext||0)/2,TOP,0.05,marble,0.01);              // Arbeitsplatte
  B(g,len,0.015,0.06,0,TOP-0.03,1.0,'#151515',{cs:false});                           // Griffmulde
  return g;}

// Hochschränke: Kühlschrank + Backofensäule in Eiche
{const g=G(14,19.45,Math.PI/2);RB(g,4.6,7.9,2.1,0,0,0,oak,0.02);
  for(const zx of[-1.15,1.15])RB(g,2.27,7.6,0.06,zx,0.15,1.06,oak,0.015);
  B(g,0.03,7.6,0.07,0,0.15,1.06,'#2b2219',{cs:false});
  B(g,0.06,7.2,0.05,-0.08,0.35,1.1,brass,{cs:false});                                // Griffleiste Kühlschrank
  RB(g,2.0,1.55,0.08,1.15,3.25,1.08,blackGlass,0.02);RB(g,2.0,0.9,0.08,1.15,4.95,1.08,blackGlass,0.02);
  B(g,1.95,0.06,0.04,1.15,4.62,1.14,steel,{cs:false});B(g,1.95,0.06,0.04,1.15,5.68,1.14,steel,{cs:false});
  B(g,0.9,0.08,0.02,1.15,4.4,1.13,M('#ff9a3c',{e:'#ff8a20'}),{cs:false});}
// Linke Zeile mit Kochfeld
baseRun(13.95,25.7,Math.PI/2,7.95,[{w:1.5,drawers:1},{w:2.95,drawers:1},{w:1.5},{w:2}]);
// Untere Zeile mit Spüle unter dem Fenster
baseRun(17.98,28.68,Math.PI,6.05,[{w:1.5,drawers:1},{w:2},{w:2},{w:0.55}],{});
// Rückwand aus Marmor
B(R,0.05,1.95,7.95,12.98,TOP+TH,25.7,marble,{cs:false});B(R,6.05,0.7,0.05,17.98,TOP+TH,29.64,marble,{cs:false});
// Induktionskochfeld (bündig, schwarze Glaskeramik)
{const g=G(13.98,25.2);RB(g,1.75,0.02,2.6,0,TOP+TH,0,blackGlass,0.01,false);
  for(const[dx,dz,r]of[[-0.35,-0.65,0.36],[-0.35,0.65,0.36],[0.4,-0.6,0.28],[0.4,0.65,0.3]]){const m=new THREE.Mesh(new THREE.RingGeometry(r-0.015,r,48),M('#3a3c3f'));m.rotation.x=-Math.PI/2;m.position.set(dx,TOP+TH+0.025,dz);g.add(m);}
  B(g,0.15,0.005,0.9,0.75,TOP+TH+0.02,0,'#555',{cs:false});
  // Topf mit Deckel
  CY(g,0.33,0.31,0.45,-0.35,TOP+TH+0.02,-0.65,steel,true);CY(g,0.335,0.335,0.03,-0.35,TOP+TH+0.47,-0.65,glass);SP(g,0.05,-0.35,TOP+TH+0.52,-0.65,M('#222'));}
// Dunstabzugshaube aus Edelstahl
RB(R,1.7,0.22,2.8,13.8,5.6,25.2,steel,0.03);RB(R,0.75,2.7,0.95,13.35,5.82,25.2,steel,0.01);
B(R,1.4,0.01,2.4,13.8,5.59,25.2,led,{cs:false});
// Offene Eichenregale mit LED und Geschirr
for(const y of[5.15,6.25]){RB(R,1.05,0.14,2.9,13.48,y,28.1,oak,0.01);B(R,0.04,0.012,2.8,13.9,y-0.012,28.1,led,{cs:false});}
for(let i=0;i<6;i++)CY(R,0.38,0.33,0.03,13.45,5.29+i*0.035,27.2,whiteGloss);
for(let i=0;i<4;i++)CY(R,0.28,0.24,0.03,13.45,5.29+i*0.035,27.95,M('#c9c2b6'));
for(let i=0;i<4;i++)CY(R,0.12,0.1,0.42,13.45,5.29,28.55+i*0.3,glass);
for(let i=0;i<3;i++){CY(R,0.17,0.17,0.5,13.45,6.39,27.3+i*0.45,glass);CY(R,0.13,0.13,0.25,13.45,6.39,27.3+i*0.45,M(['#d8b36a','#6d4b32','#efe7d8'][i]));CY(R,0.17,0.17,0.06,13.45,6.89,27.3+i*0.45,oak);}
for(let i=0;i<5;i++)RB(R,0.75,0.95+rnd()*0.15,0.16,13.5,6.39,28.6+i*0.18,M(['#3f4d44','#c7b9a3','#8a5a3c','#2a2c2e','#e8e2d6'][i]),0.01,false);
// Unterbauspüle mit Armatur in Messing
{const g=G(16.75,28.75);RB(g,2.0,0.012,1.35,0,TOP+TH,0,M('#2c2d2e'),0.005,false);B(g,1.9,0.005,1.25,0,TOP+TH+0.004,0,steel,{cs:false});
  CY(g,0.06,0.07,0.08,0,TOP+TH,0.85,brass);CY(g,0.035,0.035,1.15,0,TOP+TH+0.08,0.85,brass);
  const arc=new THREE.Mesh(new THREE.TorusGeometry(0.32,0.035,10,32,Math.PI),brass);arc.position.set(0,TOP+TH+1.23,0.53);arc.rotation.y=Math.PI/2;g.add(arc);
  CY(g,0.04,0.035,0.18,0,TOP+TH+1.05,0.21,brass);B(g,0.05,0.04,0.28,0.12,TOP+TH+0.7,0.85,brass,{cs:false});}
// Thermomix auf der Arbeitsplatte
{const g=G(13.95,28.55,Math.PI/2),y0=TOP+TH;
  RB(g,1.08,0.5,1.05,0,y0,0.02,whiteGloss,0.12);                                    // Grundgerät
  const panel=RB(g,0.98,0.34,0.12,0,y0+0.06,0.52,whiteGloss,0.05,false);panel.rotation.x=-0.35;
  const disp=new THREE.Mesh(new THREE.CircleGeometry(0.13,40),blackGlass);disp.position.set(0,y0+0.28,0.6);disp.rotation.x=-0.35;g.add(disp);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(0.17,0.022,10,40),steel);ring.position.set(0,y0+0.28,0.595);ring.rotation.x=-0.35;g.add(ring);
  const scr=new THREE.Mesh(new THREE.PlaneGeometry(0.16,0.09),M('#9ad6c6',{e:'#5fd0b0'}));scr.material.emissiveIntensity=0.8;scr.position.set(0,y0+0.29,0.607);scr.rotation.x=-0.35;g.add(scr);
  CY(g,0.3,0.27,0.62,0,y0+0.5,-0.08,steel,true);                                     // Mixtopf
  RB(g,0.08,0.42,0.22,0.36,y0+0.58,-0.08,greyPl,0.03,false);                        // Griff
  CY(g,0.33,0.33,0.07,0,y0+1.12,-0.08,greyPl);CY(g,0.11,0.11,0.12,0,y0+1.19,-0.08,glass);// Deckel + Messbecher
  for(const s of[-1,1])RB(g,0.12,0.2,0.08,s*0.3,y0+0.95,-0.08,greyPl,0.03,false);}  // Verriegelung
// Arbeitsplatten-Accessoires
{const y0=TOP+TH;RB(R,1.3,0.06,0.85,18.9,y0,28.9,oak,0.02,false);                  // Schneidebrett mit Messer
  B(R,0.7,0.015,0.08,18.8,y0+0.06,28.75,steel,{cs:false});B(R,0.32,0.04,0.07,19.3,y0+0.06,28.75,M('#1d1d1d'),{cs:false});
  CY(R,0.18,0.16,0.55,20.35,y0,29.25,M('#d9d2c5'));for(let i=0;i<4;i++)CY(R,0.02,0.02,0.6,20.3+i*0.04,y0+0.4,29.22+i*0.03,oak);
  CY(R,0.08,0.08,0.75,13.35,y0,26.9,glass);CY(R,0.07,0.07,0.45,13.35,y0,26.9,M('#9a8a2a'));CY(R,0.07,0.07,0.6,13.35,y0,27.15,M('#3b3b3b'));CY(R,0.07,0.07,0.6,13.35,y0,27.35,M('#e8e2d6'));
  // Espressomaschine
  {const e=G(13.5,22.5,Math.PI/2);RB(e,1.2,1.3,1.05,0,y0,0,steel,0.06);RB(e,0.9,0.22,0.06,0,y0+1.0,0.53,blackGlass,0.02,false);CY(e,0.12,0.1,0.12,0,y0+0.35,0.6,M('#f2f0eb'));
  B(e,0.9,0.04,0.45,0,y0+0.15,0.55,steel,{cs:false});}
  CY(R,0.2,0.16,0.35,15.6,y0,29.1,M('#d9d2c5'));SP(R,0.3,15.6,y0+0.6,29.1,M('#5f9a4f'),0.8);SP(R,0.22,15.75,y0+0.8,29.0,M('#6fa04f'));}
// Kochinsel mit Wasserfallkanten und Sitzplätzen
{const g=G(19.5,23),y0=TOP;
  RB(g,1.8,0.3,5.0,-0.6,0,0,M('#1d1e1f'),0.01);RB(g,1.9,2.6,5.0,-0.55,0.3,0,M('#2a2c2e'),0.01);
  for(let i=0;i<3;i++)RB(g,0.07,2.54,1.62,-1.5,0.33,-1.67+i*1.67,front,0.015);
  RB(g,3.0,TH,5.2,0,y0,0,marble,0.01);for(const s of[-1,1])RB(g,3.0,y0,0.1,0,0,s*2.55,marble,0.01);
  B(g,0.02,0.02,4.9,-1.48,0.05,0,led,{cs:false});
  // Obstschale, Vase, Kochbücher
  CY(g,0.45,0.25,0.16,0.2,y0+TH,-1.2,M('#e9e4dc'));for(const[a,b]of[[0,0],[0.17,0.12],[-0.15,0.1],[0.05,-0.18],[-0.05,0.17]])SP(g,0.12,0.2+a,y0+TH+0.22,-1.2+b,M('#d9661c'));
  RB(g,0.9,0.05,1.3,0.35,y0+TH,1.3,oak,0.02,false);CY(g,0.12,0.12,0.75,0.35,y0+TH+0.05,1.05,KM({color:'#0b1a10',roughness:0.1,clearcoat:1,envMapIntensity:0.4}));CY(g,0.05,0.06,0.25,0.35,y0+TH+0.8,1.05,KM({color:'#1f3a2a',roughness:0.1}));
  for(const dz of[1.45,1.75]){CY(g,0.09,0.09,0.012,0.4,y0+TH+0.05,dz,glass);CY(g,0.012,0.012,0.3,0.4,y0+TH+0.06,dz,glass);CY(g,0.12,0.07,0.3,0.4,y0+TH+0.36,dz,glass);}
  RB(g,0.75,0.1,0.55,-0.6,y0+TH,0.55,M('#c7b9a3'),0.01,false);RB(g,0.7,0.09,0.5,-0.6,y0+TH+0.1,0.55,M('#3f4d44'),0.01,false);}
// Barhocker: Leder auf schlanken Messingbeinen
for(const z of[21.4,23,24.6]){const g=G(21.6,z,-Math.PI/2);
  RB(g,1.25,0.22,1.15,0,2.32,0,leather,0.09);RB(g,1.2,0.55,0.12,0,2.55,-0.55,leather,0.05);
  for(const sx of[-1,1])for(const sz of[-1,1]){const l=CY(g,0.03,0.03,2.35,sx*0.48,0,sz*0.43,brass);l.rotation.z=sx*0.05;l.rotation.x=-sz*0.05;}
  const rg=new THREE.Mesh(new THREE.TorusGeometry(0.58,0.02,8,40),brass);rg.rotation.x=Math.PI/2;rg.position.y=0.85;g.add(rg);}
// Pendelleuchten: Opalglaskugeln an Messingstäben
for(const z of[21.4,23,24.6]){CY(R,0.012,0.012,1.6,19.5,6.9,z,brass);CY(R,0.12,0.12,0.06,19.5,6.85,z,brass);SP(R,0.42,19.5,6.5,z,opal);}
}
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
  nightLights.forEach(l=>l.intensity=n?1.3:0);shadeM.emissiveIntensity=n?1.4:0;glowMats.forEach(m=>m.emissiveIntensity=n?1.6:0);glassM.color.set(n?'#ffd28a':'#bfe3f2');}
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
 [[22.7,EYE,26.6],[14,3.2,27.5],3.2],
 [[22.9,EYE,22],[15,3.6,20],3],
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
function startTour(manual=false){if(walk)stopWalk();fly=null;tour={s:performance.now(),manual};document.body.classList.add('touring');
  if(wallH!==WH){wallH=WH;buildWalls();document.getElementById('bWall').setAttribute('aria-pressed',false);}
  ceil.visible=true;controls.enabled=false;camera.fov=62;camera.updateProjectionMatrix();lblBox.hidden=true;bTour.textContent='Rundgang beenden';bTour.setAttribute('aria-pressed',true);}
function stopTour(){tour=null;document.body.classList.remove('touring');ceil.visible=false;controls.enabled=true;camera.fov=42;camera.updateProjectionMatrix();
  lblBox.hidden=!labelsOn;capEl.hidden=true;lastCap='';bTour.textContent='Rundgang starten';bTour.setAttribute('aria-pressed',false);flyTo(...views.over());}
bTour.onclick=()=>tour?stopTour():startTour();
// Für die Videoaufnahme: Zeit wird von außen Bild für Bild vorgegeben
window.tour={length:TOUR_LEN,start:()=>startTour(true),at:s=>{tourAt(s);renderer.render(scene,camera);}};

// ---------- 360°-Begehung: Standpunkte, frei umschauen, per Klick weitergehen ----------
const SP360={
 garten:[26,47,'Garten'],veranda:[26,34,'Veranda'],eingang:[26.2,27.3,'Eingang'],essen:[24.6,22.6,'Essplatz'],
 wohnen:[26,10.5,'Wohnzimmer'],wohnen2:[16,11,'Wohnbereich'],kueche:[16.5,23,'Küche'],kueche2:[17.2,26.6,'Küche'],
 master:[7,10.4,'Hauptschlafzimmer'],master2:[2.6,12.2,'Hauptschlafzimmer'],durchgang:[2.6,16.8,'Durchgang zu Bad & Ankleide'],
 ankleide:[7.4,16.6,'Ankleide'],hauptbad:[3.3,25.5,'Hauptbad'],flur:[34.3,19.6,'Flur'],flur2:[37.1,18.6,'Flur'],flur3:[37.1,12.2,'Flur'],
 bad:[36.4,5.4,'Bad'],wc:[33.7,13.2,'WC'],technik:[35.3,25.3,'Technikraum'],sz2:[44.5,10.2,'Schlafzimmer 2'],sz3:[44.5,21.5,'Schlafzimmer 3']};
// Start-Blickrichtung je Standpunkt (Blickziel x,z), damit man beim Springen nicht gegen eine Wand schaut
const BLICK={garten:[26,20],veranda:[26,20],eingang:[20,10],essen:[16,24],wohnen:[21.8,6.3],wohnen2:[26,6],kueche:[14,27.5,-0.2],kueche2:[19.5,21],
 master:[6.6,4],master2:[8,4],durchgang:[9,17],ankleide:[8,21.5,-0.2],hauptbad:[11,28],flur:[37,12],flur2:[44,20],flur3:[44,11],
 bad:[33,4,-0.25],wc:[33.7,9,-0.5],technik:[35.8,29,-0.35],sz2:[46,3],sz3:[47,27]};
const blickYaw=k=>Math.atan2(BLICK[k][0]-SP360[k][0],-(BLICK[k][1]-SP360[k][1]));
// Wege nur durch Türöffnungen (rechnerisch gegen die Wanddaten geprüft)
const WEGE=[['garten','veranda'],['veranda','eingang'],['eingang','essen'],['eingang','kueche2'],['essen','wohnen2'],['wohnen','wohnen2'],
 ['wohnen2','kueche'],['kueche','kueche2'],['master','wohnen2'],['master','master2'],['master2','durchgang'],['durchgang','ankleide'],
 ['durchgang','hauptbad'],['essen','flur'],['flur','flur2'],['flur2','flur3'],['flur','technik'],['flur3','bad'],['flur3','wc'],['flur3','sz2'],['flur2','sz3']];
const NB={};for(const k in SP360)NB[k]=[];for(const[a,b]of WEGE){NB[a].push(b);NB[b].push(a);}
const walkUI=document.getElementById('walkui'),walkCap=document.getElementById('walkcap'),mapSvg=document.getElementById('minimap'),bWalk=document.getElementById('bWalk');
// Bodenmarkierungen (wie bei virtuellen Besichtigungen)
const hotG=new THREE.Group();hotG.visible=false;R.add(hotG);
const hotMat=new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:0.55,depthWrite:false}),hotMatH=new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:0.95,depthWrite:false});
const hots={};for(const k in SP360){const[x,z]=SP360[k];const g=new THREE.Group();g.position.set(x,0.06,z);
  const ring=new THREE.Mesh(new THREE.RingGeometry(0.78,0.95,48),hotMat);ring.rotation.x=-Math.PI/2;g.add(ring);
  const dot=new THREE.Mesh(new THREE.CircleGeometry(0.62,48),new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:0.18,depthWrite:false}));dot.rotation.x=-Math.PI/2;g.add(dot);
  g.userData.key=k;ring.userData.key=k;dot.userData.key=k;hotG.add(g);hots[k]=g;}
let walk=null; // {at, yaw, pitch, move:{from,to,y0,y1,s}}
const wpos=k=>R.localToWorld(new THREE.Vector3(SP360[k][0],EYE,SP360[k][1]));
function walkCam(){const p=walk.pos;camera.position.copy(p);
  const d=new THREE.Vector3(Math.sin(walk.yaw)*Math.cos(walk.pitch),Math.sin(walk.pitch),-Math.cos(walk.yaw)*Math.cos(walk.pitch));
  controls.target.copy(p).add(d);camera.lookAt(controls.target);}
function showHots(){for(const k in hots)hots[k].visible=NB[walk.at].includes(k);}
function arrive(k){walk.at=k;walk.pos=wpos(k);walkCap.textContent=SP360[k][2];showHots();drawMap();}
function goTo(k,instant){if(!walk||walk.move||k===walk.at)return;
  if(instant||!NB[walk.at].includes(k)){fade(()=>{arrive(k);walk.yaw=blickYaw(k);walk.pitch=BLICK[k][2]??-0.08;walkCam();});return;}
  const from=walk.pos.clone(),to=wpos(k),dir=to.clone().sub(from);let y1=Math.atan2(dir.x,-dir.z),y0=walk.yaw;
  while(y1-y0>Math.PI)y1-=2*Math.PI;while(y1-y0<-Math.PI)y1+=2*Math.PI;
  walk.move={from,to,y0,y1,p0:walk.pitch,s:performance.now(),dur:Math.min(1600,500+from.distanceTo(to)*170)};}
function fade(fn){const f=document.getElementById('fade');f.style.opacity=1;setTimeout(()=>{fn();f.style.opacity=0;},260);}
function startWalk(k='eingang'){if(tour)stopTour();fly=null;document.body.classList.add('walking');
  if(wallH!==WH){wallH=WH;buildWalls();document.getElementById('bWall').setAttribute('aria-pressed',false);}
  ceil.visible=true;controls.enabled=false;camera.fov=72;camera.updateProjectionMatrix();lblBox.hidden=true;hotG.visible=true;
  walk={at:k,yaw:blickYaw(k),pitch:BLICK[k][2]??-0.08};arrive(k);walkCam();walkUI.hidden=false;bWalk.textContent='Begehung beenden';bWalk.setAttribute('aria-pressed',true);}
function stopWalk(){walk=null;document.body.classList.remove('walking');ceil.visible=false;hotG.visible=false;controls.enabled=true;camera.fov=42;camera.updateProjectionMatrix();
  lblBox.hidden=!labelsOn;walkUI.hidden=true;bWalk.textContent='360°-Begehung';bWalk.setAttribute('aria-pressed',false);flyTo(...views.over());}
bWalk.onclick=()=>walk?stopWalk():startWalk();
// Umschauen per Ziehen (Maus & Touch), Zoom per Mausrad/Pinch, Klick = gehen
const ray=new THREE.Raycaster(),ndc=new THREE.Vector2(),floorPl=new THREE.Plane(new THREE.Vector3(0,1,0),0);
let drag=null,hoverK=null;const pts=new Map();
function pick(e){const r=canvas.getBoundingClientRect();ndc.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(ndc,camera);
  const hit=ray.intersectObjects(hotG.children.filter(g=>g.visible),true)[0];return hit?hit.object.userData.key:null;}
canvas.addEventListener('pointerdown',e=>{if(!walk)return;pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
  drag={x:e.clientX,y:e.clientY,yaw:walk.yaw,pitch:walk.pitch,moved:0,fov:camera.fov,dist:pts.size===2?pinchDist():0};canvas.setPointerCapture(e.pointerId);});
const pinchDist=()=>{const a=[...pts.values()];return Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);};
canvas.addEventListener('pointermove',e=>{if(!walk)return;
  if(drag&&pts.has(e.pointerId)){pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pts.size===2&&drag.dist){camera.fov=Math.max(35,Math.min(85,drag.fov*drag.dist/pinchDist()));camera.updateProjectionMatrix();drag.moved=99;return;}
    const k=(camera.fov/72)*0.0055,dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.moved=Math.max(drag.moved,Math.abs(dx)+Math.abs(dy));
    if(!walk.move){walk.yaw=drag.yaw-dx*k;walk.pitch=Math.max(-1.2,Math.min(1.2,drag.pitch+dy*k));walkCam();}return;}
  const k=pick(e);if(k!==hoverK){if(hoverK)hots[hoverK].children[0].material=hotMat;hoverK=k;if(k)hots[k].children[0].material=hotMatH;canvas.style.cursor=k?'pointer':'grab';}});
canvas.addEventListener('pointerup',e=>{if(!walk)return;pts.delete(e.pointerId);if(!drag)return;const wasClick=drag.moved<6;drag=pts.size?drag:null;if(!wasClick)return;
  let k=pick(e);
  if(!k){const hp=new THREE.Vector3();if(ray.ray.intersectPlane(floorPl,hp)){const lp=R.worldToLocal(hp.clone());let best=null,bd=6;
    for(const n of NB[walk.at]){const d=Math.hypot(SP360[n][0]-lp.x,SP360[n][1]-lp.z);if(d<bd){bd=d;best=n;}}k=best;}}
  if(k)goTo(k);});
canvas.addEventListener('wheel',e=>{if(!walk)return;e.preventDefault();camera.fov=Math.max(35,Math.min(85,camera.fov+e.deltaY*0.04));camera.updateProjectionMatrix();},{passive:false});
addEventListener('keydown',e=>{if(!walk||walk.move)return;
  if(e.key==='ArrowLeft'||e.key==='a'){walk.yaw-=0.12;walkCam();}
  else if(e.key==='ArrowRight'||e.key==='d'){walk.yaw+=0.12;walkCam();}
  else if(e.key==='ArrowUp'||e.key==='w'){let best=null,ba=0.9;const p=SP360[walk.at];               // in Blickrichtung weitergehen
    for(const n of NB[walk.at]){const q=SP360[n];let a=Math.atan2(q[0]-p[0],-(q[1]-p[1]))-walk.yaw;a=Math.atan2(Math.sin(a),Math.cos(a));if(Math.abs(a)<ba){ba=Math.abs(a);best=n;}}
    if(best)goTo(best);}
  else if(e.key==='Escape')stopWalk();});
// Mini-Karte: Grundriss, Standpunkte, Blickrichtung
const MS=4.2,MP=6,mw=W*MS+2*MP,mh=(D+19)*MS+2*MP,MX=x=>MP+x*MS,MZ=z=>MP+z*MS;
mapSvg.setAttribute('viewBox',`0 0 ${mw} ${mh}`);
let mapBase=`<rect x="${MX(0)}" y="${MZ(0)}" width="${W*MS}" height="${D*MS}" class="mf"/>`;
for(const[x1,z1,x2,z2,t]of walls)mapBase+=`<line x1="${MX(x1)}" y1="${MZ(z1)}" x2="${MX(x2)}" y2="${MZ(z2)}" class="mw" style="stroke-width:${Math.max(1.5,t*MS)}"/>`;
mapBase+=`<rect x="${MX(12.75)}" y="${MZ(30.3)}" width="${26.5*MS}" height="${6.6*MS}" class="mp"/>`;
function drawMap(){let s=mapBase;const c=SP360[walk.at];
  for(const k in SP360){const[x,z]=SP360[k];s+=`<circle cx="${MX(x)}" cy="${MZ(z)}" r="${k===walk.at?0:4.5}" class="mn" data-k="${k}"><title>${SP360[k][2]}</title></circle>`;}
  s+=`<g id="mcur" transform="translate(${MX(c[0])} ${MZ(c[1])})"><path d="M0 0 L-16 -30 A34 34 0 0 1 16 -30Z" class="mv"/><circle r="5.5" class="mc"/></g>`;
  mapSvg.innerHTML=s;updMap();}
function updMap(){const g=document.getElementById('mcur');if(!g||!walk)return;const p=R.worldToLocal(walk.pos.clone());
  g.setAttribute('transform',`translate(${MX(p.x)} ${MZ(p.z)}) rotate(${walk.yaw*180/Math.PI})`);}
mapSvg.addEventListener('click',e=>{const k=e.target.dataset&&e.target.dataset.k;if(k&&walk)goTo(k,true);});
function walkStep(t){const m=walk.move;if(m){let k=Math.min(1,(t-m.s)/m.dur);const e=k<.5?2*k*k:1-2*(1-k)*(1-k),ey=Math.min(1,k*1.6),eyE=1-(1-ey)*(1-ey);
    walk.pos=m.from.clone().lerp(m.to,e);walk.yaw=m.y0+(m.y1-m.y0)*eyE;walk.pitch=m.p0*(1-eyE)-0.08*eyE;
    if(k>=1){walk.move=null;arrive(Object.keys(SP360).find(n=>wpos(n).distanceTo(m.to)<0.01));}}
  walkCam();updMap();}

const v=new THREE.Vector3();
function loop(t){
  if(walk)walkStep(t);
  else if(tour){if(!tour.manual){const sec=(t-tour.s)/1000;tourAt(sec);if(sec>TOUR_LEN+1.5)stopTour();}}
  else{
  if(fly){let k=Math.min(1,(t-fly.s)/1100);k=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;
    camera.position.lerpVectors(fly.p0,fly.p1,k);controls.target.lerpVectors(fly.t0,fly.t1,k);if(k>=1)fly=null;}
  controls.update();}
  if(!(tour&&tour.manual))renderer.render(scene,camera);
  if(labelsOn&&!tour&&!walk){const w=innerWidth,h=innerHeight;for(const rm of rooms){v.copy(rm.p).project(camera);
    const ok=v.z<1&&Math.abs(v.x)<1.1&&Math.abs(v.y)<1.1;rm.el.hidden=!ok;if(ok)rm.el.style.transform=`translate(${(v.x+1)/2*w}px,${(1-v.y)/2*h}px) translate(-50%,-50%)`;}}
  requestAnimationFrame(loop);}
requestAnimationFrame(loop);
if(/[?&]rundgang\b/.test(location.search)||location.hash==='#rundgang')startTour();
if(location.hash==='#begehung')startWalk();
}
