// Gladius — 3D Kolezyum: giriş töreni, kalabalık, imparator locası ve elle oynanan gladyatör dövüşü
import * as T from './three.module.min.js';
import {GLTFLoader} from './GLTFLoader.js';
import {clone as skClone} from './SkeletonUtils.js';
import {SFX,ac,crowdStart,crowd,crowdStop,musicStart,musicStop,overlay,roar} from './film.js';
const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),rnd=(a,b)=>a+Math.random()*(b-a),lerp=(a,b,t)=>a+(b-a)*t,ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
export function ok(){try{const c=document.createElement('canvas');return!!(c.getContext('webgl2')||c.getContext('webgl'))}catch(e){return false}}
const ARMN={murmillo:'Murmillo',secutor:'Secutor',thraex:'Thraex',retiarius:'Retiarius',hoplomachus:'Hoplomachus',dimachaerus:'Dimachaerus'};

/* ---------- varlıklar ---------- */
let ASSETS=null;
async function assets(){if(ASSETS)return ASSETS;const L=new GLTFLoader();
 const [hero,foe,...an]=await Promise.all(['hero','foe','fight','fight_2','arena_1','arena_2'].map(n=>L.loadAsync('m3d/'+n+'.json')));
 const clips={};for(const g of an)for(const c of g.animations)clips[c.name]=c;
 const LEG=/^(thigh|calf|foot|ball|pelvis|root)/;const part=(c,up)=>new T.AnimationClip(c.name+(up?'_U':'_L'),c.duration,c.tracks.filter(t=>LEG.test(t.name)!==up));
 clips.SwU=part(clips.Sword_Idle,true);clips.SwL=part(clips.Sword_Idle,false);clips.WalkL=part(clips.Walk_Loop,false);
 const tl=new T.TextureLoader(),tx=(n,r)=>{const t=tl.load('img/'+n+'.webp');t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(r[0],r[1]);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
 ASSETS={hero,foe,clips,tx};return ASSETS}
function canvasTex(w,h,f,rep){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;if(rep){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rep[0],rep[1])}t.anisotropy=8;return t}

/* ---------- Kolezyum ---------- */
const AX=24,BZ=15.5;
function ring(a0,b0,y0,a1,b1,y1,mat,seg=128,uRep=1){const g=new T.BufferGeometry(),p=[],uv=[],ix=[];
 for(let i=0;i<=seg;i++){const t=i/seg*Math.PI*2,c=Math.cos(t),s=Math.sin(t);p.push(c*a0,y0,s*b0,c*a1,y1,s*b1);uv.push(i/seg*uRep,0,i/seg*uRep,1)}
 for(let i=0;i<seg;i++){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();const m=new T.Mesh(g,mat);m.receiveShadow=true;return m}
function crowdTex(){return canvasTex(1024,256,(g,w,h)=>{g.fillStyle='#6e5a44';g.fillRect(0,0,w,h);
 const rows=7,cols=60;for(let r=0;r<rows;r++){const y=h-(r+.5)*h/rows;g.fillStyle='rgba(0,0,0,.25)';g.fillRect(0,y+h/rows*.32,w,3);
  for(let c=0;c<cols;c++){const x=(c+.5+(r%2)*.5)*w/cols+rnd(-3,3),s=h/rows*.42*rnd(.85,1.1);g.fillStyle=['#efe6d2','#e8dcc0','#c9443a','#4a6fa0','#d8b04a','#8a5a3a','#f2efe8','#7a3a6a','#5a7a4a'][(Math.random()*9)|0];
   g.beginPath();g.ellipse(x,y+s*.35,s*.45,s*.62,0,0,7);g.fill();g.fillStyle=['#d9a07a','#b87a52','#8a5a3a','#e6b894','#6a4028'][(Math.random()*5)|0];g.beginPath();g.arc(x,y-s*.42,s*.26,0,7);g.fill();
   if(Math.random()<.2){g.fillStyle=g.fillStyle;g.fillRect(x+s*.25,y-s*.9,s*.12,s*.6)}}}},[14,1])}
function colosseum(sc,A,cfg){
 const marbleT=canvasTex(512,256,(g,w,h)=>{g.fillStyle='#e7dcc4';g.fillRect(0,0,w,h);for(let i=0;i<900;i++){g.fillStyle=`rgba(${Math.random()<.5?'120,100,70':'255,250,235'},${Math.random()*.09})`;g.fillRect(Math.random()*w,Math.random()*h,rnd(2,30),rnd(1,4))}
  g.fillStyle='#8e2e22';g.fillRect(0,h*.62,w,h*.16);g.fillStyle='#c9a24a';g.fillRect(0,h*.6,w,h*.025);g.fillRect(0,h*.78,w,h*.025);
  for(let x=0;x<w;x+=128){g.strokeStyle='rgba(90,70,40,.35)';g.lineWidth=3;g.strokeRect(x+10,h*.1,108,h*.44);g.fillStyle='rgba(150,120,70,.12)';g.fillRect(x+16,h*.14,96,h*.36)}},[22,1]);
 const stoneM=new T.MeshStandardMaterial({color:'#d9cbb0',roughness:.95}),darkM=new T.MeshStandardMaterial({color:'#160f0a',roughness:1});
 // kum
 const sandT=A.tx('w3/t_sand',[14,9]);const floor=new T.Mesh(new T.CircleGeometry(1,96),new T.MeshStandardMaterial({map:sandT,color:'#e6cfa2',roughness:1}));floor.scale.set(AX,BZ,1);floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;sc.add(floor);
 // kumdaki izler / koyu lekeler (tek seferlik)
 const scuff=canvasTex(512,512,(g,w,h)=>{g.clearRect(0,0,w,h);for(let i=0;i<60;i++){const x=w/2+rnd(-1,1)*w*.35,y=h/2+rnd(-1,1)*h*.3;const r=g.createRadialGradient(x,y,0,x,y,rnd(10,40));r.addColorStop(0,'rgba(90,60,30,.22)');r.addColorStop(1,'rgba(90,60,30,0)');g.fillStyle=r;g.fillRect(0,0,w,h)}});
 const sm=new T.Mesh(new T.PlaneGeometry(26,16),new T.MeshStandardMaterial({map:scuff,transparent:true,depthWrite:false,roughness:1}));sm.rotation.x=-Math.PI/2;sm.position.y=.01;sm.receiveShadow=true;sc.add(sm);
 // podyum duvarı
 const pod=ring(AX,BZ,0,AX,BZ,4.2,new T.MeshStandardMaterial({map:marbleT,roughness:.85,side:T.DoubleSide}),160,1);sc.add(pod);
 sc.add(ring(AX,BZ,4.2,AX+1.6,BZ+1.6,4.2,stoneM,128));
 // kapılar (Porta Triumphalis / Libitinensis)
 for(const s of[-1,1]){const gx=s*AX;const fr=new T.Mesh(new T.BoxGeometry(1.2,5.2,6.2),stoneM);fr.position.set(gx+s*.2,2.6,0);fr.castShadow=true;sc.add(fr);
  const hole=new T.Mesh(new T.PlaneGeometry(4.2,3.9),darkM);hole.position.set(gx-s*.45,1.95,0);hole.rotation.y=-s*Math.PI/2;sc.add(hole);
  const arch=new T.Mesh(new T.CylinderGeometry(2.1,2.1,.05,24,1,false,0,Math.PI),darkM);arch.rotation.set(Math.PI/2,0,s>0?-Math.PI/2:Math.PI/2);arch.position.set(gx-s*.46,3.9,0);sc.add(arch);
  const grate=canvasTex(128,128,(g,w,h)=>{g.clearRect(0,0,w,h);g.strokeStyle='#2a2018';g.lineWidth=7;for(let x=8;x<w;x+=20){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke()}for(let y=10;y<h;y+=32){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}});
  const gr=new T.Mesh(new T.PlaneGeometry(4.2,3.9),new T.MeshStandardMaterial({map:grate,transparent:true,roughness:.8,metalness:.3}));gr.position.set(gx-s*.6,1.95,0);gr.rotation.y=-s*Math.PI/2;sc.add(gr);sc.userData['gate'+s]=gr;
  for(const zz of[-3.4,3.4]){const tor=new T.Mesh(new T.CylinderGeometry(.08,.1,1.4,8),new T.MeshStandardMaterial({color:'#3a2a1a'}));tor.position.set(gx-s*.9,4.9,zz);sc.add(tor);const fl=new T.PointLight('#ffae55',3,9,1.6);fl.position.set(gx-s*1.1,5.8,zz);sc.add(fl);sc.userData.fires=(sc.userData.fires||[]).concat([fl])}}
 // cavea: kalabalık basamakları
 const cT=crowdTex();const crowdM=new T.MeshStandardMaterial({map:cT,roughness:1,side:T.DoubleSide});
 const tiers=[[AX+1.6,BZ+1.6,4.4,AX+11,BZ+11,11],[AX+11.6,BZ+11.6,12.2,AX+19,BZ+19,18.5],[AX+19.6,BZ+19.6,19.8,AX+25,BZ+25,24.5]];
 for(const [a0,b0,y0,a1,b1,y1] of tiers){const m=ring(a0,b0,y0,a1,b1,y1,crowdM,128);sc.add(m);sc.add(ring(a1,b1,y1,a1+.6,b1+.6,y1,stoneM,96));sc.add(ring(a1+.6,b1+.6,y1-.2,a1+.6,b1+.6,y1+1.2,new T.MeshStandardMaterial({map:marbleT,roughness:.9,side:T.DoubleSide}),128))}
 // üst kat kemerleri
 const archT=canvasTex(512,256,(g,w,h)=>{g.fillStyle='#d6c4a0';g.fillRect(0,0,w,h);for(let i=0;i<4;i++){const x=i*w/4+w/8;g.fillStyle='#2a1e14';g.beginPath();g.moveTo(x-38,h*.92);g.lineTo(x-38,h*.42);g.arc(x,h*.42,38,Math.PI,0);g.lineTo(x+38,h*.92);g.fill();g.fillStyle='#c8b48c';g.fillRect(x+w/8-10,h*.1,20,h*.85)}g.fillStyle='#bfa77c';g.fillRect(0,0,w,h*.1);g.fillRect(0,h*.92,w,h*.08)},[40,1]);
 sc.add(ring(AX+26,BZ+26,24.4,AX+26,BZ+26,36,new T.MeshStandardMaterial({map:archT,roughness:.95,side:T.DoubleSide}),160));
 // velarium (yarım tente)
 const velT=canvasTex(256,64,(g,w,h)=>{for(let i=0;i<8;i++){g.fillStyle=i%2?'#efe3c4':'#d9b27a';g.fillRect(i*w/8,0,w/8,h)}},[24,1]);
 const vel=ring(AX+26,BZ+26,36,AX+12,BZ+12,33,new T.MeshStandardMaterial({map:velT,roughness:1,side:T.DoubleSide,transparent:true,opacity:.96}),96);sc.add(vel);
 // imparator locası (kuzey)
 const bz=-(BZ+3.2),pulv=new T.Group();pulv.position.set(0,0,bz);sc.add(pulv);
 const plat=new T.Mesh(new T.BoxGeometry(9,.5,4.5),stoneM);plat.position.set(0,5.2,0);plat.castShadow=true;pulv.add(plat);
 const purple=new T.MeshStandardMaterial({color:'#5a1a52',roughness:.9}),gold=new T.MeshStandardMaterial({color:'#c9a04a',metalness:.6,roughness:.4});
 const dr=new T.Mesh(new T.BoxGeometry(9.2,1.4,.12),purple);dr.position.set(0,4.4,2.28);pulv.add(dr);const trim=new T.Mesh(new T.BoxGeometry(9.3,.14,.16),gold);trim.position.set(0,5.1,2.3);pulv.add(trim);
 for(const x of[-4.1,-1.4,1.4,4.1]){const c=new T.Mesh(new T.CylinderGeometry(.18,.22,4,14),new T.MeshStandardMaterial({color:'#efe6d4',roughness:.6}));c.position.set(x,7.4,1.9);c.castShadow=true;pulv.add(c)}
 const can=new T.Mesh(new T.BoxGeometry(9.6,.4,5),new T.MeshStandardMaterial({color:'#8e1e1e',roughness:.85}));can.position.set(0,9.5,0);can.castShadow=true;pulv.add(can);
 const eag=new T.Mesh(new T.ConeGeometry(.5,1,4),gold);eag.position.set(0,10.2,1.9);pulv.add(eag);
 // sancaklar
 for(let i=0;i<14;i++){const t=(i/14)*Math.PI*2+.1;if(Math.abs(Math.sin(t)+1)<.15)continue;const bn=new T.Mesh(new T.PlaneGeometry(1.1,3),new T.MeshStandardMaterial({color:i%2?'#8e1e1e':'#c9a04a',side:T.DoubleSide,roughness:1}));bn.position.set(Math.cos(t)*(AX+.4),2.6,Math.sin(t)*(BZ+.4));bn.lookAt(0,2.6,0);sc.add(bn)}
 // gökyüzü
 const sky=new T.Mesh(new T.SphereGeometry(400,24,12),new T.MeshBasicMaterial({side:T.BackSide,fog:false,map:canvasTex(8,256,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#3f6fb0');gr.addColorStop(.38,'#9ec0e2');gr.addColorStop(.5,'#f4dcb0');gr.addColorStop(1,'#7a5a3a');g.fillStyle=gr;g.fillRect(0,0,w,h)})}));sc.add(sky);
 return{pulv,emperorPos:new T.Vector3(0,5.45,bz-.2)}}

/* ---- 3D seyirci kalabalığı (ön sıralar) ---- */
function crowd3d(sc){const N=640,body=new T.InstancedMesh(new T.CapsuleGeometry(.26,.5,3,8),new T.MeshStandardMaterial({roughness:1}),N),head=new T.InstancedMesh(new T.SphereGeometry(.16,10,8),new T.MeshStandardMaterial({roughness:1}),N);
 const P=[],col=new T.Color(),cols=['#efe6d2','#e8dcc0','#c9443a','#4a6fa0','#d8b04a','#8a5a3a','#f2efe8','#7a3a6a'],skins=['#d9a07a','#b87a52','#8a5a3a','#e6b894'];
 let i=0;for(let row=0;row<4&&i<N;row++){const k=(row+.6)/7,a=lerp(AX+1.6,AX+11,k),b=lerp(BZ+1.6,BZ+11,k),y=lerp(4.4,11,k);const n=Math.floor(N/4);
  for(let j=0;j<n&&i<N;j++,i++){let t=(j+(row%2)*.5)/n*Math.PI*2+rnd(-.01,.01);if(Math.sin(t)<-.92&&Math.abs(Math.cos(t))<.2)t+=.5;const x=Math.cos(t)*a,z=Math.sin(t)*b;if(Math.abs(Math.sin(t))<.18&&Math.abs(Math.cos(t))>.95){P.push(null);continue}
   P.push({x,y,z,ph:rnd(0,6.28),sp:rnd(.8,1.4)});col.set(cols[(Math.random()*cols.length)|0]);body.setColorAt(i,col);col.set(skins[(Math.random()*skins.length)|0]);head.setColorAt(i,col)}}
 body.castShadow=false;head.castShadow=false;sc.add(body);sc.add(head);const m=new T.Matrix4();
 const upd=(t,ex)=>{for(let k=0;k<N;k++){const p=P[k];if(!p){m.makeScale(0,0,0);body.setMatrixAt(k,m);head.setMatrixAt(k,m);continue}const j=Math.max(0,Math.sin(t*p.sp*4+p.ph))*(.05+ex*.32);m.makeTranslation(p.x,p.y+.5+j,p.z);body.setMatrixAt(k,m);m.makeTranslation(p.x,p.y+1.08+j,p.z);head.setMatrixAt(k,m)}body.instanceMatrix.needsUpdate=true;head.instanceMatrix.needsUpdate=true};
 upd(0,0);return upd}

/* ---------- gladyatör teçhizatı ---------- */
const STEEL=()=>new T.MeshStandardMaterial({color:'#d6dade',metalness:.75,roughness:.28}),BRONZE=()=>new T.MeshStandardMaterial({color:'#c08a3a',metalness:.7,roughness:.35});
function gear(F,arm,team,G){const root=F.root,H=F.h,s=H/1.82,W=new T.Vector3(),q=new T.Quaternion(),Y=new T.Vector3(0,1,0);
 const bp=n=>{const b=root.getObjectByName(n);b.getWorldPosition(W);return W.clone()};
 const put=(boneN,mesh,pos,quat)=>{const b=root.getObjectByName(boneN);if(!b)return;F.g.parent.add(mesh);mesh.position.copy(pos);if(quat)mesh.quaternion.copy(quat);mesh.updateMatrixWorld(true);b.attach(mesh);mesh.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}})};
 const red=new T.MeshStandardMaterial({color:team?'#9a2a20':'#2a4a7a',roughness:.7}),leather=new T.MeshStandardMaterial({color:'#5a3a22',roughness:.9}),cloth=new T.MeshStandardMaterial({color:'#e8dcc4',roughness:1});
 const hand=bp('hand_r'),mid=bp('middle_01_r'),idx=bp('index_01_r'),pin=bp('pinky_01_r'),fing=mid.clone().sub(hand).normalize(),across=idx.clone().sub(pin).normalize();
 const grip=hand.clone().addScaledVector(fing,.075*s);
 // silah
 const wpn=new T.Group();
 if(arm==='retiarius'||arm==='hoplomachus'){const len=(arm==='retiarius'?2.0:1.95)*s,pole=new T.Mesh(new T.CylinderGeometry(.018*s,.02*s,len,8),leather);pole.position.y=len*.3;wpn.add(pole);
  if(arm==='retiarius'){for(const dx of[-.07,0,.07]){const pr=new T.Mesh(new T.ConeGeometry(.014*s,.24*s,6),STEEL());pr.position.set(dx*s,len*.8+.12*s,0);wpn.add(pr)}const bar=new T.Mesh(new T.BoxGeometry(.17*s,.025*s,.025*s),STEEL());bar.position.y=len*.8;wpn.add(bar)}
  else{const tip=new T.Mesh(new T.ConeGeometry(.035*s,.28*s,4),STEEL());tip.scale.z=.35;tip.position.y=len*.8+.14*s;wpn.add(tip)}}
 else{const gr=new T.Mesh(new T.CylinderGeometry(.017*s,.019*s,.12*s,10),leather);wpn.add(gr);const pm=new T.Mesh(new T.SphereGeometry(.03*s,10,8),BRONZE());pm.position.y=-.07*s;wpn.add(pm);
  const gd=new T.Mesh(new T.BoxGeometry(.09*s,.025*s,.045*s),BRONZE());gd.position.y=.07*s;wpn.add(gd);
  const curved=arm==='thraex',bl=new T.Mesh(new T.BoxGeometry(.055*s,.46*s,.012*s),STEEL());bl.position.y=.31*s;if(curved){bl.rotation.z=.18;bl.position.x=-.03*s}wpn.add(bl);
  const tp=new T.Mesh(new T.ConeGeometry(.039*s,.1*s,4),STEEL());tp.scale.z=.22;tp.rotation.y=Math.PI/4;tp.position.y=.59*s;if(curved){tp.rotation.z=.35;tp.position.x=-.08*s}wpn.add(tp)}
 if(G&&G.blade&&arm!=='retiarius'&&arm!=='hoplomachus')blade(wpn,G.blade,s,arm==='thraex');
 put('hand_r',wpn,grip,q.setFromUnitVectors(Y,across));
 if(arm==='dimachaerus'){const h2=bp('hand_l'),m2=bp('middle_01_l'),i2=bp('index_01_l'),p2=bp('pinky_01_l');const w2=wpn.clone();put('hand_l',w2,h2.clone().addScaledVector(m2.clone().sub(h2).normalize(),.075*s),new T.Quaternion().setFromUnitVectors(Y,i2.clone().sub(p2).normalize()))}
 // kalkan
 const sp2=bp('spine_02'),fm=sp2.clone().add(new T.Vector3(.12*s,-.12*s,.3*s));
 if(arm==='murmillo'||arm==='secutor'){const sT=canvasTex(256,384,(g,w,h)=>{g.fillStyle=team?'#8e2218':'#22406e';g.fillRect(0,0,w,h);g.strokeStyle='#d9b04a';g.lineWidth=14;g.strokeRect(10,10,w-20,h-20);g.fillStyle='#d9b04a';g.beginPath();g.arc(w/2,h/2,34,0,7);g.fill();for(const a of[0,1,2,3]){g.save();g.translate(w/2,h/2);g.rotate(a*Math.PI/2+Math.PI/4);g.fillRect(-6,40,12,90);g.restore()}});
  const sh=new T.Mesh(new T.CylinderGeometry(.52*s,.52*s,1.02*s,16,1,true,-.72,1.44),new T.MeshStandardMaterial({map:sT,roughness:.7,side:T.DoubleSide}));const g2=new T.Group();g2.add(sh);sh.position.z=-.47*s;put('spine_02',g2,fm.clone().add(new T.Vector3(0,-.08*s,.04*s)))}
 else if(arm==='thraex'){const sh=new T.Mesh(new T.BoxGeometry(.5*s,.56*s,.04*s),new T.MeshStandardMaterial({color:team?'#8e2218':'#22406e',roughness:.7}));const b=new T.Mesh(new T.CylinderGeometry(.07*s,.07*s,.06*s,12),BRONZE());b.rotation.x=Math.PI/2;b.position.z=.03*s;sh.add(b);put('spine_02',sh,fm.clone())}
 else if(arm==='hoplomachus'){const sh=new T.Mesh(new T.CylinderGeometry(.3*s,.3*s,.05*s,24),BRONZE());sh.rotation.x=Math.PI/2;const g2=new T.Group();g2.add(sh);put('spine_02',g2,fm.clone())}
 else if(arm==='retiarius'){const gal=new T.Mesh(new T.BoxGeometry(.06*s,.26*s,.22*s),BRONZE());const sh=bp('upperarm_l');put('upperarm_l',gal,sh.clone().add(new T.Vector3(.06*s,.12*s,0)))}
 // miğfer
 if(arm!=='retiarius'||(G&&G.helm)){const hd=bp('Head'),c=hd.clone().add(new T.Vector3(0,.105*s,.015*s)),hm=new T.Group(),met=G&&G.helm?HMAT(G.helm):arm==='secutor'?STEEL():BRONZE();
  const dome=new T.Mesh(new T.SphereGeometry(.15*s,20,14),met);dome.scale.set(1,arm==='secutor'?1.12:1.05,1.12);hm.add(dome);
  if(arm!=='secutor'){const brim=new T.Mesh(new T.CylinderGeometry(.22*s,.23*s,.02*s,24),met);brim.position.y=-.05*s;hm.add(brim);
   const grill=new T.Mesh(new T.SphereGeometry(.152*s,16,10,-.9,1.8,1.1,1.0),new T.MeshStandardMaterial({map:canvasTex(64,64,(g,w,h)=>{g.fillStyle='#2a2016';g.fillRect(0,0,w,h);g.strokeStyle='#b08040';g.lineWidth=3;for(let x=4;x<w;x+=10){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke()}for(let y=4;y<h;y+=10){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}}),metalness:.4,roughness:.5,side:T.DoubleSide}));grill.scale.set(1.04,1.08,1.16);hm.add(grill);
   const crest=new T.Mesh(arm==='thraex'?new T.TorusGeometry(.13*s,.03*s,6,16,Math.PI*1.1):new T.BoxGeometry(.035*s,.16*s,.28*s),met);if(arm==='thraex'){crest.rotation.y=Math.PI/2;crest.position.y=.12*s}else crest.position.y=.17*s;hm.add(crest);
   if(arm==='hoplomachus'||arm==='murmillo'){const pl=new T.Mesh(new T.BoxGeometry(.03*s,.09*s,.3*s),new T.MeshStandardMaterial({color:team?'#b8281e':'#2a58a8',roughness:1}));pl.position.y=.29*s;hm.add(pl)}}
  else{for(const dx of[-.045,.045]){const e=new T.Mesh(new T.CircleGeometry(.018*s,10),new T.MeshBasicMaterial({color:'#000'}));e.position.set(dx*s,.02*s,.168*s);hm.add(e)}const fin=new T.Mesh(new T.BoxGeometry(.02*s,.06*s,.3*s),met);fin.position.y=.15*s;hm.add(fin)}
  if(G&&G.helm)plume(hm,G.helm,s);put('Head',hm,c)}
 // manika (sağ kol), tozluk (sol bacak), kemer
 const tube=(a,b,r,mat,bone)=>{const d=b.clone().sub(a),L=d.length(),m=new T.Mesh(new T.CylinderGeometry(r,r*1.06,L,12,1,true),mat);m.material.side=T.DoubleSide;put(bone,m,a.clone().lerp(b,.5),new T.Quaternion().setFromUnitVectors(Y,d.normalize()))};
 const ribT=canvasTex(32,64,(g,w,h)=>{for(let y=0;y<h;y+=8){g.fillStyle=y%16?'#d8ccb0':'#b8a888';g.fillRect(0,y,w,8)}},[1,1]);
 tube(bp('lowerarm_r'),bp('hand_r'),.052*s,new T.MeshStandardMaterial({map:ribT,roughness:.9}),'lowerarm_r');
 if(arm!=='retiarius')tube(bp('calf_l').lerp(bp('foot_l'),.1),bp('foot_l').lerp(bp('calf_l'),.12),.058*s,BRONZE(),'calf_l');
 const pv=bp('pelvis'),belt=new T.Mesh(new T.TorusGeometry(.17*s,.03*s,8,24),new T.MeshStandardMaterial({color:'#b08a3a',metalness:.6,roughness:.4}));belt.rotation.x=Math.PI/2;belt.scale.set(1,.78,1);put('pelvis',belt,pv.clone().add(new T.Vector3(0,.07*s,0)));
 if(G)customGear(F,G,s,bp,put,tube,wpn,team);
}


/* ---------- 1.1: özel gladyatör teçhizatı (Premium) ---------- */
const GOLD=()=>new T.MeshStandardMaterial({color:'#e3b44c',metalness:.9,roughness:.22}),BLACK=()=>new T.MeshStandardMaterial({color:'#1b1a1c',metalness:.85,roughness:.3});
function HMAT(k){return k==='mors'?BLACK():k==='aurea'||k==='galea'?GOLD():BRONZE()}
function plume(hm,k,s){const col=k==='mors'?'#9e0d12':k==='aurea'?'#f3efe6':'#c22a1c',pm=new T.MeshStandardMaterial({color:col,roughness:1});
 if(k==='aurea'){for(const dx of[-.09,.09]){const f=new T.Mesh(new T.CylinderGeometry(.012*s,.03*s,.34*s,8),pm);f.position.set(dx*s,.27*s,-.04*s);f.rotation.z=dx*1.4;hm.add(f)}}
 else{const pl=new T.Mesh(new T.CylinderGeometry(.11*s,.11*s,.035*s,20,1,false,0,Math.PI),pm);pl.rotation.set(0,Math.PI/2,Math.PI/2);pl.position.y=.2*s;pl.scale.set(1,1,1.25);hm.add(pl);if(k==='mors'){const h1=new T.Mesh(new T.ConeGeometry(.03*s,.16*s,8),GOLD());h1.position.set(-.13*s,.12*s,0);h1.rotation.z=.7;hm.add(h1);const h2=h1.clone();h2.position.x=.13*s;h2.rotation.z=-.7;hm.add(h2)}}}
function blade(w,k,s,curved){const old=w.children.filter(c=>c.geometry&&(c.geometry.type==='BoxGeometry'&&c.position.y>.2*s||c.geometry.type==='ConeGeometry'));old.forEach(c=>w.remove(c));
 const long=k==='spatha'||k==='gallo'||k==='mors',L=(long?.62:.46)*s,
  mat=k==='mors'?new T.MeshStandardMaterial({color:'#121012',metalness:.9,roughness:.18,emissive:'#5a0606',emissiveIntensity:.35}):k==='aurea'||k==='praet'?GOLD():STEEL();
 const bl=new T.Mesh(new T.BoxGeometry((k==='mors'?.07:.055)*s,L,.012*s),mat);bl.position.y=.08*s+L/2;if(curved){bl.rotation.z=.18;bl.position.x=-.03*s}w.add(bl);
 const tp=new T.Mesh(new T.ConeGeometry((k==='mors'?.05:.039)*s,.11*s,4),mat);tp.scale.z=.22;tp.rotation.y=Math.PI/4;tp.position.y=.08*s+L+.05*s;if(curved){tp.rotation.z=.35;tp.position.x=-.08*s}w.add(tp);
 if(k==='mors'){const edge=new T.Mesh(new T.BoxGeometry(.012*s,L*.96,.016*s),new T.MeshBasicMaterial({color:'#ff3b2a'}));edge.position.copy(bl.position);edge.position.x+=.03*s;w.add(edge);const lt=new T.PointLight('#ff2a12',.35,.7*s);lt.position.y=.08*s+L*.6;w.add(lt);w.userData.mors=lt}
 if(k==='praet'||k==='aurea'||k==='mors'){const gd=w.children.find(c=>c.geometry&&c.geometry.type==='BoxGeometry'&&c.position.y<.1*s&&c.position.y>.05*s);if(gd){gd.scale.set(1.6,1,1);gd.material=GOLD()}}}
function scaleTex(dark){return canvasTex(128,128,(g,w,h)=>{g.fillStyle=dark?'#1a1818':'#5a3c16';g.fillRect(0,0,w,h);for(let y=0;y<h+8;y+=10)for(let x=(y/10%2)*8;x<w+16;x+=16){const gr=g.createRadialGradient(x,y,1,x,y,10);gr.addColorStop(0,dark?'#6a6a70':'#e8b45a');gr.addColorStop(1,dark?'#232226':'#7a5020');g.fillStyle=gr;g.beginPath();g.arc(x,y,8,0,Math.PI);g.fill()}},[3,3])}
function customGear(F,G,s,bp,put,tube,wpn,team){const Y=new T.Vector3(0,1,0);
 // gövde zırhı
 const sp1=bp('spine_01'),sp3=bp('spine_03'),nk=bp('neck_01');
 if(G.chest){const k=G.chest,dark=k==='mors',top=sp3.clone().lerp(nk,.35),bot=sp1.clone().add(new T.Vector3(0,-.04*s,0)),d=top.clone().sub(bot),L=d.length();
  if(k==='segm'||k==='mors'){const n=5;for(let i=0;i<n;i++){const t=i/(n-1),r=(.165+.02*Math.sin(t*Math.PI))*s,band=new T.Mesh(new T.CylinderGeometry(r*1.02,r,L/n*1.05,20,1,true),dark?BLACK():STEEL());band.material.side=T.DoubleSide;band.scale.z=.78;const g=new T.Group();g.add(band);put('spine_02',g,bot.clone().lerp(top,(i+.5)/n),new T.Quaternion().setFromUnitVectors(Y,d.clone().normalize()))}
   for(const side of['l','r']){const sh=new T.Mesh(new T.SphereGeometry(.11*s,14,10,0,Math.PI*2,0,Math.PI/2),dark?BLACK():STEEL());sh.scale.set(1,.55,1.1);const cv=bp('clavicle_'+side),ua=bp('upperarm_'+side);put('upperarm_'+side,sh,cv.clone().lerp(ua,.75).add(new T.Vector3(0,.05*s,0)))}
   if(dark){const trim=new T.Mesh(new T.TorusGeometry(.17*s,.012*s,6,24),GOLD());trim.rotation.x=Math.PI/2;trim.scale.z=.78;put('spine_03',trim,top.clone())}}
  else if(k==='squam'){const v=new T.Mesh(new T.CylinderGeometry(.175*s,.165*s,L*1.05,22,1,true),new T.MeshStandardMaterial({map:scaleTex(false),metalness:.6,roughness:.45,side:T.DoubleSide}));v.scale.z=.8;const g=new T.Group();g.add(v);put('spine_02',g,bot.clone().lerp(top,.5),new T.Quaternion().setFromUnitVectors(Y,d.clone().normalize()))}
  else if(k==='pector'){const pl=new T.Mesh(new T.CylinderGeometry(.11*s,.11*s,.02*s,24),BRONZE());pl.rotation.x=Math.PI/2;const face=new T.Mesh(new T.SphereGeometry(.045*s,12,8),GOLD());face.position.y=.015*s;pl.add(face);put('spine_03',pl,sp3.clone().add(new T.Vector3(0,-.02*s,.17*s)));
   for(const dx of[-.09,.09]){const st=new T.Mesh(new T.BoxGeometry(.03*s,.3*s,.01*s),new T.MeshStandardMaterial({color:'#4a2e18',roughness:.9}));st.position.set(dx*s,0,0);const g=new T.Group();g.add(st);put('spine_03',g,sp3.clone().add(new T.Vector3(dx*s,.05*s,.12*s)))}}}
 // kollar ve bacaklar
 const aM=G.chest==='mors'?BLACK:STEEL;
 if(G.manica){tube(bp('upperarm_r'),bp('lowerarm_r'),.06*s,aM(),'upperarm_r');tube(bp('lowerarm_l'),bp('hand_l'),.052*s,aM(),'lowerarm_l')}
 if(G.ocrea){tube(bp('calf_r').lerp(bp('foot_r'),.1),bp('foot_r').lerp(bp('calf_r'),.12),.058*s,G.chest==='mors'?BLACK():BRONZE(),'calf_r');const kn=new T.Mesh(new T.SphereGeometry(.06*s,12,8),GOLD());kn.scale.z=.5;put('calf_r',kn,bp('calf_r').add(new T.Vector3(0,0,.05*s)));const kn2=kn.clone();put('calf_l',kn2,bp('calf_l').add(new T.Vector3(0,0,.05*s)))}
 if(G.balteus){const pv=bp('pelvis'),b=new T.Mesh(new T.CylinderGeometry(.2*s,.2*s,.09*s,24,1,true),GOLD());b.material.side=T.DoubleSide;b.scale.z=.8;put('pelvis',b,pv.clone().add(new T.Vector3(0,.07*s,0)));
  for(let i=-2;i<=2;i++){const st=new T.Mesh(new T.BoxGeometry(.035*s,.22*s,.01*s),new T.MeshStandardMaterial({color:'#3a2414',roughness:.9}));const g=new T.Group();g.add(st);put('pelvis',g,pv.clone().add(new T.Vector3(i*.045*s,-.07*s,.16*s)))}}
 if(G.cape){const cp=new T.Mesh(new T.PlaneGeometry(.42*s,.9*s,4,8),new T.MeshStandardMaterial({color:G.cape,roughness:1,side:T.DoubleSide}));cp.position.y=-.45*s;const g=new T.Group();g.add(cp);put('spine_03',g,bp('spine_03').add(new T.Vector3(0,.1*s,-.16*s)),new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-.12))}
}

/* ---------- dövüşçü ---------- */
function fighter(sc,A,src,o){
 const root=skClone(src.scene);root.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true;m.frustumCulled=false;if(m.material){m.material=m.material.clone();if(o.tint)m.material.color.multiply(new T.Color(o.tint));if(o.skin&&m.name==='SuperHero_Male')m.material.color.multiply(new T.Color(o.skin))}}});
 const bb=new T.Box3().setFromObject(root),h0=bb.max.y-bb.min.y,s=o.h/h0;root.scale.setScalar(s);if(o.bulk){root.scale.x*=o.bulk;root.scale.z*=o.bulk}
 const g=new T.Group();g.add(root);sc.add(g);
 const mx=new T.AnimationMixer(root),C=A.clips;const act=n=>{const a=mx.clipAction(C[n]);a.enabled=true;a.setEffectiveWeight(0);a.play();return a};
 const F={g,root,mx,x:0,z:0,vx:0,hp:100,state:'base',t:0,face:1,move:0,mvW:0,walkDir:1,base:{su:act('SwU'),sl:act('SwL'),wl:act('WalkL')},full:null,fullW:0,prev:null,prevW:0,
  atk:null,hitDone:false,queue:null,blockHold:false,kdT:0,combo:0,lastHitT:-9,stun:0,downs:0,h:o.h,hits:0,blocks:0,flash:0,cine:false};
 F.base.su.setEffectiveWeight(1);F.base.sl.setEffectiveWeight(1);mx.update(.01);root.updateMatrixWorld(true);
 F.play=(n,{ts=1,from=0,fade=.09,loop=false}={})=>{const a=mx.clipAction(C[n]);if(F.full&&F.full!==a){F.prev=F.full;F.prevW=F.fullW}if(F.prev===a){F.prev=null;F.prevW=0}a.reset();a.setLoop(loop?T.LoopRepeat:T.LoopOnce,loop?Infinity:1);a.clampWhenFinished=!loop;a.timeScale=ts;a.time=from*C[n].duration;a.paused=false;a.setEffectiveWeight(0);a.play();F.full=a;F.fullName=n;F.fade=fade;return a};
 F.release=()=>{F.prev=F.full;F.prevW=F.fullW;F.full=null;F.fullName=''};
 return F}
const ATK={cut:{clip:'Sword_Regular_A',ts:.8,a0:.3,a1:.68,dmg:10,reach:1.9,push:.25,crowd:4},heavy:{clip:'Sword_Attack',ts:1.12,a0:.3,a1:.56,dmg:19,reach:2.1,push:.55,lunge:.42,crowd:7},bash:{clip:'Shield_OneShot',ts:1.05,a0:.22,a1:.55,dmg:4,reach:1.55,push:1.1,bash:1,crowd:3}};

/* ---------- ana ---------- */
export function play(cfg){return new Promise(async res=>{
 const O=overlay(),{q,g:G2,D,call}=O;
 let A;try{A=await assets()}catch(e){console.warn(e);O.close();res(null);return}
 q('.fxload')?.remove();
 const R=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});R.setPixelRatio(Math.min(devicePixelRatio||1,1.4));R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.05;R.outputColorSpace=T.SRGBColorSpace;
 const gl=R.domElement;gl.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block';O.ov.insertBefore(gl,O.cv);
 const sc=new T.Scene();sc.fog=new T.Fog('#e2cca4',60,190);
 sc.add(new T.HemisphereLight('#fff3dc','#7a5a3a',1.05));const sun=new T.DirectionalLight('#ffdcae',3.2);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-12,right:12,top:10,bottom:-10,near:1,far:80});sun.shadow.bias=-.0003;sun.shadow.normalBias=.03;sc.add(sun);sc.add(sun.target);
 const fill=new T.DirectionalLight('#a8bedc',.5);fill.position.set(10,8,20);sc.add(fill);
 const COL=colosseum(sc,A,cfg),crowdUpd=crowd3d(sc);
 const arm=cfg.arm||'murmillo',farm=cfg.foeArm||'thraex',H1=1.84,H2=1.88;
 const MG=cfg.myGear||null,P=fighter(sc,A,A.hero,{h:MG&&MG.h||H1,skin:MG&&MG.skin,bulk:MG&&MG.bulk}),E=fighter(sc,A,A.foe,{h:H2,tint:cfg.foeTint});
 gear(P,arm,1,MG);gear(E,farm,0,cfg.foeGear||null);
 const reachK=a=>a==='retiarius'||a==='hoplomachus'?1.18:1;P.rk=reachK(arm);E.rk=reachK(farm);P.shield=!['retiarius','dimachaerus'].includes(arm);E.shield=!['retiarius','dimachaerus'].includes(farm);
 // imparator
 const emp=fighter(sc,A,A.hero,{h:1.78,tint:'#e8dccc'});for(const k in emp.base)emp.base[k].setEffectiveWeight(0);
 {const toga=new T.Mesh(new T.CylinderGeometry(.2,.28,1.2,14),new T.MeshStandardMaterial({color:'#efe8dc',roughness:1}));toga.position.y=.85;emp.g.add(toga);const sash=new T.Mesh(new T.BoxGeometry(.1,1.0,.5),new T.MeshStandardMaterial({color:'#5a1a52',roughness:1}));sash.position.set(0,1.0,0);sash.rotation.z=.5;emp.g.add(sash);
  const lw=new T.Mesh(new T.TorusGeometry(.12,.025,6,14),new T.MeshStandardMaterial({color:'#4a7a2a'}));lw.rotation.x=Math.PI/2;lw.position.y=1.72;emp.g.add(lw)}
 emp.g.position.copy(COL.emperorPos);emp.g.rotation.y=0;const empIdle=emp.mx.clipAction(A.clips.Idle_FoldArms_Loop);empIdle.play();
 // efektler
 const spT=canvasTex(64,64,(g,w,h)=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,240,1)');r.addColorStop(.25,'rgba(255,220,150,.9)');r.addColorStop(1,'rgba(255,160,60,0)');g.fillStyle=r;g.fillRect(0,0,w,h)});
 const duT=canvasTex(64,64,(g,w,h)=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(215,190,150,.55)');r.addColorStop(1,'rgba(215,190,150,0)');g.fillStyle=r;g.fillRect(0,0,w,h)});
 const peT=canvasTex(32,32,(g,w,h)=>{g.fillStyle='#c8202a';g.beginPath();g.ellipse(16,16,10,6,.5,0,7);g.fill()});
 const parts=[];const burst=(x,y,z,kind,n0)=>{const n=n0||(kind==='dust'?10:kind==='petal'?3:9);for(let i=0;i<n;i++){const m=new T.Sprite(new T.SpriteMaterial({map:kind==='dust'?duT:kind==='petal'?peT:spT,transparent:true,depthWrite:false,blending:kind==='spark'||kind==='hit'?T.AdditiveBlending:T.NormalBlending,color:kind==='spark'?'#ffe3a0':'#ffffff'}));m.position.set(x+(kind==='petal'?rnd(-6,6):0),y,z+(kind==='petal'?rnd(-3,3):0));const s=kind==='dust'?rnd(.4,.8):kind==='petal'?rnd(.12,.2):rnd(.06,.18);m.scale.set(s,s,s);sc.add(m);
  parts.push({m,v:new T.Vector3(kind==='petal'?rnd(-.4,.4):rnd(-2,2),kind==='dust'?rnd(.2,.8):kind==='petal'?rnd(-1.4,-.8):rnd(-.4,2.4),kind==='petal'?rnd(-.3,.3):rnd(-.8,.8)),life:kind==='dust'?rnd(.6,1.1):kind==='petal'?6:rnd(.2,.4),t:0,kind,rot:rnd(-3,3)})}};
 // kamera
 const cam=new T.PerspectiveCamera(34,1,.1,600);let shake=0,hitstop=0,slow=1,camZ=7.5,camX=0;
 const fit=()=>{R.setSize(D.W,D.H,false);cam.aspect=D.W/D.H;cam.fov=D.W<D.H?50:32;cam.updateProjectionMatrix()};fit();addEventListener('resize',fit);
 // HUD
 const hp=q('.fxhp');hp.hidden=true;q('.fxhp>div:first-child small').textContent=(cfg.myName||'SEN').toUpperCase();q('.fxhp .on').textContent=(cfg.opName||'RAKİP').toUpperCase();
 const hpU=()=>{q('.fxhp>div:first-child b').style.width=Math.max(0,P.hp)+'%';q('.fxhp>div:last-child b').style.width=Math.max(0,E.hp)+'%'};hpU();
 q('.fxt small').textContent=cfg.kicker||'Arena';q('.fxt b').textContent=cfg.title||'Kolezyum';q('.fxpr').style.display='none';q('.fxsc small').textContent='KALABALIK';
 const S={ph:'intro',t:0,ct:0,tl:cfg.time||90,fin:false,red:0,flash:0,crowd:cl(cfg.crowd??45,5,95),quiet:0,yielded:false,res:null,cine:'',caption:''};q('.fxsc b').textContent=Math.round(S.crowd);
 // altyazı (sinematik)
 const cap=document.createElement('div');cap.style.cssText='position:absolute;left:0;right:0;bottom:16%;text-align:center;z-index:4;pointer-events:none;font-family:Cinzel,serif;color:#ffe9b8;text-shadow:0 2px 12px #000,0 0 30px rgba(0,0,0,.8);transition:opacity .5s;opacity:0;padding:0 18px';O.ov.appendChild(cap);
 const caption=(big,small)=>{cap.innerHTML=`${small?`<div style="font:600 13px Inter,system-ui,sans-serif;letter-spacing:.28em;opacity:.85;margin-bottom:6px">${small}</div>`:''}<div style="font-size:clamp(22px,5vw,46px);font-weight:900;letter-spacing:.04em">${big}</div>`;cap.style.opacity=big?1:0};
 const bars=document.createElement('div');bars.style.cssText='position:absolute;inset:0;pointer-events:none;z-index:3;box-shadow:inset 0 9vh 0 #000,inset 0 -9vh 0 #000;transition:box-shadow .8s';O.ov.appendChild(bars);
 // kontroller
 const pad=q('.fxpad');pad.style.cssText+=';left:0;right:0;transform:none;display:flex;justify-content:space-between;align-items:flex-end;padding:0 max(14px,env(safe-area-inset-left));gap:8px;width:auto;opacity:0;transition:opacity .5s';
 const narrow=()=>D.W<520;
 pad.innerHTML=`<div style="display:flex;gap:8px"><button class="ch" data-k="L">◀</button><button class="ch" data-k="R">▶</button></div><div style="display:flex;gap:8px;align-items:flex-end">${P.shield?'<button class="ch" data-k="S">KALKAN</button>':''}<button class="ch" data-k="B">SAVUN</button><button class="ch" data-k="X">AĞIR</button><button class="ch act" data-k="J">KES</button></div>`;
 const styleBtns=()=>{const n=narrow();for(const b of pad.querySelectorAll('button')){const k=b.dataset.k,big=k==='J',mv=k==='L'||k==='R';const sz=mv?(n?54:66):big?(n?72:88):(n?52:66);b.style.minWidth=b.style.width=sz+'px';b.style.height=sz+'px';b.style.fontSize=(n?10:13)+'px';b.style.padding='0';b.style.borderRadius='50%'}};styleBtns();addEventListener('resize',styleBtns);
 const IN={L:0,R:0,B:0};const press=(k,down)=>{if(S.ph!=='play')return;if(k==='L'||k==='R'||k==='B'){IN[k]=down?1:0;return}if(down)attack(P,k==='J'?'cut':k==='X'?'heavy':'bash')};
 for(const b of pad.querySelectorAll('button')){const k=b.dataset.k;b.addEventListener('pointerdown',e=>{e.preventDefault();b.classList.add('hit');b.setPointerCapture?.(e.pointerId);press(k,true)});const up=()=>{b.classList.remove('hit');press(k,false)};b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);b.addEventListener('lostpointercapture',up)}
 const KM={ArrowLeft:'L',KeyA:'L',ArrowRight:'R',KeyD:'R',ArrowDown:'B',KeyS:'B',ShiftLeft:'B',KeyJ:'J',KeyZ:'J',Space:'J',KeyK:'X',KeyX:'X',KeyC:'S',KeyL:'S'};
 const kd=e=>{const card=q('.fxcard');if(card.classList.contains('on')&&(e.code==='Space'||e.code==='Enter')){e.preventDefault();card.querySelector('.fxgo')?.click();return}if(S.ph==='intro'&&(e.code==='Space'||e.code==='Enter'||e.code==='Escape')){e.preventDefault();skipIntro();return}const k=KM[e.code];if(!k)return;e.preventDefault();if(e.repeat)return;if(k==='S'&&!P.shield)return;press(k,true)};
 const ku=e=>{const k=KM[e.code];if(k)press(k,false)};addEventListener('keydown',kd);addEventListener('keyup',ku);
 q('.fxhint').textContent=narrow()?'◀ ▶ yürü · KES hızlı · AĞIR güçlü · SAVUN basılı tut':'◀ ▶ yürü · Z/Boşluk KES · X AĞIR · C KALKAN · ↓ SAVUN';q('.fxhint').style.opacity=0;
 const skip=document.createElement('button');skip.className='fxb';skip.textContent='Geç ▸';skip.style.cssText='position:absolute;right:max(14px,env(safe-area-inset-right));bottom:12%;z-index:6;padding:8px 14px';O.ov.appendChild(skip);skip.onclick=()=>skipIntro();
 q('.fxx').textContent='Teslim ol';q('.fxx').onclick=()=>{if(S.ph==='play'){S.yielded=true;lose()}else if(S.ph==='intro')skipIntro()};
 const card=q('.fxcard');

 /* ---- sinematik giriş ---- */
 const yr=cfg.year||80,ttl=cfg.col?'KOLEZYUM':'AMPHITHEATRUM';
 P.x=-AX+3.5;E.x=AX-3.5;P.face=1;E.face=-1;P.cine=E.cine=true;
 const walkIn=()=>{for(const F of[P,E]){F.play('Walk_Formal_Loop',{loop:true,ts:1});F.fullW=1}};walkIn();
 const FP=F=>[F.x,0,0];
 const shots=[ // [süre, kamera başlangıç, bitiş, bakış başlangıç, bitiş] (fonksiyonlar dövüşçüyü izler)
  [4.6,[18,26,24],[-14,18,18],[0,3,-4],[-8,2,0]],
  [4.4,()=>[P.x-3.2,1.7,4.6],()=>[P.x-1.6,1.5,3.6],()=>[P.x+1.5,1.45,0],()=>[P.x+1.2,1.55,0]],
  [4.0,()=>[E.x+3.2,1.7,4.6],()=>[E.x+1.6,1.5,3.6],()=>[E.x-1.5,1.45,0],()=>[E.x-1.2,1.55,0]],
  [3.6,[0,1.5,6.2],[0,1.7,4.6],[0,6,COL.emperorPos.z],[0,6.2,COL.emperorPos.z]],
  [2.6,[0,9.4,COL.emperorPos.z+11],[0,8.2,COL.emperorPos.z+8.5],[0,6.3,COL.emperorPos.z],[0,6.3,COL.emperorPos.z]]];
 const SHT=shots.reduce((a,s)=>a+s[0],0);let introT=0,shotI=-1,salute=false;
 const capsAt=[()=>caption(ttl,`MS ${yr} · İmparator ${cfg.emp||'Titus'} izliyor`),()=>caption(cfg.myName||'Sen',ARMN[arm]||''),()=>caption(cfg.opName||'Rakip',(ARMN[farm]||'')+(cfg.final?' · BÜYÜK FİNAL':'')),()=>caption('AVE IMPERATOR!','Morituri te salutant'),()=>caption('İmparator başını salladı','Dövüş başlasın')];
 const v3=a=>{if(typeof a==='function')a=a();return new T.Vector3(a[0],a[1],a[2])};
 function intro(dt){introT+=dt;let t=introT,i=0;while(i<shots.length&&t>shots[i][0]){t-=shots[i][0];i++}
  if(i>=shots.length){startFight();return}
  if(i!==shotI){shotI=i;capsAt[i]();if(i===0){crowd(.4);roar()}if(i===1||i===2){SFX.horn&&SFX.horn()}if(i===4){roar();emp.mx.clipAction(A.clips.Yes).reset().setLoop(T.LoopOnce,1).play();empIdle.crossFadeTo(emp.mx.clipAction(A.clips.Yes),.3,false)}}
  const sh=shots[i],k=ease(cl(t/sh[0],0,1));cam.position.lerpVectors(v3(sh[1]),v3(sh[2]),k);cam.lookAt(v3(sh[3]).lerp(v3(sh[4]),k));
  // yürüyüş: merkeze
  const tgt=1.5;for(const F of[P,E]){const goal=F===P?-tgt:tgt;if(Math.abs(F.x-goal)>.05){F.x+=Math.sign(goal-F.x)*Math.min(Math.abs(goal-F.x),dt*1.55)}else if(F.fullName==='Walk_Formal_Loop'){F.play('Sword_Idle',{loop:true,fade:.3})}}
  const tSal=shots[0][0]+shots[1][0]+shots[2][0];
  if(introT>tSal&&!salute){salute=true;for(const F of[P,E]){F.play('Yes',{ts:.9,fade:.25});F.salute=true}roar();crowd(.8)}
  for(const F of[P,E]){if(salute&&introT<tSal+shots[3][0]){F.face=0}else F.face=F===P?1:-1}
  const sg=sc.userData;for(const s of[-1,1]){const gr=sg['gate'+s];if(gr)gr.position.y=lerp(gr.position.y,introT<.4?1.95:6.2,dt*.9)}}
 function skipIntro(){if(S.ph!=='intro')return;P.x=-1.5;E.x=1.5;startFight()}
 function startFight(){if(S.ph!=='intro')return;S.ph='count';caption('');skip.remove();bars.style.boxShadow='inset 0 0 0 #000';hp.hidden=false;pad.style.opacity=1;q('.fxhint').style.opacity=1;
  for(const F of[P,E]){F.cine=false;F.salute=false;F.state='base';F.release();F.face=F===P?1:-1}
  emp.mx.stopAllAction();empIdle.reset().play();
  let n=3;call('3','','big');SFX.thud();const iv=setInterval(()=>{n--;if(n>0){call(String(n),'','big');SFX.thud()}else{clearInterval(iv);call('PUGNA!','dövüş','big');SFX.horn&&SFX.horn();roar();crowd(.55);S.ph='play';setTimeout(()=>{const h=q('.fxhint');if(h)h.style.opacity=0},7000)}},650)}
 // kart: başlangıç
 card.innerHTML=`<div class="in"><small class="k">${cfg.kicker||'Arena'}</small><h3>${cfg.title||'Kolezyum'}</h3><p>${cfg.hint||'Kalabalığı coştur, rakibini yere ser.'}</p><div class="fxhow"><div><b>①</b><b style="font-size:14px">KES · AĞIR</b>Hızlı kesiş ya da güçlü savuruş</div><div><b>②</b><b style="font-size:14px">SAVUN</b>${P.shield?'Kalkanla blok; KALKAN ile itip gardını kır':'Silahınla blok yap'}</div><div><b>③</b><b style="font-size:14px">KALABALIK</b>Seri vuruşlar kalabalığı coşturur; yenilirsen merhamet onlarda</div></div><button class="fxgo">ARENAYA ÇIK</button></div>`;card.classList.add('on');
 S.ph='wait';
 card.querySelector('.fxgo').onclick=()=>{ac();crowdStart();crowd(.35);musicStart(.25);card.classList.remove('on');S.ph='intro'};

 /* ---- mekanik ---- */
 const busy=F=>F.state!=='base'&&F.state!=='block';
 function attack(F,k){if(F.cine||['down','ko','win','hit','beg'].includes(F.state))return;if(k==='bash'&&!F.shield)return;
  if(F.state==='atk'){const fr=F.full?F.full.time/F.full.getClip().duration:1;if(fr>.5)F.queue=k;return}
  const d=ATK[k];F.state='atk';F.atk=d;F.hitDone=false;F.queue=null;F.play(d.clip,{ts:d.ts,fade:.06});F.lungeLeft=d.lunge||0;SFX.whoosh&&SFX.whoosh(k==='heavy'?.8:.55)}
 const dist=()=>Math.abs(E.x-P.x);
 function hit(att,def){const d=att.atk,dx=Math.abs(def.x-att.x);if(dx>d.reach*att.rk)return;att.hitDone=true;const me=att===P;
  const hy=def.h*.78;
  if(def.state==='block'&&!d.bash){def.blocks++;def.vx+=att.face*d.push*1.2;att.vx-=att.face*.5;SFX.clang?SFX.clang():SFX.thud();burst(def.x-att.face*.35,hy-.15,.2,'spark',12);shake=Math.max(shake,.14);hitstop=.05;if(def===P){call('KALKANLA KARŞILADIN!','şimdi karşılık ver','big');S.crowd=cl(S.crowd+2,0,100)}else if(Math.random()<.5)call('BLOKLADI','KALKAN ile gardını kır','bad');return}
  if(d.bash&&def.state==='block'){def.state='hit';def.atk=null;def.play('Hit_Chest',{ts:.7,fade:.04});def.stun=.75;def.vx+=att.face*2.2;SFX.shieldWood?SFX.shieldWood():SFX.thud();shake=.25;if(me){call('GARDINI KIRDIN!','vur!','big');S.crowd=cl(S.crowd+5,0,100)}else call('GARDIN KIRILDI','','bad');return}
  const counter=def.state==='atk'&&def.full&&def.full.time/def.full.getClip().duration<(def.atk?.a0||.3);
  if(att.t-att.lastHitT<1.3)att.combo++;else att.combo=1;att.lastHitT=att.t;
  let dmg=d.dmg*(counter?1.5:1)*(att.combo>=3?1.2:1)*(me?(cfg.myDmg||1):(cfg.foeDmg||1));def.hp=Math.max(0,def.hp-dmg);att.hits++;hpU();def.vx+=att.face*d.push*(counter?1.6:1)*2.4;def.flash=.2;
  burst(def.x-att.face*.25,hy,.2,'hit');burst(def.x,.15,0,'dust',4);shake=Math.max(shake,d===ATK.heavy?.38:.22);hitstop=d===ATK.heavy?.1:.06;SFX.thud();if(Math.random()<.75)SFX.hurt();
  if(def===P)S.red=.5;else S.flash=.12;
  if(me){S.crowd=cl(S.crowd+d.crowd+(att.combo>=2?att.combo*1.5:0)+(counter?4:0),0,100);S.quiet=0;if(counter)call('KARŞI VURUŞ!','x1.5 hasar','big');else if(att.combo>=3)call(att.combo+' SERİ!','kalabalık coşuyor','big')}
  else S.crowd=cl(S.crowd-1.5,0,100);
  crowd(.35+S.crowd/220);if(att.combo>=2||d===ATK.heavy)roar();
  if(def.hp<=0){if(me)win();else lose();return}
  const thr=[50].find(t=>def.hp<=t&&def.hp+dmg>t);
  if(thr||att.combo>=4){knock(def,att);return}
  def.state='hit';def.atk=null;def.queue=null;def.play(d===ATK.heavy?'Hit_Chest':'Hit_Head',{ts:.8,fade:.04});def.stun=d===ATK.heavy?.55:.42}
 function knock(def,att){def.state='down';def.atk=null;def.downs++;def.play('Hit_Knockback',{fade:.05});def.vx+=att.face*1.8;def.kdT=0;att.combo=0;roar();SFX.boom&&SFX.boom();shake=.5;slow=.35;setTimeout(()=>slow=1,450);
  if(att===P)S.crowd=cl(S.crowd+10,0,100);call(def===P?'YERE DÜŞTÜN!':'YERE SERDİN!',def===P?'kalk!':'kalabalık ayakta!',def===P?'bad':'big');setTimeout(()=>burst(def.x+att.face*.9,.1,0,'dust'),420)}
 function win(){if(S.fin||S.ph==='end')return;S.ph='end';pad.style.opacity=0;E.state='ko';E.atk=null;E.play('Death01',{ts:1.05,fade:.05});E.vx+=P.face*1.2;slow=.25;shake=.7;roar();crowd(1);SFX.boom&&SFX.boom();
  setTimeout(()=>{slow=1;burst(E.x+P.face*1.1,.1,0,'dust')},700);call('VICTOR!','kalabalık adını haykırıyor','big');S.crowd=cl(S.crowd+15,0,100);
  setTimeout(()=>{P.state='win';P.play('Yes',{fade:.25});for(let i=0;i<30;i++)setTimeout(()=>burst(P.x,rnd(7,11),0,'petal',2),i*80)},900);S.endCam={t:0,mode:'win'};
  setTimeout(()=>end({win:true}),5200)}
 async function lose(){if(S.fin||S.ph==='end')return;S.ph='end';pad.style.opacity=0;P.state='down';P.atk=null;P.play('Hit_Knockback',{fade:.05});E.state='win';E.release();setTimeout(()=>{E.play('Yes',{fade:.25})},900);roar();
  call(S.yielded?'TESLİM OLDUN':'YENİLDİN','kalabalık imparatora bakıyor','bad');S.endCam={t:0,mode:'lose'};
  await new Promise(r=>setTimeout(r,2600));
  caption(S.crowd>50?'“Mitte! Mitte!”':'“Iugula!”','Kalabalık bağırıyor…');crowd(.9);
  await new Promise(r=>setTimeout(r,1800));
  const ok=cfg.decide?await cfg.decide(S.crowd,S.yielded):Math.random()<.5;
  emp.mx.stopAllAction();const y=emp.mx.clipAction(A.clips.Yes);y.reset().setLoop(T.LoopOnce,1).clampWhenFinished=true;y.play();if(!ok){emp.root.rotation.z=0}
  caption(ok?'MISSIO':'IUGULA',ok?'İmparator hayatını bağışladı':'İmparator başparmağını çevirdi');ok?roar():SFX.boom&&SFX.boom();
  await new Promise(r=>setTimeout(r,2600));
  if(!ok){bars.style.transition='background 2s';bars.style.background='rgba(0,0,0,.92)';await new Promise(r=>setTimeout(r,1800))}
  end({win:false,spared:ok})}
 function end(r){if(S.fin)return;S.fin=true;caption('');
  const out={win:!!r.win,spared:!!r.spared,hpFrac:cl(P.hp/100,0,1),crowd:Math.round(S.crowd),hits:P.hits,blocks:P.blocks,yielded:S.yielded};
  alive=false;cancelAnimationFrame(raf);removeEventListener('resize',fit);removeEventListener('resize',styleBtns);removeEventListener('keydown',kd);removeEventListener('keyup',ku);crowdStop();musicStop();R.dispose();sc.traverse(o=>{if(o.geometry)o.geometry.dispose()});O.close();res(out)}

 /* ---- yapay zekâ ---- */
 const lvl=cl(cfg.level??.5,0,1);const AI={t:1,plan:'approach',blockT:0,aggr:.4+lvl*.35,react:.25+lvl*.4};
 function ai(dt){const F=E;if(S.ph!=='play'){F.move=0;return}AI.t-=dt;AI.blockT-=dt;if(F.state==='block'&&AI.blockT<=0)F.blockHold=false;
  if(P.state==='atk'&&!AI.saw&&F.state==='base'&&dist()<2.4){AI.saw=true;if(Math.random()<AI.react&&P.atk!==ATK.bash){F.blockHold=true;AI.blockT=rnd(.45,.8)}else if(Math.random()<.2){AI.plan='retreat';AI.t=.4}}
  if(P.state!=='atk')AI.saw=false;if(busy(F)){F.move=0;return}const d=dist();
  if(AI.t<=0){AI.t=rnd(.25,.55);if(d>2.0)AI.plan=Math.random()<.85?'approach':'wait';else if(d<1.1)AI.plan='retreat';else{const r=Math.random();AI.plan=r<AI.aggr?'attack':r<AI.aggr+.2?'wait':r<AI.aggr+.3?'retreat':'guard'}}
  F.move=AI.plan==='approach'?(P.x>E.x?1:-1):AI.plan==='retreat'?(P.x>E.x?-1:1):0;
  if(AI.plan==='attack'&&!F.blockHold){const k=P.state==='block'&&F.shield&&Math.random()<.5?'bash':Math.random()<.65?'cut':'heavy';attack(F,k);if(Math.random()<.3+lvl*.3)F.queue='cut';AI.plan='wait';AI.t=rnd(.6,1.2)-lvl*.3}
  if(AI.plan==='guard'){F.blockHold=true;AI.blockT=.5;AI.plan='wait'}}

 /* ---- dövüşçü güncelle ---- */
 const WALK=1.6;
 function stepF(F,dt){F.t+=dt;F.flash=Math.max(0,F.flash-dt);const other=F===P?E:P;
  if(!F.cine&&F.state!=='win'&&F.state!=='ko'&&F.state!=='down')F.face=other.x>F.x?1:-1;
  if(F===P)F.blockHold=!!IN.B;
  if(!F.cine){
   if(F.state==='base'&&F.blockHold){F.state='block';F.play('Sword_Block',{from:.12,fade:.07})}
   if(F.state==='block'){if(F.full&&F.full.time>F.full.getClip().duration*.38)F.full.paused=true;if(!F.blockHold){F.state='base';F.release()}}
   if(F.state==='atk'&&F.full){const fr=F.full.time/F.full.getClip().duration;if(F.lungeLeft>0&&fr>.2&&fr<.55){const v=F.lungeLeft*dt*5;F.x+=F.face*v;F.lungeLeft-=v}
    if(!F.hitDone&&fr>=F.atk.a0&&fr<=F.atk.a1&&S.ph==='play')hit(F,other);
    if(fr>=.92||(fr>=.72&&F.queue)){const qd=F.queue;F.state='base';F.atk=null;F.release();if(qd)attack(F,qd)}}
   if(F.state==='hit'){F.stun-=dt;if(F.stun<=0){F.state='base';F.release()}}
   if(F.state==='down'&&S.ph==='play'){F.kdT+=dt;if(F.kdT>1.3&&F.fullName==='Hit_Knockback')F.play('LayToIdle',{ts:1.15,fade:.12});if(F.kdT>2.7){F.state='base';F.release();if(F===P)call('AYAĞA KALKTIN','','big')}}}
  let mv=F.cine?0:(F===P?(IN.R-IN.L):F.move)||0;if(F.state!=='base'||S.ph!=='play')mv=0;
  F.mvW=lerp(F.mvW,Math.abs(mv),Math.min(1,dt*10));F.x+=mv*WALK*dt;F.walkDir=mv*F.face>=0?1:-1;F.x+=F.vx*dt;F.vx*=Math.pow(.02,dt);
  const tgt=F.full?1:0;F.fullW=lerp(F.fullW,tgt,Math.min(1,dt/(F.fade||.09)));F.prevW=Math.max(0,F.prevW-dt/.09);
  if(F.prev&&(F.prevW<=0||F.prev===F.full)){if(F.prev!==F.full){F.prev.setEffectiveWeight(0);F.prev.stop()}F.prev=null}
  const b=1-Math.max(F.fullW,Math.min(1,F.prevW)),B=F.base;B.su.setEffectiveWeight(b);B.sl.setEffectiveWeight(b*(1-F.mvW));B.wl.setEffectiveWeight(b*F.mvW);B.wl.timeScale=F.walkDir*1.1;
  if(F.full)F.full.setEffectiveWeight(F.fullW*(1-Math.min(1,F.prevW)*.5));if(F.prev)F.prev.setEffectiveWeight(F.prevW);
  F.g.position.set(F.x,0,F.z);const ry=F.face===0?Math.PI:(F.face>0?Math.PI/2-.3:-Math.PI/2+.3);let dr=ry-F.g.rotation.y;while(dr>Math.PI)dr-=Math.PI*2;while(dr<-Math.PI)dr+=Math.PI*2;F.g.rotation.y+=dr*Math.min(1,dt*(F.cine?4:12))}
 function sep(){const min=1.0,d=E.x-P.x,ad=Math.abs(d);if(ad<min&&S.ph!=='intro'){const p=(min-ad)/2,s=Math.sign(d)||1;if(P.state!=='down'&&P.state!=='ko')P.x-=s*p;if(E.state!=='down'&&E.state!=='ko')E.x+=s*p}for(const F of[P,E])F.x=cl(F.x,-AX+1.5,AX-1.5)}

 /* ---- döngü ---- */
 let raf,last=performance.now(),alive=true;const look=new T.Vector3();
 function frame(now){if(!alive)return;raf=requestAnimationFrame(frame);let dt=Math.min(.05,(now-last)/1000);last=now;if(hitstop>0){hitstop-=dt;dt*=.08}dt*=slow;S.t+=dt;
  if(S.ph==='intro')intro(dt);
  if(S.ph==='play'){S.tl-=dt;S.quiet+=dt;if(S.quiet>4)S.crowd=cl(S.crowd-dt*1.5,0,100);q('.fxsc b').textContent=Math.round(S.crowd);
   if(S.tl<=0){if(P.hp>=E.hp)win();else lose()}}
  ai(dt);stepF(P,dt);stepF(E,dt);sep();
  for(const F of[P,E,emp])F.mx.update(dt);crowdUpd(S.t,cl((S.crowd-30)/70,0,1)*(S.ph==='play'||S.ph==='end'?1:.6)+(S.ph==='intro'&&salute?.5:0));
  for(const f of sc.userData.fires||[])f.intensity=2.6+Math.sin(S.t*13+f.position.z)*.6;
  for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.t+=dt;p.m.position.addScaledVector(p.v,dt);if(p.kind==='hit'||p.kind==='spark')p.v.y-=5*dt;if(p.kind==='petal'){p.m.material.rotation+=p.rot*dt;if(p.m.position.y<.05){p.v.set(0,0,0)}}const k=1-p.t/p.life;p.m.material.opacity=Math.max(0,p.kind==='petal'?Math.min(1,k*4):k);if(p.kind==='dust')p.m.scale.multiplyScalar(1+dt*.8);if(p.t>=p.life){sc.remove(p.m);p.m.material.dispose();parts.splice(i,1)}}
  // kamera
  if(S.ph!=='intro'&&S.ph!=='wait'){const mid=(P.x+E.x)/2,sp=Math.abs(E.x-P.x),port=D.W<D.H;let wantZ=(port?6.4:6.0)+sp*(port?1.45:.85),wantX=mid,ly=1.25,cy=1.85;
   if(S.endCam){S.endCam.t+=dt;if(S.endCam.mode==='win'){const a=S.endCam.t*.35;wantX=P.x+Math.sin(a)*2.5;wantZ=4.6+Math.cos(a)*1.2}else if(S.endCam.t>2.4){wantX=lerp(mid,0,cl((S.endCam.t-2.4)/1.2,0,1));ly=lerp(1.25,6,cl((S.endCam.t-2.4)/1.2,0,1));cy=lerp(1.85,3,cl((S.endCam.t-2.4)/1.2,0,1))}}
   camZ=lerp(camZ,wantZ,Math.min(1,dt*3));camX=lerp(camX,wantX,Math.min(1,dt*3.5));shake=Math.max(0,shake-dt*1.6);
   cam.position.set(camX-.4+(Math.random()-.5)*shake*.2,cy+(Math.random()-.5)*shake*.15+(port?.25:0),camZ);
   const lt=S.endCam&&S.endCam.mode==='lose'&&S.endCam.t>2.4?new T.Vector3(0,ly,lerp(0,COL.emperorPos.z,cl((S.endCam.t-2.4)/1.2,0,1))):new T.Vector3(camX,ly+(port?.35:0),0);look.lerp(lt,Math.min(1,dt*4));if(look.lengthSq()===0)look.copy(lt);cam.lookAt(look)}
  else if(S.ph==='wait'){const a=S.t*.06;cam.position.set(Math.sin(a)*22,24,Math.cos(a)*16);cam.lookAt(0,3,0)}
  sun.position.set(cam.position.x*0+(-14),26,16);sun.target.position.set(S.ph==='intro'?cam.position.x*.3:(P.x+E.x)/2,0,0);sun.position.x+=sun.target.position.x;
  if(!window.__a3fast)R.render(sc,cam);
  const g=G2;g.clearRect(0,0,D.W,D.H);S.red=Math.max(0,S.red-dt*1.6);S.flash=Math.max(0,S.flash-dt*2);
  const vg=g.createRadialGradient(D.W/2,D.H*.5,Math.min(D.W,D.H)*.35,D.W/2,D.H*.5,Math.max(D.W,D.H)*.75);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,`rgba(${S.red>0?'120,0,0':'10,5,0'},${.32+S.red*.6})`);g.fillStyle=vg;g.fillRect(0,0,D.W,D.H);
  if(S.flash>0){g.fillStyle=`rgba(255,240,210,${S.flash*.5})`;g.fillRect(0,0,D.W,D.H)}}
 window.__a3={P,E,S,IN,AI,press,attack,skipIntro,get dist(){return dist()}};
 raf=requestAnimationFrame(frame)})}

/* ---------- 1.1: vitrin (yaratma ekranı önizlemesi) ---------- */
export async function preview(host,cfg){let A;try{A=await assets()}catch(e){return null}
 const R=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});R.setPixelRatio(Math.min(devicePixelRatio||1,2));R.outputColorSpace=T.SRGBColorSpace;R.toneMapping=T.ACESFilmicToneMapping;R.shadowMap.enabled=true;
 const cv=R.domElement;cv.style.cssText='width:100%;height:100%;display:block;touch-action:pan-y';host.appendChild(cv);
 const sc=new T.Scene();sc.add(new T.HemisphereLight('#fff3dc','#6a5238',1.25));const k=new T.DirectionalLight('#ffe2b0',2.2);k.position.set(3,6,5);k.castShadow=true;sc.add(k);const rim=new T.DirectionalLight('#a8bedc',.9);rim.position.set(-4,3,-4);sc.add(rim);
 const fl=new T.Mesh(new T.CircleGeometry(1.3,40),new T.MeshStandardMaterial({color:'#6b5338',roughness:1}));fl.rotation.x=-Math.PI/2;fl.receiveShadow=true;sc.add(fl);
 const cam=new T.PerspectiveCamera(30,1,.1,50);let P=null,yaw=.5,drag=null,raf=0,alive=true;
 const build=c=>{if(P){sc.remove(P.g);P.g.traverse(o=>{if(o.geometry)o.geometry.dispose()})}const G=c.gear||{};P=fighter(sc,A,A.hero,{h:G.h||1.84,skin:G.skin,bulk:G.bulk});gear(P,c.arm||'murmillo',1,G);P.g.rotation.y=yaw};
 build(cfg);
 const fit=()=>{const w=host.clientWidth||300,h=host.clientHeight||400;R.setSize(w,h,false);cam.aspect=w/h;const H=(P&&P.h)||1.84;cam.position.set(0,H*.62,H*2.35/Math.min(1,cam.aspect*1.6));cam.lookAt(0,H*.52,0);cam.updateProjectionMatrix()};fit();
 cv.addEventListener('pointerdown',e=>{drag=e.clientX});addEventListener('pointerup',()=>drag=null);cv.addEventListener('pointermove',e=>{if(drag==null)return;yaw+=(e.clientX-drag)*.012;drag=e.clientX});
 const clk=new T.Clock();const loop=()=>{if(!alive)return;raf=requestAnimationFrame(loop);const dt=Math.min(.05,clk.getDelta());if(drag==null)yaw+=dt*.35;if(P){P.g.rotation.y=yaw;P.mx.update(dt)}R.render(sc,cam)};loop();
 const ro=new ResizeObserver(fit);ro.observe(host);
 return{update(c){build(c);fit()},dispose(){alive=false;cancelAnimationFrame(raf);ro.disconnect();R.dispose();cv.remove()}}}
