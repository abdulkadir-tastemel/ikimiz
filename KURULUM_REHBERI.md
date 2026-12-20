# İkimiz — %100 Ücretsiz Kurulum ve Çalıştırma Rehberi

Bu proje **hiçbir ücret, kredi kartı veya Google Play geliştirici hesabı gerektirmeden** çalışacak şekilde hazırlanmıştır:
- **Tasarım:** Matte Cream Notebook (`#F3EFE4` / `#FAF7F0`), Blue Ink (`#2B548A`), Soft Honey (`#F4E9C8` / `#C9932E`)
- **Harita:** Ücretsiz **Leaflet + ArcGIS / OpenStreetMap** altlığı (internet/CDN kapalıysa otomatik çevrimdışı vektör harita yedeği) ve ücretsiz **Google Haritalar** yönlendirme linki
- **Veritabanı & Canlı Senkron:** Ücretsiz **Supabase** (`.env` girilene kadar uygulama **Yerel Önizleme Modu** ile telefonunda hemen çalışır)
- **APK Kurulumu:** Ücretsiz **Expo EAS Internal Distribution** (QR kod ile doğrudan iki Android telefona kurulum)

---

## 1. Hemen Telefonunda Test Et (KYK Wi-Fi / 4.5G-5G Uyumlu Tünel)

KYK Wi-Fi (`kykwifi.com`) gibi ortak ağlarda **istemci izolasyonu (AP Isolation)** bulunduğu için standart yerel ağ (`exp://10.x.x.x:8081`) bağlantıları telefon ile bilgisayar arasında engellenir ve Expo Go *"Something went wrong"* hatası verir.

Bu nedenle projede `npm.cmd run start` komutu varsayılan olarak Expo hesabı bile gerektirmeyen **`expo start --tunnel ngrok`** modunu başlatacak şekilde ayarlanmıştır:

```powershell
cd C:\Users\Huawei\.gemini\antigravity\scratch\ikimiz
npm.cmd run start
```

Telefonuna Google Play'den ücretsiz **Expo Go** uygulamasını yükleyip oluşan QR kodu okutabilir veya üretilen `qr-kod.html` / `ikimiz_qr.png` dosyalarını açabilirsin.

---

## 2. Doğrulama ve Test Komutları

```powershell
cd C:\Users\Huawei\.gemini\antigravity\scratch\ikimiz
npm.cmd run typecheck
npm.cmd test
```

---

## 3. Ücretsiz Supabase Bağlantısı (İki Telefon Arası Gerçek Zamanlı Senkron)

1. [supabase.com](https://supabase.com) üzerinden ücretsiz bir proje oluştur (kredi kartı gerekmez).
2. Supabase panelinde **SQL Editor** sekmesine gir, projedeki `supabase/schema.sql` dosyasının içeriğini yapıştırıp **Run** butonuna bas.
3. **Project Settings > API** altından `Project URL` ve `anon public` anahtarını kopyala.
4. **Authentication > Providers > Anonymous Sign-Ins** ayarını aktif et (kullanıcı adı/şifre istemeden iki telefonu güvenle eşleştirir).
5. Proje kökündeki `.env.example` dosyasını `.env` olarak kopyala ve anahtarları yaz:

```env
EXPO_PUBLIC_SUPABASE_URL=https://PROJE-ID.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOi...
```

---

## 4. Faz 2 Arka Plan Servisleri (Adım, Jeo-Çit & Kilit Ekranı Push — %100 Ücretsiz)

1. **Supabase Push Edge Function:**
   - Supabase CLI ile `supabase functions deploy send-couple-push` komutunu çalıştır (ücretsiz kotada dahildir).
   - Fotoğraf ve sesli zaman kapsülleri için `capsules` Storage bucket'ı `supabase/schema.sql` ile otomatik açılır.
2. **Firebase Spark (Ücretsiz FCMv1) — Standalone APK Bildirimleri İçin:**
   - [console.firebase.google.com](https://console.firebase.google.com) üzerinden ücretsiz Spark planı ile proje açıp `com.ikimiz.app` Android uygulamasını ekle.
   - İndirdiğin `google-services.json` dosyasını proje köküne koyup `app.json` içine `"android": { "googleServicesFile": "./google-services.json" }` satırını ekle ve Expo EAS projesine FCM Service Account JSON anahtarını yükle.
3. **Health Connect & Jeo-Çit:**
   - Expo Go içinde Android Health Connect ve arka plan jeo-çit API'leri mağaza kısıtlaması sebebiyle kapalı kalır; **EAS Preview `.apk`** telefona kurulduğunda Samsung Health / Xiaomi Mi Fitness adım senkronu (15 dk arayla WorkManager) ve Yurt/Okul/Kütüphane giriş-çıkış algılaması otomatik açılır.

---

## 5. Sürpriz Öncesi Yedek Telefonla Test & Sıfırlama

1. Kendi telefonun (`partner_a`) ile yedek bir Android telefonu (`partner_b`) aynı eşleşme koduyla (`IKMZ-2410` gibi) bağlayıp tüm bildirim, harita, adım ve zaman kapsülü akışlarını dene.
2. Kız arkadaşının Xiaomi telefonuna `.apk` kurmadan hemen önce `supabase/reset_test_data.sql` dosyasını Supabase **SQL Editor** ekranında çalıştır.
3. Bu script test mesajlarını, çizimlerini ve `partner_b`'nin eski test jetonunu sıfırlar; böylece kız arkadaşının telefonu tertemiz sıfır geçmişle bağlanır.

---

## 6. Ücretsiz QR Kodlu APK Üretimi (Mağazasız Kurulum)

Google Play Store'a 25$ ödemeden iki telefona kalıcı `.apk` kurmak için:

1. [expo.dev](https://expo.dev) üzerinden ücretsiz hesap aç.
2. Terminalde giriş yap ve ilk QR APK derlemesini başlat:

```powershell
cd C:\Users\Huawei\.gemini\antigravity\scratch\ikimiz
eas.cmd login
eas.cmd build --platform android --profile preview
```

Derleme bittiğinde terminalde çıkan QR kodu kendi Samsung ve partnerinin Xiaomi telefonundan okutup `.apk` dosyasını doğrudan yükleyebilirsin.
