/* Gladius 1.1 · Premium, mağaza ürünleri ve reklamlar
   Ana oyun betiğinden SONRA yüklenir; ana betiğin global fonksiyonlarını sarar.
   Ürünler (App Store / Google Play, RevenueCat üzerinden — www/iap.js):
     premium      ₺449,99  Efsane Gladyatör: kendi savaşçını yarat, tüm zırh ve kılıçlar kuşanılı,
                           Ölüm Vuruşu kılıcı, arena girişi, reklamsız, 5.000 denarius, 100 altın
     reklamsiz    ₺99,99   reklamlar kalkar + 1.000 denarius
     baslangic    ₺59,99   (ilk 48 saat) 1.000 denarius, özel cella, manica kol zırhı
     altin_kese   ₺49,99   100 altın
     altin_sandik ₺149,99  400 altın
   Reklamlar (www/ads.js): lig maçından sonra seyrek geçiş reklamı; ödüllü: zafer ödülü 2 kat, +25 enerji. */
(function(){
'use strict';
const EN=document.documentElement.lang==='en';
const L=(tr,en)=>EN?en:tr;
const PKEY='gladius-ent-v1';
const BASE='com.gulergamestudios.gladius.';
const PROD={
 premium:{id:BASE+'premium',price:'₺449,99',img:'lg/gZ',non:true},
 reklamsiz:{id:BASE+'reklamsiz',price:'₺99,99',img:'x_laurel',non:true},
 baslangic:{id:BASE+'baslangic',price:'₺59,99',img:'l_uyku_a',non:true},
 altinK:{id:BASE+'altin_kese',price:'₺49,99',img:'x_ring',gold:100},
 altinS:{id:BASE+'altin_sandik',price:'₺149,99',img:'x_bust',gold:400}
};
/* ---------- hak kayıtları (kariyerden bağımsız) ---------- */
let ENT={};try{ENT=JSON.parse(localStorage.getItem(PKEY)||'{}')}catch(e){ENT={}}
if(!ENT.first){ENT.first=Date.now();entSave()}
function entSave(){try{localStorage.setItem(PKEY,JSON.stringify(ENT))}catch(e){}}
const isPrem=()=>!!ENT.premium;
const adsOff=()=>!!(ENT.premium||ENT.reklamsiz);
const starterOpen=()=>!ENT.baslangic&&!ENT.premium&&Date.now()-ENT.first<48*3600e3;
window.GL_ENT=()=>({...ENT});window.GL_PREM=isPrem;window.__glS=()=>S;

/* ---------- ödül verme ---------- */
function bestWpn(){let b=0;WPNS.forEach((w,i)=>{if((w.p||0)>(WPNS[b].p||0))b=i});return b}
function applyPremium(){if(!S||!ENT.premium)return;lifeInit();
 /* tüm kılıç ve zırhlar sende ve kuşanılı */
 WPNS.forEach((w,i)=>{if(!S.wpns.includes(i))S.wpns.push(i)});S.wpn=bestWpn();
 for(const k in ARMR)S.armr[k]=1;
 if(!S.premGiven){S.premGiven=1;S.money+=5000;S.gold=(S.gold||0)+100}
 save()}
function applyStarter(){if(!S||!ENT.baslangic||S.startGiven)return;lifeInit();S.startGiven=1;S.money+=1000;S.up.oda=1;if(S.home<1)S.home=1;S.armr.manica=1;save()}
function applyAdfree(){if(!S||!ENT.reklamsiz||S.adGiven)return;S.adGiven=1;S.money+=1000;save()}
function applyAll(){applyPremium();applyStarter();applyAdfree();try{if(S&&view!=='title'){renderTop();renderSide();renderDay()}}catch(e){}}
/* mağazadan kendiliğinden gelen ya da geri yüklenen alımlar */
window.IAPGrant=function(key){const P=PROD[key];if(!P)return;
 if(P.non){if(ENT[key])return;ENT[key]=1;entSave();applyAll();try{toast(L('Satın alma etkinleştirildi','Purchase activated'))}catch(e){}return}
 if(S){S.gold=(S.gold||0)+P.gold;save();try{renderTop()}catch(e){}}};

async function buy(key,noGrant){const P=PROD[key];
 const B=window.IAPBridge;
 if(!B){await modal(`<h2>${L('Önizleme','Preview')}</h2><p>${L('Gerçek ödeme yalnızca App Store / Google Play sürümünde çalışır.','Real payments work only in the App Store / Google Play version.')}</p>`,[L('Tamam','OK')]);return false}
 const r=await B.buy(P.id);
 if(r&&r.ok){if(P.non){ENT[key]=1;entSave();applyAll()}else if(S&&!noGrant){S.gold=(S.gold||0)+P.gold;save()}
  toast(L('Teşekkürler! Satın alma tamamlandı.','Thank you! Purchase complete.'));return true}
 if(r&&r.msg)await modal(`<h2>${L('Satın alma','Purchase')}</h2><p>${esc(r.msg)}</p>`,[L('Tamam','OK')]);return false}
async function restore(){const B=window.IAPBridge;if(!B)return;try{const ids=await B.restore();let n=0;for(const k in PROD){if(PROD[k].non&&ids.includes(PROD[k].id)&&!ENT[k]){ENT[k]=1;n++}}entSave();applyAll();toast(n?L('Satın alımlar geri yüklendi','Purchases restored'):L('Geri yüklenecek satın alım bulunamadı','No purchases to restore'))}catch(e){toast(L('Geri yükleme başarısız','Restore failed'))}}
const price=k=>{try{return(window.IAPBridge&&IAPBridge.price(PROD[k].id))||PROD[k].price}catch(e){return PROD[k].price}};

/* ---------- mevcut altın paketlerini yeni ürünlerle değiştir ---------- */
try{GPACKS.length=0;GPACKS.push({n:L('Altın kesesi','Pouch of gold'),g:100,img:'x_ring',key:'altinK'},{n:L('Altın sandığı','Chest of gold'),g:400,img:'x_bust',tag:L('En avantajlı','Best value'),key:'altinS'})}catch(e){}
try{PAY_HOOK=async function(pack){if(pack&&pack.key){return await buy(pack.key)}return false}}catch(e){}

/* ---------- Premium mağazası ---------- */
const PTXT={
 premium:[L('Efsane Gladyatör','Legendary Gladiator'),L('<ul class="pmul"><li>👑 Kendi efsane savaşçını yarat</li><li>🛡️ Baştan aşağı özel demir zırh</li><li>⛑️ Özel miğfer</li><li>🔥 Ölüm Vuruşlu alevli kılıç</li><li>📏 Ayarlanabilir boy, kilo ve görünüm</li><li>🎨 Ten, sorguç ve pelerin rengi</li><li>🦅 Kol ve bacak dövmesi</li><li>⚔️ Mağazadaki tüm silah ve zırhlar</li><li>📣 Arenaya lakabınla özel giriş</li><li>🚫 Reklamsız oyun</li><li>💰 5.000 denarius</li><li>🪙 100 altın</li></ul>','<ul class="pmul"><li>👑 Create your own legendary warrior</li><li>🛡️ Head-to-toe custom iron armour</li><li>⛑️ Unique helmet</li><li>🔥 Flaming Death Blow sword</li><li>📏 Adjustable height, weight and look</li><li>🎨 Skin, crest and cape colour</li><li>🦅 Arm and leg tattoos</li><li>⚔️ Every weapon and armour in the store</li><li>📣 Special arena entrance with your nickname</li><li>🚫 No ads</li><li>💰 5,000 denarii</li><li>🪙 100 gold</li></ul>')],
 reklamsiz:[L('Reklamsız Paket','No Ads Pack'),L('<ul class="pmul"><li>🚫 Reklamsız oyun</li><li>💰 1.000 denarius</li></ul>','<ul class="pmul"><li>🚫 No ads</li><li>💰 1,000 denarii</li></ul>')],
 baslangic:[L('Başlangıç Paketi','Starter Pack'),L('<ul class="pmul"><li>💰 1.000 denarius</li><li>🛏️ Özel cella (her sabah +8 enerji)</li><li>🛡️ Manica kol zırhı</li><li>⏳ Sadece ilk 48 saat</li></ul>','<ul class="pmul"><li>💰 1,000 denarii</li><li>🛏️ Private cella (+8 energy every morning)</li><li>🛡️ Manica arm guard</li><li>⏳ First 48 hours only</li></ul>')],
 altinK:[L('Altın Kesesi','Pouch of Gold'),L('<ul class="pmul"><li>🪙 100 altın</li><li>💀 Ölümden kurtul, enerji iksiri al</li><li>🎓 Özel ders ve efsanevi eşyalar</li></ul>','<ul class="pmul"><li>🪙 100 gold</li><li>💀 Escape death, buy energy potions</li><li>🎓 Private lessons and legendary items</li></ul>')],
 altinS:[L('Altın Sandığı','Chest of Gold'),L('<ul class="pmul"><li>🪙 400 altın</li><li>⭐ En avantajlı paket</li></ul>','<ul class="pmul"><li>🪙 400 gold</li><li>⭐ Best value</li></ul>')]
};
async function premStore(focus){if(typeof busy!=='undefined'&&busy)return;
 const card=k=>{const own=PROD[k].non&&ENT[k];const[t,d]=PTXT[k];return`<div class="lcard${k==='premium'?' pmhero':''}${focus===k?' pmfocus':''}"><img src="${IMG(PROD[k].img)}" alt="" loading="lazy"><div><b>${t}${k==='altinS'?` <em class="pmtag">${L('En avantajlı','Best value')}</em>`:''}${k==='baslangic'?` <em class="pmtag">48 ${L('saat','h')}</em>`:''}</b>${d.startsWith('<ul')?d:`<p>${d}</p>`}${own?`<span class="lok">✓ ${L('Sende var','Owned')}</span>`:`<button class="gbtn lbtn" data-pb="${k}">${price(k)}</button>`}</div></div>`};
 const list=['premium',...(starterOpen()?['baslangic']:[]),...(adsOff()?[]:['reklamsiz']),'altinS','altinK'];
 const html=`<div class="lhead"><img src="${IMG('sampiyon')}" alt=""><div><h2>👑 ${L('Premium Mağaza','Premium Store')}</h2><p>${L('Kesende','In your purse')}: <b>${S?S.gold||0:0} ${L('altın','gold')}</b></p></div></div>${list.map(card).join('')}
 <p class="note pmfine">${L('Ödemeler App Store veya Google Play hesabından alınır. Tek seferlik ürünler aynı hesapla geri yüklenebilir; altın tüketilebilir.','Payments are charged to your App Store or Google Play account. One-time products can be restored with the same account; gold is consumable.')}</p>
 <div class="btns"><button class="obtn" id="pmRestore">${L('Satın alımları geri yükle','Restore purchases')}</button><button class="obtn" id="pmClose">${L('Kapat','Close')}</button></div>`;
 busy=true;try{await new Promise(res=>{const ov=$('#ov'),m=$('#mod');const draw=()=>{m.innerHTML=html.replace(/data-pb="(\w+)">[^<]*</g,(a,k)=>`data-pb="${k}">${price(k)}<`);ov.hidden=false;
  m.querySelectorAll('[data-pb]').forEach(b=>b.onclick=async()=>{b.disabled=true;const ok=await buy(b.dataset.pb);if(ok){ov.hidden=true;res();return}b.disabled=false});
  m.querySelector('#pmRestore').onclick=async()=>{await restore()};
  m.querySelector('#pmClose').onclick=()=>{ov.hidden=true;res()}};draw()})}finally{busy=false}
 if(S){try{renderTop();renderDay();renderSide()}catch(e){}}}
window.premStore=premStore;

/* ---------- reklamlar ---------- */
let fightN=0;
async function rewarded(title,body){const i=await modal(`<h2>${title}</h2><p>${body}</p>`,[L('📺 Reklam izle','📺 Watch ad'),L('Hayır, teşekkürler','No thanks')]);if(i!==0)return false;
 const A=window.AdBridge;if(!A){await modal(`<h2>${L('Test reklamı','Test ad')}</h2><p>${L('Tarayıcıda gerçek reklam yok; ödül verildi.','No real ads in the browser; reward granted.')}</p>`,['OK']);return true}
 const ok=await A.showRewarded();if(!ok)toast(window.__adNoFill?L('Şu an reklam yok, biraz sonra tekrar dene','No ad available right now, try again later'):L('Reklam tamamlanmadı','Ad not completed'));return ok}
async function interstitial(){if(adsOff())return;fightN++;if(fightN%2)return;try{window.AdBridge&&await AdBridge.showInterstitial()}catch(e){}}
/* zafer ödülü 2 kat */
const _finish=finish;
finish=async function(res){const before=S?S.money:0;const r=await _finish.apply(this,arguments);
 try{if(res==='win'&&S&&S.money>before){const gain=S.money-before;if(await rewarded(L('Ödülü ikiye katla','Double your reward'),L(`Kısa bir reklam izle, <b>+${gain} denarius</b> daha kazan.`,`Watch a short ad and earn <b>+${gain} denarii</b> more.`))){S.money+=gain;save();toast(`+${gain} denarius`);try{renderTop()}catch(e){}}}
  await interstitial()}catch(e){console.warn(e)}
 return r};
/* +25 enerji (günde bir) */
window.adEnergy=async function(){if(!S||!S.day)return;if(S.day.adEn){toast(L('Bugün zaten kullandın','Already used today'));return}
 if(await rewarded(L('+25 enerji','+25 energy'),L('Kısa bir reklam izle, bugünkü enerjine +25 ekle (günde bir kez).','Watch a short ad to add +25 to today’s energy (once a day).'))){S.day.adEn=1;S.day.energy=Math.min(100,S.day.energy+25);save();try{renderDay();renderTop()}catch(e){}toast(L('+25 enerji','+25 energy'))}};
/* mağazanın hizmet sekmesine reklamlı enerji kartı */
const _storeHTML=storeHTML;
storeHTML=function(T){let h=_storeHTML(T);
 if(T==='altin')h=h.replace(/(data-la="gold:(\d+)"[\s\S]*?<span class="gbtn lbtn">)[^<]*(<\/span>)/g,(m,a,i,c)=>a+(GPACKS[+i]&&GPACKS[+i].key?price(GPACKS[+i].key):'')+c);
 if(T==='hiz'&&S&&S.day){const used=!!S.day.adEn;h=h.replace('<div class="btns">',`<div class="lcard"><img src="${IMG('t_dinlen')}" alt=""><div><b>${L('Reklamla enerji','Energy for an ad')}</b><p>${L('Kısa bir reklam izle, +25 enerji kazan. Günde bir kez.','Watch a short ad for +25 energy. Once a day.')}</p><button class="gbtn lbtn" onclick="adEnergy()" ${used?'disabled':''}>${used?L('Bugün kullanıldı','Used today'):L('📺 İzle · +25 enerji','📺 Watch · +25 energy')}</button></div></div><div class="btns">`)}
 /* premium mağazaya kısayol */
 h=h.replace('<div class="ltabs">',`<button class="gbtn pmbtn" onclick="document.querySelector('#lClose').click();setTimeout(()=>premStore(),60)">👑 ${L('Premium Mağaza','Premium Store')}${isPrem()?' ✓':''}</button><div class="ltabs">`);
 return h};
/* üst bardaki altın düğmesi premium mağazayı açsın */
const _renderTop=renderTop;
renderTop=function(){_renderTop.apply(this,arguments);const g=$('#gGold');if(g&&!g.__pm){g.__pm=1;g.onclick=()=>{if(!busy&&S)premStore('altinS')}}
 /* üst barda taç düğmesi: premium yoksa mağazayı açar, varsa “Efsane” rozeti */
 if(g&&!document.getElementById('gPrem')){const b=document.createElement('span');b.id='gPrem';b.setAttribute('role','button');b.onclick=e=>{e.stopPropagation();if(!busy&&S)premStore(isPrem()?null:'premium')};g.style.position='relative';g.appendChild(b)}
 const pb=document.getElementById('gPrem');if(pb){pb.textContent='👑';pb.classList.toggle('on',isPrem());pb.title=isPrem()?L('Efsane Gladyatör','Legendary Gladiator'):L('Premium Mağaza','Premium Store')}};
/* kariyer başlayınca/yüklenince hakları uygula */
const _newDay=newDay;newDay=function(){const r=_newDay.apply(this,arguments);try{applyAll()}catch(e){}return r};
document.addEventListener('DOMContentLoaded',()=>setTimeout(()=>{try{if(S)applyAll()}catch(e){}},500));
setTimeout(()=>{try{if(S)applyAll()}catch(e){}},800);

/* ---------- KENDİ SAVAŞÇINI YARAT (premium) ----------
   Özel gladyatör ligdeki 0. sıranın (Felix “Çaylak”) yerini alır; tanımı kariyerde S.cust içinde saklanır.
   Görsel set: Ölüm Lejyonu Murmillo (CSPR). Gemini kareleri gelene kadar mevcut Murmillo seti (gM/uM) kullanılır. */
const SLOT=0,FELIX={...GL[SLOT],ph:{...GL[SLOT].ph}};
const CSPR={spr:'gZ',u:'uZ',tat:'gZt',tatU:'uZ'};   /* Ölüm Lejyonu seti (img/atlas/duel_gZ, img/lg/gZ); dövmeli set eklenince tat:'gZt' */
try{SPRSZ.gZ=SPRSZ.gZt=[614,689];UFOR.gZ=UFOR.gZt='uZ'}catch(e){}   /* yeni atlaslar eklenince: gZ/uZ (zırhlı) · gZt/uZt (dövmeli) */
const FACES=[];  /* 'prem/f1'… Gemini yüzleri eklenince doldurulacak */
const ORIG=EN?['Rome','Gaul','Germania','Thrace','Hispania','Britannia','Nubia','Egypt','Greece','Cappadocia','Dacia','Carthage','Syria','Scythia']
 :['Roma','Galya','Germania','Trakya','Hispania','Britannia','Nubya','Mısır','Yunanistan','Kapadokya','Dakya','Kartaca','Suriye','İskit'];
const STY={gures:{n:L('Güreşçi','Wrestler'),d:L('Tut, kaldır, yere çal.','Grab, lift, slam.'),sk:{pale:16,yer:6},st:{str:4}},
 bjj:{n:'BJJ',d:L('Yerde boğ, kilitle, teslim al.','Choke, lock and submit on the ground.'),sk:{yer:16,pank:8},st:{agi:2}},
 boks:{n:L('Boksör','Boxer'),d:L('Seri yumruk, hızlı ayak.','Fast hands, fast feet.'),sk:{pugil:16},st:{agi:4}},
 kick:{n:L('Kickboksçu','Kickboxer'),d:L('Uzun tekmeler, sert dirsekler.','Long kicks, hard elbows.'),sk:{tekme:16,pugil:5},st:{str:2,agi:2}},
 denge:{n:L('Dengeli','Balanced'),d:L('Her şeyden biraz.','A bit of everything.'),sk:{pale:5,yer:5,pugil:5,tekme:5,pank:4},st:{end:3}}};
const SKEY={gures:'saldırgan',bjj:'kurnaz',boks:'dengeli',kick:'saldırgan',denge:'dengeli'};
function custDef(c){const h=c.h,kg=c.kg,bmi=kg/((h/100)**2);
 return{n:c.n,nick:c.nick,arm:'murmillo',spr:c.tat?CSPR.tat:CSPR.spr,u:c.tat?CSPR.tatU:CSPR.u,
  ph:{h:+(1+(h-185)/100).toFixed(3),w:+Math.min(1.45,.98+(bmi-23.6)*.015).toFixed(3)},
  sty:SKEY[c.sty]||'dengeli',t:FELIX.t,pow:.25+Math.max(0,(kg-90)/400),spd:Math.max(.8,Math.min(1.1,.86+(bmi-25)*.005)),hp:Math.max(0,Math.round((kg-90)/28)),
  from:c.from,boy:(h/100).toFixed(2).replace('.',',')+' m',kg,q:c.q||L('Bu kumda adımı herkes öğrenecek.','Everyone on this sand will learn my name.'),cust:1}}
function custApply(c){Object.assign(GL[SLOT],FELIX,{ph:{...FELIX.ph}});if(c)Object.assign(GL[SLOT],custDef(c))}
/* yüklenen kariyer özel savaşçıyla mı? */
try{const x=JSON.parse(localStorage.getItem(KEY)||'null');if(x&&x.cust&&x.me===SLOT)custApply(x.cust)}catch(e){}
const _start=start;start=function(data){const r=_start.apply(this,arguments);try{custApply(S&&S.cust&&S.me===SLOT?S.cust:null);if(S&&S.cust&&S.me===SLOT&&S.u!==CSPR.u){S.u=CSPR.u;save()}}catch(e){}return r};
/* seçim ekranı: 21. kart */
const _pickRender=pickRender;
pickRender=function(){custApply(null);_pickRender.apply(this,arguments);const gr=document.querySelector('.pkgrid');if(!gr)return;
 const b=document.createElement('button');b.className='pkcust';b.innerHTML=`<span class="pkcrown">👑</span><b>${L('Kendi Savaşçını Yarat','Create Your Own Warrior')}</b><small>${isPrem()?L('Efsane Gladyatör','Legendary Gladiator'):'Premium'}</small>`;
 b.onclick=async()=>{if(!isPrem()){await premStore('premium');if(!isPrem())return}creator()};gr.prepend(b)};
function face(i){return FACES.length?FACES[i%FACES.length]:null}
/* miğfersiz portre: ten × saç × sakal (img/prem/f_<ten>_<saç>_<sakal>.webp); seti olmayan ten buğdaya düşer */
const FACESKIN=['acik','bugday','esmer','koyu'];
function facePic(c){if(!c)return null;const sk=FACESKIN.includes(c.skin)?c.skin:'bugday';return `img/prem/f_${sk}_${c.hair||'kisa'}_${c.beard||'kirli'}.webp`}
const SKIN=[{k:'acik',n:L('Açık','Fair'),c:[226,180,149]},{k:'bugday',n:L('Buğday','Wheat'),c:null,sw:'#c58d66'},{k:'esmer',n:L('Esmer','Olive'),c:[158,104,70]},{k:'koyu',n:L('Koyu','Dark'),c:[92,58,38]}];
const RED=[{k:'kirmizi',n:L('Kırmızı','Red'),c:null,sw:'#b3191d'},{k:'siyah',n:L('Siyah','Black'),c:[40,40,44]},{k:'altin',n:L('Altın','Gold'),c:[222,170,58]},{k:'beyaz',n:L('Beyaz','White'),c:[236,232,224]},{k:'mavi',n:L('Lacivert','Navy'),c:[44,70,165]},{k:'mor',n:L('Mor','Purple'),c:[104,40,128]}];
const HAIR=[{k:'kisa',n:L('Kısa','Short')},{k:'uzun',n:L('Uzun dalgalı','Long wavy')},{k:'toplu',n:L('Toplu','Tied back')},{k:'kel',n:L('Kel','Bald')}];
const BEARD=[{k:'yok',n:L('Sakalsız','Clean')},{k:'kirli',n:L('Kirli sakal','Stubble')},{k:'gur',n:L('Gür sakal','Full beard')}];
const swc=o=>o.sw||`rgb(${o.c.join(',')})`;
function recolorCfg(c){if(!c)return null;const sk=(SKIN.find(x=>x.k===c.skin)||{}).c,rd=(RED.find(x=>x.k===c.red)||{}).c;return sk||rd?{...(sk?{skin:sk}:{}),...(rd?{red:rd}:{})}:null}
const sst2=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
function recolCanvas(img,R,cv,mk){const w=img.width,h=img.height;cv.width=w;cv.height=h;const x=cv.getContext('2d',{willReadFrequently:true});x.clearRect(0,0,w,h);x.drawImage(img,0,0);if(!R||!mk)return;const d=x.getImageData(0,0,w,h),a=d.data;const md=mk.getContext('2d',{willReadFrequently:true}).getImageData(0,0,w,h).data;
 let sr=0,sg=0,sb=0,sw=0;if(R.skin)for(let i=0;i<a.length;i+=4){const m=md[i+1]/255;if(m>.5&&a[i+3]>200){sr+=a[i]*m;sg+=a[i+1]*m;sb+=a[i+2]*m;sw+=m}}
 const k=R.skin&&sw>30?[0,1,2].map(q=>Math.max(.3,Math.min(1.7,R.skin[q]/[sr/sw,sg/sw,sb/sw][q]))):null;
 for(let i=0;i<a.length;i+=4){if(a[i+3]<10)continue;const mr=R.red?md[i]/255:0,ms=k?md[i+1]/255:0;
  if(mr>0){const Lm=(a[i]*.6+a[i+1]*.3+a[i+2]*.1)/120,t=R.red;a[i]=a[i]*(1-mr)+Math.min(255,t[0]*Lm)*mr;a[i+1]=a[i+1]*(1-mr)+Math.min(255,t[1]*Lm)*mr;a[i+2]=a[i+2]*(1-mr)+Math.min(255,t[2]*Lm)*mr}
  if(ms>0){a[i]=Math.min(255,a[i]*(1+(k[0]-1)*ms));a[i+1]=Math.min(255,a[i+1]*(1+(k[1]-1)*ms));a[i+2]=Math.min(255,a[i+2]*(1+(k[2]-1)*ms))}}
 x.putImageData(d,0,0)}
const ATLC={};function frame0(set,ext){const key=set+(ext||'');return ATLC[key]||(ATLC[key]=new Promise(r=>{const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=614;c.height=689;c.getContext('2d',{willReadFrequently:true}).drawImage(im,0,0,614,689,0,0,614,689);r(c)};im.onerror=()=>r(null);im.src='img/atlas/duel_'+set+(ext||'.webp')}))}
async function creator(){const c={n:'',nick:'',from:ORIG[0],h:200,kg:130,tat:1,sty:'gures',face:0,skin:'bugday',red:'kirmizi',hair:'kisa',beard:'kirli'};let err='';
 const sw=(grp,arr,cur)=>`<div class="crsw">${arr.map(o=>`<button type="button" data-${grp}="${o.k}" class="${o.k===cur?'on':''}" title="${o.n}"><i style="background:${swc(o)}"></i><small>${o.n}</small></button>`).join('')}</div>`;
 const chips=(grp,arr,cur)=>`<div class="crch">${arr.map(o=>`<button type="button" data-${grp}="${o.k}" class="${o.k===cur?'on':''}">${o.n}</button>`).join('')}</div>`;
 for(;;){
  const pr=modal(`<div class="crx"><h2>👑 ${L('Kendi Efsane Savaşçını Yarat','Create Your Legendary Warrior')}</h2>
  <div class="crpv"><canvas id="crCv"></canvas><img id="crFace" class="crface" alt=""><span id="crPvT"></span></div>
  <h3 class="crh">1 · ${L('GÖRÜNÜM','LOOK')}</h3>
  <p class="crl">${L('Ten rengi','Skin tone')}</p>${sw('sk',SKIN,c.skin)}
  <p class="crl">${L('Sorguç ve pelerin rengi','Crest and cape colour')}</p>${sw('rd',RED,c.red)}
  <p class="crl">${L('Dövme','Tattoos')}</p><div class="crch"><button type="button" data-tt="1" class="${c.tat?'on':''}">🦅 ${L('Kol ve bacak dövmesi','Arm and leg tattoos')}</button><button type="button" data-tt="0" class="${c.tat?'':'on'}">${L('Dövmesiz','No tattoos')}</button></div>
  <p class="crl">${L('Saç','Hair')} <em>${L('(miğfersiz portrede)','(shown without helmet)')}</em></p>${chips('hr',HAIR,c.hair)}
  <p class="crl">${L('Sakal','Beard')} <em>${L('(miğfersiz portrede)','(shown without helmet)')}</em></p>${chips('bd',BEARD,c.beard)}
  <h3 class="crh">2 · ${L('BEDEN','BODY')}</h3>
  <label>${L('Boy','Height')} <b id="crHv">${(c.h/100).toFixed(2)} m</b><input id="crH" type="range" min="170" max="220" value="${c.h}"></label>
  <label>${L('Kilo','Weight')} <b id="crWv">${c.kg} kg</b><input id="crW" type="range" min="80" max="190" value="${c.kg}"></label>
  <h3 class="crh">3 · ${L('KİMLİK','IDENTITY')}</h3>
  <label>${L('Adı','Name')}<input id="crN" maxlength="18" value="${esc(c.n)}" autocomplete="off" spellcheck="false"></label>
  <label>${L('Lakabı','Nickname')}<input id="crK" maxlength="20" value="${esc(c.nick)}" autocomplete="off" spellcheck="false" placeholder="${L('Örn. Kara Yıldırım','e.g. Black Thunder')}"></label>
  <label>${L('Uyruğu','Origin')}<select id="crO">${ORIG.map(o=>`<option${o===c.from?' selected':''}>${o}</option>`).join('')}</select></label>
  <h3 class="crh">4 · ${L('DÖVÜŞ TARZI','FIGHTING STYLE')}</h3>
  <div class="crs">${Object.keys(STY).map(k=>`<button type="button" data-s="${k}" class="${k===c.sty?'on':''}"><b>${STY[k].n}</b><small>${STY[k].d}</small></button>`).join('')}</div>
  <p class="nme" id="crE">${esc(err)}</p></div>`,[L('Arenaya çık','Enter the arena'),L('Geri','Back')],{cls:'nmw crw'});
  const m=document.querySelector('#mod'),rd=()=>{c.n=$('#crN').value;c.nick=$('#crK').value;c.from=$('#crO').value;c.h=+$('#crH').value;c.kg=+$('#crW').value};
  const cv=$('#crCv');let tok=0;
  const pv=async()=>{const t=++tok;try{$('#crFace').src=facePic(c)}catch(e){}const set=c.tat?CSPR.tat:CSPR.spr;const f=await frame0(set),mk=await frame0(set,'_m.png');if(!f||t!==tok)return;recolCanvas(f,recolorCfg(c),cv,mk);const ph=custDef({...c}).ph;cv.style.transform=`scale(${(ph.w/1.12).toFixed(3)},${(ph.h/1.12).toFixed(3)})`;$('#crPvT').textContent=`${(c.h/100).toFixed(2)} m · ${c.kg} kg`};
  const grp=(attr,key,cb)=>m.querySelectorAll(`[data-${attr}]`).forEach(b=>b.onclick=()=>{c[key]=cb?cb(b.dataset[attr]):b.dataset[attr];m.querySelectorAll(`[data-${attr}]`).forEach(x=>x.classList.toggle('on',x===b));pv()});
  grp('sk','skin');grp('rd','red');grp('hr','hair');grp('bd','beard');grp('tt','tat',v=>+v);grp('s','sty');
  $('#crH').oninput=e=>{c.h=+e.target.value;$('#crHv').textContent=(c.h/100).toFixed(2)+' m';pv()};$('#crW').oninput=e=>{c.kg=+e.target.value;$('#crWv').textContent=c.kg+' kg';pv()};
  pv();
  const i=await pr;rd();if(i===1)return;
  c.n=c.n.replace(/\s+/g,' ').trim();c.nick=c.nick.replace(/\s+/g,' ').trim();
  if(c.n.length<2){err=L('İsim en az 2 harf olmalı.','Name must be at least 2 letters.');continue}
  if(!/^[\p{L}][\p{L}' .-]*$/u.test(c.n)||(c.nick&&!/^[\p{L}][\p{L}' .-]*$/u.test(c.nick))){err=L('Sadece harf, boşluk, kesme ve tire kullanabilirsin.','Use only letters, spaces, apostrophes and hyphens.');continue}
  if(GL.some((x,k)=>k!==SLOT&&x.n.toLocaleLowerCase('tr')===c.n.toLocaleLowerCase('tr'))){err=L('Bu isim ligde başka bir gladyatöre ait.','That name belongs to another gladiator in the league.');continue}
  if(!c.nick)c.nick=L('Efsane','Legend');err='';break}
 custApply(c);newGameLig(SLOT,c.n);
 S.cust={...c};const ST=STY[c.sty];for(const k in ST.sk)S.sk[k]=(S.sk[k]||0)+ST.sk[k];for(const k in ST.st)S[k]=(S[k]||0)+ST.st[k];
 S.str+=4;S.end+=3;S.health=100;applyAll();save();try{render()}catch(e){}}
/* sahneye özel ayarlar: boy/kilo ölçeği, Ölüm Vuruşu, eşya ikonları, arena girişi */
const imgURL=k=>{try{return IMG(k)}catch(e){return''}};
function gearIco(){if(!S)return{};lifeInit();const ak=['galea','manica','balteus','ocrea'].find(k=>S.armr[k]);return{wIco:imgURL(WPNS[S.wpn||0].img),aIco:ak?imgURL(ARMR[ak].img):''}}
const _g3load=g3load;
g3load=async function(){const G=await _g3load.apply(this,arguments);if(!G)return G;
 const mine=()=>S&&S.mode==='lig'&&S.cust&&S.me===SLOT;
 const rc=()=>mine()?recolorCfg(S.cust):null;
 const hs=cfg=>cfg&&mine()?{...cfg,heroScale:GL[SLOT].ph.h,mePh:GL[SLOT].ph,recolor:rc()}:cfg;
 const extra=()=>({...(mine()?{mePh:GL[SLOT].ph,recolor:rc()}:{}),...(isPrem()?{deathBlow:true}:{}),...gearIco()});
 return{...G,
  chore:cfg=>G.chore(cfg&&cfg.kind==='duel'?{...cfg,...extra()}:hs(cfg)),
  train:cfg=>G.train(hs(cfg)),
  arenaIntro:cfg=>G.arenaIntro(isPrem()&&cfg?{...cfg,recolor:rc(),mePrem:true,meNick:(mine()?S.cust.nick:cfg.meNick),premLine:L('İmparatorun huzurunda… efsane arenaya giriyor!','Before the Emperor… the legend enters the arena!')}:cfg)}};
/* lig maç kartı: kuşanılan eşyaların küçük ikonları */
function gearRow(){if(!S)return'';lifeInit();const it=[{i:WPNS[S.wpn||0].img,n:WPNS[S.wpn||0].n},...Object.keys(S.armr).filter(k=>ARMR[k]).map(k=>({i:ARMR[k].img,n:ARMR[k].n}))];
 return `<div class="gearrow" aria-label="${L('Kuşandıkların','Equipped')}">${it.map(x=>`<img src="${IMG(x.i)}" alt="${esc(x.n)}" title="${esc(x.n)}">`).join('')}${isPrem()?`<span>🔥 ${L('Ölüm Vuruşu','Death Blow')}</span>`:''}</div>`}
const _ligIntro=ligIntro;let inIntro=0;
ligIntro=async function(){inIntro=1;try{return await _ligIntro.apply(this,arguments)}finally{inIntro=0}};
const _ligCard=ligCard;ligCard=function(id){const h=_ligCard.apply(this,arguments);return inIntro?h+gearRow():h};
/* altın isim: lig tablosu/kartlarda özel savaşçının adı */
window.GL_CUST=()=>S&&S.cust?{...S.cust}:null;

/* ---------- ANA EKRAN PREMIUM VİTRİNİ (Büyük Yemin’deki kart gibi, her gün görünür) ---------- */
const HOOKS=[[L('Kendi efsaneni yarat','Create your own legend'),L('2,20 m’ye kadar dev gibi savaşçı, dövmeler, kendi lakabın.','A giant warrior up to 2.20 m, tattoos, your own nickname.')],
 [L('Alevli Ölüm Vuruşu seni bekliyor','The flaming Death Blow awaits'),L('Rakip yere yığılmak üzereyken kılıcın alev alır.','When your foe is about to fall, your blade bursts into flame.')],
 [L('Arenaya imparator gibi gir','Enter the arena like an emperor'),L('Lakabınla anons, altın isim, mağazadaki tüm zırh ve kılıçlar üstünde.','Your nickname announced, a golden name, every armour and sword equipped.')]];
const fmtLeft=ms=>{const h=Math.max(0,Math.floor(ms/3600e3)),m=Math.max(0,Math.floor(ms%3600e3/60e3));return `${h}:${String(m).padStart(2,'0')}`};
function vitrinHTML(){if(!S||S.mode!=='lig')return'';
 if(isPrem()){const c=S.me===SLOT&&S.cust;const pic=c&&c.hair?facePic(c):'img/lg/'+(c&&c.tat?'gZt':'gZ')+'.webp';
  const nm=c?esc(c.n)+(c.nick?` <span class="pmv-nk">“${esc(c.nick)}”</span>`:''):L('Efsane savaşçın seni bekliyor','Your legendary warrior awaits');
  const sub=c?L('Ölüm Vuruşu hazır · Tüm zırh ve kılıçlar sende','Death Blow ready · Every armour and sword is yours'):L('Yeni kariyerde “Kendi Savaşçını Yarat”ı seç','Pick “Create Your Own Warrior” in a new career');
  return `<button class="pmv-own pmv-own2" data-pmv="own"><img src="${pic}" alt=""><span><em>👑 ${L('EFSANE GLADYATÖR · AKTİF','LEGENDARY GLADIATOR · ACTIVE')}</em><b>${nm}</b><small>${sub}</small></span><i>${L('Mağaza','Store')} ›</i></button>`}
 const k=HOOKS[(S.t||0)%HOOKS.length],st=starterOpen(),emb=Array.from({length:14},(_,n)=>`<i style="left:${(n*37)%100}%;animation-delay:${(n*0.37)%3}s;animation-duration:${2.2+(n%5)*.45}s"></i>`).join('');
 return `<button class="pmx" data-pmv="premium"><span class="pmx-bd"></span><span class="pmx-in">
  <span class="pmx-bg"></span><img class="pmx-hero" src="${IMG('sampiyon')}" alt=""><img class="pmx-sw" src="${IMG('prem_sword')}" alt=""><span class="pmx-emb">${emb}</span>
  <span class="pmx-rib">👑 ${L('EFSANE GLADYATÖR','LEGENDARY GLADIATOR')}</span>
  <span class="pmx-tx"><b>${k[0]}</b><small>${k[1]}</small>
   <span class="pmx-ch"><u>📏 2,20 m</u><u>🛡️ ${L('Tüm zırhlar','All armour')}</u><u>🔥 ${L('Ölüm Vuruşu','Death Blow')}</u><u>🚫 ${L('Reklamsız','No ads')}</u></span></span>
  <span class="pmx-cta"><span class="pmx-btn">${L('EFSANE OL','BECOME A LEGEND')} · ${price('premium')}</span><small>+5.000 denarius · +100 ${L('altın hediye','gold bonus')}</small></span>
 </span></button>`+
  (st?`<button class="pmv-st" data-pmv="baslangic"><span class="pmv-tm">⏳</span><span><b>${L('Başlangıç Paketi','Starter Pack')} · ${price('baslangic')}</b><small>1.000 denarius · ${L('özel cella','private cella')} · manica</small></span><span class="pmv-cd">${fmtLeft(48*3600e3-(Date.now()-ENT.first))}<small>${L('kaldı','left')}</small></span></button>`:'')}
const _renderDay=renderDay;
renderDay=function(){const r=_renderDay.apply(this,arguments);try{const W=$('#dayWrap'),g=W&&W.querySelector('.goal');if(g){W.querySelectorAll('.pmx,.pmv-st,.pmv-own').forEach(x=>x.remove());g.insertAdjacentHTML('afterend',vitrinHTML());
 W.querySelectorAll('[data-pmv]').forEach(b=>b.onclick=()=>{if(busy)return;const v=b.dataset.pmv;premStore(v==='own'?'altinS':v)})}}catch(e){console.warn(e)}return r};

/* ---------- stil ---------- */
const st=document.createElement('style');st.textContent=`.pmhero{border:1px solid #e9c77b;box-shadow:0 0 24px rgba(233,199,123,.35)}.pmfocus{outline:2px solid #e9c77b}.pmtag{font-style:normal;font-size:11px;background:#e9c77b;color:#2a1a0a;border-radius:9px;padding:1px 7px;margin-left:6px;vertical-align:middle}.pmbtn{display:block;width:100%;margin:6px 0 10px}.pmfine{font-size:11px;opacity:.75}.crpv{position:relative;height:230px;margin:6px auto 4px;display:flex;align-items:flex-end;justify-content:center;background:radial-gradient(60% 80% at 50% 100%,rgba(255,140,40,.25),transparent 70%),linear-gradient(180deg,#24150a,#0e0804);border:1px solid #6b5636;border-radius:14px;overflow:hidden}.crpv canvas{height:200px;width:auto;transform-origin:50% 100%;transition:transform .15s}.crpv .crface{position:absolute;left:8px;bottom:8px;width:84px;height:126px;object-fit:cover;border-radius:10px;border:1px solid #e9c77b;box-shadow:0 0 14px rgba(233,199,123,.45);background:#1d150d}.crpv span{position:absolute;top:8px;right:10px;font:800 12px Inter,system-ui,sans-serif;color:#ffe3a3}.crh{margin:14px 0 4px;font:900 13px Cinzel,Georgia,serif;letter-spacing:.14em;color:#e9c77b;border-bottom:1px solid rgba(233,199,123,.3);padding-bottom:4px}.crl{margin:8px 0 4px;font-size:12px;font-weight:700;color:#f3e3c0}.crl em{font-style:normal;opacity:.6;font-weight:400}.crsw{display:flex;flex-wrap:wrap;gap:8px}.crsw button{display:flex;flex-direction:column;align-items:center;gap:3px;background:none;border:0;color:#f3e3c0;padding:0;cursor:pointer}.crsw i{width:34px;height:34px;border-radius:50%;border:2px solid #6b5636;box-shadow:inset 0 -6px 10px rgba(0,0,0,.35)}.crsw .on i{border-color:#ffe08a;box-shadow:0 0 0 2px #e9c77b,0 0 14px rgba(233,199,123,.6)}.crsw small{font-size:10.5px}.crch{display:flex;flex-wrap:wrap;gap:6px}.crch button{background:#1d150d;border:1px solid #6b5636;border-radius:999px;color:#f3e3c0;padding:7px 12px;font-size:12.5px;cursor:pointer}.crch .on{border-color:#e9c77b;background:#3a2810;color:#ffe3a3;box-shadow:0 0 10px rgba(233,199,123,.4)}.pmul{list-style:none;margin:6px 0 8px;padding:0}.pmul li{font-weight:800;font-size:13px;letter-spacing:.02em;text-transform:uppercase;color:#ffe3a3;padding:4px 0;border-bottom:1px solid rgba(233,199,123,.18);line-height:1.3}.pmul li:last-child{border-bottom:0}.motes{overflow:hidden}html,body{overflow-x:hidden;max-width:100vw;-webkit-text-size-adjust:100%;touch-action:manipulation}input,select,textarea{font-size:16px!important}.pmx{box-sizing:border-box;max-width:100%;overflow:hidden;contain:paint;position:relative;display:block;width:100%;margin:12px 0 6px;padding:2px;border:0;border-radius:20px;background:none;cursor:pointer;text-align:left;color:#fff;isolation:isolate}.pmx-bd{position:absolute;inset:0;border-radius:20px;overflow:hidden;contain:paint;z-index:-1}.pmx-bd::before{content:"";position:absolute;inset:-60%;background:conic-gradient(from 0deg,#ffcf5a,#ff5a1a,#7a1200,#ffcf5a,#fff1b8,#ff7a1a,#ffcf5a);animation:pmxrot 4s linear infinite}@keyframes pmxrot{to{transform:rotate(1turn)}}.pmx-in{position:relative;display:block;contain:paint;min-height:252px;border-radius:18px;overflow:hidden;background:#120804;box-shadow:inset 0 0 40px rgba(0,0,0,.8)}.pmx-bg{position:absolute;inset:0;background:radial-gradient(120% 90% at 75% 110%,rgba(255,90,20,.55),transparent 60%),radial-gradient(80% 70% at 10% 0%,rgba(255,190,80,.18),transparent 60%),linear-gradient(180deg,#2a1206,#0c0503)}.pmx-hero{position:absolute;right:-8px;bottom:0;height:100%;width:52%;object-fit:cover;object-position:top;-webkit-mask-image:linear-gradient(90deg,transparent,#000 40%);mask-image:linear-gradient(90deg,transparent,#000 40%);opacity:.95;filter:saturate(1.15) contrast(1.05)}.pmx-sw{position:absolute;right:31%;top:6px;width:150px;transform:rotate(40deg);filter:drop-shadow(0 0 14px rgba(255,110,20,.95)) drop-shadow(0 0 30px rgba(255,60,0,.6));animation:pmxfl 1.6s ease-in-out infinite alternate}@keyframes pmxfl{from{filter:drop-shadow(0 0 10px rgba(255,110,20,.8)) drop-shadow(0 0 22px rgba(255,60,0,.45));transform:rotate(40deg) translateY(0)}to{filter:drop-shadow(0 0 18px rgba(255,150,40,1)) drop-shadow(0 0 40px rgba(255,60,0,.8));transform:rotate(40deg) translateY(-3px)}}.pmx-emb{position:absolute;inset:0;pointer-events:none}.pmx-emb i{position:absolute;bottom:-6px;width:4px;height:4px;border-radius:50%;background:#ffb347;box-shadow:0 0 8px 2px #ff6a00;opacity:0;animation:pmxemb 3s linear infinite}@keyframes pmxemb{0%{transform:translate(0,0);opacity:0}15%{opacity:1}100%{transform:translate(18px,-200px) scale(.3);opacity:0}}.pmx-rib{position:absolute;top:12px;left:12px;font:800 10.5px Inter,system-ui,sans-serif;letter-spacing:.16em;color:#2a1405;background:linear-gradient(180deg,#ffe28a,#d39a32);padding:4px 9px;border-radius:999px;box-shadow:0 2px 10px rgba(0,0,0,.5)}.pmx-tx{position:absolute;left:14px;top:44px;right:46%;display:block}.pmx-tx b{display:block;font-family:Cinzel,Georgia,serif;font-weight:900;font-size:21px;line-height:1.12;color:#ffe7a8;text-shadow:0 2px 0 #5a2a00,0 0 18px rgba(255,140,40,.6)}.pmx-tx small{display:block;margin-top:6px;font-size:12px;line-height:1.35;color:#f1dcc0;text-shadow:0 1px 3px #000}.pmx-ch{display:flex;flex-wrap:wrap;gap:5px;margin-top:8px}.pmx-ch u{text-decoration:none;font-size:10.5px;font-weight:700;color:#ffe3a3;background:rgba(0,0,0,.55);border:1px solid rgba(255,200,100,.35);border-radius:999px;padding:3px 7px;white-space:nowrap}.pmx-cta{position:absolute;left:12px;right:12px;bottom:12px;display:flex;align-items:center;gap:10px}.pmx-btn{flex:none;font:900 14px Cinzel,Georgia,serif;letter-spacing:.06em;color:#2a1405;background:linear-gradient(180deg,#fff0b0,#f0bd4a 45%,#b97a1a);border-radius:12px;padding:10px 14px;box-shadow:0 0 0 1px #fff6,0 4px 0 #6a3a08,0 0 24px rgba(255,170,50,.7);animation:pmxpu 1.8s ease-in-out infinite}@keyframes pmxpu{50%{transform:scale(1.04);box-shadow:0 0 0 1px #fff8,0 4px 0 #6a3a08,0 0 36px rgba(255,190,60,1)}}.pmx-cta small{font-size:11px;font-weight:700;color:#ffd27a;text-shadow:0 1px 3px #000;line-height:1.25}.pmv-st{box-sizing:border-box;max-width:100%;display:flex;align-items:center;gap:10px;width:100%;margin:0 0 8px;padding:9px 12px;border:1px solid #ff8a3a88;border-radius:14px;background:linear-gradient(90deg,#3a1406,#1a0a04);color:#f3e3c0;cursor:pointer;text-align:left;box-shadow:0 0 14px rgba(255,100,30,.25)}.pmv-tm{font-size:22px;animation:pmxpu 1.8s ease-in-out infinite}.pmv-st>span:nth-child(2){flex:1;min-width:0}.pmv-st b{display:block;color:#ffe3a3;font-size:13.5px}.pmv-st small{display:block;font-size:11.5px;opacity:.8}.pmv-cd{margin-left:auto;text-align:center;font:800 17px Inter,system-ui,sans-serif;color:#ff9a3a;font-variant-numeric:tabular-nums}.pmv-cd small{display:block;font-size:10px;opacity:.8;font-weight:600}.pmv-own{box-sizing:border-box;max-width:100%;display:flex;align-items:center;gap:10px;width:100%;margin:10px 0 4px;padding:8px 12px;border:1px solid #e2bd55aa;border-radius:16px;background:linear-gradient(135deg,#3a1a08,#120804);color:#f3e3c0;cursor:pointer;text-align:left;box-shadow:0 0 16px rgba(255,120,30,.25)}.pmv-own>span{flex:1;min-width:0}.pmv-own img{flex:none;width:54px;height:54px;object-fit:contain;filter:drop-shadow(0 0 8px #ff6a00)}.pmv-own em{display:block;font-style:normal;font:800 10px Inter,system-ui,sans-serif;letter-spacing:.16em;color:#e9c77b}.pmv-own b{display:block;font-family:Cinzel,Georgia,serif;color:#ffe3a3;font-size:15px}.pmv-own small{display:block;font-size:11.5px;opacity:.8}.pmv-own2 img{width:58px;height:72px;object-fit:cover;object-position:50% 12%;border-radius:10px;border:1px solid #e2bd55aa;filter:none;box-shadow:0 0 12px rgba(255,120,30,.45)}.pmv-nk{font-family:Inter,system-ui,sans-serif;font-size:12px;color:#e9c77b;font-weight:600}.pmv-own i{flex:none;white-space:nowrap;margin-left:auto;font-style:normal;color:#e9c77b;font-weight:700;font-size:13px}@media (prefers-reduced-motion:reduce){.pmx-bd::before,.pmx-sw,.pmx-emb i,.pmx-btn,.pmv-tm{animation:none}}#gPrem{position:absolute;top:-12px;right:-10px;width:26px;height:26px;display:flex;align-items:center;justify-content:center;border:1px solid #e9c77b;background:radial-gradient(circle at 50% 35%,#7a5518,#2a1a08);border-radius:50%;padding:0;font-size:14px;line-height:1;z-index:2;box-shadow:0 0 14px rgba(233,199,123,.5);cursor:pointer;animation:pmpulse 2.4s ease-in-out infinite}#gPrem.on{animation:none;box-shadow:0 0 8px rgba(233,199,123,.35)}@keyframes pmpulse{50%{box-shadow:0 0 22px rgba(255,200,90,.85)}}.crw{max-width:520px}.crx label{display:block;margin:8px 0;font-size:13px}.crx input[type=text],.crx input:not([type]),.crx select{display:block;width:100%;margin-top:4px;padding:9px;border-radius:9px;border:1px solid #6b5636;background:#1d150d;color:#f3e3c0;font-size:15px}.crx input[type=range]{display:block;width:100%;accent-color:#e9c77b}.crt{display:flex!important;gap:10px;align-items:center}.crt input{width:22px!important;height:22px!important;min-width:0!important;flex:none;margin:0;accent-color:#e9c77b}.crs{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:6px;margin-top:8px}.crs button,.crf button{background:#1d150d;border:1px solid #6b5636;border-radius:10px;color:#f3e3c0;padding:8px;text-align:left}.crs button small{display:block;opacity:.75;font-size:11px}.crs .on,.crf .on{border-color:#e9c77b;box-shadow:0 0 12px rgba(233,199,123,.45)}.crf{display:flex;gap:6px;overflow-x:auto}.crf img{width:64px;height:64px;object-fit:cover;border-radius:8px}.pkcust{border:1px solid #e9c77b!important;background:linear-gradient(160deg,#3a2a12,#120c06)!important;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px}.pkcrown{font-size:34px}.gearrow{display:flex;gap:6px;align-items:center;justify-content:center;margin:8px 0 2px;flex-wrap:wrap}.gearrow img{width:30px;height:30px;object-fit:cover;border-radius:7px;border:1px solid #6b5636;background:#1d150d}.gearrow span{font-size:12px;color:#ffb347}.fxcall .fxico{height:1.15em;width:1.15em;object-fit:cover;border-radius:6px;vertical-align:-.18em;margin-right:.3em;box-shadow:0 0 10px rgba(255,200,120,.7)}.fxcall.dblow{color:#ffcf6b!important;text-shadow:0 0 12px #ff5a00,0 0 28px #ff2a00,0 0 46px #b30000!important;animation:dbfl .18s infinite alternate}@keyframes dbfl{from{filter:brightness(1)}to{filter:brightness(1.35)}}.fo .pl.me.gold b{color:#f5c542;text-shadow:0 0 18px rgba(245,197,66,.85),0 2px 8px #000}`;document.head.appendChild(st);
})();
