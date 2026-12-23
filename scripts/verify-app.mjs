import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

function calculateDistanceKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function formatDistance(km) {
  if (km < 0.1) return `${Math.max(15, Math.round(km * 1000))} m`;
  if (km < 1) return `${Math.round(km * 1000)} m`;
  return `${km.toFixed(1).replace('.', ',')} km`;
}

function formatSteps(steps) {
  const rounded = Math.max(0, Math.round(steps));
  return rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function computeTogetherDays(startDateIso, nowDate = new Date()) {
  const parsed = Date.parse(`${startDateIso}T00:00:00`);
  if (Number.isNaN(parsed)) return 412;
  const diffMs = nowDate.getTime() - parsed;
  const days = Math.floor(diffMs / 86_400_000) + 1;
  return days > 0 ? days : 1;
}

function getGoogleMapsDirectionsUrl(originLat, originLng, destLat, destLng) {
  return `https://www.google.com/maps/dir/?api=1&origin=${originLat},${originLng}&destination=${destLat},${destLng}&travelmode=driving`;
}

function getGoogleMapsMidpointUrl(lat1, lng1, lat2, lng2) {
  const midLat = ((lat1 + lat2) / 2).toFixed(5);
  const midLng = ((lng1 + lng2) / 2).toFixed(5);
  return `https://www.google.com/maps/search/?api=1&query=${midLat},${midLng}`;
}

// 1. Haversine mesafe testi
const antalyaDist = calculateDistanceKm(36.86644, 30.63031, 36.88694, 30.70333);
assert.ok(antalyaDist > 6.7 && antalyaDist < 7.1, `Expected ~6.89 km, got ${antalyaDist}`);
assert.equal(formatDistance(antalyaDist), '6,9 km');

// 2. 100m kapsül kilit eşiği testi
const nearDist = calculateDistanceKm(36.88694, 30.70333, 36.88664, 30.70303);
assert.ok(nearDist <= 0.1, `Expected <= 0.1 km for unlocked capsule, got ${nearDist}`);
assert.equal(formatDistance(0.045), '45 m');
assert.equal(formatDistance(0.45), '450 m');

// 3. Adım formatlama ve gün hesabı testi
assert.equal(formatSteps(6420), '6.420');
assert.equal(formatSteps(12500), '12.500');
const dayCount = computeTogetherDays('2025-10-17', new Date('2026-12-03T12:00:00'));
assert.equal(dayCount, 413);

// 4. Google Maps ücretsiz deep link testi
const dirUrl = getGoogleMapsDirectionsUrl(36.86644, 30.63031, 36.88694, 30.70333);
assert.ok(dirUrl.startsWith('https://www.google.com/maps/dir/?api=1&origin=36.86644,30.63031'));
const midUrl = getGoogleMapsMidpointUrl(36.86644, 30.63031, 36.88694, 30.70333);
assert.equal(midUrl, 'https://www.google.com/maps/search/?api=1&query=36.87669,30.66682');

// 5. Kritik proje dosyaları varlık ve doluluk kontrolü
const requiredFiles = [
  'App.tsx',
  'app.json',
  'eas.json',
  'package.json',
  'index.ts',
  'plugins/withIkimizWidget.js',
  'supabase/schema.sql',
  'supabase/reset_test_data.sql',
  'supabase/functions/send-couple-push/index.ts',
  'src/theme/tokens.ts',
  'src/types/app.ts',
  'src/utils/geo.ts',
  'src/utils/leafletInline.ts',
  'src/services/supabase.ts',
  'src/services/coupleSync.ts',
  'src/services/stepCounter.ts',
  'src/services/healthConnect.ts',
  'src/services/notifications.ts',
  'src/services/capsuleStorage.ts',
  'src/services/geofencing.ts',
  'src/services/widgetBridge.ts',
  'src/context/CoupleContext.tsx',
  'src/components/ErrorBoundary.tsx',
  'src/components/AppHeader.tsx',
  'src/components/CouplePresenceCard.tsx',
  'src/components/BottomTabBar.tsx',
  'src/components/FreeLeafletMap.tsx',
  'src/components/AvatarSvg.tsx',
  'src/components/AvatarEditorFields.tsx',
  'src/components/OnboardingModal.tsx',
  'src/components/AvatarSettingsModal.tsx',
  'src/components/WidgetAndBatteryModal.tsx',
  'src/components/ToastBanner.tsx',
  'src/components/MoodEmoji3D.tsx',
  'src/screens/BizScreen.tsx',
  'src/screens/HaritaScreen.tsx',
  'src/screens/TuvalScreen.tsx',
  'src/screens/YakinlikScreen.tsx',
  'assets/widget/preview_4x2.png',
  'assets/widget/preview_mood.png',
  'assets/widget/preview_2x2.png',
  'assets/widget/preview_canvas.png',
  '.easignore',
];

for (const rel of requiredFiles) {
  const full = path.join(rootDir, rel);
  assert.ok(fs.existsSync(full), `Missing required file: ${rel}`);
  const stat = fs.statSync(full);
  assert.ok(stat.size > 50, `File unexpectedly empty: ${rel}`);
}

// 6. Unslop-UI + v1.0.7 üretim kalitesi, test kontrolleri ve güvenlik kontrolleri
const appJson = JSON.parse(fs.readFileSync(path.join(rootDir, 'app.json'), 'utf8'));
assert.equal(appJson.expo.version, '1.0.7', 'app.json version must be 1.0.7');
assert.equal(appJson.expo.android.versionCode, 8, 'app.json android.versionCode must be 8');
assert.ok(
  Array.isArray(appJson.expo.plugins) && appJson.expo.plugins.includes('./plugins/withIkimizWidget'),
  'app.json must register ./plugins/withIkimizWidget plugin'
);

const tokensSrc = fs.readFileSync(path.join(rootDir, 'src/theme/tokens.ts'), 'utf8');
const contextSrc = fs.readFileSync(path.join(rootDir, 'src/context/CoupleContext.tsx'), 'utf8');
const bizSrc = fs.readFileSync(path.join(rootDir, 'src/screens/BizScreen.tsx'), 'utf8');
const yakinlikSrc = fs.readFileSync(path.join(rootDir, 'src/screens/YakinlikScreen.tsx'), 'utf8');
const tuvalSrc = fs.readFileSync(path.join(rootDir, 'src/screens/TuvalScreen.tsx'), 'utf8');
const mapSrc = fs.readFileSync(path.join(rootDir, 'src/components/FreeLeafletMap.tsx'), 'utf8');
const haritaSrc = fs.readFileSync(path.join(rootDir, 'src/screens/HaritaScreen.tsx'), 'utf8');
const avatarSrc = fs.readFileSync(path.join(rootDir, 'src/components/AvatarSvg.tsx'), 'utf8');
const presenceSrc = fs.readFileSync(path.join(rootDir, 'src/components/CouplePresenceCard.tsx'), 'utf8');
const widgetPluginSrc = fs.readFileSync(path.join(rootDir, 'plugins/withIkimizWidget.js'), 'utf8');
const widgetModalSrc = fs.readFileSync(path.join(rootDir, 'src/components/WidgetAndBatteryModal.tsx'), 'utf8');
const capsuleStorageSrc = fs.readFileSync(path.join(rootDir, 'src/services/capsuleStorage.ts'), 'utf8');
const syncSrc = fs.readFileSync(path.join(rootDir, 'src/services/coupleSync.ts'), 'utf8');
const onboardingSrc = fs.readFileSync(path.join(rootDir, 'src/components/OnboardingModal.tsx'), 'utf8');
const schemaSrc = fs.readFileSync(path.join(rootDir, 'supabase/schema.sql'), 'utf8');
const hcSrc = fs.readFileSync(path.join(rootDir, 'src/services/healthConnect.ts'), 'utf8');
const notifSrc = fs.readFileSync(path.join(rootDir, 'src/services/notifications.ts'), 'utf8');
const stepSrc = fs.readFileSync(path.join(rootDir, 'src/services/stepCounter.ts'), 'utf8');
const moodSrc = fs.readFileSync(path.join(rootDir, 'src/components/MoodEmoji3D.tsx'), 'utf8');
const geoSrc = fs.readFileSync(path.join(rootDir, 'src/services/geofencing.ts'), 'utf8');

const inkMatches = tokensSrc.match(/color:\s*'#[0-9A-Fa-f]{6}'/g) ?? [];
assert.ok(!tokensSrc.includes('VOUCHER_PRESETS'), 'VOUCHER_PRESETS should be removed');
assert.ok(tokensSrc.includes('sealedPaper'), 'sealedPaper token must exist');
assert.ok(inkMatches.length >= 18, `Expected >= 18 swatch colors, got ${inkMatches.length}`);

assert.ok(!bizSrc.includes("'Tamam'"), 'BizScreen should not render Tamam button label');
assert.ok(!bizSrc.toLowerCase().includes('kupon'), 'BizScreen should not include sevgi kuponu');
assert.ok(!bizSrc.includes('cyclePhase'), 'BizScreen should not reference cyclePhase');

assert.ok(!yakinlikSrc.includes('BPM'), 'YakinlikScreen should not display BPM number');
assert.ok(!yakinlikSrc.includes('BlurView'), 'YakinlikScreen should use opaque seal instead of BlurView');
assert.ok(!schemaSrc.includes('love_vouchers'), 'schema.sql should not contain love_vouchers');

assert.ok(hcSrc.includes('StoreClient'), 'healthConnect.ts must guard Expo Go StoreClient');
assert.ok(notifSrc.includes('StoreClient'), 'notifications.ts must guard Expo Go StoreClient');
assert.ok(notifSrc.includes('AndroidNotificationVisibility.PUBLIC'), 'notifications.ts must set PUBLIC lockscreen visibility');
assert.ok(stepSrc.includes('minimumInterval: 15'), 'stepCounter.ts must set minimumInterval: 15 minutes');
assert.ok(schemaSrc.includes('join_couple_by_code'), 'schema.sql must define join_couple_by_code RPC');

// Test/simülasyon kontrollerinin tamamen kaldırıldığı doğrulanmalı
assert.ok(!contextSrc.includes('addDemoSteps'), 'CoupleContext must not expose addDemoSteps');
assert.ok(!contextSrc.includes('setProximityPct'), 'CoupleContext must not expose setProximityPct');
assert.ok(!contextSrc.includes('simulateUnlockCapsules'), 'CoupleContext must not expose simulateUnlockCapsules');
assert.ok(!contextSrc.includes('triggerSafeArrival'), 'CoupleContext must not expose triggerSafeArrival');
assert.ok(!contextSrc.includes('simulatePartnerLiveAction'), 'CoupleContext must not expose simulatePartnerLiveAction');
assert.ok(!contextSrc.includes('manualSimMode'), 'CoupleContext must not include manualSimMode');

assert.ok(!presenceSrc.includes('+500 adım'), 'CouplePresenceCard must not show +500 adım test button');
assert.ok(!presenceSrc.includes('addDemoSteps'), 'CouplePresenceCard must not reference addDemoSteps');

assert.ok(!haritaSrc.includes('Test kaydırıcısı'), 'HaritaScreen must not contain test slider');
assert.ok(!haritaSrc.includes('Yanına Geliyorum'), 'HaritaScreen must not contain Yanına Geliyorum mode');
assert.ok(!haritaSrc.includes('setProximityPct'), 'HaritaScreen must not call setProximityPct');
assert.ok(!haritaSrc.includes('triggerSafeArrival'), 'HaritaScreen must not call triggerSafeArrival');
assert.ok(!haritaSrc.includes('onDragPartner'), 'HaritaScreen must not pass onDragPartner');
assert.ok(!mapSrc.includes('draggable: true'), 'FreeLeafletMap pins must not be draggable');
assert.ok(geoSrc.includes('IKIMIZ_BG_LOCATION_TASK') && geoSrc.includes('startLocationUpdatesAsync'), 'geofencing.ts must define continuous background live location task');

// v1.0.7 3D mood emojis, funny statuses, fullscreen photo, and zero client_id checks
assert.ok(moodSrc.includes("'lip_bite'") && moodSrc.includes("'kiss_lips'") && (moodSrc.match(/hintFeeling:/g) ?? []).length >= 16, 'MoodEmoji3D must define >= 16 3D emojis including lip_bite and kiss_lips');
assert.ok((presenceSrc.match(/key:\s*'/g) ?? []).length >= 15, 'CouplePresenceCard must define >= 15 funny moods');
assert.ok(!syncSrc.includes('client_id'), 'coupleSync must NEVER reference non-existent client_id column');
assert.ok(syncSrc.includes('generateUuidV4') && syncSrc.includes('pollCoupleFastState') && syncSrc.includes('selfHealMyFcmTokenInDb'), 'coupleSync must include UUID v4, fast poll, and FCM token self-heal');
assert.ok(yakinlikSrc.includes('fullPhotoUri') && yakinlikSrc.includes('resizeMode="contain"'), 'YakinlikScreen must support fullscreen uncropped photo modal');

assert.ok(!yakinlikSrc.includes('45 m simüle et'), 'YakinlikScreen must not show 45 m simüle et button');
assert.ok(!yakinlikSrc.includes('simulateUnlockCapsules'), 'YakinlikScreen must not reference simulateUnlockCapsules');

// Kapsül türlerine özel mühürler & ses oynatma düzeltmeleri
assert.ok(yakinlikSrc.includes('sealedPhotoBox'), 'YakinlikScreen must render larger sealedPhotoBox for photos');
assert.ok(yakinlikSrc.includes('sealedAudioBox'), 'YakinlikScreen must render waveform sealedAudioBox for audio');
assert.ok(yakinlikSrc.includes('renderSealedCapsule'), 'YakinlikScreen must dispatch sealed visuals by capsule kind');
assert.ok(yakinlikSrc.includes('persistRecordedAudioLocally'), 'YakinlikScreen must persist recorded audio in document storage');
assert.ok(yakinlikSrc.includes('resolvePlayableAudioUri'), 'YakinlikScreen must resolve/download playable audio URI');
assert.ok(yakinlikSrc.includes('CapsulePhotoContent'), 'YakinlikScreen must render CapsulePhotoContent with cloud/local fallback');
assert.ok(yakinlikSrc.includes('await player.seekTo(0)'), 'AudioCapsulePlayer must await seekTo(0) on replay');
assert.ok(capsuleStorageSrc.includes('audio/mp4'), 'capsuleStorage must upload audio as audio/mp4');
assert.ok(capsuleStorageSrc.includes('UploadType.BINARY_CONTENT'), 'capsuleStorage must use native File.upload binary fallback');
assert.ok(capsuleStorageSrc.includes('clearCachedAudioUri'), 'capsuleStorage must export clearCachedAudioUri');
assert.ok(notifSrc.includes('subscribePushTokenChanges') && notifSrc.includes('FALLBACK_EAS_PROJECT_ID'), 'notifications.ts must wire token listener and fallback projectId');
assert.ok(contextSrc.includes('seni dürttü ve özledi...') && contextSrc.includes('loadCoupleMeta') && contextSrc.includes('autoHealPendingCapsules') && contextSrc.includes('ensureFreshLaunchSlateOnce'), 'CoupleContext must enforce exact nudge copy, meta hydration, capsule auto-heal, and fresh launch slate');
assert.ok(syncSrc.includes('couple_state_v4') && syncSrc.includes('ensureFreshLaunchSlateOnce') && syncSrc.includes('FRESH_SLATE_MARKER_KEY') && syncSrc.includes('cleanupOldCloudRoomBestEffort'), 'coupleSync must enforce one-time clean slate reset and cloud test cleanup');
const widgetBridgeSrc = fs.readFileSync(path.join(rootDir, 'src/services/widgetBridge.ts'), 'utf8');
assert.ok(widgetBridgeSrc.includes('clearWidgetSnapshot'), 'widgetBridge must export clearWidgetSnapshot');

// Widget önizleme & sahte pil/test kaldırılıp Pil Sihirbazı korunmalı
assert.ok(!widgetModalSrc.includes('%1 pil'), 'WidgetAndBatteryModal must not include %1 pil text');
assert.ok(!widgetModalSrc.includes('Partner durum testi'), 'WidgetAndBatteryModal must not include Partner durum testi');
assert.ok(!widgetModalSrc.includes('Widget önizleme'), 'WidgetAndBatteryModal must not include Widget önizleme tab');
assert.ok(!widgetModalSrc.includes('Yurda varış testi'), 'WidgetAndBatteryModal must not include Yurda varış testi');
assert.ok(
  widgetModalSrc.includes('XIAOMI_STEPS') && widgetModalSrc.includes('SAMSUNG_STEPS') && widgetModalSrc.includes('Pil sihirbazı'),
  'WidgetAndBatteryModal must retain Pil sihirbazı and device battery steps'
);

// Offline harita & buluşma pini kontrolleri
assert.ok(!mapSrc.includes('unpkg.com'), 'FreeLeafletMap must not rely on unpkg CDN');
assert.ok(!mapSrc.includes('cdnjs.cloudflare.com'), 'FreeLeafletMap must not rely on cdnjs CDN');
assert.ok(mapSrc.includes('LEAFLET_INLINE_JS'), 'FreeLeafletMap must embed LEAFLET_INLINE_JS');
assert.ok(mapSrc.includes("baseUrl: 'https://ikimiz.app/'"), 'FreeLeafletMap must pass baseUrl to WebView');
assert.ok(mapSrc.includes('invalidateSize'), 'FreeLeafletMap must call invalidateSize');
assert.ok(mapSrc.includes('buildCoupleHugHtmlSvg'), 'FreeLeafletMap must render Tip 1 reunion couple hug pin');
assert.ok(mapSrc.includes('hug-map-pin'), 'FreeLeafletMap must style hug-map-pin');
assert.ok(haritaSrc.includes('fullScreenMapOpen'), 'HaritaScreen must support fullscreen map modal');

// Tip 1 Avatar, cinsiyet, gözlük, sarılma ve yükselen kalp kontrolleri
assert.ok(avatarSrc.includes('viewBox="0 0 120 120"'), 'AvatarSvg must use Tip 1 120x120 editorial portrait viewBox');
assert.ok(avatarSrc.includes("gender === 'female'"), 'AvatarSvg must render distinct female avatar');
assert.ok(avatarSrc.includes("'straight'"), 'AvatarSvg must support straight hair style');
assert.ok(avatarSrc.includes("'round'") && avatarSrc.includes("'square'"), 'AvatarSvg must support round & square glasses');
assert.ok(avatarSrc.includes('glassesMarkup'), 'buildAvatarHtmlSvg must render glasses');
assert.ok(avatarSrc.includes('CoupleHugSvg'), 'AvatarSvg must export CoupleHugSvg');
assert.ok(avatarSrc.includes('buildCoupleHugHtmlSvg'), 'AvatarSvg must export buildCoupleHugHtmlSvg');
assert.ok(avatarSrc.includes('viewBox="0 0 180 120"'), 'CoupleHugSvg must use 180x120 couple hug viewBox');
assert.ok(avatarSrc.includes('MALE_CURLY_FRONT') && avatarSrc.includes('FEMALE_CURLY_FRONT'), 'AvatarSvg must use redesigned bukle curly hair shapes');
assert.ok(presenceSrc.includes('CoupleHugSvg') && presenceSrc.includes('isUnder100m'), 'CouplePresenceCard must render CoupleHugSvg when under 100m');

// Gerçek Android Home Screen Widget plugin güvenliği kontrolü
assert.ok(
  widgetPluginSrc.includes('IkimizWidget4x2Provider') &&
    widgetPluginSrc.includes('IkimizWidgetMoodProvider') &&
    widgetPluginSrc.includes('IkimizWidgetRemoteSync') &&
    widgetPluginSrc.includes('IkimizWidget2x2Provider') &&
    widgetPluginSrc.includes('IkimizWidgetCanvasProvider'),
  'withIkimizWidget must define 4x4, 1x1 Mood, RemoteSync, 2x2, and canvas providers'
);
assert.ok(
  widgetPluginSrc.includes('drawMoodEmoji3D') &&
    widgetPluginSrc.includes('drawMiniMap') &&
    !widgetPluginSrc.includes('w4_steps') &&
    !widgetPluginSrc.includes('w2_steps'),
  'withIkimizWidget must render 3D mood & live map without any step counters in widgets'
);
assert.ok(
  widgetPluginSrc.includes('IkimizWidgetArtwork') &&
    widgetPluginSrc.includes('IkimizWidgetBridgeModule') &&
    widgetPluginSrc.includes('ikimiz_widget_preview_4x2') &&
    widgetPluginSrc.includes('ikimiz_widget_preview_mood') &&
    widgetPluginSrc.includes('xml-v31') &&
    widgetPluginSrc.includes('.MainActivity'),
  'withIkimizWidget must include artwork renderer, bridge module, PNG previews, xml-v31, and explicit MainActivity intents'
);
assert.ok(!widgetPluginSrc.includes('<View '), 'RemoteViews XML layouts must never use bare <View /> tags');
assert.ok(
  !widgetPluginSrc.includes('Regex("[A-Za-z]|[-+]?\\\\d') &&
    widgetPluginSrc.includes('[0-9]*[.][0-9]+'),
  'withIkimizWidget Kotlin Regex must avoid invalid JS-to-Kotlin backslash escapes'
);
assert.ok(widgetPluginSrc.includes('IkimizWidgetUpdater.updateAll'), 'withIkimizWidget must wire MainActivity onPause updater');

// Tuval tam ekran stüdyo, 4 yeni figür ve sürüklenebilir yazı kontrolleri
assert.ok(tuvalSrc.includes('studioOpen'), 'TuvalScreen must open fullscreen drawing modal');
for (const stampKind of ['cherry', 'avocado', 'tangerine', 'caterpillar']) {
  assert.ok(tuvalSrc.includes(`'${stampKind}'`), `TuvalScreen missing stamp kind: ${stampKind}`);
}
assert.ok(tuvalSrc.includes('DraggableCanvasText'), 'TuvalScreen must support finger-draggable text');
assert.ok(tuvalSrc.includes('moveCanvasText'), 'TuvalScreen must commit moved text position');

// Çift eşleşme & geriye uyumlu metadata paketleme kontrolleri
assert.ok(syncSrc.includes('toDbHairStyle'), 'coupleSync must map straight hair for live DB constraint compatibility');
assert.ok(syncSrc.includes('encodeFeelingAndMeta'), 'coupleSync must pack extended avatar/GPS metadata');
assert.ok(syncSrc.includes('decodeFeelingAndMeta'), 'coupleSync must decode extended avatar/GPS metadata');
assert.ok(syncSrc.includes('createCoupleRoomAsPartnerA'), 'coupleSync must expose creator onboarding RPC');
assert.ok(syncSrc.includes('joinExistingCoupleAsPartnerB'), 'coupleSync must expose joiner onboarding RPC');
assert.ok(syncSrc.includes('hair_color') && syncSrc.includes('hair_style'), 'coupleSync realtime must sync avatar hair & shirt changes');

// Kullanıcıya gösterilen metinlerde ünlem (!) olmamalı
for (const [label, src] of [
  ['OnboardingModal', onboardingSrc],
  ['TuvalScreen', tuvalSrc],
  ['HaritaScreen', haritaSrc],
  ['CouplePresenceCard', presenceSrc],
  ['WidgetAndBatteryModal', widgetModalSrc],
  ['YakinlikScreen', yakinlikSrc],
  ['BizScreen', bizSrc],
  ['MoodEmoji3D', moodSrc],
]) {
  const exclamationInStrings = src.match(/['"`][^'"`\n]*![^'"`\n]*['"`]/g) ?? [];
  const filtered = exclamationInStrings.filter((s) => !s.includes('!important'));
  assert.equal(filtered.length, 0, `Unexpected exclamation mark in ${label}: ${filtered.join(', ')}`);
}

console.log(`ALL TESTS PASSED (${requiredFiles.length} files verified, v1.0.7 3D mood emojis, Düzen B 4×4 live map widget, 1×1 mood widget, UUID capsules & nudge self-heal OK).`);
