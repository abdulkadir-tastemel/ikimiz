<div align="center">
  <img src="./assets/icon.png" alt="İkimiz Logo" width="84" height="84" />

  # İkimiz

  **Çiftler için tasarlanmış, gerçek zamanlı ve tamamen ücretsiz altyapıyla çalışan mobil uygulama.**

  Expo SDK 58 · React Native · TypeScript · Kotlin Android Widget · Supabase

  [![Canlı Prototip](https://img.shields.io/badge/Canl%C4%B1%20Prototip-Taray%C4%B1c%C4%B1da%20Dene-2B548A?style=flat-square)](https://abdulkadir-tastemel.github.io/ikimiz/)
  [![Platform](https://img.shields.io/badge/Platform-Android%20(APK)-182538?style=flat-square)](#)
  [![Altyapı](https://img.shields.io/badge/Maliyet-Ücretsiz%20Katman-2D6A4F?style=flat-square)](#)
  [![Lisans](https://img.shields.io/badge/Lisans-MIT-C9932E?style=flat-square)](./LICENSE)

</div>

---

## Canlı Önizleme

Uygulamayı kurmadan temel ekranları ve etkileşimleri tarayıcıda deneyebilirsiniz:

**[→ İnteraktif Web Prototipini Aç](https://abdulkadir-tastemel.github.io/ikimiz/)** *(GitHub Pages `/docs` üzerinden yayınlanır · kaynak: [docs/index.html](./docs/index.html))*

---

## Proje Özeti

**İkimiz**, iki kullanıcının gün içindeki durumunu, adımlarını, çizimlerini ve konuma bağlı anılarını tek bir özel alanda paylaşabilmesi için geliştirildi.

Projenin temel hedefi, **sıfır sunucu maliyetiyle** gerçek zamanlı senkronizasyon, arka plan konum/adım takibi, kilit ekranı bildirimleri ve native Android ana ekran widget'ları sunan uçtan uca bir mobil mimari kurmaktı.

---

## Öne Çıkan Özellikler

- **Çift Ekranı (`Biz`):** Özelleştirilebilir SVG avatarlar, günlük kalp serisi, canlı adım sayacı, anlık durum paylaşımı ve `100 m` altında otomatik sarılma görünümü.
- **Konum ve Harita (`Harita`):** Ücretsiz OpenStreetMap/Leaflet tabanlı canlı mesafe haritası, Google Maps yönlendirme bağlantıları ve arka plan güvenli bölge (`Yurt`, `Okul`, `Kütüphane`) bildirimi.
- **Ortak Çizim Tuvali (`Tuval`):** Tam ekran çizim stüdyosu, çoklu renk paleti, geri al/silgi, sürüklenebilir el yazısı notlar ve hazır figürler.
- **Yakınlık & Zaman Kapsülü (`Yakınlık`):** Eş zamanlı kalp ritmi senkronu ve **`100 m` mesafe kilitli** metin, fotoğraf ve sesli not kapsülleri (bulut yükleme ve bozuk ses önbelleği korumasıyla).
- **Native Android Widget'ları:** **`4×3` Çift Kartı** (avatar + durum + canlı mini çizim tuvali + adımlar + dürt/not butonları), **`2×2` Adımlar & Yakınlık** ve **`2×2` Ortak Not**.
- **Anlık Bildirimler & Pil Sihirbazı:** Yüksek öncelikli `ikimiz-urgent` bildirim kanalı, FCM V1 desteği ve Xiaomi/Samsung cihazlar için pil kısıtlama rehberi.

---

## Teknik Mimari ve Mühendislik Notları

| Katman | Teknoloji | Öne Çıkan Uygulama Detayı |
| :--- | :--- | :--- |
| **Mobil İstemci** | Expo SDK 58, React Native 0.88, TypeScript | Modüler ekran/servis ayrımı, tip güvenli context yönetimi |
| **Gerçek Zamanlı Veri** | Supabase (PostgreSQL, Realtime, Auth, Storage) | Row Level Security (RLS), anonim oturum eşleşmesi, `Broadcast` + `postgres_changes` |
| **Bildirim Hattı** | Firebase FCM V1, Expo Push, Edge Functions | `send-couple-push` fonksiyonu, token yenileme dinleyicisi ve arka plan yedek bildirimi |
| **Native Widget** | Özel Config Plugin + Kotlin `AppWidgetProvider` | `Canvas`/`Bitmap` ile widget içine canlı avatar ve çizim tuvali çizimi, `xml-v31` metadata ve açık `MainActivity` intent'leri |
| **Medya & Dayanıklılık** | `expo-file-system`, `expo-audio` | Supabase SDK + native binary upload yedeği, yarım kalan yüklemeleri otomatik tamamlama (`autoHealPendingCapsules`) |
| **Harita** | Leaflet + OpenStreetMap (inline WebView) | Harici ücretli API veya CDN bağımlılığı olmadan çalışan harita katmanı |

---

## Proje Yapısı

```text
ikimiz/
├── assets/                 # Uygulama ikonu ve widget önizleme görselleri
├── docs/index.html         # GitHub Pages interaktif web prototipi
├── plugins/                # Özel native Android widget Expo Config Plugin'i
├── scripts/verify-app.mjs  # Otomatik proje, varlık ve regresyon doğrulama testi
├── src/
│   ├── components/         # SVG avatar, harita, kart ve modal bileşenleri
│   ├── context/            # Merkezi durum ve senkronizasyon katmanı
│   ├── screens/            # Biz, Harita, Tuval, Yakınlık ekranları
│   ├── services/           # Supabase, bildirim, adım, geofence, storage, widget bridge
│   ├── theme/              # Renk ve tipografi tokenları
│   ├── types/              # TypeScript veri modelleri
│   └── utils/              # Haversine mesafe ve formatlama yardımcıları
└── supabase/               # SQL şeması, RLS politikaları ve Edge Function
```

---

## Yerel Kurulum

```bash
git clone https://github.com/abdulkadir-tastemel/ikimiz.git
cd ikimiz
npm install

# Ortam değişkenleri
cp .env.example .env
# .env içine kendi Supabase URL ve Publishable Key değerlerinizi girin

npm run typecheck   # TypeScript kontrolü
npm test            # Doğrulama testleri
npx expo start      # Geliştirme sunucusu
```

Android Preview APK derlemesi için [KURULUM_REHBERI.md](./KURULUM_REHBERI.md) dosyasını inceleyebilirsiniz.

---

## Güvenlik ve Gizlilik

`.env`, `google-services.json`, Firebase Admin anahtarları ve keystore dosyaları repoya dahil edilmez. Projeyi çalıştırmak için kendi ücretsiz Supabase/Firebase yapılandırmanızı eklemeniz yeterlidir.

## Lisans

[MIT](./LICENSE) — Abdulkadir Taştemel
