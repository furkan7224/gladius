// Gladius — gerçek zamanlı 3D sokak dövüşü (iskeletli modeller, gerçek animasyon)
import * as T from '../js/three.module.min.js';
import {GLTFLoader} from '../js/GLTFLoader.js';
import {clone as skClone} from '../js/SkeletonUtils.js';
import {SFX,ac,crowdStart,crowd,crowdStop,musicStart,musicStop,overlay,roar,freeMem} from './film.js';
const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),rnd=(a,b)=>a+Math.random()*(b-a),lerp=(a,b,t)=>a+(b-a)*t;
export function ok(){try{const c=document.createElement('canvas');return!!(c.getContext('webgl2')||c.getContext('webgl'))}catch(e){return false}}

/* ---------- varlıklar ---------- */
let ASSETS=null;
/* iPhone/Safari: data: adresli buffer'ı fetch etmeden GLB'ye çevirip yükle */
async function loadM(L,n){
 try{const r=await fetch('m3d/'+n+'.json');if(!r.ok)throw new Error('m3d '+r.status);const j=await r.json();const B=j.buffers[0];
  const s64=B.uri.slice(B.uri.indexOf(',')+1),bs=atob(s64),bin=new Uint8Array(bs.length);for(let i=0;i<bs.length;i++)bin[i]=bs.charCodeAt(i);
  delete B.uri;B.byteLength=bin.length;
  let js=new TextEncoder().encode(JSON.stringify(j));const jp=(4-js.length%4)%4,bp=(4-bin.length%4)%4;
  const total=12+8+js.length+jp+8+bin.length+bp,glb=new ArrayBuffer(total),dv=new DataView(glb),u8=new Uint8Array(glb);
  dv.setUint32(0,0x46546C67,true);dv.setUint32(4,2,true);dv.setUint32(8,total,true);
  dv.setUint32(12,js.length+jp,true);dv.setUint32(16,0x4E4F534A,true);u8.set(js,20);for(let i=0;i<jp;i++)u8[20+js.length+i]=0x20;
  let o=20+js.length+jp;dv.setUint32(o,bin.length+bp,true);dv.setUint32(o+4,0x004E4942,true);u8.set(bin,o+8);
  return await new Promise((res,rej)=>L.parse(glb,'',res,rej))}
 catch(e){console.warn('GLB yolu olmadı, normal yükleme',n,e);return L.loadAsync('m3d/'+n+'.json')}}
const MOB=/iPhone|iPad|iPod|Android/i.test(navigator.userAgent)||(navigator.maxTouchPoints>1&&/Mac/.test(navigator.platform));
async function assets(){if(ASSETS)return ASSETS;const L=new GLTFLoader();
 const [hero,foe,a,b]=await Promise.all(['hero','foe','fight','fight_2'].map(n=>loadM(L,n)));
 const clips={};for(const c of[...a.animations,...b.animations])clips[c.name]=c;
 const LEG=/^(thigh|calf|foot|ball|pelvis|root)/;const part=(c,up)=>new T.AnimationClip(c.name+(up?'_U':'_L'),c.duration,c.tracks.filter(t=>LEG.test(t.name)!==up));
 clips.GuardU=part(clips.Punch_Jab,true);clips.IdleL=part(clips.Idle_Loop,false);clips.IdleU=part(clips.Idle_Loop,true);clips.WalkL=part(clips.Walk_Loop,false);
 const tl=new T.TextureLoader(),tx=(n,r)=>{const t=tl.load('img/'+n+'.webp');t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(r[0],r[1]);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
 ASSETS={hero,foe,clips,tx};return ASSETS}

/* ---------- sokak ---------- */
function canvasTex(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
function street(sc,A){
 const box=(x,y,z,w,h,d,m,cast=true)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=cast;o.receiveShadow=true;sc.add(o);return o};
 const ground=new T.Mesh(new T.PlaneGeometry(80,24),new T.MeshStandardMaterial({map:A.tx('w3/t_stone',[22,7]),color:'#cdbca0',roughness:.92}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;sc.add(ground);
 // ortadaki eski taş (dövüş alanı hissi)
 const gutter=new T.Mesh(new T.PlaneGeometry(80,.35),new T.MeshStandardMaterial({color:'#4a3a2a',roughness:1}));gutter.rotation.x=-Math.PI/2;gutter.position.set(0,.005,-2.05);sc.add(gutter);
 const wallM=c=>new T.MeshStandardMaterial({map:A.tx('w3/t_wall',[2,2]),color:c,roughness:.95});
 const dark=new T.MeshStandardMaterial({color:'#1a120c',roughness:1}),wood=new T.MeshStandardMaterial({color:'#5a3a22',roughness:.85}),beam=new T.MeshStandardMaterial({color:'#3e2a18',roughness:.9}),roof=new T.MeshStandardMaterial({map:A.tx('w3/t_tiles',[4,1]),roughness:.8}),red=new T.MeshStandardMaterial({color:'#8e3a26',roughness:.95});
 const tints=['#e8d2ae','#d9b48a','#e2c7a0','#cfa57c','#ead9bb'];let x=-34;
 while(x<34){const w=rnd(4.5,7),h=rnd(6.5,10),z=-3.6;box(x+w/2,h/2,z-1.5,w,h,3,wallM(tints[(Math.random()*tints.length)|0]));
  box(x+w/2,.55,z+.02,w,1.1,.06,red,false);box(x+w/2,h+.15,z-1.4,w+.4,.3,3.4,roof);box(x+w/2,h-.1,z+.1,w+.3,.14,.3,beam,false);
  const dx=x+rnd(1,w-1.6);const dr=box(dx+.6,1.2,z+.03,1.3,2.4,.06,Math.random()<.5?dark:wood,false);
  for(const wy of[3.6,6.2])if(wy<h-1){for(let k=0;k<Math.floor(w/2.4);k++){box(x+1.1+k*2.4,wy,z+.03,.8,1.05,.06,dark,false);box(x+.6+k*2.4,wy,z+.08,.25,1.1,.06,wood,false)}}
  if(Math.random()<.6){const bx=x+w/2;box(bx,3.0,z+.55,w*.6,.12,1.1,wood);for(let k=0;k<4;k++)box(bx-w*.28+k*w*.19,2.5,z+1.05,.08,1,.08,wood)}
  if(Math.random()<.55){const cols=[['#b3412c','#e9dcc0'],['#7a5a2a','#e0caa0'],['#5b6f4a','#e8e0cc']][(Math.random()*3)|0];const aw=new T.Mesh(new T.PlaneGeometry(rnd(2,3),1.4),new T.MeshStandardMaterial({map:canvasTex(64,16,(g,w2,h2)=>{for(let k=0;k<8;k++){g.fillStyle=cols[k%2];g.fillRect(k*8,0,8,h2)}}),side:T.DoubleSide,roughness:1}));aw.position.set(x+rnd(1.5,w-1.5),2.75,z+.7);aw.rotation.x=-Math.PI/2+.42;aw.castShadow=true;sc.add(aw)}
  x+=w+rnd(0,.6)}
 // amforalar, sandıklar, çuvallar
 const amM=new T.MeshStandardMaterial({color:'#a8582f',roughness:.7});const amph=(px,pz,s=1)=>{const pts=[];for(let i=0;i<=12;i++){const t=i/12;pts.push(new T.Vector2(.04+Math.sin(t*Math.PI)*.2*s+(t<.12?.05:0),t*.72*s))}const m=new T.Mesh(new T.LatheGeometry(pts,16),amM);m.position.set(px,0,pz);m.castShadow=m.receiveShadow=true;sc.add(m)};
 const crM=new T.MeshStandardMaterial({color:'#7a5532',roughness:.9});const sack=new T.MeshStandardMaterial({color:'#b59a6e',roughness:1});
 for(const [px,pz] of[[-5.2,-3],[-4.7,-3.2],[4.6,-3.1],[6.9,-2.9],[-8.5,-3]])amph(px,pz,rnd(.85,1.1));
 for(const [px,pz] of[[5.4,-3.1],[5.9,-2.6],[-6.3,-3.1],[9.5,-3]]){const s=rnd(.5,.7);const c=box(px,s/2,pz,s,s,s,crM);c.rotation.y=rnd(-.3,.3)}
 for(const [px,pz] of[[-3.9,-3.1],[7.6,-3.15]]){const m=new T.Mesh(new T.SphereGeometry(.32,12,10),sack);m.scale.set(1,.75,.9);m.position.set(px,.24,pz);m.castShadow=true;sc.add(m)}
 // gökyüzü
 const sky=new T.Mesh(new T.SphereGeometry(300,24,12),new T.MeshBasicMaterial({side:T.BackSide,fog:false,map:canvasTex(8,256,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#5d87b8');gr.addColorStop(.42,'#b5cbe0');gr.addColorStop(.5,'#f2d9ae');gr.addColorStop(1,'#8a6a48');g.fillStyle=gr;g.fillRect(0,0,w,h)})}));sc.add(sky);
}

/* ---------- dövüşçü ---------- */
const ATK={jab:{clip:'Punch_Jab',ts:1.55,a0:.2,a1:.44,dmg:9,reach:1.32,push:.18,name:'JAB'},cross:{clip:'Punch_Cross',ts:1.3,a0:.36,a1:.58,dmg:15,reach:1.42,push:.32,lunge:.22,name:'CROSS'}};
function fighter(sc,A,src,o){
 const root=skClone(src.scene);root.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true;m.frustumCulled=false;if(m.material){m.material=m.material.clone();m.material.envMapIntensity=.6;if(o.tint)m.material.color.multiply(new T.Color(o.tint))}}});
 const bb=new T.Box3().setFromObject(root),h0=bb.max.y-bb.min.y,s=o.h/h0;root.scale.setScalar(s);
 const g=new T.Group();g.add(root);sc.add(g);
 if(o.tunic){root.updateMatrixWorld(true);const H=o.h,pts=[[.105,.845],[.15,.83],[.165,.76],[.155,.66],[.15,.58],[.175,.47],[.19,.4]].map(([r,y])=>new T.Vector2(r*H,y*H));
  const tm=new T.Mesh(new T.LatheGeometry(pts,22),new T.MeshStandardMaterial({color:o.tunic,roughness:1,side:T.DoubleSide}));tm.scale.set(1,1,.72);tm.castShadow=true;tm.receiveShadow=true;
  const belt=new T.Mesh(new T.TorusGeometry(.155*H,.012*H,6,22),new T.MeshStandardMaterial({color:'#5a4024',roughness:1}));belt.rotation.x=Math.PI/2;belt.position.y=.585*H;belt.scale.set(1,.72,1);tm.add(belt);
  g.add(tm);tm.position.set(0,0,0);const bone=root.getObjectByName('spine_01');if(bone){g.updateMatrixWorld(true);bone.attach(tm)}}
 const mx=new T.AnimationMixer(root),C=A.clips;const act=n=>{const a=mx.clipAction(C[n]);a.enabled=true;a.setEffectiveWeight(0);a.play();return a};
 const F={g,root,mx,side:o.side,x:o.x,vx:0,hp:100,state:'base',t:0,face:o.side,move:0,mvW:0,walkDir:1,
  base:{gu:act('GuardU'),iu:act('IdleU'),il:act('IdleL'),wl:act('WalkL')},full:null,fullW:0,prev:null,prevW:0,
  atk:null,hitDone:false,queue:null,blockHold:false,kdT:0,combo:0,lastHitT:-9,stun:0,downs:0,name:o.name,ai:o.ai,h:o.h,hits:0,blocks:0,dmgOut:0,flash:0};
 F.base.gu.paused=true;F.base.gu.time=.02;
 F.play=(n,{ts=1,from=0,hold=null,fade=.09}={})=>{const a=mx.clipAction(C[n]);if(F.full&&F.full!==a){F.prev=F.full;F.prevW=F.fullW}if(F.prev===a){F.prev=null;F.prevW=0}a.reset();a.setLoop(T.LoopOnce,1);a.clampWhenFinished=true;a.timeScale=ts;a.time=from*C[n].duration;a.paused=false;a.setEffectiveWeight(0);a.play();F.full=a;F.fullName=n;F.fullHold=hold;F.fade=fade;F.fullT=0;return a};
 F.release=()=>{F.prev=F.full;F.prevW=F.fullW;F.full=null};
 return F}

/* ---------- ana ---------- */
export function play(cfg){return new Promise(async res=>{
 const O=overlay(),{q,g:G2,D,call}=O,child=!!cfg.child;
 try{freeMem()}catch(e){}let A;try{A=await assets().catch(()=>assets())}catch(e){console.warn('3D fight could not load',e);O.close();res(null);return}
 q('.fxload')?.remove();
 const R=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});R.setPixelRatio(Math.min(devicePixelRatio||1,MOB?1.25:1.5));R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.08;R.outputColorSpace=T.SRGBColorSpace;
 const gl=R.domElement;gl.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block';O.ov.insertBefore(gl,O.cv);
 const sc=new T.Scene();sc.fog=new T.Fog('#d8c29e',14,60);
 sc.add(new T.HemisphereLight('#fff1d8','#6b5038',1.15));const sun=new T.DirectionalLight('#ffd9a6',3.1);sun.position.set(-6,11,7);sun.castShadow=true;sun.shadow.mapSize.set(MOB?1024:2048,MOB?1024:2048);Object.assign(sun.shadow.camera,{left:-9,right:9,top:8,bottom:-4,near:1,far:40});sun.shadow.bias=-.0003;sun.shadow.normalBias=.025;sc.add(sun);sc.add(sun.target);
 const fill=new T.DirectionalLight('#9fb6d8',.55);fill.position.set(5,3,6);sc.add(fill);
 const rim=new T.DirectionalLight('#ffe2b0',1.2);rim.position.set(2,4,-6);sc.add(rim);
 street(sc,A);
 const H1=child?1.42:1.82,H2=child?1.5:1.88;
 const skT=(()=>{if(!cfg.skin)return null;const c=cfg.skin.replace('#',''),t=[0,2,4].map(i=>parseInt(c.slice(i,i+2),16)),b=[226,180,149];return '#'+t.map((v,i)=>Math.round(Math.min(255,255*Math.max(.25,Math.min(1,v/b[i])))).toString(16).padStart(2,'0')).join('')})();
 const P=fighter(sc,A,A.hero,{side:1,x:-1.1,h:H1,name:'YOU',tint:skT}),E=fighter(sc,A,A.foe,{side:-1,x:1.1,h:H2,name:cfg.opName||'Rival',ai:true});
 // seyirciler
 const fans=[];for(const [x,z,src,tint,tun] of[[-3.4,-2.6,A.foe,'#f0e0d0',0],[3.6,-2.7,A.hero,'#d8c8b8',0],[-2.1,-3.05,A.hero,'#c9b29a',0],[2.3,-3.1,A.foe,'#e8d8c8',0]]){const n='Idle_Loop';
  const f=fighter(sc,A,src,{side:x<0?1:-1,x,h:(child?1.55:1.76)*rnd(.95,1.05),tint,tunic:tun});f.g.position.set(x,0,z);f.g.rotation.y=Math.atan2(0-x,1.2-z)*.9;for(const k in f.base)f.base[k].setEffectiveWeight(0);const a=f.mx.clipAction(A.clips[n]);a.play();a.time=rnd(0,2);a.timeScale=rnd(.85,1.1);fans.push(f)}
 const cheer=()=>{for(const f of fans)if(Math.random()<.6){const a=f.mx.clipAction(A.clips.Yes);a.reset();a.setLoop(T.LoopOnce,1);a.clampWhenFinished=false;a.timeScale=rnd(1.2,1.6);a.play();f.mx.clipAction(A.clips.Idle_Loop).crossFadeTo(a,.15,false);setTimeout(()=>{a.crossFadeTo(f.mx.clipAction(A.clips.Idle_Loop).reset().play(),.25,false)},rnd(900,1400))}};
 // efekt sprite'ları
 const spT=canvasTex(64,64,(g,w,h)=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,240,1)');r.addColorStop(.25,'rgba(255,220,150,.9)');r.addColorStop(1,'rgba(255,160,60,0)');g.fillStyle=r;g.fillRect(0,0,w,h)});
 const duT=canvasTex(64,64,(g,w,h)=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(200,180,150,.55)');r.addColorStop(1,'rgba(200,180,150,0)');g.fillStyle=r;g.fillRect(0,0,w,h)});
 const parts=[];const burst=(x,y,z,kind)=>{const n=kind==='dust'?10:kind==='block'?6:9;for(let i=0;i<n;i++){const m=new T.Sprite(new T.SpriteMaterial({map:kind==='dust'?duT:spT,transparent:true,depthWrite:false,blending:kind==='dust'?T.NormalBlending:T.AdditiveBlending,color:kind==='block'?'#bfe0ff':'#ffffff'}));m.position.set(x,y,z);const s=kind==='dust'?rnd(.35,.7):rnd(.08,.22);m.scale.set(s,s,s);sc.add(m);parts.push({m,v:new T.Vector3(rnd(-1.6,1.6),kind==='dust'?rnd(.2,.8):rnd(-.6,1.8),rnd(-.6,.6)),life:kind==='dust'?rnd(.6,1):rnd(.18,.32),t:0,kind})}};
 // kamera
 const cam=new T.PerspectiveCamera(32,1,.1,400);let shake=0,hitstop=0,slow=1,camZ=6,camX=0;
 const fit=()=>{R.setSize(D.W,D.H,false);cam.aspect=D.W/D.H;cam.fov=D.W<D.H?44:30;cam.updateProjectionMatrix()};fit();addEventListener('resize',fit);
 // HUD
 const hp=q('.fxhp');hp.hidden=false;q('.fxhp>div:first-child small').textContent='YOU';q('.fxhp .on').textContent=(cfg.opName||'RIVAL').toUpperCase();
 const hpU=()=>{q('.fxhp>div:first-child b').style.width=Math.max(0,P.hp)+'%';q('.fxhp>div:last-child b').style.width=Math.max(0,E.hp)+'%'};hpU();
 q('.fxt small').textContent=cfg.kicker||'Subura';q('.fxt b').textContent=cfg.title||'Street fight';q('.fxpr').style.display='none';q('.fxsc small').textContent='TIME';
 const TIME=cfg.time||60;const S={ph:'intro',t:0,tl:TIME,fin:false,res:null,red:0,flash:0,msgT:0};q('.fxsc b').textContent=TIME;
 // kontroller
 const pad=q('.fxpad');pad.style.cssText+=';left:0;right:0;transform:none;display:flex;justify-content:space-between;align-items:flex-end;padding:0 max(14px,env(safe-area-inset-left));gap:8px;width:auto';
 const narrow=()=>D.W<520;
 pad.innerHTML=`<div class="mv" style="display:flex;gap:8px"><button class="ch" data-k="L">◀</button><button class="ch" data-k="R">▶</button></div><div class="at" style="display:flex;gap:8px;align-items:flex-end"><button class="ch" data-k="B">BLOCK</button><button class="ch" data-k="X">CROSS</button><button class="ch act" data-k="J">JAB</button></div>`;
 const styleBtns=()=>{const n=narrow();for(const b of pad.querySelectorAll('button')){const k=b.dataset.k,big=k==='J';b.style.minWidth=b.style.width=(k==='L'||k==='R')?(n?'58px':'70px'):(big?(n?'78px':'96px'):(n?'66px':'84px'));b.style.height=(k==='L'||k==='R')?(n?'58px':'64px'):(big?(n?'78px':'88px'):(n?'60px':'70px'));b.style.fontSize=n?'12px':'14px';b.style.padding='0';b.style.borderRadius='50%'}};styleBtns();addEventListener('resize',styleBtns);
 const IN={L:0,R:0,B:0};
 const press=(k,down)=>{if(S.ph!=='play')return;if(k==='L'||k==='R'||k==='B'){IN[k]=down?1:0;return}if(down)attack(P,k==='J'?'jab':'cross')};
 for(const b of pad.querySelectorAll('button')){const k=b.dataset.k;b.addEventListener('pointerdown',e=>{e.preventDefault();b.classList.add('hit');b.setPointerCapture?.(e.pointerId);press(k,true)});const up=e=>{b.classList.remove('hit');press(k,false)};b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);b.addEventListener('lostpointercapture',up)}
 const KM={ArrowLeft:'L',KeyA:'L',ArrowRight:'R',KeyD:'R',ArrowDown:'B',KeyS:'B',ShiftLeft:'B',KeyJ:'J',KeyZ:'J',Space:'J',KeyK:'X',KeyX:'X'};
 const kd=e=>{const card=q('.fxcard');if(card.classList.contains('on')&&(e.code==='Space'||e.code==='Enter')){e.preventDefault();card.querySelector('.fxgo')?.click();return}const k=KM[e.code];if(!k)return;e.preventDefault();if(e.repeat)return;press(k,true)};
 const ku=e=>{const k=KM[e.code];if(k)press(k,false)};addEventListener('keydown',kd);addEventListener('keyup',ku);
 q('.fxhint').textContent=narrow()?'◀ ▶ walk · JAB fast · CROSS strong · hold BLOCK':'Keyboard: ◀ ▶ walk · Z/Space = JAB · X = CROSS · ↓ = BLOCK';
 // kart
 const card=q('.fxcard');
 card.innerHTML=`<div class="in"><small class="k">${cfg.kicker||'Subura'}</small><h3>${cfg.title||'Street fight'}</h3><p>${cfg.hint||'Knock your rival down. Whoever runs out of health loses.'}</p><div class="fxhow"><div><b>①</b><b style="font-size:14px">WALK</b>set the distance with ◀ ▶</div><div><b>②</b><b style="font-size:14px">STRIKE</b>JAB is fast, CROSS is strong but slow</div><div><b>③</b><b style="font-size:14px">BLOCK</b>Hold BLOCK when your rival pulls his arm back</div></div><button class="fxgo">START</button></div>`;card.classList.add('on');
 card.querySelector('.fxgo').onclick=()=>{ac();crowdStart();crowd(.3);musicStart(.22);card.classList.remove('on');S.ph='count';S.ct=0;let n=3;call('3','','big');SFX.thud();const iv=setInterval(()=>{n--;if(n>0){call(String(n),'','big');SFX.thud()}else{clearInterval(iv);call('FIGHT!','','big');SFX.horn&&SFX.horn();roar();S.ph='play';setTimeout(()=>{const h=q('.fxhint');if(h)h.style.opacity=0},7000)}},650)};
 q('.fxx').onclick=()=>finish(false,true);

 /* ---- mekanik ---- */
 const busy=F=>F.state!=='base'&&F.state!=='block';
 function attack(F,k){if(F.state==='down'||F.state==='ko'||F.state==='win'||F.state==='hit')return;
  if(F.state==='atk'){const fr=F.full?F.full.time/F.full.getClip().duration:1;if(fr>.5)F.queue=k;return}
  const d=ATK[k];F.state='atk';F.atk=d;F.hitDone=false;F.queue=null;F.play(d.clip,{ts:d.ts,fade:.06});F.lungeLeft=d.lunge||0;SFX.whoosh&&SFX.whoosh(k==='cross'?.75:.5);if(F===P)S.lastPA=S.t}
 function dist(){return Math.abs(E.x-P.x)}
 function hit(att,def){const d=att.atk,dx=Math.abs(def.x-att.x);if(dx>d.reach*(.55+.45*att.h/1.82))return;att.hitDone=true;
  const hy=(def.h*.84),hx=def.x-def.side*-.0+(att.side)*-.18,pz=.15;
  if(def.state==='block'){def.blocks++;def.vx+=att.side*d.push*1.4;att.vx-=att.side*.4;SFX.shieldWood?SFX.shieldWood():SFX.thud();burst(def.x-att.side*.25,hy-.15,pz,'block');shake=Math.max(shake,.12);hitstop=.04;if(def===P){call('YOU BLOCKED!','now answer back','big');S.msgT=0}else if(Math.random()<.5)call('BLOCKED','watch for an opening','bad');return}
  const counter=def.state==='atk'&&def.full&&def.full.time/def.full.getClip().duration<(def.atk?.a0||.3);
  let dmg=d.dmg*(counter?1.5:1)*(att===E?(cfg.foeDmg||1):1)*(att.combo>=2?1.15:1);if(att.t-att.lastHitT<1.1)att.combo++;else att.combo=1;att.lastHitT=att.t;
  def.hp=Math.max(0,def.hp-dmg);att.hits++;att.dmgOut+=dmg;hpU();def.vx+=att.side*d.push*(counter?1.6:1)*2.2;def.flash=.18;
  burst(def.x-att.side*.22,hy,pz,'hit');shake=Math.max(shake,d===ATK.cross?.32:.2);hitstop=d===ATK.cross?.09:.06;SFX.thud();if(Math.random()<.7)SFX.hurt();
  if(def===P){S.red=.45}else{S.flash=.12}
  if(counter&&att===P)call('COUNTER STRIKE!','x1.5 damage','big');else if(att===P&&att.combo>=3)call(att.combo+' STREAK!','','big');
  crowd(.3+Math.min(.5,att.combo*.12));if(att.combo>=2||d===ATK.cross)cheer();
  if(def.hp<=0){ko(def,att);return}
  const thr=[66,33].find(t=>def.hp<=t&&def.hp+dmg>t);
  if(thr||att.combo>=4){knock(def,att);return}
  def.state='hit';def.atk=null;def.queue=null;def.play(d===ATK.cross?'Hit_Chest':'Hit_Head',{ts:.85,fade:.04});def.stun=d===ATK.cross?.5:.4}
 function knock(def,att){def.state='down';def.atk=null;def.downs++;def.play('Hit_Knockback',{ts:1,fade:.05});def.vx+=att.side*1.6;def.kdT=0;att.combo=0;roar();cheer();SFX.boom&&SFX.boom();shake=.5;slow=.35;setTimeout(()=>slow=1,450);
  call(def===P?'YOU WENT DOWN!':'YOU KNOCKED HIM DOWN!',def===P?'get up, it\'s not over':'don\'t let go!',def===P?'bad':'big');setTimeout(()=>burst(def.x+att.side*.9,.1,0,'dust'),420)}
 function ko(def,att){def.state='ko';def.atk=null;def.play('Death01',{ts:1.1,fade:.05});def.vx+=att.side*1.2;slow=.25;shake=.7;roar();cheer();SFX.boom&&SFX.boom();setTimeout(()=>{slow=1;burst(def.x+att.side*.9,.1,0,'dust')},700);
  call('KNOCKOUT!',att===P?'the rival can\'t get up':'everything went dark',att===P?'big':'bad');setTimeout(()=>{if(att.state!=='ko'){att.state='win';att.play('Yes',{ts:1,fade:.2})}},1100);setTimeout(()=>finish(att===P),2600)}

 /* ---- yapay zekâ ---- */
 const sk=cl((cfg.skill??20)/100,0,1),lvl=cl((cfg.level??.5),0,1);
 const AI={t:.8,plan:'approach',blockT:0,aggr:.45+lvl*.35,react:.25+lvl*.35-sk*.1};
 function ai(dt){const F=E;if(S.ph!=='play'){F.move=0;return}AI.t-=dt;AI.blockT-=dt;
  if(F.state==='block'&&AI.blockT<=0){F.blockHold=false}
  // oyuncu saldırıyorsa savunma refleksi
  if(P.state==='atk'&&!AI.sawAtk&&F.state==='base'&&dist()<1.6){AI.sawAtk=true;if(Math.random()<AI.react){F.blockHold=true;AI.blockT=rnd(.45,.75)}else if(Math.random()<.25){AI.plan='retreat';AI.t=.35}}
  if(P.state!=='atk')AI.sawAtk=false;
  if(busy(F)){F.move=0;return}
  const d=dist();
  if(AI.t<=0){AI.t=rnd(.22,.5);
   if(d>1.4)AI.plan=Math.random()<.85?'approach':'wait';
   else if(d<.85)AI.plan='retreat';
   else{const r=Math.random();AI.plan=r<AI.aggr?'attack':r<AI.aggr+.2?'wait':r<AI.aggr+.32?'retreat':'feint'}}
  if(AI.plan==='approach')F.move=(P.x>E.x?1:-1);
  else if(AI.plan==='retreat')F.move=(P.x>E.x?-1:1);
  else F.move=0;
  if(AI.plan==='attack'&&!F.blockHold){attack(F,Math.random()<.62?'jab':'cross');if(Math.random()<.35+lvl*.3)F.queue=Math.random()<.5?'cross':'jab';AI.plan='wait';AI.t=rnd(.5,1.1)-lvl*.25}
  if(AI.plan==='feint'){F.blockHold=true;AI.blockT=.4;AI.plan='wait'}}

 /* ---- döngü ---- */
 const WALK=1.25;
 function stepF(F,dt){F.t+=dt;F.flash=Math.max(0,F.flash-dt);
  const other=F===P?E:P;F.face=other.x>F.x?1:-1;F.side=F.face;
  // durum
  if(F===P)F.blockHold=!!IN.B;
  if(F.state==='base'&&F.blockHold){F.state='block';F.play('Sword_Block',{ts:1,from:.12,fade:.07});F.blkT=0}
  if(F.state==='block'){F.blkT+=dt;if(F.full&&F.full.time>F.full.getClip().duration*.38)F.full.paused=true;if(!F.blockHold){F.state='base';F.release()}}
  if(F.state==='atk'&&F.full){const fr=F.full.time/F.full.getClip().duration;if(F.lungeLeft>0&&fr>.25&&fr<.55){const v=F.lungeLeft*dt*6;F.x+=F.face*v;F.lungeLeft-=v}
   if(!F.hitDone&&fr>=F.atk.a0&&fr<=F.atk.a1)hit(F,other);
   if(fr>=.9||(fr>=.72&&F.queue)){const qd=F.queue;F.state='base';F.atk=null;F.release();if(qd)attack(F,qd)}}
  if(F.state==='hit'){F.stun-=dt;if(F.stun<=0){F.state='base';F.release()}}
  if(F.state==='down'){F.kdT+=dt;if(F.kdT>1.35&&F.fullName==='Hit_Knockback'){F.play('LayToIdle',{ts:1.15,fade:.12})}if(F.kdT>2.75){F.state='base';F.release();if(F===P)call('YOU\'RE UP','','big')}}
  // hareket
  let mv=(F===P?(IN.R-IN.L):F.move)||0;if(F.state!=='base')mv=0;
  F.mvW=lerp(F.mvW,Math.abs(mv),Math.min(1,dt*10));F.x+=mv*WALK*dt*(child?.85:1);F.walkDir=mv*F.face>=0?1:-1;
  F.x+=F.vx*dt;F.vx*=Math.pow(.02,dt);
  // ağırlıklar
  const tgt=F.full?1:0;F.fullW=lerp(F.fullW,tgt,Math.min(1,dt/(F.fade||.09)));F.prevW=Math.max(0,F.prevW-dt/.09);
  if(F.prev&&(F.prevW<=0||F.prev===F.full)){if(F.prev!==F.full){F.prev.setEffectiveWeight(0);F.prev.stop()}F.prev=null}
  const b=1-Math.max(F.fullW,Math.min(1,F.prevW));const B=F.base;
  B.gu.setEffectiveWeight(b*(.82));B.iu.setEffectiveWeight(b*.18);B.il.setEffectiveWeight(b*(1-F.mvW));B.wl.setEffectiveWeight(b*F.mvW);B.wl.timeScale=F.walkDir*1.15;
  if(F.full)F.full.setEffectiveWeight(F.fullW*(1-Math.min(1,F.prevW)*.5));if(F.prev)F.prev.setEffectiveWeight(F.prevW);
  F.g.position.set(F.x,0,0);const ry=F.face>0?Math.PI/2:-Math.PI/2;F.g.rotation.y=lerp(F.g.rotation.y,ry-F.face*.28,Math.min(1,dt*12));
 }
 function sep(){const min=child?.72:.82;const d=E.x-P.x,ad=Math.abs(d);if(ad<min){const p=(min-ad)/2,s=Math.sign(d)||1;if(P.state!=='down'&&P.state!=='ko')P.x-=s*p;if(E.state!=='down'&&E.state!=='ko')E.x+=s*p}
  for(const F of[P,E])F.x=cl(F.x,-7,7)}
 function finish(win,quit){if(S.fin)return;S.fin=true;S.ph='done';
  const v=quit?.2:win?cl(.62+P.hp/100*.3+(P.blocks>2?.05:0),0,1):cl(.12+(100-E.hp)/100*.4,0,.52);const stars=v>=.85?3:v>=.62?2:v>=.35?1:0;
  card.innerHTML=`<div class="in"><small class="k">${quit?'You fled the fight':'The fight is over'}</small><h3>${quit?'You backed off':win?'You won!':'You lost'}</h3><div class="fxstars">${[0,1,2].map(i=>`<i class="${i<stars?'on':''}" style="animation-delay:${.2+i*.18}s">★</i>`).join('')}</div><div class="fxstat" style="grid-template-columns:repeat(3,1fr)"><div><b>${P.hits}</b>Hits</div><div><b>${P.blocks}</b>Blocks</div><div><b>${E.downs}</b>Knockdowns</div></div><p>Performance <b style="color:#ffd98a">%${Math.round(v*100)}</b></p><button class="fxgo">CONTINUE</button></div>`;
  setTimeout(()=>card.classList.add('on'),quit?0:400);
  card.querySelector('.fxgo').onclick=()=>{alive=false;cancelAnimationFrame(raf);removeEventListener('resize',fit);removeEventListener('resize',styleBtns);removeEventListener('keydown',kd);removeEventListener('keyup',ku);crowdStop();musicStop();R.dispose();sc.traverse(o=>{if(o.geometry)o.geometry.dispose()});O.close();res(v)}}
 let raf,last=performance.now(),alive=true;
 const look=new T.Vector3();
 function frame(now){if(!alive)return;raf=requestAnimationFrame(frame);let dt=Math.min(.05,(now-last)/1000);last=now;
  if(hitstop>0){hitstop-=dt;dt*=.08}dt*=slow;S.t+=dt;
  if(S.ph==='play'){S.tl-=dt;q('.fxsc b').textContent=Math.max(0,Math.ceil(S.tl));if(S.tl<=0){S.ph='done2';const w=P.hp>=E.hp;call('TIME\'S UP',w?'you win on points':'rival wins on points',w?'big':'bad');(w?P:E).state='win';(w?P:E).play('Yes',{fade:.2});setTimeout(()=>finish(w),1800)}}
  ai(dt);stepF(P,dt);stepF(E,dt);sep();
  for(const F of[P,E,...fans])F.mx.update(dt);
  for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.t+=dt;p.m.position.addScaledVector(p.v,dt);if(p.kind!=='dust')p.v.y-=4*dt;const k=1-p.t/p.life;p.m.material.opacity=Math.max(0,k);if(p.kind==='dust')p.m.scale.multiplyScalar(1+dt*.8);if(p.t>=p.life){sc.remove(p.m);p.m.material.dispose();parts.splice(i,1)}}
  // kamera: iki dövüşçüyü çerçevele
  const mid=(P.x+E.x)/2,sp=Math.abs(E.x-P.x),port=D.W<D.H;const wantZ=((port?5.3:5.2)+sp*(port?1.5:.9))*(child?.84:1);camZ=lerp(camZ,wantZ,Math.min(1,dt*3));camX=lerp(camX,mid,Math.min(1,dt*4));
  shake=Math.max(0,shake-dt*1.6);const sx=(Math.random()-.5)*shake*.18,sy=(Math.random()-.5)*shake*.14;
  const hy=child?1.0:1.22;cam.position.set(camX-.35+sx,hy+.32+sy,camZ);look.set(camX,hy+(port?.42:-.12),0);cam.lookAt(look);
  sun.position.set(camX-6,11,7);sun.target.position.set(camX,0,-1);
  if(!window.__f3fast)R.render(sc,cam);
  // 2D katman: kırmızı / beyaz flaş, vinyet
  const g=G2;g.clearRect(0,0,D.W,D.H);S.red=Math.max(0,S.red-dt*1.6);S.flash=Math.max(0,S.flash-dt*2);
  const vg=g.createRadialGradient(D.W/2,D.H*.5,Math.min(D.W,D.H)*.35,D.W/2,D.H*.5,Math.max(D.W,D.H)*.75);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,`rgba(${S.red>0?'120,0,0':'10,5,0'},${.38+S.red*.6})`);g.fillStyle=vg;g.fillRect(0,0,D.W,D.H);
  if(S.flash>0){g.fillStyle=`rgba(255,240,210,${S.flash*.5})`;g.fillRect(0,0,D.W,D.H)}
 }
 window.__f3={P,E,S,IN,AI,press,attack,get dist(){return dist()}};
 raf=requestAnimationFrame(frame)})}
