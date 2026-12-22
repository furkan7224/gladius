# GLADIUS · App Store

iOS yapısı GitHub Actions'ta (GitHub'ın Mac sunucusu) derlenir ve TestFlight'a yüklenir. Mac gerekmez.

## Gizli değişkenler (Settings → Secrets and variables → Actions)
`APP_STORE_KEY_ID`, `APP_STORE_ISSUER_ID`, `APP_STORE_KEY_P8`, `APPLE_TEAM_ID` (diğer oyunlarla aynı değerler).

## Akış
1. `ci-ios` dalına gönder (ya da Actions → "iOS → TestFlight" → Run workflow): derle + TestFlight.
2. Actions → "App Store (API)" → `setup`: mağaza metni, ekran görüntüleri, kategori, yaş, fiyat (ücretsiz).
3. Actions → "App Store (API)" → `ship`: yapıyı bekler, sürüme bağlar ve incelemeye gönderir.

Bir kez App Store Connect'te elle: Uygulama Gizliliği ("Veri toplanmıyor").

- Paket kimliği: `com.gulergamestudios.gladius`
- Gizlilik: https://furkan7224.github.io/gladius/gizlilik.html
