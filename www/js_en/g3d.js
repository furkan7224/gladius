// Gladius — 3D eğitim ve arena motoru
import * as T from '../js/three.module.min.js';

const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[(Math.random()*a.length)|0];
const E={io:t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2,out:t=>1-Math.pow(1-t,3),in:t=>t*t*t,lin:t=>t,back:t=>{const c=1.7;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)}};
export function ok(){try{const c=document.createElement('canvas');return!!(c.getContext('webgl2')||c.getContext('webgl'))}catch(e){return false}}

/* ================= ses (Web Audio sentezi) ================= */
let AC=null,MUTE=false,master=null,crowdG=null,crowdSrc=null;
function ac(){if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)();master=AC.createGain();master.gain.value=.6;master.connect(AC.destination)}catch(e){}}if(AC&&AC.state==='suspended')AC.resume();return AC}
let NB=null;function nbuf(){if(!NB){const a=ac();NB=a.createBuffer(1,a.sampleRate*2,a.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}return NB}
function env(g,t,a,peak,d){g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(0.0001,t+a+d)}
function noise(t,dur,type,f0,f1,peak,q=1){const a=ac();if(!a||MUTE)return;const s=a.createBufferSource();s.buffer=nbuf();const f=a.createBiquadFilter();f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+dur);const g=a.createGain();env(g,t,.01,peak,dur);s.connect(f);f.connect(g);g.connect(master);s.start(t);s.stop(t+dur+.05)}
function tone(t,freq,dur,peak,type='sine',f1){const a=ac();if(!a||MUTE)return;const o=a.createOscillator();o.type=type;o.frequency.setValueAtTime(freq,t);if(f1)o.frequency.exponentialRampToValueAtTime(f1,t+dur);const g=a.createGain();env(g,t,.005,peak,dur);o.connect(g);g.connect(master);o.start(t);o.stop(t+dur+.05)}
const SFX={
 whoosh(){const a=ac();if(!a)return;noise(a.currentTime,.2,'bandpass',500,2600,.35,1.2)},
 wood(){const a=ac();if(!a)return;const t=a.currentTime;tone(t,190,.12,.5,'triangle',90);noise(t,.09,'lowpass',2600,600,.45)},
 thud(){const a=ac();if(!a)return;const t=a.currentTime;tone(t,95,.18,.7,'sine',50);noise(t,.12,'lowpass',900,200,.5)},
 clang(){const a=ac();if(!a)return;const t=a.currentTime;[620,1480,2310,3170].forEach((f,i)=>tone(t,f,.5-i*.08,.16/(i+1),'sine'));noise(t,.06,'highpass',3000,6000,.35)},
 hurt(){const a=ac();if(!a)return;const t=a.currentTime;tone(t,140,.22,.5,'sawtooth',70);noise(t,.15,'lowpass',700,150,.4)},
 perfect(){const a=ac();if(!a)return;const t=a.currentTime;tone(t,1318,.25,.18);tone(t+.06,1760,.3,.14)},
 miss(){const a=ac();if(!a)return;const t=a.currentTime;tone(t,180,.18,.25,'square',120)},
 grunt(){const a=ac();if(!a)return;const t=a.currentTime;noise(t,.16,'bandpass',300,180,.35,3)},
 horn(){const a=ac();if(!a)return;const t=a.currentTime;[0,.35,.7].forEach((d,i)=>{tone(t+d,233*(i===2?1.5:1),.42,.22,'sawtooth');tone(t+d,466*(i===2?1.5:1),.42,.08,'square')})},
 start(){const a=ac();if(!a)return;const t=a.currentTime;tone(t,392,.2,.2,'triangle');tone(t+.12,523,.3,.2,'triangle')}
};
function crowd(level){const a=ac();if(!a)return;if(!crowdSrc){crowdSrc=a.createBufferSource();crowdSrc.buffer=nbuf();crowdSrc.loop=true;const f=a.createBiquadFilter();f.type='bandpass';f.frequency.value=700;f.Q.value=.6;const f2=a.createBiquadFilter();f2.type='lowshelf';f2.frequency.value=300;f2.gain.value=6;crowdG=a.createGain();crowdG.gain.value=0;crowdSrc.connect(f);f.connect(f2);f2.connect(crowdG);crowdG.connect(master);crowdSrc.start()}crowdG.gain.setTargetAtTime(MUTE?0:level*.5,a.currentTime,.25)}
function crowdStop(){if(crowdSrc){try{crowdSrc.stop()}catch(e){}crowdSrc=null;crowdG=null}}

/* ================= kaplamalar ================= */
function ctex(w,h,draw,rep){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');draw(g,w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;if(rep){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rep[0],rep[1])}return t}
const speck=(g,w,h,n,dark,light,a)=>{for(let i=0;i<n;i++){g.fillStyle=Math.random()<.5?`rgba(${dark},${Math.random()*a})`:`rgba(${light},${Math.random()*a})`;const s=1+Math.random()*2.2;g.fillRect(Math.random()*w,Math.random()*h,s,s)}};
const TX={};
function tex(k){if(TX[k])return TX[k];let t;
 if(k==='sand')t=ctex(512,512,(g,w,h)=>{g.fillStyle='#c9a66c';g.fillRect(0,0,w,h);speck(g,w,h,14000,'110,75,35','255,236,196',.22);g.strokeStyle='rgba(120,85,45,.13)';g.lineWidth=2;for(let y=0;y<h;y+=10){g.beginPath();for(let x=0;x<=w;x+=16)g.lineTo(x,y+Math.sin(x*.04+y*.3)*2.5);g.stroke()}for(let i=0;i<40;i++){g.fillStyle=`rgba(90,60,25,${Math.random()*.08})`;g.beginPath();g.arc(Math.random()*w,Math.random()*h,8+Math.random()*30,0,7);g.fill()}},[12,12]);
 else if(k==='cobble')t=ctex(512,512,(g,w,h)=>{g.fillStyle='#4a4239';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=32)for(let x=-(y/32%2)*24;x<w;x+=48){const c=90+Math.random()*50;g.fillStyle=`rgb(${c},${c*.92},${c*.8})`;g.beginPath();g.roundRect(x+3,y+3,42,26,8);g.fill();g.fillStyle='rgba(255,255,255,.07)';g.fillRect(x+6,y+5,30,4)}speck(g,w,h,5000,'20,15,10','200,190,170',.15)},[10,10]);
 else if(k==='plaster')t=ctex(512,256,(g,w,h)=>{g.fillStyle='#d9b783';g.fillRect(0,0,w,h);g.fillStyle='#8e2f1f';g.fillRect(0,h*.62,w,h*.38);g.fillStyle='#5a1c12';g.fillRect(0,h*.6,w,h*.03);g.fillStyle='rgba(60,30,10,.5)';for(let x=0;x<w;x+=128){g.fillRect(x,h*.62,3,h*.38)}speck(g,w,h,6000,'90,60,30','255,240,210',.14);g.strokeStyle='rgba(70,40,20,.25)';for(let i=0;i<6;i++){g.beginPath();let x=Math.random()*w,y=Math.random()*h*.5;g.moveTo(x,y);for(let j=0;j<6;j++){x+=rnd(-14,14);y+=rnd(4,14);g.lineTo(x,y)}g.stroke()}},[10,1]);
 else if(k==='wood')t=ctex(128,512,(g,w,h)=>{const gr=g.createLinearGradient(0,0,w,0);gr.addColorStop(0,'#5b3a1e');gr.addColorStop(.5,'#8a5c32');gr.addColorStop(1,'#5b3a1e');g.fillStyle=gr;g.fillRect(0,0,w,h);g.strokeStyle='rgba(40,22,10,.45)';for(let i=0;i<26;i++){g.lineWidth=rnd(.5,2);g.beginPath();let x=Math.random()*w;g.moveTo(x,0);for(let y=0;y<=h;y+=32)g.lineTo(x+Math.sin(y*.02+i)*4,y);g.stroke()}g.fillStyle='rgba(30,15,5,.5)';for(let i=0;i<4;i++){g.beginPath();g.ellipse(Math.random()*w,Math.random()*h,5,12,0,0,7);g.fill()}},[1,1]);
 else if(k==='straw')t=ctex(256,256,(g,w,h)=>{g.fillStyle='#b8933f';g.fillRect(0,0,w,h);for(let i=0;i<900;i++){g.strokeStyle=`rgba(${pick(['240,210,120','120,85,30','200,165,80'])},${rnd(.3,.8)})`;g.lineWidth=rnd(.6,1.6);const x=Math.random()*w,y=Math.random()*h,a=rnd(-.4,.4);g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.sin(a)*30,y+Math.cos(a)*30);g.stroke()}},[2,1]);
 else if(k==='leather')t=ctex(256,256,(g,w,h)=>{g.fillStyle='#6b3f22';g.fillRect(0,0,w,h);speck(g,w,h,6000,'40,20,8','170,110,60',.25);g.strokeStyle='rgba(230,200,150,.5)';g.setLineDash([6,6]);g.lineWidth=2;g.beginPath();g.moveTo(w/2,0);g.lineTo(w/2,h);g.stroke()},[2,1]);
 else if(k==='stone')t=ctex(512,512,(g,w,h)=>{g.fillStyle='#cdb892';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=32)for(let x=-(y/32%2)*40;x<w;x+=80){const c=185+Math.random()*30;g.fillStyle=`rgb(${c},${c*.92},${c*.75})`;g.fillRect(x+1,y+1,78,30)}speck(g,w,h,9000,'90,70,40','255,250,230',.18);for(let i=0;i<180;i++){g.fillStyle='rgba(80,60,30,.35)';g.beginPath();g.arc(Math.random()*w,Math.random()*h,rnd(.8,2.4),0,7);g.fill()}},[8,4]);
 else if(k==='steps')t=ctex(512,64,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#d8c6a0');gr.addColorStop(.5,'#bda67c');gr.addColorStop(1,'#8f7a57');g.fillStyle=gr;g.fillRect(0,0,w,h);speck(g,w,h,2500,'80,60,30','255,250,230',.2)},[40,40]);
 else if(k==='arches')t=ctex(1024,512,(g,w,h)=>{g.fillStyle='#d2bb8e';g.fillRect(0,0,w,h);speck(g,w,h,12000,'100,80,50','255,248,225',.18);const rows=[[.06,.32],[.36,.62],[.66,.9]];for(const[y0,y1]of rows){g.fillStyle='rgba(90,70,40,.35)';g.fillRect(0,(y1+.01)*h,w,6);for(let i=0;i<8;i++){const x=i*w/8+w/32,aw=w/8-w/16,ah=(y1-y0)*h;g.fillStyle='#2a2016';g.beginPath();g.moveTo(x,y1*h);g.lineTo(x,y0*h+aw/2);g.arc(x+aw/2,y0*h+aw/2,aw/2,Math.PI,0);g.lineTo(x+aw,y1*h);g.fill();g.fillStyle='rgba(255,240,200,.25)';g.fillRect(x-10,y0*h,6,ah);g.fillRect(x+aw+4,y0*h,6,ah)}}g.fillStyle='#c4ab7c';g.fillRect(0,.92*h,w,.08*h);for(let i=0;i<32;i++){g.fillStyle='#3a2c1c';g.fillRect(i*w/32+10,.94*h,12,16)}},[12,1]);
 else if(k==='velum')t=ctex(256,64,(g,w,h)=>{for(let i=0;i<8;i++){g.fillStyle=i%2?'#e9dcc0':'#a5322a';g.fillRect(i*w/8,0,w/8,h)}g.fillStyle='rgba(0,0,0,.12)';g.fillRect(0,h*.9,w,h*.1)},[12,1]);
 else if(k==='tiles')t=ctex(256,128,(g,w,h)=>{g.fillStyle='#8f3d24';g.fillRect(0,0,w,h);for(let x=0;x<w;x+=16){g.fillStyle='rgba(255,170,120,.18)';g.fillRect(x,0,7,h);g.fillStyle='rgba(40,10,5,.3)';g.fillRect(x+13,0,3,h)}for(let y=0;y<h;y+=18){g.fillStyle='rgba(30,10,5,.35)';g.fillRect(0,y,w,2)}},[6,2]);
 else if(k==='scutum')t=ctex(256,256,(g,w,h)=>{g.fillStyle='#8c1d18';g.fillRect(0,0,w,h);const gr=g.createRadialGradient(w/2,h/2,10,w/2,h/2,w*.7);gr.addColorStop(0,'rgba(255,120,90,.25)');gr.addColorStop(1,'rgba(0,0,0,.35)');g.fillStyle=gr;g.fillRect(0,0,w,h);g.strokeStyle='#e0b45a';g.lineWidth=9;g.strokeRect(10,10,w-20,h-20);g.lineWidth=5;g.beginPath();g.moveTo(w/2,26);g.lineTo(w/2,h-26);g.stroke();g.fillStyle='#e0b45a';for(const s of[-1,1]){g.beginPath();g.moveTo(w/2,h/2);g.quadraticCurveTo(w/2+s*60,h/2-60,w/2+s*100,h/2-70);g.quadraticCurveTo(w/2+s*70,h/2-20,w/2,h/2+8);g.fill();g.beginPath();g.moveTo(w/2,h/2);g.quadraticCurveTo(w/2+s*60,h/2+60,w/2+s*90,h/2+80);g.quadraticCurveTo(w/2+s*60,h/2+30,w/2,h/2-8);g.fill()}});
 else if(k==='sky')t=ctex(16,256,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#5d86b5');gr.addColorStop(.42,'#a9c3d6');gr.addColorStop(.5,'#f0d6a6');gr.addColorStop(.56,'#e3b67c');gr.addColorStop(1,'#6b4a2c');g.fillStyle=gr;g.fillRect(0,0,w,h)});
 else if(k==='skyN')t=ctex(256,256,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#050914');gr.addColorStop(.45,'#14223d');gr.addColorStop(.52,'#3a3a52');gr.addColorStop(.6,'#1a1410');gr.addColorStop(1,'#0a0705');g.fillStyle=gr;g.fillRect(0,0,w,h);for(let i=0;i<500;i++){g.fillStyle=`rgba(255,255,240,${Math.random()*.9})`;g.fillRect(Math.random()*w,Math.random()*h*.45,1,1)}});
 else if(k==='skyC')t=ctex(16,256,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#3f74b5');gr.addColorStop(.45,'#9cc1e0');gr.addColorStop(.5,'#f6e2bd');gr.addColorStop(1,'#a08560');g.fillStyle=gr;g.fillRect(0,0,w,h)});
 else if(k==='flame')t=ctex(64,128,(g,w,h)=>{const gr=g.createRadialGradient(w/2,h*.7,2,w/2,h*.6,w*.5);gr.addColorStop(0,'rgba(255,250,210,1)');gr.addColorStop(.35,'rgba(255,170,60,.9)');gr.addColorStop(1,'rgba(255,60,0,0)');g.fillStyle=gr;g.beginPath();g.moveTo(w/2,0);g.quadraticCurveTo(w,h*.6,w/2,h);g.quadraticCurveTo(0,h*.6,w/2,0);g.fill()});
 else if(k==='glow')t=ctex(128,128,(g,w,h)=>{const gr=g.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.3,'rgba(255,255,255,.45)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,w,h)});
 else if(k==='shadow')t=ctex(128,128,(g,w,h)=>{const gr=g.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);gr.addColorStop(0,'rgba(0,0,0,.55)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,w,h)});
 else if(k==='purple')t=ctex(128,128,(g,w,h)=>{g.fillStyle='#4b1452';g.fillRect(0,0,w,h);for(let x=0;x<w;x+=12){g.fillStyle='rgba(255,255,255,.06)';g.fillRect(x,0,5,h)}g.fillStyle='#d8b25a';g.fillRect(0,h-14,w,8)});
 TX[k]=t;return t}

/* hedef ikonları */
const CUE={};
function cueTex(dir,col){const k=dir+col;if(CUE[k])return CUE[k];const t=ctex(256,256,(g,w,h)=>{const c=w/2;
 const gr=g.createRadialGradient(c,c,20,c,c,c);gr.addColorStop(0,col==='r'?'rgba(120,10,0,.75)':'rgba(70,40,5,.72)');gr.addColorStop(.72,col==='r'?'rgba(60,0,0,.55)':'rgba(25,15,5,.6)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.beginPath();g.arc(c,c,c-4,0,7);g.fill();
 g.lineWidth=10;g.strokeStyle=col==='r'?'#ff6b4a':'#ffd98a';g.shadowColor=col==='r'?'#ff3b1a':'#ffb347';g.shadowBlur=18;g.beginPath();g.arc(c,c,c*.62,0,7);g.stroke();
 g.fillStyle=col==='r'?'#ffd0c0':'#fff1c8';g.shadowBlur=14;g.save();g.translate(c,c);
 if(dir==='tap'){g.beginPath();g.arc(0,0,26,0,7);g.fill();g.lineWidth=6;g.beginPath();g.arc(0,0,44,0,7);g.stroke()}
 else{g.rotate({up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2}[dir]);g.beginPath();g.moveTo(0,-62);g.lineTo(40,-8);g.lineTo(15,-8);g.lineTo(15,50);g.lineTo(-15,50);g.lineTo(-15,-8);g.lineTo(-40,-8);g.closePath();g.fill()}
 g.restore()});CUE[k]=t;return t}
function ringTex(col){const k='ring'+col;if(CUE[k])return CUE[k];const t=ctex(256,256,(g,w,h)=>{g.lineWidth=7;g.strokeStyle=col==='r'?'#ff8a6a':'#fff0c0';g.shadowColor=col==='r'?'#ff3b1a':'#ffc35a';g.shadowBlur=16;g.beginPath();g.arc(w/2,h/2,w/2-14,0,7);g.stroke()});CUE[k]=t;return t}

/* ================= malzemeler ================= */
const MAT={};
function mat(k,o){if(MAT[k])return MAT[k];let m;
 const S=(c,r=.6,mt=0,ex={})=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:mt,...ex});
 switch(k){case'bronze':m=S('#b8873b',.32,.85);break;case'gold':m=S('#d9b155',.28,.9);break;case'iron':m=S('#c8ccd2',.22,.92);break;case'darkiron':m=S('#5c5f66',.4,.8);break;
  case'leather':m=S('#5b3720',.75);break;case'linen':m=S('#e4d8bc',.9);break;case'linen2':m=S('#cdb894',.9);break;case'wood':m=S('#ffffff',.8,0,{map:tex('wood')});break;case'woodD':m=S('#6a4524',.85);break;
  case'straw':m=S('#ffffff',.95,0,{map:tex('straw')});break;case'bag':m=S('#ffffff',.7,0,{map:tex('leather')});break;case'scutum':m=S('#ffffff',.5,.1,{map:tex('scutum')});break;
  case'red':m=S('#9a2418',.6);break;case'plume':m=S('#b3261a',.9);break;case'plumeW':m=S('#efe6d2',.9);break;case'purple':m=S('#ffffff',.65,0,{map:tex('purple')});break;case'eye':m=S('#1a120c',.4);break;case'rope':m=S('#a58b5a',.95);break;
  case'stone':m=S('#ffffff',.85,0,{map:tex('stone')});break;case'green':m=S('#2f4a28',.9);break;case'net':m=S('#c2a76c',.9,0,{wireframe:true});break;case'dark':m=S('#2a2018',.9);break;
  default:m=S(k,o?.r??.7,o?.m??0)}
 MAT[k]=m;return m}
function skinMat(c){return mat('skin'+c,null)||null}
function skin(c){const k='sk'+c;if(MAT[k])return MAT[k];return MAT[k]=new T.MeshStandardMaterial({color:new T.Color(c).multiplyScalar(.92),roughness:.46,metalness:.02})}

/* ================= geometri yardımcıları ================= */
const GC={};
const geo=(k,f)=>GC[k]||(GC[k]=f());
function mesh(g,m,par,x=0,y=0,z=0,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.rotation.set(rx,ry,rz);o.castShadow=true;o.receiveShadow=true;if(par)par.add(o);return o}
const cap=(r,l)=>geo('cap'+r+'_'+l,()=>new T.CapsuleGeometry(r,l,6,14));
const sph=(r,s=18)=>geo('sph'+r+s,()=>new T.SphereGeometry(r,s,Math.max(8,s*.7|0)));
const cyl=(a,b,h,s=16,open=false)=>geo('cyl'+[a,b,h,s,open],()=>new T.CylinderGeometry(a,b,h,s,1,open));
const box=(a,b,c)=>geo('box'+[a,b,c],()=>new T.BoxGeometry(a,b,c));
function limb(len,rT,rM,rB,b=.55,seg=14){const k='lb'+[len,rT,rM,rB,b].map(v=>v.toFixed(3));return geo(k,()=>{const pts=[];const N=14;pts.push(new T.Vector2(0.0001,-len-rB*.75));for(let i=0;i<=3;i++){const a=i/3*Math.PI/2;pts.push(new T.Vector2(Math.max(.0001,Math.sin(a)*rB),-len-Math.cos(a)*rB*.75))}
 for(let i=1;i<N;i++){const t=i/N;let r;if(t<b){const u=t/b;r=lerp(rB,rM,Math.sin(u*Math.PI/2))}else{const u=(t-b)/(1-b);r=lerp(rM,rT,1-Math.cos(u*Math.PI/2))}pts.push(new T.Vector2(r,-len+t*len))}
 for(let i=0;i<=3;i++){const a=i/3*Math.PI/2;pts.push(new T.Vector2(Math.max(.0001,Math.cos(a)*rT),Math.sin(a)*rT*.7))}
 return new T.LatheGeometry(pts,seg)})}
function torsoGeo(mus,fat){return geo('tor'+mus.toFixed(2)+fat.toFixed(2),()=>{const P2=[[0,.0001],[.15+fat*.06,0],[.15+fat*.07,.06],[.145+fat*.08,.14],[.16+mus*.01+fat*.06,.24],[.178+mus*.025+fat*.04,.34],[.19+mus*.035+fat*.03,.43],[.178+mus*.03,.5],[.14,.55],[.08,.585],[.0001,.6]].map(([r,y])=>new T.Vector2(r,y));return new T.LatheGeometry(P2,20)})}
const grp=(par,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);if(par)par.add(g);return g};

/* ================= insan iskeleti ================= */
const GEAR={murmillo:{helmet:'murm',weapon:'gladius',shield:'scutum'},secutor:{helmet:'secu',weapon:'gladius',shield:'scutum'},thraex:{helmet:'thraex',weapon:'sica',shield:'parma'},retiarius:{helmet:null,weapon:'trident',shield:null,net:true,galerus:true},hoplomachus:{helmet:'thraex',weapon:'spear',shield:'round'},dimachaerus:{helmet:'secu',weapon:'gladius',weapon2:'gladius',shield:null},pugnus:{helmet:null,weapon:'gladius',shield:'scutum'}};
function weaponMesh(kind,par){const w=grp(par);
 if(kind==='gladius'||kind==='rudis'||kind==='wood'){const wood=kind!=='gladius';
  mesh(cyl(.018,.02,.11,8),mat('leather'),w,0,0,0,1,1,1,Math.PI/2,0,0);
  mesh(sph(.028,10),mat(wood?'woodD':'gold'),w,0,0,-.065);
  mesh(box(.12,.025,.03),mat(wood?'woodD':'gold'),w,0,0,.06);
  const bl=mesh(box(.05,.012,.5),mat(wood?'woodD':'iron'),w,0,0,.32);
  mesh(geo('tip',()=>new T.ConeGeometry(.025,.08,4)),mat(wood?'woodD':'iron'),w,0,0,.61,1,.25,1,Math.PI/2,0,Math.PI/4);
  w.userData.tip=new T.Object3D();w.userData.tip.position.set(0,0,.62);w.add(w.userData.tip);w.userData.base=new T.Object3D();w.userData.base.position.set(0,0,.1);w.add(w.userData.base)}
 else if(kind==='sica'){mesh(cyl(.018,.02,.11,8),mat('leather'),w,0,0,0,1,1,1,Math.PI/2,0,0);mesh(box(.1,.025,.03),mat('gold'),w,0,0,.06);
  const c=new T.Mesh(geo('sica',()=>new T.TorusGeometry(.32,.016,5,18,1.1)),mat('iron'));c.scale.set(1,2.2,1);c.rotation.set(0,Math.PI/2,Math.PI*0.05);c.position.set(0,-.3*.0,.08);c.castShadow=true;
  const cg=grp(w,0,.32*0,0);cg.add(c);c.position.set(0,-.32,0);cg.rotation.x=-Math.PI/2;cg.position.z=.08;
  w.userData.tip=new T.Object3D();w.userData.tip.position.set(0,.08,.5);w.add(w.userData.tip);w.userData.base=new T.Object3D();w.userData.base.position.set(0,0,.1);w.add(w.userData.base)}
 else if(kind==='spear'||kind==='trident'){mesh(cyl(.016,.016,2.0,8),mat('woodD'),w,0,0,.45,1,1,1,Math.PI/2,0,0);
  if(kind==='spear')mesh(geo('spt',()=>new T.ConeGeometry(.045,.24,6)),mat('iron'),w,0,0,1.55,1,1,.4,Math.PI/2,0,0);
  else{for(const x of[-.06,0,.06])mesh(geo('trp',()=>new T.ConeGeometry(.014,.26,5)),mat('iron'),w,x,0,1.6,1,1,1,Math.PI/2,0,0);mesh(box(.15,.02,.03),mat('iron'),w,0,0,1.46)}
  w.userData.tip=new T.Object3D();w.userData.tip.position.set(0,0,1.66);w.add(w.userData.tip);w.userData.base=new T.Object3D();w.userData.base.position.set(0,0,1.0);w.add(w.userData.base)}
 return w}
function shieldMesh(kind,par){const s=grp(par);
 if(kind==='scutum'){const g=geo('scut',()=>new T.CylinderGeometry(.5,.5,1.0,20,1,true,-0.62,1.24));const m=mesh(g,mat('scutum'),s,0,0,-.42,1,1,1,0,0,0);m.material.side=T.DoubleSide;
  mesh(geo('scutr',()=>new T.TorusGeometry(.5,.012,4,20,1.24)),mat('bronze'),s,0,.5,-.42,1,1,1,Math.PI/2,0,Math.PI/2-0.62+Math.PI/2*0);
  mesh(sph(.075,12),mat('bronze'),s,0,0,.1,1,1,.6)}
 else if(kind==='parma'||kind==='round'||kind==='lid'){const r=kind==='lid'?.24:kind==='parma'?.3:.33;mesh(cyl(r,r,.03,24),mat(kind==='lid'?'straw':'bronze'),s,0,0,.04,1,1,1,Math.PI/2,0,0);if(kind!=='lid')mesh(sph(.06,10),mat('gold'),s,0,0,.07,1,1,.6);mesh(geo('rim'+r,()=>new T.TorusGeometry(r,.014,5,24)),mat(kind==='lid'?'woodD':'gold'),s,0,0,.055)}
 return s}
function helmetMesh(kind,par){const h=grp(par,0,.02,0);
 if(kind==='murm'){mesh(sph(.15,16),mat('bronze'),h,0,.02,0,1,1,1.08);mesh(cyl(.25,.25,.015,24),mat('bronze'),h,0,-.05,0);const v=mesh(box(.2,.16,.03),mat('darkiron'),h,0,-.02,.13);for(let i=-3;i<=3;i++)mesh(box(.008,.15,.035),mat('bronze'),h,i*.028,-.02,.135);mesh(box(.03,.16,.32),mat('bronze'),h,0,.17,-.02);mesh(box(.04,.1,.3),mat('plume'),h,0,.27,-.04)}
 else if(kind==='secu'){mesh(sph(.15,18),mat('iron'),h,0,0,0,1.02,1.18,1.12);mesh(sph(.018,8),mat('eye'),h,-.045,.0,.15);mesh(sph(.018,8),mat('eye'),h,.045,0,.15);mesh(box(.02,.08,.3),mat('iron'),h,0,.17,0)}
 else if(kind==='thraex'){mesh(sph(.15,16),mat('bronze'),h,0,.02,0,1,1,1.08);mesh(cyl(.22,.22,.015,24),mat('bronze'),h,0,-.05,0);mesh(box(.2,.15,.03),mat('darkiron'),h,0,-.03,.13);const gr=mesh(geo('grif',()=>new T.TorusGeometry(.12,.025,6,14,Math.PI*1.2)),mat('bronze'),h,0,.15,-.02,1,1,1,0,Math.PI/2,-.3);for(const x of[-.15,.15])mesh(cyl(.01,.012,.22,6),mat('plumeW'),h,x,.17,-.02,1,1,1,0,0,x*1.2)}
 return h}
const SKIN={light:'#e2b495',medium:'#b47a55',dark:'#5c3a27'};
export function rig(o={}){
 const g=new T.Group(),J={},sk=skin(o.skin||SKIN.medium),mus=cl(o.mus??.5,0,1),fat=cl(o.fat??0,0,1),child=!!o.child,gear=o.gear||{};
 const hips=grp(g,0,.98,0);J.hips=hips;
 // pelvis + cloth
 mesh(sph(.16,16),sk,hips,0,-.01,0,1.25+fat*.3,.85,.95+fat*.35);
 if(o.tunic){mesh(cyl(.21+fat*.05,.28+fat*.04,.55,18),mat(o.tunic==='purple'?'purple':o.tunic==='w'?'linen':'linen2'),hips,0,-.15,0,1.15,1,.9);mesh(cyl(.2+fat*.05,.21+fat*.05,.05,18),mat('rope'),hips,0,.1,0,1.2,1,.95)}
 else{mesh(cyl(.19+fat*.05,.21+fat*.05,.2,18),mat('linen'),hips,0,-.06,0,1.15,1,.9);mesh(box(.16,.26,.04),mat('linen'),hips,0,-.22,.12);mesh(cyl(.2+fat*.05,.205+fat*.05,.09,20),mat(gear.helmet?'bronze':'leather'),hips,0,.07,0,1.18,1,.94)}
 // gövde
 const sp=grp(hips,0,.08,0);J.sp=sp;
 const cw=1.3+mus*.35+fat*.15;
 mesh(torsoGeo(mus,fat),sk,sp,0,-.02,0,1.28+mus*.22+fat*.1,1,.8+fat*.28+mus*.06);
 if(mus>.35){mesh(sph(.09,12),sk,sp,-.08,.42,.1,1.05,.75,.55);mesh(sph(.09,12),sk,sp,.08,.42,.1,1.05,.75,.55);if(mus>.6&&fat<.4)for(const y of[.18,.25,.31])for(const x of[-.04,.04])mesh(sph(.035,8),sk,sp,x,y,.12,1,.8,.5)}
 if(o.tunic){mesh(cap(.18+fat*.06,.28),mat(o.tunic==='purple'?'purple':o.tunic==='w'?'linen':'linen2'),sp,0,.27,0,cw*.98,1,.92+fat*.3);}
 if(o.toga){mesh(geo('toga',()=>new T.TorusGeometry(.2,.06,8,16,Math.PI*1.3)),mat('purple'),sp,0,.36,0,1.2,1.4,1,Math.PI/2.4,0,.6)}
 mesh(cyl(.06,.065,.1,10),sk,sp,0,.56,0);
 const hd=grp(sp,0,.66,0);J.hd=hd;
 mesh(sph(.115,18),sk,hd,0,.02,0,.92,1.08,1);
 mesh(box(.03,.05,.04),sk,hd,0,0,.11);
 for(const x of[-.04,.04]){mesh(sph(.014,8),mat('eye'),hd,x,.035,.098);mesh(box(.04,.01,.02),mat(o.hairC||'#2a1a10'),hd,x,.065,.1)}
 mesh(box(.05,.008,.01),mat('#6a3a2a'),hd,0,-.045,.105);
 if(!gear.helmet){const hair=new T.Mesh(geo('hair',()=>new T.SphereGeometry(.122,16,10,0,Math.PI*2,0,Math.PI*.55)),mat(o.hairC||'#2a1a10'));hair.position.set(0,.03,-.01);hair.scale.set(.95,1.05,1.06);hair.rotation.x=-.25;hair.castShadow=true;hd.add(hair)}
 else helmetMesh(gear.helmet,hd);
 if(o.wreath)mesh(geo('wr',()=>new T.TorusGeometry(.115,.018,6,18)),mat('gold'),hd,0,.08,0,1,1,1,Math.PI/2,0,0);
 // kollar
 const ar=(side)=>{const s=side<0?'R':'L';const sh=grp(sp,side*(.2+mus*.06+fat*.03),.47,0);J['s'+s]=sh;
  mesh(sph(.072+mus*.03,14),sk,sh,0,-.01,0,1.15,1,1.05);
  mesh(limb(.29,.062+mus*.02,.056+mus*.034+fat*.01,.044+mus*.01,.62),sk,sh,0,0,0);
  if(gear.galerus&&side>0)mesh(box(.12,.2,.2),mat('bronze'),sh,side*.03,.06,0,1,1,1,0,0,.4*side);
  const el=grp(sh,0,-.3,0);J['e'+s]=el;
  mesh(limb(.26,.047+mus*.02,.05+mus*.022,.032,.72),sk,el,0,0,0);
  if((side<0&&gear.helmet)||(gear.weapon2&&side>0))for(let i=0;i<5;i++)mesh(cyl(.06+mus*.016,.062+mus*.016,.05,10),mat('linen'),el,0,-.04-i*.05,0);
  const wr=grp(el,0,-.28,0);J['w'+s]=wr;mesh(sph(.046,12),sk,wr,0,-.035,0,.9,1.15,1.2);
  return wr};
 const hR=ar(-1),hL=ar(1);
 // bacaklar
 const lg=(side)=>{const s=side<0?'R':'L';const hp=grp(hips,side*(.1+fat*.03),-.05,0);J['h'+s]=hp;
  mesh(limb(.43,.088+mus*.02+fat*.035,.082+mus*.028+fat*.03,.056+mus*.008,.6),sk,hp,0,0,0);
  const kn=grp(hp,0,-.43,0);J['k'+s]=kn;mesh(limb(.43,.05+mus*.008,.058+mus*.02,.034,.68),sk,kn,0,0,0);
  if(gear.helmet&&side>0)mesh(cyl(.065,.06,.26,10),mat('bronze'),kn,0,-.22,.01);
  mesh(box(.085,.055,.22),mat('leather'),kn,0,-.45,.05);
  for(let i=0;i<3;i++)mesh(cyl(.056,.056,.012,8),mat('leather'),kn,0,-.33-i*.04,0)};
 lg(-1);lg(1);
 // ekipman
 const R={g,J,anim:null,w:null,w2:null,sh:null,o};
 if(gear.weapon){const w=weaponMesh(gear.weapon,hR);w.position.set(0,-.04,.02);R.w=w}
 if(gear.weapon2){const w=weaponMesh(gear.weapon2,hL);w.position.set(0,-.04,.02);R.w2=w}
 if(gear.shield){const s=shieldMesh(gear.shield,J.eL);s.position.set(0,-.27,0);s.rotation.set(Math.PI/2,0,0);R.sh=s}
 if(gear.net){const n=mesh(geo('netg',()=>new T.IcosahedronGeometry(.18,1)),mat('net'),hL,0,-.12,.05,1,1.3,1);n.castShadow=false}
 if(gear.stone){const st=mesh(geo('stone',()=>new T.DodecahedronGeometry(.2,0)),mat('#8a8276',{r:.9}),g,0,1,.3);R.stone=st}
 // yumuşak gölge
 const sh=new T.Mesh(geo('blob',()=>new T.PlaneGeometry(1,1)),new T.MeshBasicMaterial({map:tex('shadow'),transparent:true,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.position.y=.012;sh.scale.set(.9,.9,1);g.add(sh);R.blob=sh;
 if(child)g.scale.setScalar(o.scale||.74);
 R.anim=new Anim(R);
 return R}

/* ================= pozlar ================= */
const JN=['sp','hd','sR','eR','wR','sL','eL','wL','hR','kR','hL','kL'];
const Z=[0,0,0];
function P(o){const p={};for(const j of JN)p[j]=o[j]||Z;p.tx=o.tx||0;p.ty=o.ty||0;p.tz=o.tz||0;p.ry=o.ry||0;p.rx=o.rx||0;return p}
const POSE={
 stand:P({sR:[0,0,-.12],eR:[-.15,0,0],sL:[0,0,.12],eL:[-.15,0,0]}),
 guard:P({sp:[.12,.15,0],hd:[-.05,-.15,0],sR:[-.75,0,-.25],eR:[-1.25,0,0],wR:[.15,0,0],sL:[-1.0,.2,.45],eL:[-1.35,0,0],hR:[-.35,0,-.05],kR:[.5,0,0],hL:[.25,0,.06],kL:[.32,0,0],ty:-.05}),
 boxg:P({sp:[.18,.25,0],hd:[.05,-.2,0],sR:[-.55,0,-.12],eR:[-2.25,0,0],sL:[-.85,0,.2],eL:[-2.2,0,0],hR:[-.3,0,-.05],kR:[.5,0,0],hL:[.25,0,.08],kL:[.35,0,0],ty:-.06}),
 clinch:P({sp:[.55,0,0],hd:[.2,0,0],sR:[-1.45,0,.45],eR:[-1.1,0,0],sL:[-1.45,0,-.45],eL:[-1.1,0,0],hR:[-.6,0,0],kR:[.7,0,0],hL:[.1,0,0],kL:[.4,0,0],ty:-.12,tz:.05}),
 crossed:P({sp:[-.05,0,0],sR:[-1.05,0,.75],eR:[-1.9,0,0],sL:[-1.05,0,-.75],eL:[-1.9,0,0]}),
 seated:P({sp:[.1,0,0],sR:[-.6,0,-.1],eR:[-1,0,0],sL:[-.6,0,.1],eL:[-1,0,0],hR:[-1.5,0,-.05],kR:[1.5,0,0],hL:[-1.5,0,.05],kL:[1.5,0,0],ty:-.45}),
 cheer:P({sp:[-.1,0,0],hd:[-.3,0,0],sR:[-2.9,0,-.25],eR:[-.3,0,0],sL:[-.6,0,.1],eL:[-1.4,0,0],hR:[-1.5,0,-.05],kR:[1.5,0,0],hL:[-1.5,0,.05],kL:[1.5,0,0],ty:-.4}),
 victory:P({sp:[-.15,0,0],hd:[-.35,0,0],sR:[-2.95,0,-.25],eR:[-.15,0,0],wR:[-.3,0,0],sL:[-.4,0,.6],eL:[-.8,0,0]}),
 kneel:P({sp:[.45,0,0],hd:[.35,0,0],sR:[-.3,0,-.2],eR:[-.3,0,0],sL:[-2.7,0,.15],eL:[-.2,0,0],hR:[-1.5,0,0],kR:[1.55,0,0],hL:[.2,0,0],kL:[2.2,0,0],ty:-.5}),
 down:P({rx:-1.45,ty:-.82,sR:[-2.4,0,-.4],eR:[-.3,0,0],sL:[-2.4,0,.4],eL:[-.3,0,0],hR:[-.2,0,0],kR:[.3,0,0],hL:[-.4,0,0],kL:[.6,0,0]}),
 hit:P({sp:[-.35,-.25,0],hd:[-.5,.2,0],sR:[-.3,0,-.6],eR:[-.6,0,0],sL:[-.4,0,.6],eL:[-.7,0,0],hR:[-.1,0,0],kR:[.3,0,0],hL:[.3,0,0],kL:[.4,0,0],tz:-.18}),
 squat:P({sp:[.6,0,0],hd:[-.3,0,0],sR:[-.8,0,.15],eR:[-.25,0,0],sL:[-.8,0,-.15],eL:[-.25,0,0],hR:[-1.3,0,-.12],kR:[1.7,0,0],hL:[-1.3,0,.12],kL:[1.7,0,0],ty:-.42}),
 chest:P({sp:[.08,0,0],sR:[-.4,0,.35],eR:[-2.2,0,0],sL:[-.4,0,-.35],eL:[-2.2,0,0],hR:[-.4,0,-.1],kR:[.6,0,0],hL:[-.4,0,.1],kL:[.6,0,0],ty:-.1}),
 overhead:P({sp:[-.08,0,0],hd:[-.15,0,0],sR:[-2.85,0,.2],eR:[-.3,0,0],sL:[-2.85,0,-.2],eL:[-.3,0,0],hR:[0,0,-.12],kR:[.05,0,0],hL:[0,0,.12],kL:[.05,0,0]}),
};
// saldırı dizileri: [kurulma, vuruş]
const ATK={
 sword:{
  up:[P({sp:[-.15,.2,0],sR:[-2.9,0,-.35],eR:[-.9,0,0],wR:[.4,0,0],sL:[-.9,.2,.45],eL:[-1.3,0,0],hR:[-.35,0,0],kR:[.5,0,0],hL:[.2,0,0],kL:[.3,0,0],ty:-.02}),P({sp:[.5,.05,0],hd:[-.2,0,0],sR:[-1.0,0,-.05],eR:[-.1,0,0],wR:[-.9,0,0],sL:[-.7,.2,.5],eL:[-1.2,0,0],hR:[-.8,0,0],kR:[.9,0,0],hL:[.4,0,0],kL:[.3,0,0],ty:-.16,tz:.2})],
  down:[P({sp:[.15,-.6,0],sR:[-1.7,0,-1.0],eR:[-.7,0,0],wR:[-.4,0,0],sL:[-.9,.2,.4],eL:[-1.3,0,0],hR:[-.4,0,0],kR:[.6,0,0],hL:[.2,0,0],kL:[.4,0,0]}),P({sp:[.75,.45,0],hd:[-.4,0,0],sR:[-.45,0,.45],eR:[-.1,0,0],wR:[-1.3,0,0],sL:[-.6,0,.7],eL:[-1,0,0],hR:[-1.1,0,0],kR:[1.3,0,0],hL:[.3,0,0],kL:[1.0,0,0],ty:-.3,tz:.18})],
  left:[P({sp:[.1,-.75,0],sR:[-1.45,0,-1.45],eR:[-.55,0,0],wR:[-1.2,0,0],sL:[-.9,.2,.45],eL:[-1.3,0,0],hR:[-.35,0,0],kR:[.5,0,0],hL:[.2,0,0],kL:[.3,0,0]}),P({sp:[.2,.75,0],hd:[0,-.3,0],sR:[-1.45,0,.75],eR:[-.15,0,0],wR:[-1.35,0,0],sL:[-.5,.2,.9],eL:[-.9,0,0],hR:[-.6,0,0],kR:[.7,0,0],hL:[.25,0,0],kL:[.3,0,0],ty:-.08,tz:.16})],
  right:[P({sp:[.1,.7,0],sR:[-1.35,0,.65],eR:[-1.7,0,0],wR:[-1.2,0,0],sL:[-.9,.2,.45],eL:[-1.3,0,0],hR:[-.35,0,0],kR:[.5,0,0],hL:[.2,0,0],kL:[.3,0,0]}),P({sp:[.2,-.8,0],hd:[0,.3,0],sR:[-1.45,0,-1.45],eR:[-.2,0,0],wR:[-1.35,0,0],sL:[-1.0,.2,.3],eL:[-1.3,0,0],hR:[-.6,0,0],kR:[.7,0,0],hL:[.25,0,0],kL:[.3,0,0],ty:-.08,tz:.16})],
  tap:[P({sp:[.05,-.4,0],sR:[-.6,0,-.45],eR:[-2.1,0,0],wR:[-1.5,0,0],sL:[-1.0,.2,.45],eL:[-1.3,0,0],hR:[-.3,0,0],kR:[.5,0,0],hL:[.25,0,0],kL:[.3,0,0],tz:-.12}),P({sp:[.35,.25,0],hd:[-.2,0,0],sR:[-1.6,0,-.05],eR:[-.05,0,0],wR:[-1.55,0,0],sL:[-.7,.2,.6],eL:[-1.0,0,0],hR:[.45,0,0],kR:[.25,0,0],hL:[-.85,0,0],kL:[.8,0,0],ty:-.14,tz:.42})]},
 box:{
  tap:[P({...POSE.boxg,tz:-.05}),P({sp:[.2,-.2,0],sR:[-.55,0,-.12],eR:[-2.25,0,0],sL:[-1.55,0,.02],eL:[-.05,0,0],hR:[-.3,0,0],kR:[.5,0,0],hL:[-.1,0,0],kL:[.4,0,0],tz:.14,ty:-.06})],
  left:[P({...POSE.boxg,sp:[.18,-.5,0]}),P({sp:[.2,.7,0],sR:[-.55,0,-.12],eR:[-2.25,0,0],sL:[-1.45,0,1.0],eL:[-1.55,0,0],hR:[-.3,0,0],kR:[.5,0,0],hL:[.25,0,0],kL:[.35,0,0],tz:.1,ty:-.06})],
  right:[P({...POSE.boxg,sp:[.18,.6,0]}),P({sp:[.25,-.8,0],sR:[-1.45,0,-1.0],eR:[-1.55,0,0],sL:[-.85,0,.2],eL:[-2.2,0,0],hR:[-.2,0,0],kR:[.3,0,0],hL:[.25,0,0],kL:[.4,0,0],tz:.12,ty:-.06})],
  up:[P({...POSE.boxg,sp:[.4,.3,0],ty:-.2,kR:[.9,0,0],kL:[.8,0,0],sR:[-.2,0,-.1],eR:[-2.4,0,0]}),P({sp:[-.15,-.3,0],hd:[-.2,0,0],sR:[-2.1,0,.05],eR:[-1.75,0,0],sL:[-.85,0,.2],eL:[-2.2,0,0],hR:[-.2,0,0],kR:[.2,0,0],hL:[.15,0,0],kL:[.2,0,0],ty:.04,tz:.12})],
  down:[P({...POSE.boxg,sp:[.2,.4,0]}),P({sp:[.6,-.5,0],sR:[-1.25,0,-.2],eR:[-.35,0,0],sL:[-.85,0,.2],eL:[-2.2,0,0],hR:[-.7,0,0],kR:[1.1,0,0],hL:[.3,0,0],kL:[.8,0,0],ty:-.25,tz:.16})]},
 kick:{
  down:[P({...POSE.boxg,sp:[.1,-.3,0]}),P({sp:[-.15,-.6,0],sR:[-.6,0,-.6],eR:[-1.8,0,0],sL:[-.9,0,.3],eL:[-2.1,0,0],hR:[-.75,0,-.7],kR:[.25,0,0],hL:[.1,0,.1],kL:[.25,0,0],ry:-.5,tz:.15})],
  left:[P({...POSE.boxg,sp:[.1,-.4,0]}),P({sp:[-.35,-.9,.2],sR:[-.3,0,-1.1],eR:[-.6,0,0],sL:[-.9,0,.3],eL:[-2.1,0,0],hR:[-1.4,0,-1.0],kR:[.15,0,0],hL:[.1,0,.12],kL:[.2,0,0],ry:-.8,tz:.12})],
  right:[P({...POSE.boxg,sp:[.1,.4,0]}),P({sp:[-.35,.9,-.2],sR:[-.85,0,-.2],eR:[-2.1,0,0],sL:[-.3,0,1.1],eL:[-.6,0,0],hL:[-1.4,0,1.0],kL:[.15,0,0],hR:[.1,0,-.12],kR:[.2,0,0],ry:.8,tz:.12})],
  up:[P({...POSE.boxg,sp:[.05,-.5,0],kR:[.9,0,0]}),P({sp:[-.55,-.9,.3],hd:[.3,0,0],sR:[-.2,0,-1.2],eR:[-.4,0,0],sL:[-1.0,0,.3],eL:[-2.1,0,0],hR:[-2.15,0,-.6],kR:[.1,0,0],hL:[.15,0,.15],kL:[.2,0,0],ry:-.9,tz:.08,ty:.03})],
  tap:[P({...POSE.boxg,hR:[-1.2,0,0],kR:[1.6,0,0]}),P({sp:[-.3,0,0],sR:[-.6,0,-.3],eR:[-2.1,0,0],sL:[-.8,0,.3],eL:[-2.1,0,0],hR:[-1.65,0,0],kR:[0,0,0],hL:[.15,0,0],kL:[.25,0,0],tz:.1})]},
 shield:{up:P({...POSE.guard,sp:[.1,0,0],sL:[-2.4,0,.15],eL:[-.55,0,0],ty:-.1}),left:P({...POSE.guard,sp:[.15,.5,0],sL:[-1.1,0,1.0],eL:[-1.1,0,0]}),right:P({...POSE.guard,sp:[.15,-.4,0],sL:[-1.55,0,-.35],eL:[-1.5,0,0]}),down:P({...POSE.guard,sp:[.4,0,0],sL:[-.45,0,.3],eL:[-.5,0,0],hR:[-.8,0,0],kR:[1.2,0,0],hL:[-.2,0,0],kL:[.9,0,0],ty:-.25}),tap:P({...POSE.guard,sL:[-1.55,0,.1],eL:[-.9,0,0],tz:.12})},
 grap:{
  left:P({...POSE.clinch,sp:[.55,.6,0],ry:.5,tx:.08}),right:P({...POSE.clinch,sp:[.55,-.6,0],ry:-.5,tx:-.08}),up:P({...POSE.clinch,sp:[.2,0,0],ty:.02,hR:[-.2,0,0],kR:[.2,0,0],hL:[-.1,0,0],kL:[.2,0,0],sR:[-1.8,0,.4],eR:[-.9,0,0],sL:[-1.8,0,-.4],eL:[-.9,0,0]}),down:P({...POSE.clinch,sp:[.7,0,0],ty:-.35,hR:[-1.2,0,0],kR:[1.6,0,0],hL:[-.2,0,0],kL:[1.4,0,0]}),tap:P({...POSE.clinch,tz:.2,sp:[.75,0,0]})},
};
ATK.spear={up:ATK.sword.tap.map((p,i)=>P({...p,sR:i?[-1.85,0,-.05]:[-.8,0,-.4],ty:i?-.05:0})),tap:ATK.sword.tap,down:ATK.sword.tap.map((p,i)=>P({...p,sR:i?[-1.25,0,-.05]:[-.5,0,-.4],sp:i?[.6,.25,0]:p.sp,ty:i?-.28:0,kR:i?[1,0,0]:p.kR})),left:ATK.sword.left,right:ATK.sword.right};
function copyP(p){const o={};for(const j of JN)o[j]=p[j].slice();o.tx=p.tx;o.ty=p.ty;o.tz=p.tz;o.ry=p.ry;o.rx=p.rx;return o}
function lerpP(o,a,b,k){for(const j of JN)for(let i=0;i<3;i++)o[j][i]=lerp(a[j][i],b[j][i],k);for(const q of['tx','ty','tz','ry','rx'])o[q]=lerp(a[q],b[q],k)}
class Anim{
 constructor(r){this.r=r;this.cur=copyP(POSE.stand);this.idle=POSE.stand;this.q=[];this.to=null;this.walk=0;this.ph=0;this.breath=Math.random()*6;this.base=new T.Vector3();this.ry=0}
 set(name){this.idle=typeof name==='string'?POSE[name]:name;return this}
 snap(name){this.set(name);this.cur=copyP(this.idle);this.to=null;this.q=[];return this}
 play(seq){this.q=seq.slice();this.nx();return this}
 nx(){const s=this.q.shift();if(!s){this.to=null;return}this.from=copyP(this.cur);this.to=typeof s.p==='string'?POSE[s.p]:s.p;this.d=Math.max(.001,s.d);this.t=0;this.e=E[s.e||'io'];this.cb=s.cb;if(s.idle)this.idle=typeof s.idle==='string'?POSE[s.idle]:s.idle}
 busy(){return!!this.to}
 update(dt,time){
  if(this.to){this.t+=dt;const k=Math.min(1,this.t/this.d);lerpP(this.cur,this.from,this.to,this.e(k));if(k>=1){const cb=this.cb;this.nx();cb&&cb()}}
  else{const f=1-Math.exp(-dt*9);lerpP(this.cur,this.cur,this.idle,f)}
  const r=this.r,J=r.J,c=this.cur;this.breath+=dt*2.2;
  for(const j of JN){if(!J[j])continue;J[j].rotation.set(c[j][0],c[j][1],c[j][2])}
  J.sp.rotation.x+=Math.sin(this.breath)*.018;J.sR.rotation.z-=Math.sin(this.breath)*.02;J.sL.rotation.z+=Math.sin(this.breath)*.02;
  if(this.walk){this.ph+=dt*this.walk*7;const s=Math.sin(this.ph);J.hR.rotation.x+=s*.55;J.hL.rotation.x-=s*.55;J.kR.rotation.x+=Math.max(0,-Math.cos(this.ph))*.8;J.kL.rotation.x+=Math.max(0,Math.cos(this.ph))*.8;J.sR.rotation.x-=s*.35;J.sL.rotation.x+=s*.35}
  J.hips.position.y=.98+c.ty+(this.walk?Math.abs(Math.sin(this.ph))*.04:Math.sin(this.breath)*.006);
  J.hips.rotation.x=c.rx;
  const fw=this.ry+c.ry;r.g.rotation.y=fw;
  const fx=Math.sin(this.ry),fz=Math.cos(this.ry),sc=r.g.scale.x;
  r.g.position.set(this.base.x+(fx*c.tz+fz*c.tx)*sc,this.base.y,this.base.z+(fz*c.tz-fx*c.tx)*sc);
  if(r.blob){r.blob.position.set(-c.tx*0,0.012,0)}
 }
}

/* ================= parçacıklar & iz ================= */
class Parts{
 constructor(sc,n,add){this.n=n;this.i=0;const g=new T.BufferGeometry();this.p=new Float32Array(n*3);this.v=new Float32Array(n*3);this.c=new Float32Array(n*3);this.a=new Float32Array(n);this.s=new Float32Array(n);this.l=new Float32Array(n);this.life=new Float32Array(n);this.gr=new Float32Array(n);
  g.setAttribute('position',new T.BufferAttribute(this.p,3));g.setAttribute('col',new T.BufferAttribute(this.c,3));g.setAttribute('al',new T.BufferAttribute(this.a,1));g.setAttribute('sz',new T.BufferAttribute(this.s,1));
  this.m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:add?T.AdditiveBlending:T.NormalBlending,uniforms:{px:{value:R?R.getPixelRatio():1}},
   vertexShader:'attribute vec3 col;attribute float al;attribute float sz;varying vec3 vC;varying float vA;uniform float px;void main(){vC=col;vA=al;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=sz*px*(420./-mv.z);gl_Position=projectionMatrix*mv;}',
   fragmentShader:'varying vec3 vC;varying float vA;void main(){vec2 d=gl_PointCoord-.5;float r=length(d);if(r>.5)discard;gl_FragColor=vec4(vC,vA*smoothstep(.5,.1,r));}'});
  this.o=new T.Points(g,this.m);this.o.frustumCulled=false;sc.add(this.o);this.g=g}
 emit(pos,n,col,spd,life,size,grav=6,up=1.5,spread=1){const c=new T.Color(col);for(let k=0;k<n;k++){const i=this.i;this.i=(this.i+1)%this.n;this.p[i*3]=pos.x;this.p[i*3+1]=pos.y;this.p[i*3+2]=pos.z;const a=Math.random()*6.28,b=Math.random()*spread;const sp=spd*(.35+Math.random()*.9);this.v[i*3]=Math.cos(a)*b*sp;this.v[i*3+1]=(Math.random()*.8+.2)*up*sp*.6;this.v[i*3+2]=Math.sin(a)*b*sp;const j=.8+Math.random()*.4;this.c[i*3]=c.r*j;this.c[i*3+1]=c.g*j;this.c[i*3+2]=c.b*j;this.life[i]=this.l[i]=life*(.6+Math.random()*.6);this.s[i]=size*(.6+Math.random()*.8);this.gr[i]=grav}}
 update(dt){for(let i=0;i<this.n;i++){if(this.l[i]<=0){this.a[i]=0;continue}this.l[i]-=dt;this.v[i*3+1]-=this.gr[i]*dt;for(let q=0;q<3;q++)this.p[i*3+q]+=this.v[i*3+q]*dt;if(this.p[i*3+1]<.02){this.p[i*3+1]=.02;this.v[i*3+1]*=-.3;this.v[i*3]*=.6;this.v[i*3+2]*=.6}this.a[i]=cl(this.l[i]/this.life[i],0,1)}
  this.g.attributes.position.needsUpdate=this.g.attributes.al.needsUpdate=this.g.attributes.col.needsUpdate=this.g.attributes.sz.needsUpdate=true}
}
class Trail{
 constructor(sc,col,n=14){this.n=n;this.pts=[];const g=new T.BufferGeometry();this.pos=new Float32Array(n*2*3);this.col=new Float32Array(n*2*3);g.setAttribute('position',new T.BufferAttribute(this.pos,3));g.setAttribute('color',new T.BufferAttribute(this.col,3));const idx=[];for(let i=0;i<n-1;i++){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}g.setIndex(idx);this.g=g;this.c=new T.Color(col);
  this.o=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));this.o.frustumCulled=false;sc.add(this.o);this.on=0}
 push(a,b){this.pts.unshift([a.clone(),b.clone()]);if(this.pts.length>this.n)this.pts.pop()}
 update(base,tip,active){const A=new T.Vector3(),B=new T.Vector3();base.getWorldPosition(A);tip.getWorldPosition(B);this.on=active?1:Math.max(0,this.on-.12);this.push(A,B);
  for(let i=0;i<this.n;i++){const p=this.pts[Math.min(i,this.pts.length-1)];const f=(1-i/(this.n-1))*this.on;for(let s=0;s<2;s++){const v=p[s];this.pos.set([v.x,v.y,v.z],(i*2+s)*3);const k=s?f:f*.15;this.col.set([this.c.r*k,this.c.g*k,this.c.b*k],(i*2+s)*3)}}
  this.g.attributes.position.needsUpdate=this.g.attributes.color.needsUpdate=true}
}

/* ================= arayüz ================= */
const CSS=`
.g3{position:fixed;inset:0;z-index:9000;background:#0b0705;color:#f3e6c8;font-family:Inter,system-ui,sans-serif;touch-action:none;user-select:none;-webkit-user-select:none;overflow:hidden;animation:g3in .45s ease}
@keyframes g3in{from{opacity:0}to{opacity:1}}
.g3c,.g3c canvas{position:absolute;inset:0;width:100%!important;height:100%!important;display:block}
.g3vig{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 45%,transparent 52%,rgba(0,0,0,.6))}
.g3flash{position:absolute;inset:0;pointer-events:none;opacity:0}
.g3top{position:absolute;left:0;right:0;top:0;display:flex;justify-content:space-between;align-items:flex-start;padding:max(12px,env(safe-area-inset-top)) 14px 0;gap:10px;pointer-events:none;background:linear-gradient(180deg,rgba(8,5,3,.65),transparent)}
.g3t small{display:block;font-family:Cinzel,serif;letter-spacing:.16em;color:#d6b06a;font-size:11px;text-transform:uppercase}
.g3t b{font-family:Cinzel,serif;font-size:clamp(17px,2.6vw,26px);color:#f6dea0;text-shadow:0 2px 12px #000;display:block;line-height:1.15}
.g3s{display:flex;gap:8px;align-items:center;pointer-events:auto}
.g3sc{text-align:center;padding:3px 12px;border:1px solid rgba(214,176,106,.5);border-radius:12px;background:rgba(15,9,5,.62);min-width:58px}.g3sc b{display:block;font-family:Cinzel,serif;font-size:22px;color:#ffd98a;line-height:1.15}.g3sc small{font-size:9px;letter-spacing:.2em;color:#cbb07a}
.g3b{appearance:none;border:1px solid rgba(214,176,106,.55);background:rgba(15,9,5,.65);color:#f3e6c8;border-radius:999px;padding:8px 14px;font:600 14px Inter,system-ui,sans-serif;cursor:pointer;min-height:40px}
.g3pr{position:absolute;left:14px;right:14px;top:calc(max(12px,env(safe-area-inset-top)) + 58px);height:4px;border-radius:2px;background:rgba(255,255,255,.12);overflow:hidden;pointer-events:none}.g3pr i{display:block;height:100%;width:0;background:linear-gradient(90deg,#8a6a2e,#ffd98a);transition:width .3s}
.g3hp[hidden]{display:none}.g3hp{position:absolute;left:14px;right:14px;top:calc(max(12px,env(safe-area-inset-top)) + 70px);display:flex;justify-content:space-between;gap:20px;pointer-events:none}.g3hp>div{flex:1;max-width:280px}.g3hp>div:last-child{text-align:right}.g3hp small{font-family:Cinzel,serif;font-size:12px;color:#f6dea0;letter-spacing:.06em}.g3hp i{display:block;height:9px;border-radius:5px;background:rgba(0,0,0,.55);border:1px solid rgba(214,176,106,.45);overflow:hidden;margin-top:3px}.g3hp b{display:block;height:100%;width:100%;background:linear-gradient(90deg,#7a1b12,#e0563a);transition:width .35s}.g3hp>div:last-child b{margin-left:auto}
.g3hp .me b{background:linear-gradient(90deg,#8a6a2e,#ffd98a)}
.g3call{position:absolute;left:50%;top:24%;transform:translate(-50%,-50%);text-align:center;font-family:Cinzel,serif;font-weight:900;font-size:clamp(22px,4.6vw,46px);color:#ffe9b0;text-shadow:0 3px 18px #000,0 0 30px rgba(255,190,90,.35);white-space:nowrap;pointer-events:none;opacity:0}
.g3call.on{animation:g3c 1.15s ease forwards}.g3call.bad{color:#ffb4a0}
@keyframes g3c{0%{opacity:0;transform:translate(-50%,-50%) scale(1.45)}12%{opacity:1;transform:translate(-50%,-50%) scale(1)}72%{opacity:1}100%{opacity:0;transform:translate(-50%,-62%)}}
.g3call small{display:block;font:700 11px Inter,system-ui,sans-serif;letter-spacing:.24em;color:#d6b06a}
.g3combo{position:absolute;right:16px;top:36%;font-family:Cinzel,serif;font-weight:900;font-size:clamp(22px,3.8vw,38px);color:#ffcf6b;text-shadow:0 0 18px rgba(255,170,50,.8),0 2px 6px #000;pointer-events:none;text-align:right;transition:transform .15s}
.g3combo small{display:block;font:700 11px Inter,system-ui,sans-serif;letter-spacing:.2em;color:#e9c77b}.g3combo.pop{transform:scale(1.25)}
.g3sub{position:absolute;left:50%;bottom:calc(96px + env(safe-area-inset-bottom));transform:translateX(-50%);width:min(92vw,780px);text-align:center;font-family:Cinzel,serif;font-size:clamp(15px,2.3vw,23px);line-height:1.35;color:#fff3d6;text-shadow:0 2px 10px #000,0 0 2px #000;pointer-events:none;opacity:0;transition:opacity .5s}
.g3sub.on{opacity:1}
.g3big{position:absolute;left:50%;top:40%;transform:translate(-50%,-50%) scale(.6);font-family:Cinzel,serif;font-weight:900;font-size:clamp(46px,11vw,120px);letter-spacing:.06em;color:#ffe08a;text-shadow:0 0 40px rgba(255,180,60,.8),0 6px 20px #000;opacity:0;pointer-events:none;transition:all .6s cubic-bezier(.2,1.4,.4,1)}
.g3big.on{opacity:1;transform:translate(-50%,-50%) scale(1)}.g3big.red{color:#ff8a6a;text-shadow:0 0 40px rgba(255,60,30,.8),0 6px 20px #000}
.g3pad{position:absolute;left:50%;bottom:max(14px,env(safe-area-inset-bottom));transform:translateX(-50%);display:flex;gap:10px;align-items:center}
.g3pad button{width:58px;height:58px;border-radius:50%;border:1px solid rgba(214,176,106,.6);background:radial-gradient(circle at 50% 30%,rgba(100,70,34,.9),rgba(20,12,6,.88));color:#ffe3a3;font-size:20px;box-shadow:0 6px 18px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,230,170,.25);cursor:pointer;touch-action:manipulation}
.g3pad button.hit{transform:scale(.9);background:radial-gradient(circle,#ffe39a,#9a7432);color:#1a0f07}
.g3pad .ch{width:auto;border-radius:999px;padding:0 26px;font:800 17px Cinzel,serif;letter-spacing:.08em}
.g3swipe{position:absolute;left:50%;bottom:calc(84px + env(safe-area-inset-bottom));transform:translateX(-50%);font-size:12px;color:#cbb07a;letter-spacing:.08em;pointer-events:none;opacity:.85;white-space:nowrap}
.g3card{position:absolute;inset:0;display:none;place-items:center;padding:18px;background:radial-gradient(ellipse at 50% 40%,rgba(30,18,10,.45),rgba(5,3,2,.86));overflow:auto;z-index:3}
.g3card.on{display:grid;animation:g3in .35s ease}
.g3card .in{max-width:540px;width:100%;text-align:center;padding:24px 22px;border:1px solid rgba(214,176,106,.65);border-radius:22px;background:linear-gradient(180deg,rgba(52,33,17,.95),rgba(16,10,6,.97));box-shadow:0 30px 80px rgba(0,0,0,.65),inset 0 1px 0 rgba(255,230,170,.18)}
.g3card small.k{font-family:Cinzel,serif;color:#d6b06a;letter-spacing:.18em;font-size:12px;text-transform:uppercase}
.g3card h3{font-family:Cinzel,serif;font-size:clamp(24px,5vw,34px);color:#f6dea0;margin:4px 0 6px}
.g3card p{color:#ecdcbc;margin:0 0 10px;line-height:1.45}
.g3how{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;margin:12px 0}
.g3how div{padding:10px 8px;border:1px solid rgba(214,176,106,.3);border-radius:14px;background:rgba(0,0,0,.25);font-size:13px;color:#e6d4b0;line-height:1.35}
.g3how b{display:block;font-family:Cinzel,serif;color:#ffd98a;font-size:22px;margin-bottom:3px}
.g3go{appearance:none;border:0;border-radius:16px;padding:14px 38px;margin-top:8px;font:800 20px Cinzel,serif;letter-spacing:.06em;color:#1d1108;background:linear-gradient(180deg,#f3d58e,#b88a3e);box-shadow:0 10px 30px rgba(200,150,60,.35),inset 0 1px 0 rgba(255,255,255,.5);cursor:pointer;min-width:200px}
.g3stars{font-size:clamp(40px,9vw,58px);letter-spacing:10px;line-height:1;margin:6px 0}.g3stars i{font-style:normal;color:#4a3c2c;display:inline-block}.g3stars i.on{color:#ffd27a;text-shadow:0 0 22px rgba(255,200,90,.85);animation:g3st .5s cubic-bezier(.2,1.6,.4,1) both}
@keyframes g3st{from{transform:scale(0) rotate(-40deg)}to{transform:scale(1)}}
.g3stat{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:12px 0}.g3stat div{padding:8px 4px;border:1px solid rgba(214,176,106,.3);border-radius:12px;background:rgba(0,0,0,.25);font-size:11px;color:#cbb07a;letter-spacing:.06em}.g3stat b{display:block;font-family:Cinzel,serif;font-size:22px;color:#ffe3a3}
.g3pick{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:12px 0}.g3pick button{appearance:none;border:1px solid rgba(214,176,106,.5);border-radius:16px;background:rgba(0,0,0,.3);color:#f3e6c8;padding:8px;cursor:pointer;font:600 14px Inter,system-ui}.g3pick img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:12px;display:block;margin-bottom:6px}.g3pick b{display:block;font-family:Cinzel,serif;color:#ffd98a;font-size:17px}
@media(max-width:600px){.g3pad button{width:54px;height:54px}.g3top{padding-left:12px;padding-right:12px}.g3t b{font-size:16px}.g3sc b{font-size:19px}.g3combo{top:30%}.g3call{top:20%}.g3stat b{font-size:18px}}
`;
let R=null;
function ensureR(){if(!document.getElementById('g3css')){const st=document.createElement('style');st.id='g3css';st.textContent=CSS;document.head.appendChild(st)}
 if(!R){R=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});R.setPixelRatio(Math.min(devicePixelRatio||1,1.6));R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.08;R.outputColorSpace=T.SRGBColorSpace}return R}
function overlay(){ensureR();const ov=document.createElement('div');ov.className='g3';ov.innerHTML=`<div class="g3c"></div><div class="g3vig"></div><div class="g3flash"></div><div class="g3top"><div class="g3t"><small></small><b></b></div><div class="g3s"><div class="g3sc"><b>0</b><small>POINTS</small></div><button class="g3b g3m" aria-label="Sound">🔊</button><button class="g3b g3x">Quit</button></div></div><div class="g3pr"><i></i></div><div class="g3hp" hidden><div class="me"><small>YOU</small><i><b></b></i></div><div><small class="on"></small><i><b></b></i></div></div><div class="g3call"></div><div class="g3combo"></div><div class="g3big"></div><div class="g3sub"></div><div class="g3swipe"></div><div class="g3pad"></div><div class="g3card"></div>`;
 document.body.appendChild(ov);ov.querySelector('.g3c').appendChild(R.domElement);
 const q=s=>ov.querySelector(s);
 q('.g3m').textContent=MUTE?'🔇':'🔊';q('.g3m').onclick=()=>{MUTE=!MUTE;q('.g3m').textContent=MUTE?'🔇':'🔊';if(crowdG)crowdG.gain.value=0};
 return{ov,q}}
function fitCam(ov,cam){const w=ov.clientWidth,h=ov.clientHeight;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
function disposeScene(sc){sc.traverse(o=>{if(o.geometry&&!Object.values(GC).includes(o.geometry))o.geometry.dispose()})}

/* ================= sahneler ================= */
function sky(sc,k){const m=new T.Mesh(new T.SphereGeometry(300,24,16),new T.MeshBasicMaterial({map:tex(k),side:T.BackSide,fog:false,depthWrite:false}));sc.add(m);return m}
function lights(sc,night){
 const hemi=new T.HemisphereLight(night?'#5d74b8':'#ffe9c8',night?'#1a1208':'#6b4a2a',night?.55:.95);sc.add(hemi);
 const sun=new T.DirectionalLight(night?'#9fb4ff':'#ffd39a',night?.85:2.6);sun.position.set(night?5:-7,night?9:10,night?-3:-5);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);const s=sun.shadow.camera;s.left=-5;s.right=5;s.top=5;s.bottom=-5;s.near=1;s.far=40;sun.shadow.bias=-.0005;sun.shadow.normalBias=.02;sc.add(sun);sc.add(sun.target);
 const fill=new T.DirectionalLight(night?'#ff9a4a':'#9ab4ff',night?.5:.45);fill.position.set(6,4,6);sc.add(fill);
 return{hemi,sun,fill}}
function torch(sc,x,z,h=2.2,light=true){const g=grp(sc,x,0,z);mesh(cyl(.04,.05,h,8),mat('woodD'),g,0,h/2,0);mesh(cyl(.09,.06,.18,10),mat('darkiron'),g,0,h+.05,0);
 const f=new T.Sprite(new T.SpriteMaterial({map:tex('flame'),blending:T.AdditiveBlending,depthWrite:false,transparent:true}));f.scale.set(.35,.6,1);f.position.y=h+.35;g.add(f);
 const gl=new T.Sprite(new T.SpriteMaterial({map:tex('glow'),color:'#ff9a3a',blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:.55}));gl.scale.set(1.6,1.6,1);gl.position.y=h+.3;g.add(gl);
 let L=null;if(light){L=new T.PointLight('#ff9a4a',6,9,1.6);L.position.y=h+.4;g.add(L)}
 return{g,f,gl,L,ph:Math.random()*9}}
function envLudus(sc){
 sky(sc,'sky');sc.fog=new T.Fog('#e6c597',16,55);
 const gr=new T.Mesh(new T.CircleGeometry(40,48),new T.MeshStandardMaterial({map:tex('sand'),roughness:.95}));gr.rotation.x=-Math.PI/2;gr.receiveShadow=true;sc.add(gr);
 const wall=new T.Mesh(new T.CylinderGeometry(15,15,4.4,48,1,true),new T.MeshStandardMaterial({map:tex('plaster'),side:T.BackSide,roughness:.9}));wall.position.y=2.2;sc.add(wall);
 for(let i=0;i<28;i++){const a=i/28*Math.PI*2,x=Math.cos(a)*13.2,z=Math.sin(a)*13.2;const c=grp(sc,x,0,z);mesh(cyl(.2,.24,3.6,12),mat('#e8dcc2',{r:.7}),c,0,1.8,0);mesh(box(.6,.22,.6),mat('#e2d4b6',{r:.7}),c,0,3.7,0);mesh(box(.6,.18,.6),mat('#cfc0a0',{r:.7}),c,0,.09,0)}
 const roof=new T.Mesh(new T.CylinderGeometry(12.8,15.2,.7,48,1,true),new T.MeshStandardMaterial({map:tex('tiles'),side:T.DoubleSide,roughness:.8}));roof.position.y=4.1;sc.add(roof);
 const beam=new T.Mesh(new T.TorusGeometry(13.2,.18,6,64),mat('#d7c6a2',{r:.7}));beam.rotation.x=Math.PI/2;beam.position.y=3.85;sc.add(beam);
 for(let i=0;i<14;i++){const a=i/14*Math.PI*2+.1,r=17.5+Math.random()*3;const c=grp(sc,Math.cos(a)*r,0,Math.sin(a)*r);mesh(geo('cyp',()=>new T.ConeGeometry(.9,7,10)),mat('green'),c,0,3.6+Math.random(),0,1,1+Math.random()*.4,1)}
 // donanım
 const rack=grp(sc,3.4,0,4.8);rack.rotation.y=-.6;mesh(box(2.2,.08,.08),mat('woodD'),rack,0,1.3,0);mesh(box(2.2,.08,.08),mat('woodD'),rack,0,.5,0);for(const x of[-1.05,1.05])mesh(box(.1,1.6,.1),mat('woodD'),rack,x,.8,0);for(let i=0;i<5;i++){const w=weaponMesh(i%2?'spear':'gladius',rack);w.position.set(-.8+i*.4,.2,-.05);w.rotation.set(-Math.PI/2+.12,0,0)}
 for(const[x,z]of[[-4.5,6],[-6,2.5],[5.5,-1.5]]){const p=grp(sc,x,0,z);mesh(cyl(.12,.15,1.9,12),mat('wood'),p,0,.95,0);for(const y of[.6,1.25])mesh(cyl(.15,.15,.1,12),mat('straw'),p,0,y,0)}
 for(const[x,z]of[[-3.2,-3.5],[-2.6,-4.1],[4.6,-4.2]]){const a=grp(sc,x,0,z);const pts=[];for(let i=0;i<=10;i++){const t=i/10;pts.push(new T.Vector2(.05+Math.sin(t*Math.PI)*.22+(t<.15?.08:0),t*.75))}mesh(new T.LatheGeometry(pts,14),mat('#a65a33',{r:.6}),a,0,0,0,1,1,1,0,0,Math.random()*.2)}
 for(const[x,z]of[[-5.5,-1],[6.2,3.5]]){mesh(box(1.1,.5,.6),mat('straw'),sc,x,.25,z,1,1,1,0,Math.random(),0)}
 const t=[torch(sc,-3.6,3.2,2.2,false),torch(sc,3.8,-2.2,2.2,false)];
 return{torches:t}}
function envStreet(sc,night){
 sky(sc,night?'skyN':'sky');sc.fog=new T.Fog(night?'#151a2a':'#d9bc90',night?8:14,night?34:50);
 const gr=new T.Mesh(new T.PlaneGeometry(60,60),new T.MeshStandardMaterial({map:tex('cobble'),roughness:.9}));gr.rotation.x=-Math.PI/2;gr.receiveShadow=true;sc.add(gr);
 const cols=['#d8b27c','#c98d5c','#e1c79a','#b96f4a','#d9a56e','#cfb48a'];
 for(const side of[-1,1])for(let i=-3;i<6;i++){const h=4+Math.random()*4,w=3+Math.random()*1.5,d=4;const b=grp(sc,side*(7+Math.random()*.6),0,i*4.2);
  const m=mesh(box(d,h,w),new T.MeshStandardMaterial({color:pick(cols),roughness:.95,map:tex('plaster')}),b,0,h/2,0);
  mesh(box(d+.6,.25,w+.3),mat('#8f3d24'),b,0,h+.12,0);for(let k=0;k<Math.floor(h/1.8);k++)for(const z of[-w/4,w/4])mesh(box(.06,.55,.4),mat('dark'),b,-side*d/2-.02,1.6+k*1.6,z+rnd(-.2,.2));
  if(Math.random()<.4)mesh(box(1.4,.06,w*.8),mat('woodD'),b,-side*(d/2+.6),2.6,0)}
 for(let i=0;i<3;i++){const z=-2+i*5,y=3.4+Math.random()*.5;mesh(cyl(.008,.008,10,4),mat('rope'),sc,0,y,z,1,1,1,0,0,Math.PI/2);for(let k=0;k<5;k++)mesh(box(.5,.6,.02),mat(pick(['#e9e0cc','#b3412c','#cdb07a','#6b7fa3'])),sc,-3.5+k*1.6+rnd(-.3,.3),y-.32,z)}
 mesh(box(14,7,2),new T.MeshStandardMaterial({color:'#c9a679',map:tex('plaster'),roughness:.95}),sc,0,3.5,14);
 const t=[torch(sc,-3.6,2.8,2.4,night),torch(sc,3.6,-1.8,2.4,false)];
 if(night){const moon=new T.Sprite(new T.SpriteMaterial({map:tex('glow'),color:'#dfe8ff',fog:false,depthWrite:false}));moon.scale.set(30,30,1);moon.position.set(-60,90,160);sc.add(moon)}
 return{torches:t}}
function palus(sc,x,z){const g=grp(sc,x,0,z);const pv=grp(g);mesh(cyl(.15,.17,1.95,14),mat('wood'),pv,0,.98,0);for(const y of[.55,1.0,1.45])mesh(cyl(.175,.175,.12,14),mat('straw'),pv,0,y,0);mesh(cyl(.17,.17,.05,14),mat('darkiron'),pv,0,1.94,0);mesh(cyl(.32,.4,.16,14),mat('stone'),g,0,.08,0);return{g,pv,c:new T.Vector3(x,1.15,z),k:'post'}}
function dummy(sc,x,z){const g=grp(sc,x,0,z);const pv=grp(g);mesh(cyl(.06,.06,1.9,8),mat('woodD'),pv,0,.95,0);mesh(cap(.2,.5),mat('straw'),pv,0,1.2,0,1.1,1,.8);mesh(sph(.14,12),mat('linen2'),pv,0,1.72,0);mesh(cyl(.035,.035,1.1,6),mat('woodD'),pv,0,1.45,0,1,1,1,0,0,Math.PI/2);for(const y of[1.0,1.3])mesh(geo('tring',()=>new T.TorusGeometry(.09,.015,6,16)),mat('red'),pv,0,y,.17);mesh(cyl(.3,.36,.12,12),mat('stone'),g,0,.06,0);return{g,pv,c:new T.Vector3(x,1.2,z),k:'post'}}
function bag(sc,x,z){const g=grp(sc,x,0,z);for(const s of[-1,1])mesh(box(.12,2.6,.12),mat('woodD'),g,s*.8,1.3,.2);mesh(box(1.8,.14,.14),mat('woodD'),g,0,2.6,.2);const pv=grp(g,0,2.55,0);mesh(cyl(.01,.01,.45,4),mat('rope'),pv,0,-.22,0);mesh(cap(.21,.62),mat('bag'),pv,0,-.95,0);for(const y of[-.62,-1.28])mesh(cyl(.215,.215,.05,14),mat('leather'),pv,0,y,0);return{g,pv,c:new T.Vector3(x,1.25,z),k:'bag',vel:0,ang:0,vz:0,az:0}}

/* ================= HEDEF ICONU ================= */
function makeCue(sc,dir,red){const g=new T.Group();const a=new T.Sprite(new T.SpriteMaterial({map:cueTex(dir,red?'r':'g'),depthTest:false,transparent:true}));a.scale.set(.42,.42,1);a.renderOrder=10;g.add(a);
 const r=new T.Sprite(new T.SpriteMaterial({map:ringTex(red?'r':'g'),depthTest:false,transparent:true}));r.renderOrder=11;g.add(r);
 const gl=new T.Sprite(new T.SpriteMaterial({map:tex('glow'),color:red?'#ff4a2a':'#ffc35a',blending:T.AdditiveBlending,depthTest:false,transparent:true,opacity:.5}));gl.scale.set(.9,.9,1);gl.renderOrder=9;g.add(gl);
 sc.add(g);return{g,a,r,gl}}

/* ================= EĞİTİM OYUNU ================= */
const MODES={
 sword:{dirs:['up','down','left','right','tap'],names:{up:'Overhead cut',down:'Leg cut',left:'Cut from the left',right:'Cut from the right',tap:'Sink!'},tgt:'palus',set:'sword',idle:'guard',hitS:'wood',chip:'#b07a3a',trail:'#fff0c0',
  how:[['⬆','Overhead cut'],['⬅ ➡','Side cuts'],['⬇','Leg cut'],['●','Tap = sink']]},
 spear:{dirs:['up','tap','down','left','right'],names:{up:'Stab the neck',tap:'Stab the chest',down:'Stab the thigh',left:'Swing from the left',right:'Swing from the right'},tgt:'dummy',set:'spear',idle:'guard',hitS:'wood',chip:'#d4b060',trail:'#ffe2b0',how:[['⬆','Neck'],['●','Chest'],['⬇','Thigh'],['⬅ ➡','Swing']]},
 box:{dirs:['tap','left','right','up','down'],names:{tap:'Jab!',left:'Left hook',right:'Right hook',up:'Uppercut',down:'Body punch'},tgt:'bag',set:'box',idle:'boxg',hitS:'thud',chip:'#e8d2a8',trail:'#ffcf9a',bare:true,how:[['●','Jab'],['⬅ ➡','Hooks'],['⬆','Uppercut'],['⬇','Body']]},
 kick:{dirs:['down','left','right','up','tap'],names:{down:'Low kick',left:'Left body kick',right:'Right body kick',up:'High kick',tap:'Front kick (teep)'},tgt:'bag',set:'kick',idle:'boxg',hitS:'thud',chip:'#e8d2a8',trail:'#ffb47a',bare:true,how:[['⬇','Low kick'],['⬅ ➡','Body kick'],['⬆','High kick'],['●','Front kick']]},
 shield:{dirs:['up','left','right','down'],def:true,names:{up:'Overhead blow!',left:'Blow from the left!',right:'Blow from the right!',down:'Low blow!'},tgt:'opp',set:'shield',idle:'guard',hitS:'clang',chip:'#ffd27a',trail:'#a8d4ff',how:[['⬆','Raise your shield'],['⬅ ➡','Parry aside'],['⬇','Lower your shield'],['⏱','As the blow lands']]},
 spar:{dirs:['up','left','right','down','tap'],spar:true,names:{up:'From above!',left:'From the left!',right:'From the right!',down:'Low!',tap:'Sink!'},tgt:'opp',set:'sword',idle:'guard',hitS:'clang',chip:'#ffd27a',trail:'#fff0c0',how:[['🛡','Red = block'],['⚔','Gold = attack'],['⬆⬇⬅➡','Swipe the direction'],['●','Sink']]},
 grapple:{dirs:['left','right','up','down','tap'],grap:true,names:{left:'Turn left',right:'Turn right',up:'Lift by the waist',down:'Trip him',tap:'Press forward'},tgt:'opp',set:'grap',idle:'clinch',hitS:'grunt',chip:'#d9b77a',trail:'#ffd9a0',bare:true,how:[['⬅ ➡','Turn your rival'],['⬆','Lift'],['⬇','Trip'],['●','Press down']]},
 lift:{dirs:['up','up','left','right','up'],lift:true,names:{up:'LIFT!',left:'Balance: left',right:'Balance: right'},tgt:'none',set:'lift',idle:'squat',hitS:'grunt',chip:'#c9b08a',trail:'#ffd9a0',bare:true,how:[['⬆','Lift with strength'],['⬅ ➡','Keep your balance'],['⏱','When the ring lines up'],['💪','Streak = power']]}
};
export function train(cfg){return new Promise(res=>{
 const M=MODES[cfg.mode]||MODES.sword,H=cfg.hero||{},child=!!H.child;
 const{ov,q}=overlay();
 const sc=new T.Scene();const cam=new T.PerspectiveCamera(50,1,.05,400);
 const env=cfg.env==='street'?envStreet(sc,false):cfg.env==='night'?envStreet(sc,true):envLudus(sc);
 const L=lights(sc,cfg.env==='night');
 // oyuncu
 const g0=GEAR[H.arm]||GEAR.pugnus;let gear={};
 if(!M.bare){gear={...g0};if(cfg.mode==='sword'){if(gear.weapon==='spear'||gear.weapon==='trident')gear.weapon='gladius';gear.weapon2=null;gear.net=false}if(cfg.mode==='spear'){gear.weapon=g0.weapon==='trident'?'trident':'spear';gear.weapon2=null;gear.shield=null}if(cfg.mode==='shield'&&!gear.shield)gear.shield='scutum';if(child){gear={weapon:cfg.mode==='shield'?'wood':'wood',shield:cfg.mode==='shield'?'lid':null}}if(!cfg.helmet)gear.helmet=null}
 if(M.lift)gear={stone:true};
 const me=rig({skin:H.skin,hairC:H.hair,mus:H.mus,fat:H.fat,child,gear,tunic:child?'b':null});sc.add(me.g);me.anim.snap(M.idle);
 // hedef
 let tg=null,opp=null,doc=null;
 if(M.tgt==='palus')tg=palus(sc,0,1.55);else if(M.tgt==='dummy')tg=dummy(sc,0,1.75);else if(M.tgt==='bag')tg=bag(sc,0,child?.95:1.12);
 if(M.tgt==='opp'){const og=M.grap?{}:{weapon:'rudis',shield:cfg.mode==='shield'||cfg.mode==='spar'?'parma':null,helmet:cfg.mode==='spar'?'secu':null};opp=rig({skin:SKIN.medium,hairC:'#3a2a1c',mus:.7,gear:og,child:child,tunic:child?'b':null,scale:child?.78:1});sc.add(opp.g);opp.anim.ry=Math.PI;opp.anim.base.set(0,0,M.grap?.72:1.45);opp.anim.snap(M.grap?'clinch':'guard');if(M.grap){me.anim.base.z=0}}
 if(!child&&cfg.env!=='street'){doc=rig({skin:SKIN.light,hairC:'#bdb3a3',mus:.55,fat:.3,tunic:'b'});sc.add(doc.g);doc.anim.base.set(2.6,0,2.6);doc.anim.ry=-2.2;doc.anim.snap('crossed')}
 if(M.lift){me.stone.position.set(0,.5,.32)}
 const sparks=new Parts(sc,300,true),chips=new Parts(sc,300,false);
 const tr=me.w?new Trail(sc,M.trail,14):null;const tr2=(M.bare)?new Trail(sc,M.trail,10):null;
 const tcenter=tg?tg.c.clone():opp?new T.Vector3(0,child?.95:1.25,opp.anim.base.z):new T.Vector3(0,1.4,.6);
 // kamera düzeni
 const camBase=new T.Vector3(),look=new T.Vector3();let shake=0,fovK=0,ts=1,tsT=0;
 function setCam(){const port=cam.aspect<1;const d=port?1.55:1;const c2=child?.82:1;if(M.grap){camBase.set(-2.9*d*c2,1.95*c2,-.6*d)}else if(M.lift){camBase.set(-1.6*d*c2,1.6*c2,2.6*d*c2)}else camBase.set(-3.0*d*c2,(1.85+(port?.35:0))*c2,-1.15*d*c2);look.set(.1*c2,1.05*c2,M.lift?.3:.85*c2)}
 const resize=()=>{fitCam(ov,cam);setCam()};resize();addEventListener('resize',resize);
 cam.position.copy(camBase).add(new T.Vector3(-1.5,1.2,-2.5));
 // HUD
 q('.g3t small').textContent=cfg.kicker||'Training';q('.g3t b').textContent=cfg.title||'Drill';
 const pad=q('.g3pad');pad.innerHTML=['left','up','tap','down','right'].map(d=>`<button data-d="${d}" aria-label="${d}">${{left:'◀',up:'▲',tap:'●',down:'▼',right:'▶'}[d]}</button>`).join('');
 q('.g3swipe').textContent='Swipe on screen · or buttons · keyboard: arrows + space';
 if(M.spar||M.def){q('.g3hp').hidden=false;q('.g3hp .on').textContent=M.spar?'DOCTOR':'DOCTOR';}
 const N=cfg.n||(M.spar?12:10),skill=cfg.skill??20;
 const Tap=()=>cl(1.75-skill*.006-st.i*.035,.95,1.75);
 const st={i:0,score:0,sum:0,combo:0,best:0,per:0,good:0,miss:0,active:null,phase:'intro',t:0,next:0,hpMe:1,hpOp:1,lift:0,lock:0,count:0};
 const cueS=[];
 // giriş kartı
 const card=q('.g3card');
 card.innerHTML=`<div class="in"><small class="k">${cfg.kicker||'Training'}</small><h3>${cfg.title||''}</h3><p>${cfg.hint||''}</p><div class="g3how">${M.how.map(h=>`<div><b>${h[0]}</b>${h[1]}</div>`).join('')}</div><p style="font-size:13.5px;color:#d9c49a">${M.def?'The red target is where your rival\'s blow will land. The moment the ring meets the inner circle <b>swipe in the arrow\'s direction</b>.':M.spar?'<b>Red</b> if the mark comes, defend, <b>gold</b> if the mark comes, attack. The moment the ring meets the inner circle <b>swipe in the arrow\'s direction</b>, tap at the ● mark.':'The moment the ring closing on the gold target meets the inner circle <b>swipe where the arrow points</b>. Tap the screen at the ● mark.'}</p><button class="g3go">START</button></div>`;card.classList.add('on');
 card.querySelector('.g3go').onclick=()=>{ac();SFX.start();card.classList.remove('on');st.phase='count';st.count=0;st.t=0;showCall('READY',`${N} MOVES`)};
 // giriş
 let down=null;
 const cvs=R.domElement;
 const onDown=e=>{if(st.phase!=='play')return;down={x:e.clientX,y:e.clientY,t:performance.now()}};
 const onUp=e=>{if(!down)return;const dx=e.clientX-down.x,dy=e.clientY-down.y,L2=Math.hypot(dx,dy);down=null;if(L2<26)inp('tap');else inp(Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up'))};
 cvs.addEventListener('pointerdown',onDown);addEventListener('pointerup',onUp);
 pad.onclick=e=>{const b=e.target.closest('button');if(!b)return;b.classList.add('hit');setTimeout(()=>b.classList.remove('hit'),140);inp(b.dataset.d)};
 const KEY={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',Space:'tap',Enter:'tap',KeyW:'up',KeyS:'down',KeyA:'left',KeyD:'right'};
 const onKey=e=>{const d=KEY[e.code];if(!d)return;e.preventDefault();if(st.phase==='intro'&&d==='tap'){card.querySelector('.g3go')?.click();return}if(st.phase==='done'){card.querySelector('.g3go')?.click();return}const b=pad.querySelector(`[data-d="${d}"]`);if(b){b.classList.add('hit');setTimeout(()=>b.classList.remove('hit'),140)}inp(d)};
 addEventListener('keydown',onKey);
 q('.g3x').onclick=()=>finish(st.i?st.sum/Math.max(1,st.i):.5,true);
 // yardımcılar
 function showCall(t,s,bad){const c=q('.g3call');c.innerHTML=(s?`<small>${s}</small>`:'')+t;c.className='g3call';void c.offsetWidth;c.className='g3call on'+(bad?' bad':'')}
 function flash(col,a=.35){const f=q('.g3flash');f.style.transition='none';f.style.background=col;f.style.opacity=a;requestAnimationFrame(()=>{f.style.transition='opacity .35s';f.style.opacity=0})}
 function slow(k,d){ts=k;tsT=d}
 function hud(){q('.g3sc b').textContent=Math.round(st.score);q('.g3pr i').style.width=(st.i/N*100)+'%';const cb=q('.g3combo');cb.innerHTML=st.combo>=2?`<small>STREAK</small>x${st.combo}`:'';if(M.spar||M.def){q('.g3hp .me b').style.width=(st.hpMe*100)+'%';q('.g3hp>div:last-child b').style.width=(st.hpOp*100)+'%'}}
 function worldOf(dir,def){const right=new T.Vector3().setFromMatrixColumn(cam.matrixWorld,0).setY(0).normalize();const off={up:[0,.5],down:[0,-.55],left:[-.32,.05],right:[.32,.05],tap:[0,0]}[dir];let c=tcenter.clone();
  if(def){c=new T.Vector3(0,child?.95:1.2,.55)}
  if(M.tgt==='bag')off[1]*=.75;if(M.kick)off[1]*=1;
  if(cfg.mode==='kick'){const o2={down:[0,-.75],left:[-.3,-.15],right:[.3,-.15],up:[0,.35],tap:[0,-.3]}[dir];off[0]=o2[0];off[1]=o2[1]}
  if(M.lift)c.set(0,1.5,.4);
  const s=child?.75:1;return c.add(right.multiplyScalar(off[0]*s)).add(new T.Vector3(0,off[1]*s,0))}
 function spawn(){const sp=M.spar;let def=!!M.def,dir;
  if(sp){def=st.i%2===0||Math.random()<.35}
  const ds=M.dirs;dir=pick(ds);if(st.last===dir&&ds.length>2)dir=pick(ds.filter(d=>d!==dir));if(def&&dir==='tap')dir=pick(['up','left','right','down']);st.last=dir;
  const T0=def?Tap()+.1:Tap();
  const cue=makeCue(sc,dir,def);cue.g.position.copy(worldOf(dir,def));
  st.active={dir,def,t0:st.t,hit:st.t+T0,T:T0,cue,wound:false,opFired:false};
  showCall(M.names[dir]||dir,def?(M.spar?'BLOCK':'BLOW INCOMING'):(doc?'DOCTOR':''),def);st.i++;hud()}
 function clearCue(c,good){if(!c)return;const g=c.g;const t0=st.t;cueS.push({g,t0,good})}
 function inp(dir){if(st.phase!=='play'||!st.active||st.lock>st.t)return;const b=st.active,dt=st.t-b.hit,ad=Math.abs(dt);
  if(dt<-.42){st.lock=st.t+.3;st.combo=0;showCall('EARLY','bekle',true);SFX.miss();hud();return}
  if(dir!==b.dir)return resolve(b,0,'WRONG WAY');
  const gq=ad<.1?1:ad<.22?.8:ad<.36?.5:.3;resolve(b,gq,gq>=1?'PERFECT':gq>=.8?'GOOD':dt<0?'EARLY':'PASS')}
 function resolve(b,gq,lab){st.active=null;clearCue(b.cue,gq>0);
  const ok=gq>0;st.sum+=gq;
  if(gq>=.8){st.combo++;st.best=Math.max(st.best,st.combo)}else st.combo=0;
  if(gq>=1)st.per++;else if(gq>=.5)st.good++;else st.miss++;
  st.score+=Math.round(gq*100*(1+Math.min(st.combo,10)*.1));
  const p=b.cue.g.position.clone();
  if(b.def){ // savunma
   if(ok){me.anim.play([{p:ATK.shield[b.dir],d:.07,e:'out'},{p:ATK.shield[b.dir],d:.18},{p:M.idle,d:.25}]);
    opStrike(b.dir,()=>{SFX.clang();sparks.emit(p,gq>=1?40:22,'#ffd27a',4.5,.5,.06,5,1.2);shake=.35;if(gq>=1){slow(.25,.22);flash('rgba(255,220,140,.5)',.3);SFX.perfect()}if(opp)opp.anim.play([{p:'hit',d:.12},{p:M.idle||'guard',d:.35}])})}
   else{opStrike(b.dir,()=>{SFX.hurt();me.anim.play([{p:'hit',d:.1,e:'out'},{p:M.idle,d:.4}]);shake=.7;flash('rgba(200,20,10,.5)',.45);st.hpMe=Math.max(0,st.hpMe-.12);chips.emit(new T.Vector3(0,1.2,.2),12,'#e8d2a8',2,.5,.05)})}
  }else{ // saldırı
   const set=ATK[M.set],seq=set&&set[b.dir];
   if(M.grap){const P2=ATK.grap[b.dir];if(ok){me.anim.play([{p:P2,d:.16,e:'out'},{p:'clinch',d:.35}]);opp.anim.play([{p:P2,d:.18},{p:'clinch',d:.4}]);SFX.grunt();chips.emit(new T.Vector3(0,.05,.4),16,'#d9b77a',1.6,.6,.06,4,.6);shake=.2}else{opp.anim.play([{p:ATK.grap.tap,d:.15},{p:'clinch',d:.3}]);me.anim.play([{p:'hit',d:.12},{p:'clinch',d:.35}])}}
   else if(M.lift){if(ok){st.lift=Math.min(3,st.lift+(b.dir==='up'?1:0));const pose=['squat','chest','chest','overhead'][st.lift];me.anim.play([{p:pose,d:.28,e:'out'}]).set(pose);SFX.grunt();chips.emit(new T.Vector3(0,.05,0),14,'#c9b08a',1.4,.6,.06,4,.5)}else{st.lift=Math.max(0,st.lift-1);const pose=['squat','chest','chest','overhead'][st.lift];me.anim.play([{p:'hit',d:.12},{p:pose,d:.3}]).set(pose)}}
   else if(seq){if(ok){me.anim.play([{p:seq[1],d:.085,e:'in',cb:()=>impact(p,gq,b.dir)},{p:seq[1],d:.12},{p:M.idle,d:.28}]);SFX.whoosh()}else{me.anim.play([{p:seq[1],d:.12},{p:M.idle,d:.3}]);SFX.whoosh()}}
   if(M.spar&&ok){st.hpOp=Math.max(0,st.hpOp-.1*gq-.02)}
  }
  showCall(lab,ok&&st.combo>=3?`STREAK x${st.combo}`:'',!ok||gq<.5);if(!ok&&!b.def)SFX.miss();
  hud();st.next=st.t+(M.spar&&b.def&&ok?.35:.55);
  if(st.hpMe<=0||st.hpOp<=0)st.next=st.t+.9}
 function opStrike(dir,cb){if(!opp){cb();return}const seq=ATK.sword[dir==='down'?'down':dir==='left'?'right':dir==='right'?'left':'up'];opp.anim.play([{p:seq[1],d:.09,e:'in',cb},{p:'guard',d:.35}])}
 function impact(p,gq,dir){const s=M.hitS;SFX[s]&&SFX[s]();chips.emit(p,gq>=1?34:18,M.chip,3.2,.9,.055,7,1.3);if(gq>=1){sparks.emit(p,26,'#ffe2a0',4,.4,.05,3,1);slow(.22,.2);flash('rgba(255,220,140,.45)',.28);SFX.perfect();fovK=1}
  shake=gq>=1?.55:.3;
  if(tg){if(tg.k==='bag'){const dz=dir==='left'?-1:dir==='right'?1:0;tg.vel+=(gq>=1?2.6:1.6);tg.vz+=dz*1.5}else{tg.wob=(tg.wob||0)+(gq>=1?1:.6);tg.wd=dir==='left'?1:dir==='right'?-1:0}}
  if(opp){opp.anim.play([{p:'hit',d:.1,e:'out'},{p:'guard',d:.35}])}}
 // döngü
 let raf,last=performance.now(),alive=true;
 function loop(now){if(!alive)return;raf=requestAnimationFrame(loop);let rdt=Math.min(.05,(now-last)/1000);last=now;
  if(tsT>0){tsT-=rdt;if(tsT<=0)ts=1}const dt=rdt*ts;st.t+=dt;
  if(st.phase==='count'){st.count+=rdt;if(st.count>1.1){st.phase='play';st.next=st.t+.2}}
  if(st.phase==='play'){
   if(!st.active&&st.t>=st.next){if(st.i>=N||st.hpMe<=0||st.hpOp<=0){st.phase='end';setTimeout(()=>finish(st.sum/Math.max(1,st.i)+Math.min(.08,st.best*.008)),650)}else spawn()}
   const b=st.active;if(b){const k=cl((st.t-b.t0)/b.T,0,1.3);const rs=.42*(1+2.4*Math.max(0,1-k));b.cue.r.scale.set(rs,rs,1);const near=Math.abs(1-k)<.08;b.cue.r.material.opacity=near?1:.85;b.cue.gl.material.opacity=near?.95:.45+.1*Math.sin(st.t*12);b.cue.a.scale.setScalar(.42*(near?1.12:1));
    // ön hazırlık
    if(!b.def&&!b.wound&&st.t>b.hit-.26){b.wound=true;const set=ATK[M.set];if(set&&set[b.dir]&&!M.grap)me.anim.play([{p:set[b.dir][0],d:.2,e:'out'}]);if(opp&&M.spar)opp.anim.play([{p:'guard',d:.1}])}
    if(b.def&&!b.opFired&&st.t>b.hit-.55){b.opFired=true;if(opp){const seq=ATK.sword[b.dir==='down'?'down':b.dir==='left'?'right':b.dir==='right'?'left':'up'];opp.anim.play([{p:seq[0],d:.4,e:'out'}])}}
    if(st.t>b.hit+.38)resolve(b,0,'MISS')}}
  // ipucu animasyonları
  for(let i=cueS.length-1;i>=0;i--){const c=cueS[i],k=(st.t-c.t0)/.3;if(k>=1){sc.remove(c.g);cueS.splice(i,1);continue}c.g.scale.setScalar(c.good?1+k*.8:1-k*.5);c.g.children.forEach(s=>s.material.opacity=1-k)}
  // hedef fiziği
  if(tg){if(tg.k==='bag'){tg.vel-=tg.ang*28*dt;tg.vel*=Math.pow(.25,dt);tg.ang+=tg.vel*dt;tg.vz-=tg.az*28*dt;tg.vz*=Math.pow(.25,dt);tg.az+=tg.vz*dt;tg.pv.rotation.x=-tg.ang*.6;tg.pv.rotation.z=tg.az*.5}
   else{tg.wob=(tg.wob||0)*Math.pow(.02,dt);tg.pv.rotation.x=-Math.sin(st.t*28)*tg.wob*.06;tg.pv.rotation.z=Math.sin(st.t*24)*tg.wob*.05*(tg.wd||0)}}
  me.anim.update(dt,st.t);if(opp)opp.anim.update(dt,st.t);if(doc){doc.anim.update(dt,st.t);doc.J.hd.rotation.y+=Math.sin(st.t*.7)*.2}
  if(M.lift&&me.stone){const hp=new T.Vector3();me.J.wR.getWorldPosition(hp);const hp2=new T.Vector3();me.J.wL.getWorldPosition(hp2);me.stone.position.lerp(hp.add(hp2).multiplyScalar(.5).add(new T.Vector3(0,-.02,.08)),1-Math.exp(-dt*25))}
  if(tr&&me.w)tr.update(me.w.userData.base,me.w.userData.tip,me.anim.busy()&&me.anim.t<me.anim.d*1.0&&me.anim.d<.13);
  if(tr2){const leg=cfg.mode==='kick';const a=leg?me.J.kR:me.J.wR;const b2=leg?me.J.kR.children[0]:me.J.wR.children[0];tr2.update(a,b2,me.anim.busy()&&me.anim.d<.13)}
  sparks.update(dt);chips.update(dt);
  for(const t of env.torches){t.ph+=rdt*9;const f=.85+Math.sin(t.ph)*.08+Math.sin(t.ph*2.3)*.06;t.f.scale.set(.35*f,.6*f,1);if(t.L)t.L.intensity=6*f}
  // kamera
  shake=Math.max(0,shake-rdt*2.4);fovK=Math.max(0,fovK-rdt*3);
  const sway=new T.Vector3(Math.sin(now*.0004)*.12,Math.sin(now*.0006)*.05,0);
  const tgt=camBase.clone().add(sway);if(st.phase==='intro')tgt.add(new T.Vector3(Math.sin(now*.0003)*1.2,.3,-.4));
  cam.position.lerp(tgt,1-Math.exp(-rdt*3));
  cam.position.x+=(Math.random()-.5)*shake*.08;cam.position.y+=(Math.random()-.5)*shake*.06;
  cam.fov=(cam.aspect<1?62:48)-fovK*4;cam.updateProjectionMatrix();cam.lookAt(look);
  R.render(sc,cam)}
 raf=requestAnimationFrame(loop);
 function finish(v,quit){if(!alive)return;st.phase='done';v=cl(v,0,1);
  const stars=v>=.85?3:v>=.6?2:v>=.35?1:0;
  if(!quit&&stars>=2){me.anim.play([{p:M.bare?'victory':'victory',d:.4,e:'back'}]).set('victory')}
  card.innerHTML=`<div class="in"><small class="k">${quit?'The drill was cut short':'Drill over'}</small><h3>${v>=.85?'Masterful!':v>=.6?'Good job':v>=.35?'Not bad':'You need to work harder'}</h3><div class="g3stars">${[0,1,2].map(i=>`<i class="${i<stars?'on':''}" style="animation-delay:${.2+i*.18}s">★</i>`).join('')}</div><div class="g3stat"><div><b>${st.per}</b>Perfect</div><div><b>${st.good}</b>Good</div><div><b>${st.miss}</b>Miss</div><div><b>x${st.best}</b>Best streak</div></div><p>Performance <b style="color:#ffd98a">%${Math.round(v*100)}</b> · Points ${Math.round(st.score)}${v>=.85?' · <span style="color:#9fe07a">growth bonus</span>':''}</p><button class="g3go">CONTINUE</button></div>`;
  card.classList.add('on');if(stars>=2)SFX.perfect();
  card.querySelector('.g3go').onclick=()=>{alive=false;cancelAnimationFrame(raf);removeEventListener('resize',resize);removeEventListener('keydown',onKey);removeEventListener('pointerup',onUp);cvs.removeEventListener('pointerdown',onDown);ov.style.transition='opacity .3s';ov.style.opacity=0;setTimeout(()=>{ov.remove();disposeScene(sc)},300);res(v)}}
 // debug kancası
 window.__g3={st,inp,get b(){return st.active}};
})}

/* ================= KOLEZYUM SİNEMATİĞİ ================= */
function buildColosseum(sc){
 const ax=1.25;
 sky(sc,'skyC');sc.fog=new T.Fog('#e9dcc0',60,190);
 const floor=new T.Mesh(new T.CircleGeometry(16,64),new T.MeshStandardMaterial({map:tex('sand'),roughness:.95}));floor.rotation.x=-Math.PI/2;floor.scale.set(ax,1,1);floor.receiveShadow=true;sc.add(floor);
 const pod=new T.Mesh(new T.CylinderGeometry(16.2,16.2,3.2,72,1,true),new T.MeshStandardMaterial({map:tex('plaster'),side:T.DoubleSide,roughness:.85}));pod.position.y=1.6;pod.scale.set(ax,1,1);sc.add(pod);
 tex('plaster').repeat.set(10,1);
 const pts=[new T.Vector2(16.2,3.2)];let r=16.2,y=3.2;for(let i=0;i<44;i++){if(i%11===0&&i){y+=1.2;pts.push(new T.Vector2(r,y));r+=.5;pts.push(new T.Vector2(r,y))}r+=.38;pts.push(new T.Vector2(r,y));y+=.42;pts.push(new T.Vector2(r,y))}pts.push(new T.Vector2(r+.6,y));pts.push(new T.Vector2(r+.6,y+4));
 const cav=new T.Mesh(new T.LatheGeometry(pts,96),new T.MeshStandardMaterial({color:'#d4c19a',map:tex('steps'),roughness:.9,side:T.DoubleSide}));cav.scale.set(ax,1,1);cav.receiveShadow=true;sc.add(cav);
 const top=y+4,R0=r+.6;
 const outer=new T.Mesh(new T.CylinderGeometry(R0+.4,R0+.4,top+6,96,1,true),new T.MeshStandardMaterial({map:tex('arches'),side:T.DoubleSide,roughness:.9}));outer.position.y=(top+6)/2;outer.scale.set(ax,1,1);sc.add(outer);
 const vel=new T.Mesh(new T.CylinderGeometry(R0-3,R0+.3,3,96,1,true,.4,4.6),new T.MeshStandardMaterial({map:tex('velum'),side:T.DoubleSide,roughness:.95}));vel.position.y=top+5;vel.scale.set(ax,1,1);sc.add(vel);
 for(let i=0;i<40;i++){const a=i/40*Math.PI*2;mesh(cyl(.07,.07,5,6),mat('woodD'),sc,Math.cos(a)*(R0+.6)*ax,top+6,Math.sin(a)*(R0+.6))}
 // imparator locası (kuzey, -z)
 const pl=grp(sc,0,3.2,-16.6);mesh(box(5,.3,2.4),mat('stone'),pl,0,0,-.6);mesh(box(5.2,.75,.25),mat('purple'),pl,0,.38,.55);mesh(box(1.1,.9,.8),mat('gold'),pl,0,.45,-.75);for(const x of[-2.3,2.3])mesh(cyl(.13,.15,2.6,10),mat('#efe6d6',{r:.6}),pl,x,1.4,.3);mesh(box(5.4,.35,2.6),mat('#e8dcc4',{r:.6}),pl,0,2.8,-.6);mesh(box(5.6,.2,.3),mat('gold'),pl,0,2.6,.5);
 const emp=rig({skin:SKIN.light,hairC:'#3a2a1c',mus:.3,fat:.4,tunic:'w',toga:true,wreath:true});pl.add(emp.g);emp.anim.base.set(0,.48,-.45);emp.anim.snap('seated');
const guards=[].map(x=>{const gd=rig({skin:SKIN.medium,mus:.6,gear:{helmet:'secu',weapon:'spear'},tunic:'r'});pl.add(gd.g);gd.anim.base.set(x,.15,-.2);gd.anim.snap(P({sR:[-.4,0,-.1],eR:[-1.4,0,0]}));return gd});
 // kapılar
 for(const s of[-1,1]){const gt=mesh(box(.5,2.6,3),mat('dark'),sc,s*16.15*ax,1.3,0)}
 // seyirciler
 const seat=(()=>{for(let i=1;i<pts.length-1;i++){const p=pts[i],pn=pts[i+1];if(p.y>10.5&&p.y===pn.y&&pn.x-p.x>.3)return p}return pts[pts.length-6]})();
 const IC=[],cnt=3400;const body=new T.InstancedMesh(cap(.17,.3),new T.MeshStandardMaterial({roughness:.9}),cnt),head=new T.InstancedMesh(sph(.12,8),new T.MeshStandardMaterial({roughness:.7}),cnt);
 const U={uT:{value:0},uC:{value:.3}};
 for(const m of[body.material,head.material])m.onBeforeCompile=s=>{s.uniforms.uT=U.uT;s.uniforms.uC=U.uC;s.vertexShader='uniform float uT;uniform float uC;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfloat ph=float(gl_InstanceID)*1.731;transformed.y+=max(0.,sin(uT*(7.+mod(ph,3.))+ph))*.22*uC;')};
 const tc=['#efe8d8','#e6dcc4','#b3412c','#8f2a1f','#c99a4a','#6b7fa3','#d9cfb4','#5a6b3a','#a06a3a','#f2ede0'],sk=['#e5b892','#c99a72','#b67b4f','#8a5a36','#5e3a22'];
 const m4=new T.Matrix4(),q4=new T.Quaternion(),v=new T.Vector3(),one=new T.Vector3(1,1,1);let k=0;const c=new T.Color();
 for(let i=1;i<pts.length-2&&k<cnt;i++){const p=pts[i],pn=pts[i+1];if(p.y!==pn.y||pn.x-p.x<.3)continue;const rr=p.x+.18,yy=p.y;const n=Math.floor(2*Math.PI*rr*1.13/.55);for(let j=0;j<n&&k<cnt;j++){if(Math.random()<.12)continue;const a=j/n*Math.PI*2+Math.random()*.02;const x=Math.cos(a)*rr*ax,z=Math.sin(a)*rr;if(z<-15&&Math.abs(x)<4.5)continue;if(z>0&&Math.abs(x)<2.0&&Math.abs(yy-seat.y)<.3)continue;const sc2=.9+Math.random()*.25;v.set(x,yy+.42*sc2,z);m4.compose(v,q4,one.clone().multiplyScalar(sc2));body.setMatrixAt(k,m4);v.y+=.42*sc2;m4.compose(v,q4,one.clone().multiplyScalar(sc2));head.setMatrixAt(k,m4);body.setColorAt(k,c.set(pick(tc)));head.setColorAt(k,c.set(pick(sk)));k++}}
 body.count=head.count=k;body.instanceMatrix.needsUpdate=head.instanceMatrix.needsUpdate=true;sc.add(body,head);
 return{ax,emp,U,topY:y,R0,pts,seat}}
const ANAME={murmillo:'Murmillo',secutor:'Secutor',thraex:'Thraex',retiarius:'Retiarius',hoplomachus:'Hoplomachus',dimachaerus:'Dimachaerus'};
export function colosseum(cfg){return new Promise(res=>{
 const{ov,q}=overlay();const sc=new T.Scene();const cam=new T.PerspectiveCamera(50,1,.1,600);
 const C=buildColosseum(sc);
 const hemi=new T.HemisphereLight('#fff1d6','#8a6a44',1.0);sc.add(hemi);
 const sun=new T.DirectionalLight('#ffe0b0',2.8);sun.position.set(-20,40,18);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:5,far:90});sun.shadow.bias=-.0006;sc.add(sun);
 const resize=()=>fitCam(ov,cam);resize();addEventListener('resize',resize);
 const A=cfg.a,B=cfg.b;
 const gA=rig({skin:A.skin||SKIN.medium,hairC:'#2a1a10',mus:.8,gear:{...GEAR[A.arm]}}),gB=rig({skin:B.skin||SKIN.light,hairC:'#4a2a14',mus:.75,gear:{...GEAR[B.arm]}});
 sc.add(gA.g,gB.g);gA.anim.base.set(-19,0,0);gA.anim.ry=Math.PI/2;gB.anim.base.set(19,0,0);gB.anim.ry=-Math.PI/2;gA.anim.snap('stand');gB.anim.snap('stand');
 // çocuk
 const seat=C.seat;const H=cfg.hero||{};
 const boy=rig({skin:H.skin,hairC:H.hair,child:true,mus:.2,tunic:'b',scale:.74});sc.add(boy.g);boy.anim.base.set(0,seat.y-.27,seat.x+.32);boy.anim.ry=Math.PI;boy.anim.snap('seated');
 const nb=[];for(const dx of[-.7,.75,1.4]){const r2=rig({skin:pick(Object.values(SKIN)),hairC:'#2a1a10',mus:.3,fat:Math.random()*.5,tunic:pick(['w','b','r'])});sc.add(r2.g);r2.anim.base.set(dx,seat.y-.42,seat.x+.32+rnd(-.05,.05));r2.anim.ry=Math.PI;r2.anim.snap('seated');nb.push(r2)}
 const sparks=new Parts(sc,300,true),dust=new Parts(sc,400,false);
 const marker=new T.Sprite(new T.SpriteMaterial({map:cueTex('down','g'),depthTest:false,transparent:true}));marker.scale.set(.5,.5,1);marker.renderOrder=12;sc.add(marker);const mine=cfg.pick===0?gA:gB;
 // HUD
 q('.g3t small').textContent=`AD ${cfg.year||80} · ${cfg.emp||'Emperor'}`;q('.g3t b').textContent=(cfg.year||80)>=80?'Games at the Colosseum':'Games in the arena';q('.g3sc small').textContent='CHEER';
 q('.g3pr').style.display='none';q('.g3hp').hidden=false;q('.g3hp .me small').textContent=A.name+' · '+(ANAME[A.arm]||'');q('.g3hp .on').textContent=(ANAME[B.arm]||'')+' · '+B.name;q('.g3hp>div:first-child').classList.toggle('me',cfg.pick===0);q('.g3hp>div:last-child').classList.toggle('me',cfg.pick===1);
 const pad=q('.g3pad');pad.innerHTML=`<button class="ch">✊ CHEER</button>`;pad.style.opacity=0;pad.style.transition='opacity .4s';
 q('.g3x').textContent='Skip';
 let cheers=0,crowdLv=.35,alive=true,raf,hpA=1,hpB=1;
 pad.querySelector('.ch').onclick=()=>{cheers++;crowdLv=Math.min(1,crowdLv+.08);q('.g3sc b').textContent=cheers;const b=pad.querySelector('.ch');b.classList.add('hit');setTimeout(()=>b.classList.remove('hit'),120);sparks.emit(boy.g.position.clone().add(new T.Vector3(0,1.2,0)),6,'#ffd27a',1.5,.5,.06,2,1)};
 const sub=(t)=>{const s=q('.g3sub');s.classList.remove('on');setTimeout(()=>{s.innerHTML=t;s.classList.add('on')},t?200:0)};
 const big=(t,red)=>{const b=q('.g3big');b.textContent=t;b.className='g3big'+(red?' red':'');void b.offsetWidth;if(t)b.classList.add('on')};
 const hpU=()=>{q('.g3hp>div:first-child b').style.width=hpA*100+'%';q('.g3hp>div:last-child b').style.width=hpB*100+'%'};hpU();
 // dövüş senaryosu
 const winA=cfg.winA!=null?cfg.winA:Math.random()<.5,W=winA?gA:gB,Lr=winA?gB:gA,missio=cfg.missio!=null?cfg.missio:Math.random()<.65;
 const EX=[];let tt=13.2;for(let i=0;i<8;i++){const att=i===7?W:Math.random()<(winA?.6:.4)?gA:gB;const blocked=i<7&&Math.random()<.55;EX.push({t:tt,att,def:att===gA?gB:gA,dir:pick(['up','left','right','tap','down']),blocked});tt+=1.35+Math.random()*.4}
 const fightEnd=tt+.3;
 const ev=[];const at=(t,f)=>ev.push({t,f,done:false});
 at(0,()=>{ac();crowd(.35);sub(`${(cfg.year||80)>=80?'Flavian Amphitheater. Fifty thousand':'Amphitheater of Statilius Taurus. Thousands of'} Romans roar like a single breath.`)});
 at(4.6,()=>{sub('You squeezed into the top rows among the slaves and the poor. Nobody noticed you.');gA.anim.walk=1;gB.anim.walk=1;SFX.horn()});
 at(8.6,()=>{sub(`${cfg.emp||'Emperor'} rose to his feet. The crowd fell silent…`);C.emp.anim.play([{p:'stand',d:.6},{p:P({sR:[-2.2,0,-.3],eR:[-.2,0,0]}),d:.5}])});
 at(10.8,()=>{sub('“PUGNATE!” — Fight!');crowdLv=.75;pad.style.opacity=1;C.emp.anim.play([{p:'seated',d:.8}]);gA.anim.walk=0;gB.anim.walk=0;gA.anim.base.x=-1.05;gB.anim.base.x=1.05;gA.anim.play([{p:'guard',d:.4}]).set('guard');gB.anim.play([{p:'guard',d:.4}]).set('guard')});
 at(12.6,()=>sub(''));
 for(const x of EX){at(x.t-.28,()=>{const set=ATK[x.att.o.gear.weapon==='spear'||x.att.o.gear.weapon==='trident'?'spear':'sword'][x.dir];x.att.anim.play([{p:set[0],d:.26,e:'out'}])});
  at(x.t,()=>{const set=ATK[x.att.o.gear.weapon==='spear'||x.att.o.gear.weapon==='trident'?'spear':'sword'][x.dir];SFX.whoosh();x.att.anim.play([{p:set[1],d:.09,e:'in',cb:()=>{const p=new T.Vector3().addVectors(gA.g.position,gB.g.position).multiplyScalar(.5);p.y=1.25;
   if(x.blocked){SFX.clang();sparks.emit(p,30,'#ffd27a',4.5,.45,.09,4,1.2);x.def.anim.play([{p:ATK.shield[x.dir==='tap'?'tap':x.dir==='down'?'down':'up'],d:.07},{p:'guard',d:.4}]);crowdLv=Math.min(1,crowdLv+.05)}
   else{SFX.hurt();dust.emit(new T.Vector3(x.def.g.position.x,.1,x.def.g.position.z),30,'#c9a66c',2.4,1.2,.12,2,.8);x.def.anim.play([{p:'hit',d:.12,e:'out'},{p:'guard',d:.5}]);if(x.def===gA)hpA=Math.max(.08,hpA-.24);else hpB=Math.max(.08,hpB-.24);hpU();crowdLv=1;slowT=.35;shakeC=.6}}},{p:set[1],d:.12},{p:'guard',d:.3}])})}
 at(fightEnd,()=>{if(Lr===gA)hpA=.05;else hpB=.05;hpU();Lr.anim.play([{p:'hit',d:.15},{p:'kneel',d:.6,e:'out'}]).set('kneel');sub(`${Lr===gA?A.name:B.name} dropped to his knees and raised a finger: “Ad digitum!”`);dust.emit(new T.Vector3(Lr.g.position.x,.1,Lr.g.position.z),50,'#c9a66c',2,1.5,.14,2,.6);crowdLv=1})
 at(fightEnd+3.4,()=>{sub('All eyes are on the emperor. The crowd shouts: “Mitte! Mitte!”');C.emp.anim.play([{p:'stand',d:.6},{p:P({sR:[-1.6,0,-.4],eR:[-.1,0,0]}),d:.5}])});
 at(fightEnd+6.2,()=>{big(missio?'MISSIO':'IUGULA',!missio);sub(missio?'The emperor showed mercy. The defeated gladiator walks out on his feet, with honor.':'The emperor\'s thumb turned. The crowd fell silent for a moment…');SFX.horn();crowdLv=missio?1:.25});
 at(fightEnd+9.2,()=>{big('');W.anim.play([{p:'victory',d:.5,e:'back'}]).set('victory');sub(`${W===gA?A.name:B.name} took the palm branch. The crowd roars his name!`);crowdLv=1;if(!missio){fade=1}else{Lr.anim.play([{p:'stand',d:.7}]).set('stand')}});
 at(fightEnd+12.4,()=>{boy.anim.play([{p:'cheer',d:.5,e:'back'}]).set('cheer');sub('You clenched your fists. “One day I\'ll stand on that sand.”')});
 at(fightEnd+16,()=>end());
 // kamera çekimleri
 const lk=new T.Vector3(),LK=(x,y,z)=>lk.set(x,y,z);
 const shots=[
  {t:0,f:(k,t)=>{const a=-.9+k*.9;cam.position.set(Math.cos(a)*34,30-k*6,Math.sin(a)*30);LK(0,2,0);cam.fov=50}},
  {t:4.6,f:(k)=>{const p=boy.g.position;cam.position.set(p.x+.7-k*.3,p.y+3.4,p.z+1.25);LK(lerp(-9,0,k),0,0);cam.fov=52}},
  {t:8.6,f:(k)=>{cam.position.set(lerp(-2.5,2.5,k),4.6,-10.5);LK(0,4.6,-16.5);cam.fov=34}},
  {t:11.2,f:(k,t)=>{const a=-1.9+k*.6;const c=midpoint();cam.position.set(c.x+Math.cos(a)*5.2,2.1,c.z+Math.sin(a)*5.2);LK(c.x,1.15,c.z);cam.fov=46}},
  {t:15.5,f:(k)=>{const c=midpoint();cam.position.set(c.x-.8,1.1,c.z+3.4);LK(c.x,1.3,c.z);cam.fov=40}},
  {t:19,f:(k)=>{const c=midpoint(),m=mine.g.position;const d=new T.Vector3().subVectors(m,c).setY(0).normalize();cam.position.set(m.x+d.x*1.9-d.z*1.2,1.9,m.z+d.z*1.9+d.x*1.2);LK(c.x,1.2,c.z);cam.fov=44}},
  {t:22.5,f:(k)=>{const a=.6+k*.8;const c=midpoint();cam.position.set(c.x+Math.cos(a)*7,3.2-k,c.z+Math.sin(a)*7);LK(c.x,1.1,c.z);cam.fov=46}},
  {t:fightEnd,f:(k)=>{const p=Lr.g.position;cam.position.set(p.x+lerp(2.4,1.6,k),1.0,p.z+2.2);LK(p.x,.8,p.z);cam.fov=40}},
  {t:fightEnd+3.4,f:(k)=>{cam.position.set(0,4.6,-10.5+k*.8);LK(0,4.7,-16.5);cam.fov=30}},
  {t:fightEnd+6.2,f:(k)=>{const a=k*.5+.3;cam.position.set(Math.cos(a)*24,14,Math.sin(a)*20);LK(0,1,0);cam.fov=46}},
  {t:fightEnd+9.2,f:(k)=>{const p=W.g.position;cam.position.set(p.x+Math.cos(k*.8)*3,.9+k*.4,p.z+Math.sin(k*.8)*3+.5);LK(p.x,1.6,p.z);cam.fov=42}},
  {t:fightEnd+12.4,f:(k)=>{const p=boy.g.position;cam.position.set(p.x-2.2+k*.6,p.y+1.6,p.z-3.4+k*.3);LK(p.x,p.y+.7,p.z);cam.fov=44}}];
 function midpoint(){return new T.Vector3().addVectors(gA.g.position,gB.g.position).multiplyScalar(.5)}
 let t=0,last=performance.now(),slowT=0,shakeC=0,fade=0,fadeV=0;
 function loop(now){if(!alive)return;raf=requestAnimationFrame(loop);const rdt=Math.min(.05,(now-last)/1000);last=now;let dt=rdt;if(slowT>0){slowT-=rdt;dt*=.3}t+=dt;
  for(const e of ev)if(!e.done&&t>=e.t){e.done=true;e.f()}
  // yürüyüş
  if(gA.anim.walk){gA.anim.base.x=Math.min(-1.05,gA.anim.base.x+dt*2.6);if(gA.anim.base.x>=-1.05)gA.anim.walk=0}
  if(gB.anim.walk){gB.anim.base.x=Math.max(1.05,gB.anim.base.x-dt*2.6);if(gB.anim.base.x<=1.05)gB.anim.walk=0}
  if(t>11&&t<fightEnd){const s=Math.sin(t*.8)*.25;gA.anim.base.z=s;gB.anim.base.z=s}
  for(const r of[gA,gB,C.emp,boy,...nb])r.anim.update(dt,t);
  for(const r of nb)if(crowdLv>.8&&!r.anim.busy()&&Math.random()<.01)r.anim.play([{p:'cheer',d:.3},{p:'seated',d:.5}]);
  C.U.uT.value=t;C.U.uC.value=lerp(C.U.uC.value,crowdLv,.05);crowd(crowdLv);crowdLv=Math.max(.3,crowdLv-rdt*.05);
  const mp=mine.g.position;marker.position.set(mp.x,2.55+Math.sin(t*4)*.06,mp.z);marker.visible=t>4.6&&t<fightEnd+9;
  sparks.update(dt);dust.update(dt);
  let si=0;for(let i=0;i<shots.length;i++)if(t>=shots[i].t)si=i;const s=shots[si],nt=shots[si+1]?shots[si+1].t:s.t+4,k=cl((t-s.t)/(nt-s.t),0,1);s.f(k,t);if(cam.aspect<1){cam.position.sub(lk).multiplyScalar(1.45).add(lk)}cam.lookAt(lk);
  shakeC=Math.max(0,shakeC-rdt*2);cam.position.x+=(Math.random()-.5)*shakeC*.12;cam.position.y+=(Math.random()-.5)*shakeC*.08;
  if(cam.aspect<1)cam.fov*=1.2;cam.updateProjectionMatrix();
  if(fade){fadeV=Math.min(.5,fadeV+rdt*.3);const fl=q('.g3flash');fl.style.transition='none';fl.style.background='#000';fl.style.opacity=fadeV}
  R.render(sc,cam)}
 raf=requestAnimationFrame(loop);
 q('.g3x').onclick=()=>end();
 function end(){if(!alive)return;alive=false;cancelAnimationFrame(raf);removeEventListener('resize',resize);crowdStop();ov.style.transition='opacity .4s';ov.style.opacity=0;setTimeout(()=>{ov.remove();disposeScene(sc)},400);res({winA,missio,cheers,won:(cfg.pick===0)===winA})}
 window.__g3c={get t(){return t},set t(v){t=v}};
})}
