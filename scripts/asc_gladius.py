#!/usr/bin/env python3
"""GLADIUS · App Store Connect API
Kullanım: asc_gladius.py setup|status|submit|ship|withdraw
Ortam: APP_STORE_KEY_ID, APP_STORE_ISSUER_ID, APP_STORE_KEY_PATH, APP_ID, VERSION, RELEASE_TYPE
"""
import os, sys, time, hashlib, glob, json
import jwt, requests

APP_ID = os.environ.get('APP_ID', '').strip()
BUNDLE = 'com.gulergamestudios.gladius'
VERSION = os.environ.get('VERSION', '1.0.0').strip()
RELEASE_TYPE = os.environ.get('RELEASE_TYPE', 'AFTER_APPROVAL').strip() or 'AFTER_APPROVAL'
PREV_APP_ID = os.environ.get('PREV_APP_ID', '6830630846')  # Büyük Yemin: inceleme iletişim bilgisi buradan kopyalanır
BASE = 'https://api.appstoreconnect.apple.com'
MODE = (sys.argv[1] if len(sys.argv) > 1 else '') or 'status'
SITE = 'https://furkan7224.github.io/gladius/'
PRIVACY = SITE + 'gizlilik.html'

INFO = {  # appInfoLocalizations
    'tr': {'name': 'GLADIUS: Gladyatör Arena Ligi', 'subtitle': 'Roma gladyatör menajerliği', 'privacyPolicyUrl': PRIVACY},
    'en-US': {'name': 'GLADIUS: Gladiator Arena', 'subtitle': 'Roman gladiator league', 'privacyPolicyUrl': PRIVACY + '#en'},
}

DESC_TR = """Roma, MS 1. yüzyıl. Kolezyum'un kumunda yirmi efsane gladyatör, tek bir taç için savaşıyor.

GLADIUS: Gladyatör Arena Ligi'nde bir gladyatör seç, ona kendi adını ver ve onu ligin zirvesine taşı. Her gün onu besle, eğit, kuşan ve arenaya çıkar.

GLADYATÖRÜNÜ SEÇ
Murmillo, Thraex, Retiarius, Secutor, Hoplomachus ve daha fazlası. Her gladyatörün kendi sınıfı, boyu, kilosu, dövüş tarzı ve hikâyesi var. İstersen ona kendi adını ver.

GÜNÜNÜ YÖNET
Şafakta, öğlen ve akşam ne yiyeceğine sen karar ver. Puls mu, et mi, balık mı? Doğru beslenirsen kaslanır, yanlış beslenirsen yavaşlarsın.

ANTRENMAN YAP
Kılıç talimi, güreş, boks, taş kaldırma ve daha fazlası. Elle oynanan antrenman oyunlarında ne kadar iyi oynarsan gladyatörün o kadar hızlı gelişir.

ARENAYA ÇIK
Arena girişinde rakibinle yüz yüze gel, kalabalığı kışkırt, sonra dövüş. Kılıç, kalkan, ağ, mızrak ve çıplak elle: vuruşlar, güreş hamleleri ve boğuşmalar canlı animasyonlarla.

LİGİN ZİRVESİNE ÇIK
20 gladyatör, 19 gün. Her galibiyet 3 puan. Sezon sonunda ilk üç altın, denarius ve şöhret kazanır. Puan tablosu, podyum, fikstür ve lig haberleri seni bekliyor.

AYRICA
• Kılıç ve zırh koleksiyonu, ev hizmetleri ve iksirler
• Mağaza alışverişleri tamamen oyun içi parayla: gerçek parayla satın alma yok
• Hesap gerekmez, internetsiz oynanabilir
• Türkçe ve İngilizce

Ave Imperator! Arenada seni bekliyorlar."""

DESC_EN = """Rome, 1st century AD. On the sand of the Colosseum, twenty legendary gladiators fight for a single crown.

In GLADIUS: Gladiator Arena League you choose a gladiator, give him your own name and lead him to the top of the league. Every day you feed him, train him, gear him up and send him into the arena.

CHOOSE YOUR GLADIATOR
Murmillo, Thraex, Retiarius, Secutor, Hoplomachus and more. Every gladiator has his own class, height, weight, fighting style and story. Give him your own name if you like.

RUN THE DAY
Decide what he eats at dawn, noon and evening. Porridge, meat or fish? Eat right and he builds muscle; eat wrong and he slows down.

TRAIN
Sword drills, wrestling, boxing, stone lifting and more. The better you play the hands-on training games, the faster your gladiator grows.

ENTER THE ARENA
Face your rival eye to eye at the arena gate, work the crowd, then fight. Sword, shield, net, spear and bare hands: strikes, wrestling throws and grappling in live animation.

CLIMB THE LEAGUE
20 gladiators, 19 days. Every win is 3 points. At the end of the season the top three win gold, denarii and fame. Standings, podium, fixtures and league news await you.

ALSO
• A collection of swords and armor, household services and potions
• Everything in the shop is bought with in-game currency: no real-money purchases
• No account needed, playable offline
• English and Turkish

Ave Imperator! The arena is waiting for you."""

VERLOC = {
    'tr': {'description': DESC_TR,
           'keywords': 'gladyatör,roma,arena,kolezyum,lig,dövüş,kılıç,menajer,simülasyon,antrenman,imparator,savaşçı,rpg',
           'promotionalText': 'Bir gladyatör seç, ona adını ver, besle, eğit ve Kolezyum’un kumunda 20 gladyatörlük ligin zirvesine çık.',
           'supportUrl': SITE, 'marketingUrl': SITE},
    'en-US': {'description': DESC_EN,
              'keywords': 'gladiator,rome,arena,colosseum,league,fighting,sword,manager,simulation,training,emperor,warrior',
              'promotionalText': 'Choose a gladiator, give him your name, feed him, train him and rise to the top of a 20-gladiator league on the sand of the Colosseum.',
              'supportUrl': SITE, 'marketingUrl': SITE},
}
WHATSNEW = {'tr': '• YENİ: Efsane Gladyatör premium: kendi savaşçını yarat (2,20 m’ye kadar boy, dövmeler, lakap, dövüş tarzı), Ölüm Lejyonu zırhı ve alevli Ölüm Vuruşu\n• Mağazaya altın paketleri, Reklamsız Paket ve Başlangıç Paketi\n• İsteğe bağlı ödüllü reklamlar: zafer ödülünü ikiye katla, +25 enerji\n• Hata düzeltmeleri ve iyileştirmeler',
            'en-US': '• NEW: Legendary Gladiator premium: create your own warrior (up to 2.20 m tall, tattoos, nickname, fighting style), Death Legion armour and the flaming Death Blow\n• Gold packs, No-Ads Pack and Starter Pack in the store\n• Optional rewarded ads: double your victory reward, +25 energy\n• Bug fixes and improvements'}
SHOTS = {'tr': 'magaza/ios/tr/*.jpg', 'en-US': 'magaza/ios/en/*.jpg'}
SHOT_TYPE = os.environ.get('SHOT_TYPE', 'APP_IPHONE_67')

REVIEW_NOTES = ("GLADIUS: Gladyatör Arena Ligi is a single-player gladiator management game set in ancient Rome, available in English and Turkish (switch with the TR/EN toggle on the title screen; it follows the device language by default). "
                "No account or login is required; all progress is stored on the device and the game works offline.\n"
                "How to play: tap \"Gladyatörünü seç\" (Choose your gladiator), pick one of 20 gladiators, optionally give him a name, then manage each day "
                "(meals, training mini-games, the daily league fight in the arena, rest).\n"
                "Version 1.1 adds optional in-app purchases (non-consumable: Legendary Gladiator premium, No-Ads Pack, Starter Pack; consumable: two gold packs). "
                "Open them from the gold coin / crown at the top bar, the premium card on the main screen or the \"Premium Store\" button in the shop. "
                "Premium unlocks the \"Create Your Own Warrior\" card on the gladiator selection screen. \"Restore purchases\" is in the Premium Store. "
                "Ads (Google AdMob with mediation) are optional rewarded videos (double a victory reward, +25 energy once a day) and an occasional interstitial after league fights; "
                "purchasing premium or the No-Ads Pack removes interstitials. On iOS the App Tracking Transparency prompt is shown before personalised ads.\n"
                "All characters are fictional; Roman emperors appear only as historical background. Combat is stylised sword and wrestling fights without gore.")

AGE = {  # yalnızca API'nin döndürdüğü alanlar gönderilir
    'violenceRealistic': 'INFREQUENT_OR_MILD',  # kansız, hafif, grafik olmayan dövüş -> 13+
    'violenceCartoonOrFantasy': 'NONE',
    'violenceRealisticProlongedGraphicOrSadistic': 'NONE',
    'gunsOrOtherWeapons': 'FREQUENT_OR_INTENSE',
    'alcoholTobaccoOrDrugUseOrReferences': 'INFREQUENT_OR_MILD',
    'horrorOrFearThemes': 'NONE',
    'gamblingSimulated': 'NONE',
    'matureOrSuggestiveThemes': 'NONE', 'medicalOrTreatmentInformation': 'NONE', 'profanityOrCrudeHumor': 'NONE',
    'sexualContentGraphicAndNudity': 'NONE', 'sexualContentOrNudity': 'NONE', 'contests': 'NONE',
    'gambling': False, 'unrestrictedWebAccess': False, 'lootBox': False, 'messagingAndChat': False,
    'userGeneratedContent': False, 'advertising': True, 'parentalControls': False, 'ageAssurance': False,
    'healthOrWellnessTopics': False,
}


def token():
    key = open(os.environ['APP_STORE_KEY_PATH']).read()
    now = int(time.time())
    return jwt.encode({'iss': os.environ['APP_STORE_ISSUER_ID'].strip(), 'iat': now, 'exp': now + 1100, 'aud': 'appstoreconnect-v1'},
                      key, algorithm='ES256', headers={'kid': os.environ['APP_STORE_KEY_ID'].strip(), 'typ': 'JWT'})


S = requests.Session()


def call(method, path, body=None, ok=(200, 201, 204), soft=False):
    url = path if path.startswith('http') else BASE + path
    r = S.request(method, url, json=body, headers={'Authorization': 'Bearer ' + token(), 'Content-Type': 'application/json'})
    if r.status_code not in ok:
        print('HATA', method, path, r.status_code, r.text[:1500], flush=True)
        if soft:
            return None
        raise SystemExit(1)
    return r.json() if r.text else {}


def log(*a):
    print('•', *a, flush=True)


def app_info():
    infos = call('GET', f'/v1/apps/{APP_ID}/appInfos')['data']
    canli = ('READY_FOR_SALE', 'READY_FOR_DISTRIBUTION', 'REPLACED_WITH_NEW_INFO', 'ACCEPTED')
    for i in infos:  # düzenlenebilir olan (canlı olmayan)
        a = i['attributes']
        log('appInfo', i['id'][:8], a.get('state'), a.get('appStoreState'))
        if a.get('state') not in canli and a.get('appStoreState') not in canli:
            return i
    return infos[0]


def find_or_create_version():
    r = call('GET', f'/v1/apps/{APP_ID}/appStoreVersions?filter[platform]=IOS&limit=10')
    for v in r['data']:
        if v['attributes']['versionString'] == VERSION:
            return v
    for v in r['data']:
        if v['attributes']['appStoreState'] in ('PREPARE_FOR_SUBMISSION', 'DEVELOPER_REJECTED', 'REJECTED', 'METADATA_REJECTED'):
            return call('PATCH', f"/v1/appStoreVersions/{v['id']}", {'data': {'type': 'appStoreVersions', 'id': v['id'], 'attributes': {'versionString': VERSION}}})['data']
    v = call('POST', '/v1/appStoreVersions', {'data': {'type': 'appStoreVersions', 'attributes': {'platform': 'IOS', 'versionString': VERSION, 'releaseType': RELEASE_TYPE},
                                                        'relationships': {'app': {'data': {'type': 'apps', 'id': APP_ID}}}}})['data']
    log('Sürüm oluşturuldu', VERSION)
    return v


def setup_app_info():
    info = app_info()
    iid = info['id']
    call('PATCH', f'/v1/appInfos/{iid}', {'data': {'type': 'appInfos', 'id': iid, 'relationships': {
        'primaryCategory': {'data': {'type': 'appCategories', 'id': 'GAMES'}},
        'primarySubcategoryOne': {'data': {'type': 'appCategories', 'id': 'GAMES_ROLE_PLAYING'}},
        'primarySubcategoryTwo': {'data': {'type': 'appCategories', 'id': 'GAMES_SIMULATION'}}}}}, soft=True)
    log('Kategori: Oyunlar › Rol Yapma, Simülasyon')
    locs = {l['attributes']['locale']: l for l in call('GET', f'/v1/appInfos/{iid}/appInfoLocalizations')['data']}
    for loc, attrs in INFO.items():
        if loc in locs:
            call('PATCH', f"/v1/appInfoLocalizations/{locs[loc]['id']}", {'data': {'type': 'appInfoLocalizations', 'id': locs[loc]['id'], 'attributes': attrs}}, soft=True)
        else:
            call('POST', '/v1/appInfoLocalizations', {'data': {'type': 'appInfoLocalizations', 'attributes': dict(attrs, locale=loc),
                  'relationships': {'appInfo': {'data': {'type': 'appInfos', 'id': iid}}}}}, soft=True)
        log('Uygulama bilgisi:', loc, attrs['name'])
    # yaş derecelendirmesi
    ar = call('GET', f'/v1/appInfos/{iid}/ageRatingDeclaration', soft=True)
    if ar and ar.get('data'):
        cur = ar['data']['attributes']
        attrs = {k: v for k, v in AGE.items() if k in cur}
        r = None
        for _ in range(12):
            r = call('PATCH', f"/v1/ageRatingDeclarations/{ar['data']['id']}", {'data': {'type': 'ageRatingDeclarations', 'id': ar['data']['id'], 'attributes': attrs}}, ok=(200, 409), soft=True)
            errs = (r or {}).get('errors') or []
            if not errs:
                break
            miss = [e.get('source', {}).get('pointer', '').split('/')[-1] for e in errs]
            changed = False
            for m in miss:
                if not m:
                    continue
                if m not in attrs:
                    attrs[m] = False; changed = True
                elif attrs[m] is False:
                    attrs[m] = 'NONE'; changed = True
            print('  yaş alanı eklendi:', miss, [e.get('detail') for e in errs][:2])
            if not changed:
                break
            r = None
        log('Yaş derecelendirmesi', 'kaydedildi' if r and not r.get('errors') else 'KAYDEDİLEMEDİ')
    # içerik hakları
    call('PATCH', f'/v1/apps/{APP_ID}', {'data': {'type': 'apps', 'id': APP_ID, 'attributes': {'contentRightsDeclaration': 'DOES_NOT_USE_THIRD_PARTY_CONTENT'}}}, soft=True)
    log('İçerik hakları: üçüncü taraf içerik yok')


def setup_price():
    pts = call('GET', f'/v1/apps/{APP_ID}/appPricePoints?filter[territory]=USA&limit=200', soft=True)
    free = [p for p in (pts or {}).get('data', []) if float(p['attributes'].get('customerPrice') or 0) == 0]
    if not free:
        log('Ücretsiz fiyat noktası bulunamadı; fiyatı elle ayarla')
        return
    body = {'data': {'type': 'appPriceSchedules', 'relationships': {
        'app': {'data': {'type': 'apps', 'id': APP_ID}},
        'baseTerritory': {'data': {'type': 'territories', 'id': 'USA'}},
        'manualPrices': {'data': [{'type': 'appPrices', 'id': '${price1}'}]}}},
        'included': [{'type': 'appPrices', 'id': '${price1}', 'attributes': {'startDate': None},
                      'relationships': {'appPricePoint': {'data': {'type': 'appPricePoints', 'id': free[0]['id']}}}}]}
    r = call('POST', '/v1/appPriceSchedules', body, ok=(200, 201, 409), soft=True)
    log('Fiyat: Ücretsiz', 'ayarlandı' if r and not r.get('errors') else ('zaten ayarlı / ' + str((r or {}).get('errors', [{}])[0].get('detail'))))


def setup_version(v):
    vid = v['id']
    call('PATCH', f'/v1/appStoreVersions/{vid}', {'data': {'type': 'appStoreVersions', 'id': vid, 'attributes': {
        'releaseType': RELEASE_TYPE, 'copyright': '2026 Guler Game Studios'}}}, soft=True)
    locs = {l['attributes']['locale']: l for l in call('GET', f'/v1/appStoreVersions/{vid}/appStoreVersionLocalizations')['data']}
    for loc, attrs in VERLOC.items():
        if VERSION != '1.0.0':
            attrs = dict(attrs, whatsNew=WHATSNEW[loc])
        if loc in locs:
            lid = locs[loc]['id']
            call('PATCH', f'/v1/appStoreVersionLocalizations/{lid}', {'data': {'type': 'appStoreVersionLocalizations', 'id': lid, 'attributes': attrs}})
        else:
            lid = call('POST', '/v1/appStoreVersionLocalizations', {'data': {'type': 'appStoreVersionLocalizations', 'attributes': dict(attrs, locale=loc),
                        'relationships': {'appStoreVersion': {'data': {'type': 'appStoreVersions', 'id': vid}}}}})['data']['id']
        log('Mağaza metni:', loc)
        upload_shots(lid, loc)
    review_detail(vid)


def upload_shots(lid, loc):
    files = sorted(glob.glob(SHOTS[loc]))
    sets = call('GET', f'/v1/appStoreVersionLocalizations/{lid}/appScreenshotSets')['data']
    st = next((s for s in sets if s['attributes']['screenshotDisplayType'] == SHOT_TYPE), None)
    if st is None:
        st = call('POST', '/v1/appScreenshotSets', {'data': {'type': 'appScreenshotSets', 'attributes': {'screenshotDisplayType': SHOT_TYPE},
                  'relationships': {'appStoreVersionLocalization': {'data': {'type': 'appStoreVersionLocalizations', 'id': lid}}}}})['data']
    have = call('GET', f"/v1/appScreenshotSets/{st['id']}/appScreenshots?limit=20")['data']
    if not os.environ.get('FORCE_SHOTS') and len([h for h in have if (h['attributes'].get('assetDeliveryState') or {}).get('state') in ('COMPLETE', 'UPLOAD_COMPLETE')]) >= len(files):
        log('Ekran görüntüleri zaten yüklü:', loc)
        return
    for h in have:
        call('DELETE', f"/v1/appScreenshots/{h['id']}", soft=True)
    for f in files:
        data = open(f, 'rb').read()
        sc = call('POST', '/v1/appScreenshots', {'data': {'type': 'appScreenshots', 'attributes': {'fileName': os.path.basename(f), 'fileSize': len(data)},
                  'relationships': {'appScreenshotSet': {'data': {'type': 'appScreenshotSets', 'id': st['id']}}}}})['data']
        for op in sc['attributes']['uploadOperations']:
            hdr = {h['name']: h['value'] for h in op.get('requestHeaders', [])}
            chunk = data[op['offset']:op['offset'] + op['length']]
            r = requests.request(op['method'], op['url'], data=chunk, headers=hdr)
            if r.status_code >= 300:
                print('HATA yükleme', f, r.status_code, r.text[:300]); raise SystemExit(1)
        call('PATCH', f"/v1/appScreenshots/{sc['id']}", {'data': {'type': 'appScreenshots', 'id': sc['id'], 'attributes': {
            'uploaded': True, 'sourceFileChecksum': hashlib.md5(data).hexdigest()}}})
        log('Ekran görüntüsü yüklendi:', loc, os.path.basename(f))


def review_detail(vid):
    contact = {}
    try:
        pv = call('GET', f'/v1/apps/{PREV_APP_ID}/appStoreVersions?filter[platform]=IOS&limit=1')['data']
        if pv:
            rd = call('GET', f"/v1/appStoreVersions/{pv[0]['id']}/appStoreReviewDetail", ok=(200, 404), soft=True)
            if rd and rd.get('data'):
                a = rd['data']['attributes']
                contact = {k: a.get(k) for k in ('contactFirstName', 'contactLastName', 'contactPhone', 'contactEmail') if a.get(k)}
    except SystemExit:
        pass
    attrs = dict(contact, demoAccountRequired=False, notes=REVIEW_NOTES)
    cur = call('GET', f'/v1/appStoreVersions/{vid}/appStoreReviewDetail', ok=(200, 404), soft=True)
    if cur and cur.get('data'):
        call('PATCH', f"/v1/appStoreReviewDetails/{cur['data']['id']}", {'data': {'type': 'appStoreReviewDetails', 'id': cur['data']['id'], 'attributes': attrs}}, soft=True)
    else:
        call('POST', '/v1/appStoreReviewDetails', {'data': {'type': 'appStoreReviewDetails', 'attributes': attrs,
              'relationships': {'appStoreVersion': {'data': {'type': 'appStoreVersions', 'id': vid}}}}}, soft=True)
    log('İnceleme bilgileri:', 'iletişim Büyük Yemin’den kopyalandı' if contact else 'İLETİŞİM BİLGİSİ EKSİK (elle doldur)')


def find_build(wait=False):
    for _ in range(170 if wait else 1):
        r = call('GET', f'/v1/builds?filter[app]={APP_ID}&filter[preReleaseVersion.version]={VERSION}&sort=-uploadedDate&limit=20')
        mn = int(os.environ.get('MIN_BUILD', '0') or 0)
        bs = sorted([b for b in r['data'] if b['attributes']['processingState'] == 'VALID' and int(b['attributes']['version']) > mn],
                    key=lambda b: int(b['attributes']['version']), reverse=True)
        if bs:
            b = bs[0]
            if b['attributes'].get('usesNonExemptEncryption') is None:
                call('PATCH', f"/v1/builds/{b['id']}", {'data': {'type': 'builds', 'id': b['id'], 'attributes': {'usesNonExemptEncryption': False}}}, soft=True)
            log('Yapı', VERSION, '(', b['attributes']['version'], ')')
            return b
        log('Geçerli yapı yok:', [(b['attributes']['version'], b['attributes']['processingState']) for b in r['data']])
        if wait:
            time.sleep(30)
    raise SystemExit(1)


def _upload_asset(create_path, rel_name, rel_type, rid, fname, extra_type):
    data = open(fname, 'rb').read()
    a = call('POST', create_path, {'data': {'type': extra_type, 'attributes': {'fileName': os.path.basename(fname), 'fileSize': len(data)},
             'relationships': {rel_name: {'data': {'type': rel_type, 'id': rid}}}}})['data']
    for op in a['attributes']['uploadOperations']:
        hdr = {h['name']: h['value'] for h in op.get('requestHeaders', [])}
        r = requests.request(op['method'], op['url'], data=data[op['offset']:op['offset'] + op['length']], headers=hdr)
        if r.status_code >= 300:
            print('HATA yükleme', fname, r.status_code, r.text[:300]); raise SystemExit(1)
    call('PATCH', f"{create_path}/{a['id']}", {'data': {'type': extra_type, 'id': a['id'], 'attributes': {
        'uploaded': True, 'sourceFileChecksum': hashlib.md5(data).hexdigest()}}})


def setup():
    setup_app_info()
    setup_price()
    setup_version(find_or_create_version())
    log('KURULUM TAMAM. App Store Connect’te kalan: Uygulama Gizliliği formu ve ülke erişilebilirliği (bir kez).')


SHOT = 'magaza/iap_magaza.png'
IAP_NOTE = "Oyun ici Magaza: ust bardaki altin dugmesi ya da Magaza > Premium Magaza. Satin alma RevenueCat ile dogrulanir. "
NEW_IAP = {
 'premium': {'ref': 'Premium (Efsane Gladyator)', 'type': 'NON_CONSUMABLE', 'price': '449.99', 'shot': SHOT, 'note': IAP_NOTE + 'Premium: kendi gladyatorunu yaratma ekranini acar, tum kilic ve zirhlari kusandirir, reklamlari kaldirir, 5.000 denarius ve 100 altin verir.',
   'loc': {'tr': ('Efsane Gladyatör', 'Kendi savaşçını yarat, tüm zırh ve kılıçlar, reklamsız'), 'en-US': ('Legendary Gladiator', 'Create your warrior, all armour and swords, no ads')}},
 'reklamsiz': {'ref': 'Reklamsiz Paket', 'type': 'NON_CONSUMABLE', 'price': '99.99', 'shot': SHOT, 'note': IAP_NOTE + 'Reklamsiz: gecis reklamlarini kaldirir ve 1.000 denarius verir.',
   'loc': {'tr': ('Reklamsız Paket', 'Reklamlar kalkar + 1.000 denarius'), 'en-US': ('No Ads Pack', 'Removes ads + 1,000 denarii')}},
 'baslangic': {'ref': 'Baslangic Paketi', 'type': 'NON_CONSUMABLE', 'price': '59.99', 'shot': SHOT, 'note': IAP_NOTE + 'Baslangic: ilk 48 saat gosterilir; 1.000 denarius, ozel oda ve kol zirhi.',
   'loc': {'tr': ('Başlangıç Paketi', '1.000 denarius, özel oda, kol zırhı'), 'en-US': ('Starter Pack', '1,000 denarii, private room, arm guard')}},
 'altin_kese': {'ref': 'Altin Kesesi 100', 'type': 'CONSUMABLE', 'price': '49.99', 'shot': SHOT, 'note': IAP_NOTE + 'Tuketilebilir: 100 altin eklenir.',
   'loc': {'tr': ('Altın Kesesi', '100 altın'), 'en-US': ('Pouch of Gold', '100 gold')}},
 'altin_sandik': {'ref': 'Altin Sandigi 400', 'type': 'CONSUMABLE', 'price': '149.99', 'shot': SHOT, 'note': IAP_NOTE + 'Tuketilebilir: 400 altin eklenir.',
   'loc': {'tr': ('Altın Sandığı', '400 altın'), 'en-US': ('Chest of Gold', '400 gold')}},
}


def iap():
    keys = [k.strip() for k in (os.environ.get('IAP_KEYS') or ','.join(NEW_IAP)).split(',') if k.strip()]
    for k in keys:
        log('==== Ürün', k); iapnew_one(k)


def upload_shot(iap_id):
    data = open(SHOT, 'rb').read()
    old = call('GET', f'/v2/inAppPurchases/{iap_id}/appStoreReviewScreenshot', ok=(200, 404))
    if old.get('data'):
        call('DELETE', f"/v1/inAppPurchaseAppStoreReviewScreenshots/{old['data']['id']}")
    r = call('POST', '/v1/inAppPurchaseAppStoreReviewScreenshots', {'data': {'type': 'inAppPurchaseAppStoreReviewScreenshots',
          'attributes': {'fileName': os.path.basename(SHOT), 'fileSize': len(data)},
          'relationships': {'inAppPurchaseV2': {'data': {'type': 'inAppPurchases', 'id': iap_id}}}}})['data']
    for op in r['attributes']['uploadOperations']:
        chunk = data[op['offset']:op['offset'] + op['length']]
        hdr = {h['name']: h['value'] for h in op['requestHeaders']}
        q = requests.request(op['method'], op['url'], data=chunk, headers=hdr)
        if q.status_code >= 300:
            print('Yükleme hatası', q.status_code, q.text[:300]); raise SystemExit(1)
    call('PATCH', f"/v1/inAppPurchaseAppStoreReviewScreenshots/{r['id']}", {'data': {'type': 'inAppPurchaseAppStoreReviewScreenshots', 'id': r['id'],
          'attributes': {'uploaded': True, 'sourceFileChecksum': hashlib.md5(data).hexdigest()}}})



def iapnew_one(key):
    cfg = NEW_IAP[key]
    pid_full = 'com.gulergamestudios.gladius.' + key
    iaps = call('GET', f'/v1/apps/{APP_ID}/inAppPurchasesV2?limit=50')['data']
    ex = [p for p in iaps if p['attributes']['productId'] == pid_full]
    if ex:
        iid = ex[0]['id']; log('Ürün zaten var:', key, ex[0]['attributes']['state'])
    else:
        iid = call('POST', '/v2/inAppPurchases', {'data': {'type': 'inAppPurchases', 'attributes': {
            'name': cfg['ref'], 'productId': pid_full, 'inAppPurchaseType': cfg['type'], 'reviewNote': cfg['note'], 'familySharable': False},
            'relationships': {'app': {'data': {'type': 'apps', 'id': APP_ID}}}}})['data']['id']
        log('Ürün oluşturuldu:', key, iid)
    # yerelleştirmeler
    have = {l['attributes']['locale']: l for l in call('GET', f'/v2/inAppPurchases/{iid}/inAppPurchaseLocalizations?limit=20')['data']}
    for loc, (nm, ds) in cfg['loc'].items():
        if loc in have:
            call('PATCH', f"/v1/inAppPurchaseLocalizations/{have[loc]['id']}", {'data': {'type': 'inAppPurchaseLocalizations', 'id': have[loc]['id'], 'attributes': {'name': nm, 'description': ds}}})
        else:
            call('POST', '/v1/inAppPurchaseLocalizations', {'data': {'type': 'inAppPurchaseLocalizations', 'attributes': {'locale': loc, 'name': nm, 'description': ds},
                  'relationships': {'inAppPurchaseV2': {'data': {'type': 'inAppPurchases', 'id': iid}}}}}, ok=(200, 201, 409))
    log('Yerelleştirmeler tamam')
    # fiyat (Türkiye taban)
    pp = None; url = f'/v2/inAppPurchases/{iid}/pricePoints?filter[territory]=TUR&limit=200'
    while url and not pp:
        r = call('GET', url)
        for x in r['data']:
            if x['attributes'].get('customerPrice') == cfg['price']: pp = x['id']; break
        nxt = r.get('links', {}).get('next'); url = nxt.replace(BASE, '') if nxt else None
    if not pp:
        allp = []; url = f'/v2/inAppPurchases/{iid}/pricePoints?filter[territory]=TUR&limit=200'
        while url:
            r = call('GET', url); allp += [(float(x['attributes']['customerPrice']), x['id']) for x in r['data']]
            nxt = r.get('links', {}).get('next'); url = nxt.replace(BASE, '') if nxt else None
        lo = [x for x in allp if x[0] <= float(cfg['price'])]
        if not lo: log('Fiyat noktası bulunamadı', cfg['price']); raise SystemExit(1)
        best = max(lo); pp = best[1]; log('Tam fiyat yok, en yakın alt fiyat:', best[0])
    call('POST', '/v1/inAppPurchasePriceSchedules', {'data': {'type': 'inAppPurchasePriceSchedules', 'relationships': {
        'inAppPurchase': {'data': {'type': 'inAppPurchases', 'id': iid}}, 'baseTerritory': {'data': {'type': 'territories', 'id': 'TUR'}},
        'manualPrices': {'data': [{'type': 'inAppPurchasePrices', 'id': '${p1}'}]}}},
        'included': [{'type': 'inAppPurchasePrices', 'id': '${p1}', 'attributes': {'startDate': None},
                      'relationships': {'inAppPurchasePricePoint': {'data': {'type': 'inAppPurchasePricePoints', 'id': pp}}}}]}, ok=(200, 201, 409))
    log('Fiyat ayarlandı: TRY', cfg['price'])
    # ülkeler
    terr = []; url = '/v1/territories?limit=200'
    while url:
        r = call('GET', url); terr += [{'type': 'territories', 'id': t['id']} for t in r['data']]
        nxt = r.get('links', {}).get('next'); url = nxt.replace(BASE, '') if nxt else None
    call('POST', '/v1/inAppPurchaseAvailabilities', {'data': {'type': 'inAppPurchaseAvailabilities', 'attributes': {'availableInNewTerritories': True},
          'relationships': {'inAppPurchase': {'data': {'type': 'inAppPurchases', 'id': iid}}, 'availableTerritories': {'data': terr}}}}, ok=(200, 201, 409))
    log('Satış ülkeleri:', len(terr))
    global SHOT
    SHOT = cfg['shot']; upload_shot(iid); log('İnceleme görseli yüklendi')
    for _ in range(40):
        sh = call('GET', f'/v2/inAppPurchases/{iid}/appStoreReviewScreenshot', ok=(200, 404)).get('data') or {}
        ds = ((sh.get('attributes') or {}).get('assetDeliveryState') or {}).get('state')
        log('Görsel durumu:', ds)
        if ds == 'COMPLETE': break
        if ds == 'FAILED': raise SystemExit('Görsel işlenemedi')
        time.sleep(15)
    if os.environ.get('IAP_SUBMIT', '0') == '1':
        r = call('POST', '/v1/inAppPurchaseSubmissions', {'data': {'type': 'inAppPurchaseSubmissions', 'relationships': {'inAppPurchaseV2': {'data': {'type': 'inAppPurchases', 'id': iid}}}}}, ok=(200, 201, 409))
        log('Gönderim yanıtı:', json.dumps(r, ensure_ascii=False)[:600])
    time.sleep(20); st = call('GET', f'/v2/inAppPurchases/{iid}')['data']['attributes']['state']; log('Ürün durumu:', st)



def status():
    a = call('GET', f'/v1/apps/{APP_ID}')['data']['attributes']
    try:
        ar = call('GET', f"/v1/appInfos/{app_info()['id']}/ageRatingDeclaration")['data']['attributes']
        log('Yaş:', {k: ar.get(k) for k in ('violenceRealistic','gunsOrOtherWeapons','advertising','alcoholTobaccoOrDrugUseOrReferences')})
    except SystemExit: pass
    log('Uygulama', a.get('name'), a.get('bundleId'))
    for v in call('GET', f'/v1/apps/{APP_ID}/appStoreVersions?filter[platform]=IOS&limit=5')['data']:
        log('Sürüm', v['attributes']['versionString'], v['attributes']['appStoreState'], v['attributes'].get('releaseType'))
    for b in call('GET', f'/v1/builds?filter[app]={APP_ID}&sort=-uploadedDate&limit=5')['data']:
        log('Yapı', b['attributes']['version'], b['attributes']['processingState'])
    for s in call('GET', f'/v1/reviewSubmissions?filter[app]={APP_ID}&limit=5')['data']:
        log('İnceleme kaydı', s['id'], s['attributes'].get('state'), s['attributes'].get('submittedDate'))
        for it in call('GET', f"/v1/reviewSubmissions/{s['id']}/items", soft=True)['data'] if True else []:
            log('   öğe', it['id'], it['attributes'].get('state'))


def submit(wait=False):
    for _ in range(40):
        cs = [x for x in call('GET', f'/v1/reviewSubmissions?filter[app]={APP_ID}&filter[platform]=IOS&limit=10')['data'] if x['attributes'].get('state') == 'CANCELING']
        if not cs: break
        log('Geri çekme sürüyor, bekleniyor...'); time.sleep(30)
    b = find_build(wait)
    v = find_or_create_version()
    setup_version(v)
    call('PATCH', f"/v1/appStoreVersions/{v['id']}/relationships/build", {'data': {'type': 'builds', 'id': b['id']}})
    log('Yapı sürüme bağlandı')
    def new_sub():
        return call('POST', '/v1/reviewSubmissions', {'data': {'type': 'reviewSubmissions', 'attributes': {'platform': 'IOS'},
                    'relationships': {'app': {'data': {'type': 'apps', 'id': APP_ID}}}}})['data']['id']
    def ensure_item(sid):
        items = call('GET', f'/v1/reviewSubmissions/{sid}/items')['data']
        if not any(i['attributes'].get('state') in ('READY_FOR_REVIEW', 'ACCEPTED') for i in items):
            call('POST', '/v1/reviewSubmissionItems', {'data': {'type': 'reviewSubmissionItems', 'relationships': {
                'reviewSubmission': {'data': {'type': 'reviewSubmissions', 'id': sid}},
                'appStoreVersion': {'data': {'type': 'appStoreVersions', 'id': v['id']}}}}}, ok=(200, 201, 409), soft=True)
    def submit_iaps():
        # ilk kez gönderilen ürünler sürümle birlikte incelemeye gider
        if os.environ.get('IAP_WITH', '1') != '1': return
        for p in call('GET', f'/v1/apps/{APP_ID}/inAppPurchasesV2?limit=50')['data']:
            if p['attributes'].get('state') == 'READY_TO_SUBMIT':
                r = call('POST', '/v1/inAppPurchaseSubmissions', {'data': {'type': 'inAppPurchaseSubmissions', 'relationships': {'inAppPurchaseV2': {'data': {'type': 'inAppPurchases', 'id': p['id']}}}}}, ok=(200, 201, 409), soft=True)
                log('Ürün incelemeye:', p['attributes'].get('productId'), json.dumps(r or {}, ensure_ascii=False)[:200])
    subs = call('GET', f'/v1/reviewSubmissions?filter[app]={APP_ID}&filter[platform]=IOS&limit=10')['data']
    open_ = [x for x in subs if x['attributes'].get('state') in ('UNRESOLVED_ISSUES', 'READY_FOR_REVIEW')]
    done = False
    for x in open_:
        sid = x['id']; log('Açık inceleme kaydı:', sid, x['attributes'].get('state'))
        if x['attributes'].get('state') == 'READY_FOR_REVIEW': ensure_item(sid)
        submit_iaps()
        r = call('PATCH', f'/v1/reviewSubmissions/{sid}', {'data': {'type': 'reviewSubmissions', 'id': sid, 'attributes': {'submitted': True}}}, ok=(200, 409), soft=True)
        if r and not r.get('errors'):
            done = True; break
        log('Yeniden gönderilemedi, kayıt kapatılıp yenisi açılıyor:', (r or {}).get('errors', [{}])[0].get('detail'))
        call('PATCH', f'/v1/reviewSubmissions/{sid}', {'data': {'type': 'reviewSubmissions', 'id': sid, 'attributes': {'canceled': True}}}, soft=True)
        time.sleep(5)
    if not done:
        sid = new_sub(); ensure_item(sid); submit_iaps()
        call('PATCH', f'/v1/reviewSubmissions/{sid}', {'data': {'type': 'reviewSubmissions', 'id': sid, 'attributes': {'submitted': True}}})
    log('GÖNDERİLDİ: sürüm', VERSION, 'Apple incelemesine gitti')
    time.sleep(10)
    status()


def withdraw():
    for x in call('GET', f'/v1/reviewSubmissions?filter[app]={APP_ID}&filter[platform]=IOS&limit=10')['data']:
        if x['attributes'].get('state') in ('WAITING_FOR_REVIEW', 'IN_REVIEW', 'UNRESOLVED_ISSUES'):
            call('PATCH', f"/v1/reviewSubmissions/{x['id']}", {'data': {'type': 'reviewSubmissions', 'id': x['id'], 'attributes': {'canceled': True}}})
            log('İnceleme geri çekildi', x['id'])
    status()


if not APP_ID:
    r = call('GET', f'/v1/apps?filter[bundleId]={BUNDLE}')['data']
    if not r:
        print('UYGULAMA KAYDI YOK: App Store Connect’te', BUNDLE, 'için uygulama oluşturulmamış'); raise SystemExit(2)
    APP_ID = r[0]['id']
    log('Uygulama kimliği:', APP_ID)

{'setup': setup, 'iap': iap, 'status': status, 'submit': submit, 'ship': lambda: submit(True), 'withdraw': withdraw}[MODE]()
