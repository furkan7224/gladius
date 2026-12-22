# Gladius 1.1 · Premium planı (kullanıcı onaylı, 22 Ara 2026)

Dal: `premium-1.1` (main'e incelemedeki 1.0.0 build 3 bitmeden birleştirme).

## Ürünler (App Store + RevenueCat)
| anahtar | ürün kimliği | fiyat | tür | içerik |
|---|---|---|---|---|
| premium | com.gulergamestudios.gladius.premium | ₺449,99 | non-consumable | Kendi savaşçını yarat, tüm zırhlar + Ölüm Vuruşu kılıcı, arena girişi (lakap anonsu, altın isim), reklamsız, 5.000 denarius, 100 altın |
| reklamsiz | com.gulergamestudios.gladius.reklamsiz | ₺99,99 | non-consumable | reklamlar kalkar + 1.000 denarius |
| baslangic | com.gulergamestudios.gladius.baslangic | ₺59,99 | non-consumable (ilk 48 saat gösterilir) | 1.000 denarius, özel oda, deri zırh |
| altin_kese | com.gulergamestudios.gladius.altin_kese | ₺49,99 | consumable | 100 altın |
| altin_sandik | com.gulergamestudios.gladius.altin_sandik | ₺149,99 | consumable | 400 altın ("en avantajlı") |

Mevcut GPACKS (100/550/1200/2500 altın, PAY_HOOK yer tutucu) bu 2 altın paketine indirilecek.

## Kendi savaşçını yarat (Premium)
- Gladyatör seçme ekranında 21. kart: "Kendi Savaşçını Yarat 👑". Premium yoksa mağaza açılır.
- Alanlar: isim, lakap, tip (murmillo/secutor/thraex/retiarius/hoplomachus/dimachaerus), boy 1,70–2,05, yapı (bulk), ten, dövüş stili (Güreşçi/BJJ/Boksör/Kickboksçu/Dengeli → başlangıç becerileri).
- 3D önizleme: arena3d.js `preview(host,{arm,gear})`.
- Ligde bir GL slotunu devralır (GL[id] alanları özel gladyatörle değiştirilir), lig mantığı aynen çalışır.
- Kuşanılan her şey (miğfer, göğüs, manica, ocrea, balteus, kılıç) arenada ve antrenmanda görünmeli (kullanıcı şartı).
- Özel gladyatörün arena dövüşleri arena3d.js (3D) ile; hazır 20 gladyatör eski sprite dövüşü ile.
- 3D'de eksik hareketler elle yazılacak: tekme, kalçadan atış/suplex, yer kilidi (BJJ) + sinematik kartlar. Önce video gösterilecek.

## Premium teçhizat (arena3d.js customGear / G nesnesi)
G = {h, skin, bulk, helm:'galea'|'aurea'|'mors', chest:'pector'|'squam'|'segm'|'mors', manica, ocrea, balteus, blade:'spatha'|'gallo'|'praet'|'aurea'|'mors', cape}
- Ölüm Vuruşu kılıcı ("mors"): rakip canı <%25 iken maçta 1 kez tek vuruşla bitirme şansı (denge).

## Reklam (Büyük Yemin altyapısı)
- AdMob + mediasyon: Unity Ads, Liftoff (Vungle). iOS'a da adaptör eklenecek.
- Geçiş: sadece lig maçı sonrası, seyrek. Ödüllü: gün sonu 2x, +20 enerji. Premium/Reklamsız kapatır.
- AdMob'da Gladius uygulaması + birimler açılacak.

## Meta
- Meta uygulaması + SDK (plugins/meta-events, Büyük Yemin'den).

## Düzeltilen hata
- m3d/hero.json, foe.json doku yolları `m3d/tex/` → `tex/` (dokular 404 idi, ten beyaz görünüyordu).

## Kurallar
- Kullanıcı onayı olmadan Apple'a gönderme. Her sahnenin ekran görüntüsü gösterilecek.
- TR (index.html, js/) ve EN (index_en.html, js_en/) ikisine de uygulanacak.

## GÜNCELLEME 22 Ara 16:50 — YÖN DEĞİŞTİ: 3D DEĞİL, FOTO GERÇEKÇİ (Gemini)
Kullanıcı 3D önizlemeyi reddetti ("amatör"). Premium gladyatör, oyundaki 20 gladyatörle aynı foto gerçekçi kalitede olacak.
- Yöntem: oyundaki sprite atlaslarını (img/atlas/duel_gX.webp 4x2=8 poz; img/duel/uX0..15 çıplak el; img/atlas/cl_*, cl2_* suplex/kilit çiftleri) Gemini'de düzenlet: aynı poz, sadece zırh değişsin. Beyaz zemin → şeffaf.
- 3 tip: Murmillo (gM/uM), Thraex (gT/uT), Secutor (gS/uS).
- 3 set: Ölüm Lejyonu (siyah-altın, kızıl sorguç, pelerin, kanatlı kafatası kalkan, kızıl kenarlı siyah kılıç), Altın İmparator (tamamen altın), Bronz Aslan (bronz, aslan postu).
- Premium beden (daha iri) + boy/kilo ayarı (sprite ölçeği ph.h/ph.w ve istatistik).
- Dövme seçeneği: İLK SÜRÜMDE SADECE Ölüm Lejyonu setinde (kolda Roma kartalı+defne, bacaklarda Kelt düğümü). Diğer setlere sonraki sürümde.
- Yüz seçimi (Büyük Yemin'deki gibi premium): foto gerçekçi yüzler; profil/lig tablosu/arena girişinde.
- Ölüm Vuruşu kılıcı tüm setlerde.
- Örnekler: /home/claude/gl_gem/mors_f0.png, mors_tat_f0.png (kullanıcı onayladı).
- Gemini yakalama: yeni görsel naturalWidth>500 son img → tam ekran canvas overlay → zoom save_to_disk (1920→1568 ölçek 0.8167).
- Hedef: 23 Ara akşamı Apple'a gönderilebilir.
- Reklam (AdMob+Unity+Liftoff), RevenueCat, App Store ürünleri, Meta dahil.
- arena3d.js değişiklikleri (customGear/preview) KULLANILMAYACAK; sadece doku yolu düzeltmesi kalabilir.

## Reklam / satın alma kimlikleri (22 Ara)
- RevenueCat: proje 1a839281, iOS app appa49ced6e34, SDK anahtarı www/iap.js içinde.
- AdMob iOS app ca-app-pub-4370898434583301~7102385268 (geçiş /5294479577, ödüllü /6449301655)
- AdMob Android app ca-app-pub-4370898434583301~3897637420 (geçiş /5102907880, ödüllü /7451392133)
- Unity Ads: proje "Gladius Gladiator Arena"; iOS Game ID 800550830, Android 800550834;
  yerleşimler BP_Interstitial_iOS/BP_Rewarded_iOS, BP_Interstitial_Android/BP_Rewarded_Android
- Meta uygulaması "Gladius": App ID 1493404622920608 (iOS bundle + Android paket eklendi; Android paket doğrulaması Play'de yayınlanınca geçer).
- Kod: creator ekranı (21. kart), boy/kilo ölçeği (film.js mePh), Ölüm Vuruşu (film.js dblow), eşya ikonları, premium arena girişi (altın isim + lakap anonsu).
- Kalan: Liftoff uygulamaları + AdMob aracılık gruplarına Gladius birimleri; Gemini görselleri (Ölüm Lejyonu kareleri, yüzler, kılıç).
- Liftoff: "Gladius iOS" app 6b2a8fccaee1d29700604442; GLADIUS_INTER-6941811, GLADIUS_REWARDED-5995420 (in-app bidding açık).
- AdMob aracılık: Gladius iOS geçiş ve ödüllü birimleri "iOS Geçiş/Ödüllü - Unity Liftoff" gruplarına eklendi, Unity + Liftoff eşlemeleri yapıldı.
- Android aracılık (Liftoff Android app + Android gruplar) Gladius Android yayına yaklaşınca yapılacak.
- 22 Ara akşam: Ölüm Lejyonu 8 dövüş karesi üretildi (Gemini, kendi çıktısından poz değiştirme yöntemi işe yarıyor; insan fotoğrafı düzenleme reddediliyor). img/atlas/duel_gZ.webp + img/lg/gZ.webp, film.js'e "duel/gZ" kaydı (meta gM'den). Ana ekran premium vitrini kullanıcı onaylı ("böyle kalsın").
- Kalan görsel: dövmeli varyant (gZt), silahsız/yumruk kareleri (şimdilik uM), clinch kareleri, premium yüzler, antrenman sahneleri.
- 22 Ara 21:45: Dövmeli set gZt bitti, antrenmanda boy ölçeği (film.js HSC + mePh) eklendi. Silahsız zırhlı set (uZ, duel/uM yerine 17 kare) başladı: /home/claude/gl_gem/out/mors_u/u0.png (gard), u1.png (yumruk). Gemini sınıra takıldı.
  Kalan uZ pozları: 4 geri çekilme, 5 yerde yatma, 6 zafer (iki yumruk havada), 7 tutmaya uzanma, 12 eğilip kaçma, 14 aparkat, 16 tekme. Eşleme: 2,8,9,11,15→u1; 3→u0; 10→u14; 13→u4. Sonra uZ atlası (702x727, 4 sütun) + film.js "duel/uZ" + premium.js CSPR.u='uZ' (+ UFOR).
