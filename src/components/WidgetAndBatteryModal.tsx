import * as Device from 'expo-device';
import {
  Activity,
  BatteryCharging,
  Bell,
  CheckSquare,
  MapPin,
  Settings,
  Square,
  X,
} from 'lucide-react-native';
import React, { useState } from 'react';
import {
  Linking,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useCouple } from '../context/CoupleContext';
import { COLORS, FONTS } from '../theme/tokens';
import { formatSteps } from '../utils/geo';

const XIAOMI_STEPS = [
  {
    id: 'mi-autostart',
    title: '1. Otomatik Başlatma',
    detail:
      'Ayarlar > Uygulamalar > İzinler > Arka planda otomatik başlatma → İkimiz açık',
  },
  {
    id: 'mi-battery',
    title: '2. Pil Tasarrufu',
    detail: 'Ayarlar > Uygulamalar > İkimiz > Pil tasarrufu → Kısıtlama yok',
  },
  {
    id: 'mi-lock',
    title: '3. Son Uygulamalarda Kilitleme',
    detail:
      'Açık uygulamalar ekranında İkimiz kartına basılı tutup Kilit ikonuna dokun',
  },
  {
    id: 'mi-display',
    title: '4. Kilit Ekranı ve Arka Plan Penceresi',
    detail:
      'Ayarlar > Uygulamalar > İkimiz > Diğer izinler → Kilit ekranında göster ve Arka planda açılır pencere açık',
  },
] as const;

const SAMSUNG_STEPS = [
  {
    id: 'sam-sleep',
    title: '1. Uyku Modu Engeli',
    detail:
      'Ayarlar > Pil > Arka plan kullanım sınırları > Hiçbir zaman uyku moduna alınmayan uygulamalar → İkimiz ekle',
  },
  {
    id: 'sam-unrestricted',
    title: '2. Pil Ayarı',
    detail: 'Uygulama Bilgisi > Pil → Kısıtlanmamış seçeneğini işaretle',
  },
] as const;

export function WidgetAndBatteryModal() {
  const {
    widgetModalOpen,
    closeWidgetModal,
    stepSource,
    geofencingActive,
    bgLiveLocationActive,
    pushReady,
    pushTokenRegistered,
    isNativeBuild,
    connectHealthConnect,
    toggleBackgroundGeofencing,
    toggleBackgroundLiveLocation,
    enablePushNotifications,
  } = useCouple();

  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});
  const brandLabel = Device.manufacturer || Device.brand || 'Android';

  const toggleStep = (id: string) => {
    setCheckedSteps((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <Modal
      visible={widgetModalOpen}
      transparent
      animationType="fade"
      onRequestClose={closeWidgetModal}
    >
      <View style={styles.backdrop}>
        <View style={styles.dialog}>
          {/* Üst Başlık */}
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <Text style={styles.title}>Pil sihirbazı ve arka plan ayarları</Text>
              <Text style={styles.subtitle}>
                Arka plan servisleri, widget ekleme ve cihaz pil ayarları
              </Text>
            </View>
            <Pressable
              onPress={closeWidgetModal}
              accessibilityLabel="Kapat"
              style={styles.closeBtn}
            >
              <X size={16} color={COLORS.textPrimary} strokeWidth={1.5} />
            </Pressable>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            <View style={styles.batteryWrap}>
              <View style={styles.nativeWidgetGuide}>
                <Text style={styles.nativeWidgetTitle}>
                  Android Ana Ekran Widget Ekleme
                </Text>
                <Text style={styles.nativeWidgetBody}>
                  Telefon ana ekranında boş bir yere basılı tut → Widget'lar (Xiaomi cihazlarda Android Widget'ları) → İkimiz (4×4 Düzen B Canlı Harita Kartı, 1×1 3D Duygu Emojisi, 2×2 Kompakt Durum veya 2×2 Ortak Not) seçip ekrana sürükle.
                </Text>
              </View>

              <View style={styles.deviceBanner}>
                <BatteryCharging
                  size={18}
                  color={COLORS.accent}
                  strokeWidth={1.5}
                />
                <View style={{ flex: 1 }}>
                  <Text style={styles.deviceTitle}>
                    Cihaz algılandı: {brandLabel}
                  </Text>
                  <Text style={styles.deviceSub}>
                    Arka plan adım ve kilit ekranı dürtmeleri için 1 kerelik pil
                    ayarlarını tamamla.
                  </Text>
                </View>
              </View>

              <Text style={styles.brandSectionTitle}>Arka plan servisleri</Text>
              <Pressable
                onPress={() => void connectHealthConnect()}
                style={[
                  styles.checkCard,
                  stepSource === 'health_connect' && styles.checkCardDone,
                ]}
              >
                <Activity
                  size={16}
                  color={
                    stepSource === 'health_connect'
                      ? COLORS.positive
                      : COLORS.accent
                  }
                  strokeWidth={1.5}
                />
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={styles.checkCardTitle}>
                    Health Connect adım senkronu
                  </Text>
                  <Text style={styles.checkCardDetail}>
                    {stepSource === 'health_connect'
                      ? `Bağlı · Samsung Health / Mi Fitness adımları 15 dk arayla eşitlenir (${formatSteps(0)} başlangıç)`
                      : isNativeBuild
                        ? 'Dokun ve Health Connect adım iznini bağla'
                        : 'EAS Preview APK kurulduğunda otomatik aktif olur'}
                  </Text>
                </View>
              </Pressable>

              <Pressable
                onPress={() => void toggleBackgroundLiveLocation()}
                style={[
                  styles.checkCard,
                  bgLiveLocationActive && styles.checkCardDone,
                ]}
              >
                <MapPin
                  size={16}
                  color={bgLiveLocationActive ? COLORS.positive : COLORS.accent}
                  strokeWidth={1.5}
                />
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={styles.checkCardTitle}>
                    Pil dostu 7/24 canlı konum ve widget harita
                  </Text>
                  <Text style={styles.checkCardDetail}>
                    {bgLiveLocationActive
                      ? 'Aktif · Hareket ettikçe (35 m+) harita ve widget arka planda yenilenir'
                      : isNativeBuild
                        ? 'Dokun ve arka plan canlı konum senkronunu başlat'
                        : 'EAS Preview APK kurulduğunda 7/24 pil dostu çalışır'}
                  </Text>
                </View>
              </Pressable>

              <Pressable
                onPress={() => void toggleBackgroundGeofencing()}
                style={[
                  styles.checkCard,
                  geofencingActive && styles.checkCardDone,
                ]}
              >
                <MapPin
                  size={16}
                  color={geofencingActive ? COLORS.positive : COLORS.accent}
                  strokeWidth={1.5}
                />
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={styles.checkCardTitle}>
                    Güvenli bölge oto-algılama
                  </Text>
                  <Text style={styles.checkCardDetail}>
                    {geofencingActive
                      ? 'Aktif · Yurt, Okul ve Kütüphane girişlerinde otomatik bildirir'
                      : isNativeBuild
                        ? 'Dokun ve arka plan jeo-çit algılamasını başlat'
                        : 'EAS Preview APK kurulduğunda 7/24 arka planda çalışır'}
                  </Text>
                </View>
              </Pressable>

              <Pressable
                onPress={() => void enablePushNotifications()}
                style={[styles.checkCard, pushReady && styles.checkCardDone]}
              >
                <Bell
                  size={16}
                  color={
                    pushReady && pushTokenRegistered
                      ? COLORS.positive
                      : COLORS.accent
                  }
                  strokeWidth={1.5}
                />
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={styles.checkCardTitle}>
                    Kilit ekranı bildirim kanalı
                  </Text>
                  <Text style={styles.checkCardDetail}>
                    {pushReady && pushTokenRegistered
                      ? 'Hazır · Kilit ekranı kanalı ve cihaz anahtarı kayıtlı'
                      : pushReady
                        ? 'İzin açık · Cihaz anahtarı eşitleniyor, dokunarak yenile'
                        : isNativeBuild
                          ? 'Dokun ve kilit ekranı bildirim iznini etkinleştir'
                          : 'EAS Preview APK kurulduğunda yüksek öncelikli FCM aktif olur'}
                  </Text>
                </View>
              </Pressable>

              <Text style={styles.brandSectionTitle}>
                Xiaomi (HyperOS / MIUI)
              </Text>
              {XIAOMI_STEPS.map((st) => {
                const done = !!checkedSteps[st.id];
                return (
                  <Pressable
                    key={st.id}
                    onPress={() => toggleStep(st.id)}
                    style={[styles.checkCard, done && styles.checkCardDone]}
                  >
                    {done ? (
                      <CheckSquare
                        size={18}
                        color={COLORS.positive}
                        strokeWidth={1.5}
                      />
                    ) : (
                      <Square
                        size={18}
                        color={COLORS.textMuted}
                        strokeWidth={1.5}
                      />
                    )}
                    <View style={{ flex: 1, gap: 2 }}>
                      <Text style={styles.checkCardTitle}>{st.title}</Text>
                      <Text style={styles.checkCardDetail}>{st.detail}</Text>
                    </View>
                  </Pressable>
                );
              })}

              <Text style={styles.brandSectionTitle}>Samsung (One UI)</Text>
              {SAMSUNG_STEPS.map((st) => {
                const done = !!checkedSteps[st.id];
                return (
                  <Pressable
                    key={st.id}
                    onPress={() => toggleStep(st.id)}
                    style={[styles.checkCard, done && styles.checkCardDone]}
                  >
                    {done ? (
                      <CheckSquare
                        size={18}
                        color={COLORS.positive}
                        strokeWidth={1.5}
                      />
                    ) : (
                      <Square
                        size={18}
                        color={COLORS.textMuted}
                        strokeWidth={1.5}
                      />
                    )}
                    <View style={{ flex: 1, gap: 2 }}>
                      <Text style={styles.checkCardTitle}>{st.title}</Text>
                      <Text style={styles.checkCardDetail}>{st.detail}</Text>
                    </View>
                  </Pressable>
                );
              })}

              <Pressable
                onPress={() => void Linking.openSettings()}
                style={styles.openSettingsBtn}
              >
                <Settings
                  size={15}
                  color={COLORS.onAccent}
                  strokeWidth={1.5}
                />
                <Text style={styles.openSettingsText}>
                  Telefon Uygulama Ayarlarını Aç
                </Text>
              </Pressable>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: COLORS.modalBackdrop,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 14,
  },
  dialog: {
    width: '100%',
    maxWidth: 420,
    maxHeight: '90%',
    backgroundColor: COLORS.bgCard,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    padding: 16,
    gap: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  headerLeft: {
    flex: 1,
  },
  title: {
    fontFamily: FONTS.sansMedium,
    fontSize: 16,
    color: COLORS.textPrimary,
  },
  subtitle: {
    fontFamily: FONTS.sansRegular,
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: COLORS.bgRaised,
    borderWidth: 1,
    borderColor: COLORS.hairlineStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    gap: 12,
    paddingBottom: 6,
  },
  nativeWidgetGuide: {
    backgroundColor: COLORS.honeySurface,
    borderWidth: 1,
    borderColor: 'rgba(201, 147, 46, 0.35)',
    borderRadius: 12,
    padding: 12,
    gap: 4,
  },
  nativeWidgetTitle: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 12,
    color: COLORS.honeyInk,
  },
  nativeWidgetBody: {
    fontFamily: FONTS.sansRegular,
    fontSize: 11,
    lineHeight: 16,
    color: COLORS.textPrimary,
  },
  batteryWrap: {
    gap: 10,
  },
  deviceBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.bgRaised,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    borderRadius: 12,
    padding: 12,
  },
  deviceTitle: {
    fontFamily: FONTS.sansMedium,
    fontSize: 13,
    color: COLORS.textPrimary,
  },
  deviceSub: {
    fontFamily: FONTS.sansRegular,
    fontSize: 11,
    lineHeight: 16,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  brandSectionTitle: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 12,
    color: COLORS.accent,
    marginTop: 4,
  },
  checkCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: COLORS.bgRaised,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    borderRadius: 10,
    padding: 12,
  },
  checkCardDone: {
    borderColor: COLORS.positive,
    backgroundColor: COLORS.positiveSoft,
  },
  checkCardTitle: {
    fontFamily: FONTS.sansMedium,
    fontSize: 12,
    color: COLORS.textPrimary,
  },
  checkCardDetail: {
    fontFamily: FONTS.sansRegular,
    fontSize: 11,
    lineHeight: 16,
    color: COLORS.textSecondary,
  },
  openSettingsBtn: {
    height: 44,
    borderRadius: 8,
    backgroundColor: COLORS.accent,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 4,
  },
  openSettingsText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 12,
    color: COLORS.onAccent,
  },
});
