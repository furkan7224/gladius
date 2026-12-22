// Gladius — birinci şahıs 3D Roma sokakları (yürünebilir dünya)
import * as T from '../js/three.module.min.js';
import {SFX,ac,crowdStart,crowd,crowdStop,musicStart,musicStop,overlay,nz,osc,roar,glow,txt,pnl,hbar,vbar,rrp,fpPut,load,img,GRAIN} from './film.js';
const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[(Math.random()*a.length)|0];
export function ok(){try{const c=document.createElement('canvas');return!!(c.getContext('webgl2')||c.getContext('webgl'))}catch(e){return false}}

let R=null;
function renderer(){if(!R){R=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});R.setPixelRatio(Math.min(devicePixelRatio||1,1.4));R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.15;R.outputColorSpace=T.SRGBColorSpace}return R}
const TL=new T.TextureLoader();const TXC={};
const CLN={};function tex(n,rx=1,ry=1){const k=n+rx+'_'+ry;if(TXC[k])return TXC[k];const base=TXC[n]||(TXC[n]=TL.load('img/'+n+'.webp',()=>{for(const c of CLN[n]||[])c.needsUpdate=true}));const t=base.clone();t.source=base.source;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;if(base.image)t.needsUpdate=true;(CLN[n]||(CLN[n]=[])).push(t);TXC[k]=t;return t}
function canvasTex(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
const M={};const mat=(k,f)=>M[k]||(M[k]=f());
function box(sc,x,y,z,w,h,d,m,cast=true){const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=cast;o.receiveShadow=true;sc.add(o);return o}

/* ---------- şehir ---------- */
function wallMat(w,h){return new T.MeshStandardMaterial({map:tex('w3/t_wall',Math.max(1,Math.round(w/4)),Math.max(1,Math.round(h/4))),roughness:.95})}
function building(W,x,z,w,d,h,face){const sc=W.sc;const b=box(sc,x,h/2,z,w,h,d,wallMat(Math.max(w,d),h));W.col.push({x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2});
 const roof=box(sc,x,h+.18,z,w+.7,.36,d+.7,mat('roof',()=>new T.MeshStandardMaterial({map:tex('w3/t_tiles',3,3),roughness:.8})));
 const beam=mat('beam',()=>new T.MeshStandardMaterial({color:'#4a3220',roughness:.9}));box(sc,x,h-.05,z,w+.75,.12,d+.75,beam,false);
 // cephe ayrıntıları: kapılar, pencereler, tente
 const dark=mat('dark',()=>new T.MeshStandardMaterial({color:'#1b130d',roughness:1})),door=mat('door',()=>new T.MeshStandardMaterial({color:'#5a3a22',roughness:.85}));
 const n=Math.max(1,Math.floor((face==='x'?d:w)/5));
 for(let i=0;i<n;i++){const t=(i+.5)/n-.5;const side=face==='x'?(x>0?-1:1):(z>0?-1:1);
  const fx=face==='x'?x+side*(w/2+.02):x+t*w,fz=face==='x'?z+t*d:z+side*(d/2+.02);const rot=face==='x'?Math.PI/2:0;
  const dd=new T.Mesh(new T.PlaneGeometry(1.3,2.3),Math.random()<.5?door:dark);dd.position.set(fx,1.15,fz);dd.rotation.y=rot+(side<0?Math.PI:0)*(face==='x'?0:1);if(face==='x'&&side<0)dd.rotation.y=-Math.PI/2;if(face!=='x'&&side<0)dd.rotation.y=Math.PI;sc.add(dd);
  for(const wy of[3.4,5.8])if(wy<h-.8){const wd=new T.Mesh(new T.PlaneGeometry(.8,1.0),dark);wd.position.set(fx+(face==='x'?0:.9*Math.sign(t||1)),wy,fz+(face==='x'?.9*Math.sign(t||1):0));wd.rotation.y=dd.rotation.y;sc.add(wd)}
  if(Math.random()<.45){const aw=new T.Mesh(new T.PlaneGeometry(2.4,1.4),mat('awn'+(i%3),()=>new T.MeshStandardMaterial({map:canvasTex(64,64,(g,w,h)=>{const c=pick([['#b3412c','#e9dcc0'],['#7a5a2a','#e0caa0'],['#4a5f7a','#e8e0cc']]);for(let k=0;k<8;k++){g.fillStyle=c[k%2];g.fillRect(k*8,0,8,h)}}),side:T.DoubleSide,roughness:1})));aw.position.set(fx+(face==='x'?side*.6:0),2.7,fz+(face==='x'?0:side*.6));aw.rotation.y=dd.rotation.y;aw.rotateX(-.9);aw.castShadow=true;sc.add(aw)}}}
function amphora(sc,x,z,s=1){const pts=[];for(let i=0;i<=12;i++){const t=i/12;pts.push(new T.Vector2(.04+Math.sin(t*Math.PI)*.2*s+(t<.12?.05:0),t*.7*s))}const m=new T.Mesh(new T.LatheGeometry(pts,14),mat('amph',()=>new T.MeshStandardMaterial({color:'#a8582f',roughness:.7})));m.position.set(x,0,z);m.castShadow=true;sc.add(m);return m}
function crate(sc,x,z){box(sc,x,.3,z,.6,.6,.6,mat('crate',()=>new T.MeshStandardMaterial({color:'#7a5532',roughness:.9})))}
function sky(sc){const m=new T.Mesh(new T.SphereGeometry(400,24,12),new T.MeshBasicMaterial({side:T.BackSide,fog:false,map:canvasTex(8,256,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#4f7fb6');gr.addColorStop(.45,'#a9c6df');gr.addColorStop(.52,'#f3dcb2');gr.addColorStop(1,'#8a6a48');g.fillStyle=gr;g.fillRect(0,0,w,h)})}));sc.add(m)}
function fountain(W,x,z){const sc=W.sc,st=mat('stone',()=>new T.MeshStandardMaterial({map:tex('w3/t_stone',1,1),color:'#d8d0c0',roughness:.9}));
 box(sc,x,.45,z,3,.9,1.8,st);box(sc,x,1.4,z-.8,1.6,2.8,.5,st);const water=new T.Mesh(new T.PlaneGeometry(2.7,1.5),new T.MeshStandardMaterial({color:'#4a7f95',roughness:.05,metalness:.3,transparent:true,opacity:.85}));water.rotation.x=-Math.PI/2;water.position.set(x,.86,z);sc.add(water);
 const lion=new T.Mesh(new T.SphereGeometry(.22,16,12),mat('bronze',()=>new T.MeshStandardMaterial({color:'#9a7a3a',metalness:.8,roughness:.35})));lion.position.set(x,1.75,z-.5);lion.scale.set(1,1,.6);sc.add(lion);
 const stream=new T.Mesh(new T.CylinderGeometry(.03,.05,.85,8),new T.MeshStandardMaterial({color:'#bfe4f0',transparent:true,opacity:.7,roughness:.05}));stream.position.set(x,1.25,z-.4);stream.rotation.x=.25;sc.add(stream);
 W.col.push({x0:x-1.5,x1:x+1.5,z0:z-1.05,z1:z+.9});amphora(sc,x+1.9,z+.2);amphora(sc,x+2.3,z-.3,.9);W.fountain={x,z:z+1.4,water,stream}}
function stall(W,x,z,rot,good){const sc=W.sc,g=new T.Group();g.position.set(x,0,z);g.rotation.y=rot;sc.add(g);
 const wood=mat('stw',()=>new T.MeshStandardMaterial({color:'#6b4a2c',roughness:.9}));const counter=new T.Mesh(new T.BoxGeometry(2.6,1,1),wood);counter.position.y=.5;counter.castShadow=counter.receiveShadow=true;g.add(counter);
 for(const sx of[-1.2,1.2])for(const sz of[-.45,.45]){const p=new T.Mesh(new T.CylinderGeometry(.05,.05,2.6,6),wood);p.position.set(sx,1.3,sz);g.add(p)}
 const aw=new T.Mesh(new T.PlaneGeometry(2.9,1.6),mat('awn0',()=>new T.MeshStandardMaterial({side:T.DoubleSide})));aw.material=M['awn'+(Math.random()*3|0)]||aw.material;aw.position.set(0,2.6,.1);aw.rotation.x=-Math.PI/2+.25;aw.castShadow=true;g.add(aw);
 // ürün tabelası (gerçek ürün fotoğrafı) + sepetler
 const sign=new T.Mesh(new T.CircleGeometry(.42,32),new T.MeshStandardMaterial({map:tex(good.k),roughness:.6}));sign.position.set(0,1.55,.52);g.add(sign);
 const ring=new T.Mesh(new T.TorusGeometry(.44,.03,8,40),mat('gold',()=>new T.MeshStandardMaterial({color:'#d9b155',metalness:.85,roughness:.3})));ring.position.copy(sign.position);g.add(ring);
 for(let i=0;i<3;i++){const b=new T.Mesh(new T.CylinderGeometry(.22,.16,.2,12),mat('bask',()=>new T.MeshStandardMaterial({color:'#b08a52',roughness:1})));b.position.set(-.8+i*.8,1.1,.1);g.add(b);const fill=new T.Mesh(new T.SphereGeometry(.2,10,6,0,Math.PI*2,0,Math.PI/2),new T.MeshStandardMaterial({map:tex(good.k),roughness:.8}));fill.position.set(-.8+i*.8,1.15,.1);fill.scale.y=.5;g.add(fill)}
 const wp=new T.Vector3(0,0,1.4).applyAxisAngle(new T.Vector3(0,1,0),rot).add(g.position);
 const c=new T.Vector3(0,0,0).add(g.position);W.col.push({x0:c.x-1.4,x1:c.x+1.4,z0:c.z-1.4,z1:c.z+1.4,stall:1});
 W.stalls.push({good,pos:wp,g,sign,ring});return g}

/* ---------- billboard insanlar ---------- */
function person(W,front,back,h=1.72){const tf=tex(front),tb=back?tex(back):null;const mk=t=>new T.MeshStandardMaterial({map:t,alphaTest:.45,side:T.DoubleSide,roughness:.85});
 const ar=front.includes('master')?.38:.45;const geo=new T.PlaneGeometry(h*ar,h);geo.translate(0,h/2,0);const m=new T.Mesh(geo,mk(tf));m.castShadow=true;m.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:tf,alphaTest:.45});W.sc.add(m);
 const p={m,front:mk(tf),back:tb?mk(tb):null,pos:new T.Vector3(),head:0,spd:0,ph:Math.random()*6,h,ar};return p}
function placePerson(p,cam){const m=p.m;m.position.set(p.pos.x,Math.abs(Math.sin(p.ph))*.035*(p.spd>0?1:0),p.pos.z);const dx=cam.position.x-p.pos.x,dz=cam.position.z-p.pos.z;m.rotation.y=Math.atan2(dx,dz);m.rotation.z=Math.sin(p.ph)*.025*(p.spd>0?1:0);
 if(p.back){const hx=Math.sin(p.head),hz=Math.cos(p.head),dot=(hx*dx+hz*dz);m.material=dot<0?p.back:p.front}}

/* ---------- harita ---------- */
function buildStreet(W,mode){const sc=W.sc;
 const g=new T.Mesh(new T.PlaneGeometry(240,240),new T.MeshStandardMaterial({map:tex('w3/t_stone',90,90),roughness:.95}));g.rotation.x=-Math.PI/2;g.receiveShadow=true;sc.add(g);
 // ana cadde (z ekseni) genişlik 6; 40-52 arası meydan; 60'ta doğuya sokak; sonunda forum (30,60)
 const segs=[];
 for(let z=-6;z<100;z+=10){if(z>=38&&z<54)continue;if(z>=56&&z<66){building(W,-7,z+5,8,10,6+Math.random()*3,'x');continue}building(W,-7,z+5,8,10,6+Math.random()*4,'x');building(W,7,z+5,8,10,6+Math.random()*4,'x')}
 // meydan çevresi
 building(W,-12,46,8,14,7,'x');building(W,12,46,8,14,8,'x');
 // doğu sokağı
 building(W,17,52,6,10,7,'z');building(W,17,68,6,10,7,'z');
 // forum çevresi
 building(W,32,44,26,6,9,'z');building(W,32,76,26,6,9,'z');building(W,48,60,8,38,10,'x');
 box(sc,0,4,-8,30,8,2,wallMat(30,8));W.col.push({x0:-15,x1:15,z0:-9,z1:-7});box(sc,0,4,104,30,8,2,wallMat(30,8));W.col.push({x0:-15,x1:15,z0:103,z1:105});
 W.col.push({x0:-4,x1:4,z0:-10,z1:-6});
 fountain(W,4.6,44.5);
 for(let i=0;i<14;i++){const z=rnd(2,95);if(z>38&&z<54)continue;const s=Math.random()<.5?-1:1;if(Math.random()<.5)amphora(sc,s*2.6,z,rnd(.8,1.1));else crate(sc,s*2.6,z)}
 // pazar tezgâhları
 const goods=[['f_ekmek','Bread'],['f_balik','Fish'],['f_meyve','Fruit'],['f_peynir','Cheese'],['f_sebze','Vegetables'],['f_bakla','Fava beans']].map(([k,n])=>({k,n}));
 W.goods=goods;const sp=[[27,55.6,0],[33,55.6,0],[27,64.4,Math.PI],[33,64.4,Math.PI],[37.6,58,-Math.PI/2],[37.6,62,-Math.PI/2]];sp.forEach((p,i)=>stall(W,p[0],p[1],p[2],goods[i]));
 // kapı (ev)
 const door=new T.Mesh(new T.PlaneGeometry(1.6,2.6),new T.MeshStandardMaterial({color:'#6a4426',roughness:.8}));const hz=mode==='water'?27:3;door.position.set(-2.99,1.3,hz);door.rotation.y=Math.PI/2;sc.add(door);W.house={x:-2.2,z:hz};
}
/* ---------- işaretçi ---------- */
function beacon(sc){const g=new T.Group();const m=new T.Mesh(new T.CylinderGeometry(.35,.35,30,24,1,true),new T.MeshBasicMaterial({color:'#ffd27a',transparent:true,opacity:.16,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending,fog:false}));m.position.y=15;g.add(m);const d=new T.Mesh(new T.OctahedronGeometry(.22),new T.MeshBasicMaterial({color:'#ffd98a',fog:false}));d.position.y=2.6;g.add(d);g.userData.d=d;sc.add(g);return g}

/* ---------- ana oyun ---------- */
const INFO={escort:{t:'Escort the master',steps:[['WALK','Walk with the joystick at the bottom left, drag the right side to look around'],['FOLLOW','Stay 2–7 steps behind your master: the green zone'],['You\'re throwing spinning kicks…','Don\'t bump into anyone; fall too far behind and you\'ll lose your master']]},
 water:{t:'Water carrying',steps:[['FOUNTAIN','The fountain is right ahead: follow the gold marks on the ground'],['FILL','Hold FILL, release when the water hits the green zone'],['CARRY','Follow the golden trail home; don\'t bump into people']]},
 market:{t:'Market shopping',steps:[['MARKET','You\'re in the middle of the small market, stalls all around'],['AL','Walk a few steps to the stall with the listed item and press TAKE'],['FINISH','Buy 3 items to finish the job']]}};
export function play(cfg){return new Promise(async res=>{
 const mode=cfg.mode||'escort',I=INFO[mode],child=!!(cfg.hero&&cfg.hero.child);
 const O=overlay(),{q,g,D,call}=O;
 const fp=mode==='water'?['film/p_amph']:[];await load(fp.concat(mode==='market'?['f_ekmek','f_balik','f_meyve','f_peynir','f_sebze','f_bakla']:[]));
 const Rr=renderer();const gl=Rr.domElement;gl.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block';O.ov.insertBefore(gl,O.cv);O.cv.style.pointerEvents='auto';
 const sc=new T.Scene();sc.fog=new T.Fog('#d9c19a',18,95);sky(sc);
 const hemi=new T.HemisphereLight('#fff0d4','#6b5038',1.05);sc.add(hemi);const sun=new T.DirectionalLight('#ffdcaa',2.6);sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);Object.assign(sun.shadow.camera,{left:-22,right:22,top:22,bottom:-22,near:1,far:120});sun.shadow.bias=-.0004;sun.shadow.normalBias=.03;sc.add(sun);sc.add(sun.target);
 const cam=new T.PerspectiveCamera(70,1,.08,500);const EYE=child?1.3:1.62;
 const W={sc,col:[],stalls:[]};buildStreet(W,mode);
 const fit=()=>{Rr.setSize(D.W,D.H,false);cam.aspect=D.W/D.H;cam.fov=D.W<D.H?78:66;cam.updateProjectionMatrix()};fit();addEventListener('resize',fit);
 // oyuncu
 const P={pos:new T.Vector3(mode==='market'?30:mode==='water'?0:-1,0,mode==='escort'?-2.5:mode==='water'?28:mode==='market'?60:4),yaw:Math.PI,pitch:-.04,vel:new T.Vector3(),bob:0,step:0,spd:0};
 // NPC'ler
 const npcs=[];const NP=[['w3/npc_woman',null],['w3/npc_worker',null]];
 for(let i=0;i<(mode==='market'||mode==='water'?0:12);i++){const d=pick(NP);const p=person(W,d[0],d[1],rnd(1.62,1.78));const lane=(Math.random()<.5?-1:1)*(mode==='water'?2.4:1.7);p.lane=lane;p.pos.set(lane+rnd(-.3,.3),0,rnd(10,95));p.dir=-1;p.spd=rnd(.9,1.3);p.head=Math.PI;npcs.push(p)}
 if(mode==='market'){for(const n of npcs.slice(0,3)){n.market=1;n.pos.set(rnd(40,43),0,rnd(52,68));n.tg=new T.Vector3(rnd(40,43),0,rnd(52,68))}}
 // efendi
 let master=null;const path=[[0,3],[0,24],[-1,38],[1.5,48],[0,58],[0,60],[10,60],[22,60],[30,60]];let pi=1,pause=0;
 if(mode==='escort'){master=person(W,'w3/npc_masterF','w3/npc_masterB',1.76);master.pos.set(0,0,3);master.spd=1.2}
 const mk=beacon(sc);
 if(mode==='water'&&W.fountain){P.yaw=Math.atan2(-(W.fountain.x-P.pos.x),-(W.fountain.z-P.pos.z))}
 const trail=[];if(mode==='water'){const tm=new T.MeshBasicMaterial({color:'#ffd27a',transparent:true,opacity:.0,depthWrite:false,blending:T.AdditiveBlending,fog:false});for(let i=0;i<14;i++){const d=new T.Mesh(new T.CircleGeometry(.22,18),tm.clone());d.rotation.x=-Math.PI/2;d.position.y=.03;sc.add(d);trail.push(d)}}
 // görev durumu
 const S={t:0,ph:'intro',score:0,inRange:0,total:0,bumps:0,lost:0,lostT:0,water:0,fill:0,filled:false,spills:0,carry:false,delivered:false,list:[],wrong:0,time:mode==='market'?45:0,obj:'',fin:false,shake:0,red:0,flash:0,dist:0,hold:false,sway:0,swv:0};
 if(mode==='market'){const pool=W.goods.slice().sort(()=>Math.random()-.5).slice(0,3);S.list=pool.map(gd=>({...gd,got:false}));const f=W.stalls.find(s=>s.good.k===S.list[0].k);if(f)P.yaw=Math.atan2(-(f.pos.x-P.pos.x),-(f.pos.z-P.pos.z))}
 q('.fxt small').textContent=cfg.kicker||'Chore';q('.fxt b').textContent=cfg.title||I.t;q('.fxpr').style.display='none';q('.fxsc small').textContent=mode==='market'?'TIME':'POINTS';
 const pad=q('.fxpad');pad.style.left='auto';pad.style.right='14px';pad.style.transform='none';pad.innerHTML=`<button class="ch act" data-id="A" style="display:none">AL</button>`;const act=pad.querySelector('button');
 q('.fxhint').textContent='Left: joystick · Right: drag to look · Keyboard: WASD/arrows';
 // joystick
 const joy=document.createElement('div');joy.style.cssText='position:absolute;left:max(18px,env(safe-area-inset-left));bottom:max(18px,env(safe-area-inset-bottom));width:132px;height:132px;border-radius:50%;background:radial-gradient(circle,rgba(30,18,8,.35),rgba(10,6,3,.55));border:1px solid rgba(214,176,106,.55);z-index:3;touch-action:none';const knob=document.createElement('div');knob.style.cssText='position:absolute;left:41px;top:41px;width:50px;height:50px;border-radius:50%;background:radial-gradient(circle at 40% 35%,#f3d58e,#9a7432);box-shadow:0 4px 14px rgba(0,0,0,.5)';joy.appendChild(knob);O.ov.appendChild(joy);
 const J={x:0,y:0,id:null};
 joy.addEventListener('pointerdown',e=>{J.id=e.pointerId;joy.setPointerCapture(e.pointerId);jm(e)});joy.addEventListener('pointermove',e=>{if(e.pointerId===J.id)jm(e)});const jup=e=>{if(e.pointerId!==J.id)return;J.id=null;J.x=J.y=0;knob.style.left='41px';knob.style.top='41px'};joy.addEventListener('pointerup',jup);joy.addEventListener('pointercancel',jup);
 function jm(e){const r=joy.getBoundingClientRect(),cx=r.left+66,cy=r.top+66;let dx=e.clientX-cx,dy=e.clientY-cy;const L=Math.hypot(dx,dy);if(L>52){dx*=52/L;dy*=52/L}J.x=dx/52;J.y=dy/52;knob.style.left=41+dx+'px';knob.style.top=41+dy+'px'}
 const look={id:null,x:0,y:0};
 O.cv.addEventListener('pointerdown',e=>{if(S.ph!=='play')return;look.id=e.pointerId;look.x=e.clientX;look.y=e.clientY;O.cv.setPointerCapture(e.pointerId)});
 O.cv.addEventListener('pointermove',e=>{if(e.pointerId!==look.id)return;P.yaw-=(e.clientX-look.x)*.0055;P.pitch=cl(P.pitch-(e.clientY-look.y)*.004,-.6,.45);look.x=e.clientX;look.y=e.clientY});
 O.cv.addEventListener('pointerup',e=>{if(e.pointerId===look.id)look.id=null});
 const K={};const kd=e=>{K[e.code]=1;if(card.classList.contains('on')&&(e.code==='Space'||e.code==='Enter')){card.querySelector('.fxgo')?.click();return}if(e.code==='Space'||e.code==='KeyE'){e.preventDefault();actDown()}};const ku=e=>{K[e.code]=0;if(e.code==='Space'||e.code==='KeyE')actUp()};addEventListener('keydown',kd);addEventListener('keyup',ku);
 act.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();act.classList.add('hit');actDown()});addEventListener('pointerup',()=>{if(act.classList.contains('hit')){act.classList.remove('hit');actUp()}});
 function actDown(){if(S.ph!=='play')return;S.hold=true;if(mode==='market')buy()}
 function actUp(){if(S.hold&&mode==='water'&&S.fill>0&&!S.filled){fillEnd()}S.hold=false}
 // kart
 const card=q('.fxcard');card.innerHTML=`<div class="in"><small class="k">${cfg.kicker||'Chore'}</small><h3>${cfg.title||I.t}</h3><p>${cfg.hint||''}</p><div class="fxhow">${I.steps.map((s,i)=>`<div><b>${'①②③'[i]}</b><b style="font-size:14px">${s[0]}</b>${s[1]}</div>`).join('')}</div><button class="fxgo">START</button></div>`;card.classList.add('on');
 card.querySelector('.fxgo').onclick=()=>{ac();crowdStart();crowd(.22);musicStart(.3);card.classList.remove('on');S.ph='play';SFX.horn();setTimeout(()=>{const h=q('.fxhint');if(h)h.style.opacity=0},6000);call(mode==='escort'?'FOLLOW YOUR MASTER':mode==='water'?'GO TO THE FOUNTAIN':'GO TO THE FORUM','watch the column of light','big')};
 q('.fxx').onclick=()=>end(.3,true);
 // mantık
 function collide(p){const r=.35;for(const b of W.col){if(p.x>b.x0-r&&p.x<b.x1+r&&p.z>b.z0-r&&p.z<b.z1+r){const dl=p.x-(b.x0-r),dr=(b.x1+r)-p.x,dn=p.z-(b.z0-r),df=(b.z1+r)-p.z,m=Math.min(dl,dr,dn,df);if(m===dl)p.x=b.x0-r;else if(m===dr)p.x=b.x1+r;else if(m===dn)p.z=b.z0-r;else p.z=b.z1+r}}}
 function bump(n){S.bumps++;S.shake=.9;S.red=.35;SFX.thud();SFX.grunt();call('YOU BUMPED!',mode==='water'?'the water spilled':'walk carefully','bad');if(mode==='water'&&S.carry){S.water=Math.max(.15,S.water-.06);S.spills++}const d=new T.Vector3().subVectors(P.pos,n.pos).setY(0).normalize();P.pos.addScaledVector(d,.5)}
 function fillEnd(){S.filled=true;const l=S.fill;const gq=l>=.7&&l<=1?1:l>1?.75:l>=.45?.75:.45;S.fillG=gq;S.water=Math.min(1,Math.max(.4,l>1?.9:l));S.carry=true;call(l>1?'A LITTLE OVER':gq>=1?'JUST RIGHT':'A LITTLE SHORT',`Now follow the gold marks home`,gq>=1?'big':'bad');if(gq>=1)SFX.perfect()}
 function buy(){const st=W.stalls.find(s=>s.pos.distanceTo(P.pos)<2.4);if(!st)return;const it=S.list.find(l=>l.k===st.good.k&&!l.got);if(it){it.got=true;SFX.perfect();roar();S.flash=.25;call(`${st.good.n} TAKEN`,'','big');if(S.list.every(l=>l.got)){setTimeout(()=>end(cl(.6+S.time/45*.4-S.wrong*.06,0,1),'List complete'),700)}}else{S.wrong++;SFX.miss();S.red=.35;call('NOT ON THE LIST','-1 denarius','bad')}}
 function end(v,title,quit){if(S.fin)return;S.fin=true;S.ph='done';v=cl(v,0,1);const stars=v>=.85?3:v>=.6?2:v>=.35?1:0;
  const stats=mode==='escort'?[['Don\'t stay close','%'+Math.round(S.inRange/Math.max(1,S.total)*100)],['Collision',S.bumps]]:mode==='water'?[['Water delivered','%'+Math.round(S.water*100)],['Collision',S.bumps]]:[['Taken',S.list.filter(l=>l.got).length+'/'+S.list.length],['Wrong',S.wrong]];
  card.innerHTML=`<div class="in"><small class="k">${quit?'The chore was left unfinished':'Chore done'}</small><h3>${title&&typeof title==='string'?title:(v>=.85?'Flawless!':v>=.6?'Good job':v>=.35?'So-so':'Your master isn\'t pleased')}</h3><div class="fxstars">${[0,1,2].map(i=>`<i class="${i<stars?'on':''}" style="animation-delay:${.2+i*.18}s">★</i>`).join('')}</div><div class="fxstat" style="grid-template-columns:repeat(${stats.length},1fr)">${stats.map(s=>`<div><b>${s[1]}</b>${s[0]}</div>`).join('')}</div><p>Performance <b style="color:#ffd98a">%${Math.round(v*100)}</b></p><button class="fxgo">CONTINUE</button></div>`;card.classList.add('on');
  card.querySelector('.fxgo').onclick=()=>{alive=false;cancelAnimationFrame(raf);removeEventListener('resize',fit);removeEventListener('keydown',kd);removeEventListener('keyup',ku);crowdStop();musicStop();sc.traverse(o=>{if(o.geometry)o.geometry.dispose()});O.close();res(v)}}
 let raf,last=performance.now(),alive=true;const tmp=new T.Vector3();let stepAcc=0;
 function frame(now){if(!alive)return;raf=requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000);last=now;S.t+=dt;const play=S.ph==='play';
  // hareket
  let mx=J.x+((K.KeyD||K.ArrowRight)?1:0)-((K.KeyA||K.ArrowLeft)?1:0),my=J.y+((K.KeyS||K.ArrowDown)?1:0)-((K.KeyW||K.ArrowUp)?1:0);if(!play){mx=my=0}
  if(Math.abs(mx)<.15)mx=0;const L=Math.min(1,Math.hypot(mx,my));const maxV=(mode==='water'?(S.carry?2.5:3.2):2.8)*(child?.9:1);
  const fwd=new T.Vector3(-Math.sin(P.yaw),0,-Math.cos(P.yaw)),rgt=new T.Vector3(Math.cos(P.yaw),0,-Math.sin(P.yaw));
  const want=new T.Vector3().addScaledVector(fwd,-my).addScaledVector(rgt,mx);if(want.lengthSq()>1)want.normalize();want.multiplyScalar(maxV);
  const prevV=P.vel.clone();P.vel.lerp(want,1-Math.exp(-dt*8));P.pos.addScaledVector(P.vel,dt);collide(P.pos);
  P.spd=P.vel.length();stepAcc+=P.spd*dt;if(stepAcc>.75){stepAcc=0;const a=ac();if(a)nz(a.currentTime,.09,'lowpass',700,180,.18,.7,'brown')}
  P.bob+=P.spd*dt*5.2;
  const accel=prevV.distanceTo(P.vel)/Math.max(dt,.001);
  // NPC'ler
  for(const n of npcs){if(n.market){if(n.pos.distanceTo(n.tg)<.4)n.tg.set(rnd(40,43),0,rnd(52,68));const d=tmp.subVectors(n.tg,n.pos).setY(0);d.normalize();n.pos.addScaledVector(d,.7*dt);n.head=Math.atan2(d.x,d.z);n.spd=.7}
   else{n.pos.z+=n.dir*n.spd*dt;if(n.pos.z<-4){n.pos.z=rnd(85,98);n.pos.x=n.lane+rnd(-.3,.3)}if(master&&Math.abs(n.pos.x-master.pos.x)<.6&&Math.abs(n.pos.z-master.pos.z)<1.2)n.pos.x+=Math.sign(n.pos.x||1)*dt*1.5}
   n.ph+=dt*n.spd*5;placePerson(n,cam);if(play&&n.pos.distanceTo(P.pos)<.55&&(!n.cool||n.cool<S.t)){n.cool=S.t+1.5;bump(n)}}
  // efendi
  if(master){if(play){if(pause>0)pause-=dt;else{const tg=path[pi];tmp.set(tg[0]-master.pos.x,0,tg[1]-master.pos.z);const d=tmp.length();if(d<.3){pi++;if(pi===4||pi===7)pause=2.2;if(pi>=path.length){pi=path.length-1;end(cl(S.inRange/Math.max(1,S.total)-S.bumps*.05,0,1))}}else{tmp.normalize();master.pos.addScaledVector(tmp,master.spd*dt);master.head=Math.atan2(tmp.x,tmp.z)}}}
   master.spd=pause>0?0:1.2;master.ph+=dt*master.spd*5;placePerson(master,cam);
   const dm=master.pos.distanceTo(P.pos);S.dist=dm;if(play){S.total+=dt;if(dm>=1.8&&dm<=7.5)S.inRange+=dt;
    if(dm<1.0&&(!master.cool||master.cool<S.t)){master.cool=S.t+1.5;S.bumps++;S.shake=.6;SFX.thud();call('YOU BUMPED INTO YOUR MASTER!','stand back a little','bad');P.pos.addScaledVector(tmp.subVectors(P.pos,master.pos).setY(0).normalize(),.6)}
    if(dm>10){S.lostT+=dt;if(S.lostT>7)end(.15,'You lost your master')}else S.lostT=0}
   mk.position.set(master.pos.x,master.h-.2,master.pos.z);mk.children[0].visible=false}
  // su
  if(mode==='water'){const F=W.fountain;F.stream.scale.y=1+Math.sin(S.t*20)*.05;
   if(!S.carry){mk.position.set(F.x,0,F.z);const near=P.pos.distanceTo(tmp.set(F.x,0,F.z))<3.4;act.style.display=near?'':'none';act.textContent='FILL';if(near&&!S.nearSaid){S.nearSaid=1;call('AT THE FOUNTAIN','Hold FILL','big')}if(near&&S.hold&&!S.filled){S.fill=Math.min(1.06,S.fill+dt*.24);if(S.fill>=1.05)fillEnd()}}
   else if(!S.delivered){mk.position.set(W.house.x,0,W.house.z);const near=P.pos.distanceTo(tmp.set(W.house.x,0,W.house.z))<3.2;act.style.display='none';
    // denge: ivme ve dönüş sallar
    S.swv+=(accel*.02+(Math.random()-.5)*.4)*dt*8*(Math.random()<.5?1:-1)+(mx*.1*dt*6)-S.sway*dt*4;S.swv*=Math.pow(.4,dt);S.sway=cl(S.sway+S.swv*dt*3,-1.2,1.2);
    if(Math.abs(S.sway)>.95&&P.spd>.4){S.water=Math.max(.15,S.water-dt*.04);S.red=Math.max(S.red,.15)}
    if(near){S.delivered=true;roar();S.flash=.4;SFX.perfect();call('WATER DELIVERED','','big');setTimeout(()=>end(cl(.2+S.water*.55+(S.fillG||.5)*.3-S.bumps*.03,0,1)),900)}
    if(S.water<=0)end(.1,'The amphora is empty')}}
  if(trail.length){const tx=mk.position.x,tz=mk.position.z,dx=tx-P.pos.x,dz=tz-P.pos.z,D=Math.hypot(dx,dz),show=!S.delivered&&D>2;for(let i=0;i<trail.length;i++){const k=((i+ (S.t*1.4)%1)/trail.length),d=trail[i];const kk=Math.min(k*Math.min(D,14)/D,1);d.position.x=P.pos.x+dx*kk+(D>0?0:0);d.position.z=P.pos.z+dz*kk;d.material.opacity=show&&kk*D>1.2?.55*(1-k*.6):0}}
  // pazar
  if(mode==='market'){S.time-=play?dt:0;q('.fxsc b').textContent=Math.max(0,Math.ceil(S.time));if(S.time<=0&&play)end(cl(S.list.filter(l=>l.got).length/S.list.length*.7-S.wrong*.08,0,1),'Time\'s up');
   const nx=W.stalls.find(s=>s.pos.distanceTo(P.pos)<2.4);act.style.display=nx?'':'none';if(nx)act.textContent='AL: '+nx.good.n;
   const need=S.list.find(l=>!l.got);const tgS=need&&W.stalls.find(s=>s.good.k===need.k);if(tgS)mk.position.copy(tgS.pos);
   for(const s of W.stalls){const wanted=S.list.some(l=>l.k===s.good.k&&!l.got);s.ring.material=wanted?M.gold:s.ring.material;s.sign.rotation.y=0;s.ring.scale.setScalar(wanted?1+.06*Math.sin(S.t*5):1)}}
  mk.userData.d.rotation.y+=dt*2;mk.userData.d.position.y=2.6+Math.sin(S.t*3)*.12;
  // kamera
  S.shake=Math.max(0,S.shake-dt*2.5);S.red=Math.max(0,S.red-dt*1.2);
  const bobY=Math.sin(P.bob*2)*.045*Math.min(1,P.spd/2),bobX=Math.cos(P.bob)*.03*Math.min(1,P.spd/2);
  cam.position.set(P.pos.x+bobX*Math.cos(P.yaw)+(Math.random()-.5)*S.shake*.06,EYE+bobY+(Math.random()-.5)*S.shake*.05,P.pos.z-bobX*Math.sin(P.yaw));
  cam.rotation.set(P.pitch,P.yaw,mode==='water'&&S.carry?S.sway*.03:-mx*.015,'YXZ');
  sun.position.set(P.pos.x-18,40,P.pos.z-14);sun.target.position.set(P.pos.x,0,P.pos.z);
  if(!play&&S.ph==='intro'){P.yaw=Math.PI+Math.sin(S.t*.15)*.25}
  Rr.render(sc,cam);
  hud(now/1000,mx)}
 function hud(t,mx){const{W:Wd,H}=D,U=Math.min(Wd,H);g.setTransform(D.dpr,0,0,D.dpr,0,0);g.clearRect(0,0,Wd,H);
  // eldeki amfora
  if(mode==='water'){const im=img('film/p_amph');const bob=Math.sin(P.bob*2)*H*.012;if(!S.carry){fpPut(g,im,Wd*.6,H*1.02,.4,.75,U*.55,0,bob,-.5+S.fill*.1)}else if(!S.delivered){fpPut(g,im,Wd*(Wd<H?.74:.8),H*(Wd<H?.6:.66),.62,.62,U*.6,mx*-20,bob,-.15+S.sway*.45)}}
  // pusula: hedef yönü
  const tgt=mode==='escort'&&master?master.pos:mk.position;const ang=Math.atan2(tgt.x-P.pos.x,tgt.z-P.pos.z),rel=((ang-(P.yaw+Math.PI))+Math.PI*3)%(Math.PI*2)-Math.PI;
  const cw=Math.min(120,Wd*.24),cxp=Wd/2,cyp=H*.16;pnl(g,cxp-cw,cyp-26,cw*2,50);g.save();g.translate(cxp+cl(-rel/Math.PI*(cw-10),-(cw-16),cw-16),cyp);g.fillStyle='#ffd98a';g.beginPath();g.moveTo(0,-12);g.lineTo(9,6);g.lineTo(-9,6);g.closePath();g.fill();g.restore();
  const dist=Math.round(Math.hypot(tgt.x-P.pos.x,tgt.z-P.pos.z));
  txt(g,mode==='escort'?`Master ${dist} m`:mode==='water'?(S.carry?`Home ${dist} m`:`Fountain ${dist} m`):(P.pos.x<20?`Forum ${dist} m`:`Stall ${dist} m`),cxp,cyp+18,12);
  if(mode==='escort'){const bw=Math.min(Wd*.5,320),bx=Wd/2-bw/2,by=H*.235;pnl(g,bx-10,by-22,bw+20,40);g.fillStyle='rgba(0,0,0,.5)';rrp(g,bx,by,bw,8,4);g.fill();const z0=1.8/12,z1=7.5/12;g.fillStyle='rgba(110,190,110,.85)';rrp(g,bx+bw*z0,by,bw*(z1-z0),8,4);g.fill();const k=cl(S.dist/12,0,1);g.fillStyle=S.dist>10?'#ff6a4a':'#fff';rrp(g,bx+bw*k-3,by-5,6,18,3);g.fill();txt(g,S.lostT>0?`YOU'RE LOSING YOUR MASTER ${Math.max(0,7-S.lostT).toFixed(1)}`:'mesafe',Wd/2,by-6,11,S.lostT>0?'#ff9a80':'#e9cf98')}
  if(mode==='water'){if(!S.carry&&S.fill>0){const x=Wd<H?24:Wd*.84,y=H*.3,h=H*.34,w=30;pnl(g,x-14,y-30,w+28,h+66);g.fillStyle='rgba(0,0,0,.55)';rrp(g,x,y,w,h,10);g.fill();g.fillStyle='rgba(90,200,110,.45)';g.fillRect(x,y,w,h*.3);const k=Math.min(1,S.fill),hh=h*k,gr=g.createLinearGradient(0,y+h,0,y);gr.addColorStop(0,'#2e6aa0');gr.addColorStop(1,'#9fd4ff');g.fillStyle=gr;rrp(g,x,y+h-hh,w,Math.max(8,hh),10);g.fill();g.strokeStyle='#7fe08a';g.lineWidth=2;g.strokeRect(x-4,y,w+8,h*.3);const inz=S.fill>=.7&&S.fill<=1;txt(g,'SU',x+w/2,y-12,12);txt(g,inz?'RELEASE!':S.fill>1?'CARRYING':'FILLING',x+w/2,y+h+24,inz?16:12,inz?'#9fe07a':S.fill>1?'#ff8a6a':'#e9cf98')}if(S.carry)vbar(g,24,H*.32,16,H*.3,S.water,'#2e6aa0','#9fd4ff','SU')}
  if(mode==='market'){const lx=12,ly=H*.24,lw=Math.min(180,Wd*.4);pnl(g,lx,ly,lw,30+S.list.length*38);txt(g,'YOUR MASTER\'S LIST',lx+lw/2,ly+19,11,'#d6b06a');S.list.forEach((l,i)=>{const y=ly+32+i*38,im=img(l.k);g.save();g.beginPath();g.arc(lx+24,y+14,14,0,7);g.clip();im&&g.drawImage(im,lx+10,y,28,28);g.restore();txt(g,l.n,lx+46,y+19,14,l.got?'#9fe07a':'#f3e6c8','left');txt(g,l.got?'✓':'',lx+lw-14,y+19,15,'#9fe07a','right')})}
  // mini harita
  const ms=Wd<H?84:120,mx0=Wd-ms-12,my0=Wd<H?H*.3:H*.24;pnl(g,mx0-4,my0-4,ms+8,ms+8);const sc2=ms/110;const MX=x=>mx0+ms/2+(x-12)*sc2,MY=z=>my0+ms-(z+4)*sc2*.95;g.save();g.beginPath();g.rect(mx0,my0,ms,ms);g.clip();g.fillStyle='rgba(60,45,30,.85)';g.fillRect(mx0,my0,ms,ms);g.fillStyle='rgba(205,180,140,.9)';g.fillRect(MX(-3),MY(100),6*sc2,104*sc2*.95);g.fillRect(MX(-6),MY(53),12*sc2,15*sc2*.95);g.fillRect(MX(3),MY(63),18*sc2,6*sc2*.95);g.fillRect(MX(20),MY(73),24*sc2,26*sc2*.95);
   g.fillStyle='#ffd98a';g.beginPath();g.arc(MX(tgt.x),MY(tgt.z),3.5,0,7);g.fill();g.save();g.translate(MX(P.pos.x),MY(P.pos.z));g.rotate(-P.yaw);g.fillStyle='#fff';g.beginPath();g.moveTo(0,-6);g.lineTo(4,4);g.lineTo(-4,4);g.closePath();g.fill();g.restore();g.restore();
  // vinyet + gren
  const r=g.createRadialGradient(Wd/2,H*.5,U*.35,Wd/2,H/2,Math.hypot(Wd,H)*.62);r.addColorStop(0,'rgba(0,0,0,0)');r.addColorStop(1,'rgba(0,0,0,.45)');g.fillStyle=r;g.fillRect(0,0,Wd,H);
  g.save();g.globalAlpha=.04;const pat=g.createPattern(GRAIN,'repeat');g.translate(-Math.random()*200,-Math.random()*200);g.fillStyle=pat;g.fillRect(0,0,Wd+220,H+220);g.restore();
  if(S.red>0){const rg=g.createRadialGradient(Wd/2,H/2,U*.2,Wd/2,H/2,Math.hypot(Wd,H)*.6);rg.addColorStop(0,'rgba(160,0,0,0)');rg.addColorStop(1,`rgba(170,10,0,${S.red})`);g.fillStyle=rg;g.fillRect(0,0,Wd,H)}
  if(S.flash>0){g.fillStyle=`rgba(255,240,215,${S.flash})`;g.fillRect(0,0,Wd,H);S.flash=Math.max(0,S.flash-.04)}}
 q('.fxload').remove();
 raf=requestAnimationFrame(frame);
 window.__w3={S,P,J,K,W,get master(){return master},actDown,actUp};
})}
