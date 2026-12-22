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
 premium:{id:BASE+'premium',price:'₺449,99',img:'sampiyon',non:true},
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
function applyAll(){applyPremium();applyStarter();applyAdfree();try{if(S){renderTop();renderSide();renderDay()}}catch(e){}}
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
 premium:[L('Efsane Gladyatör','Legendary Gladiator'),L('Kendi savaşçını yarat: yüz, uyruk, isim, lakap, 2,20 m’ye kadar boy, dövme ve dövüş tarzı. Mağazadaki tüm kılıç ve zırhlar kuşanılı gelir, arenada ve antrenmanda üstünde görünür. Alevli Ölüm Vuruşu kılıcı, imparatorluk arena girişi, reklamsız oyun, 5.000 denarius ve 100 altın.','Create your own warrior: face, origin, name, nickname, height up to 2.20 m, tattoos and fighting style. Every sword and armour in the store comes equipped and is shown on you in the arena and in training. The flaming Death Blow sword, an imperial arena entrance, no ads, 5,000 denarii and 100 gold.')],
 reklamsiz:[L('Reklamsız Paket','No Ads Pack'),L('Geçiş reklamları tamamen kalkar. Üstüne 1.000 denarius hediye.','All interstitial ads are removed, plus 1,000 denarii.')],
 baslangic:[L('Başlangıç Paketi','Starter Pack'),L('Sadece ilk 48 saat: 1.000 denarius, özel cella (her sabah +8 enerji) ve manica kol zırhı.','First 48 hours only: 1,000 denarii, a private cella (+8 energy every morning) and a manica arm guard.')],
 altinK:[L('Altın Kesesi','Pouch of Gold'),L('100 altın: ölümden kurtulma, enerji iksiri, özel ders ve efsanevi eşyalar için.','100 gold: for escaping death, energy potions, private lessons and legendary items.')],
 altinS:[L('Altın Sandığı','Chest of Gold'),L('400 altın, en avantajlı paket.','400 gold, the best value.')]
};
async function premStore(focus){if(typeof busy!=='undefined'&&busy)return;
 const card=k=>{const own=PROD[k].non&&ENT[k];const[t,d]=PTXT[k];return`<div class="lcard${k==='premium'?' pmhero':''}${focus===k?' pmfocus':''}"><img src="${IMG(PROD[k].img)}" alt="" loading="lazy"><div><b>${t}${k==='altinS'?` <em class="pmtag">${L('En avantajlı','Best value')}</em>`:''}${k==='baslangic'?` <em class="pmtag">48 ${L('saat','h')}</em>`:''}</b><p>${d}</p>${own?`<span class="lok">✓ ${L('Sende var','Owned')}</span>`:`<button class="gbtn lbtn" data-pb="${k}">${price(k)}</button>`}</div></div>`};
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
 if(T==='hiz'&&S&&S.day){const used=!!S.day.adEn;h=h.replace('<div class="btns">',`<div class="lcard"><img src="${IMG('t_dinlen')}" alt=""><div><b>${L('Reklamla enerji','Energy for an ad')}</b><p>${L('Kısa bir reklam izle, +25 enerji kazan. Günde bir kez.','Watch a short ad for +25 energy. Once a day.')}</p><button class="gbtn lbtn" onclick="adEnergy()" ${used?'disabled':''}>${used?L('Bugün kullanıldı','Used today'):L('📺 İzle · +25 enerji','📺 Watch · +25 energy')}</button></div></div><div class="btns">`)}
 /* premium mağazaya kısayol */
 h=h.replace('<div class="ltabs">',`<button class="gbtn pmbtn" onclick="document.querySelector('#lClose').click();setTimeout(()=>premStore(),60)">👑 ${L('Premium Mağaza','Premium Store')}${isPrem()?' ✓':''}</button><div class="ltabs">`);
 return h};
/* üst bardaki altın düğmesi premium mağazayı açsın */
const _renderTop=renderTop;
renderTop=function(){_renderTop.apply(this,arguments);const g=$('#gGold');if(g&&!g.__pm){g.__pm=1;g.onclick=()=>{if(!busy&&S)premStore('altinS')}}};
/* kariyer başlayınca/yüklenince hakları uygula */
const _newDay=newDay;newDay=function(){const r=_newDay.apply(this,arguments);try{applyAll()}catch(e){}return r};
document.addEventListener('DOMContentLoaded',()=>setTimeout(()=>{try{if(S)applyAll()}catch(e){}},500));
setTimeout(()=>{try{if(S)applyAll()}catch(e){}},800);

/* ---------- stil ---------- */
const st=document.createElement('style');st.textContent=`.pmhero{border:1px solid #e9c77b;box-shadow:0 0 24px rgba(233,199,123,.35)}.pmfocus{outline:2px solid #e9c77b}.pmtag{font-style:normal;font-size:11px;background:#e9c77b;color:#2a1a0a;border-radius:9px;padding:1px 7px;margin-left:6px;vertical-align:middle}.pmbtn{display:block;width:100%;margin:6px 0 10px}.pmfine{font-size:11px;opacity:.75}`;document.head.appendChild(st);
})();
