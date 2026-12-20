import * as Location from 'expo-location';
import {
  Coffee,
  LocateFixed,
  Maximize2,
  Navigation,
  Radar,
  ShieldCheck,
  X,
} from 'lucide-react-native';
import React, { useEffect, useRef, useState } from 'react';
import {
  Dimensions,
  Linking,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FreeLeafletMap, type MapFocusMode } from '../components/FreeLeafletMap';
import { useCouple } from '../context/CoupleContext';
import { COLORS, FONTS } from '../theme/tokens';
import type { GeofenceLabel } from '../types/app';
import {
  formatDistance,
  getGoogleMapsDirectionsUrl,
  getGoogleMapsMidpointUrl,
} from '../utils/geo';

const GEOFENCE_ZONES: GeofenceLabel[] = ['Yurt', 'Okul', 'Kütüphane'];

export function HaritaScreen({
  onScrollLockChange,
}: {
  onScrollLockChange?: (locked: boolean) => void;
}) {
  const {
    state,
    distKm,
    bothHaveRealGps,
    bothLocationsReady,
    isUnder100m,
    toggleTravelMode,
    updateMyCoords,
    refreshMyGpsLocation,
    saveGeofenceHere,
    geofencingActive,
    toggleBackgroundGeofencing,
  } = useCouple();

  const insets = useSafeAreaInsets();
  const watchSubRef = useRef<Location.LocationSubscription | null>(null);
  const [mapFocus, setMapFocus] = useState<MapFocusMode>('both');
  const [focusTick, setFocusTick] = useState(0);
  const [fullScreenMapOpen, setFullScreenMapOpen] = useState(false);

  useEffect(() => {
    let active = true;
    void refreshMyGpsLocation({ requestPermission: true, silent: true }).then(
      (ok) => {
        if (active && ok) {
          setMapFocus(bothLocationsReady ? 'both' : 'me');
          setFocusTick((t) => t + 1);
        }
      }
    );

    return () => {
      active = false;
      watchSubRef.current?.remove();
      watchSubRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleUseRealGps = async () => {
    const ok = await refreshMyGpsLocation({
      requestPermission: true,
      silent: false,
    });
    if (ok) {
      setMapFocus(state.partner.hasRealGps ? 'both' : 'me');
      setFocusTick((t) => t + 1);
    }
  };

  const handleToggleTravelRadar = async () => {
    if (state.isTravelingToPartner) {
      watchSubRef.current?.remove();
      watchSubRef.current = null;
      toggleTravelMode(false);
      return;
    }

    toggleTravelMode(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        watchSubRef.current?.remove();
        watchSubRef.current = await Location.watchPositionAsync(
          {
            accuracy: Location.Accuracy.High,
            distanceInterval: 10,
          },
          (loc) => {
            updateMyCoords(loc.coords.latitude, loc.coords.longitude, true);
          }
        );
      }
    } catch {
      // GPS kapalıysa simülasyon kaydırıcısı aktif kalır
    }
  };

  const openGoogleDirections = () => {
    const url = getGoogleMapsDirectionsUrl(
      state.me.lat,
      state.me.lng,
      state.partner.lat,
      state.partner.lng
    );
    void Linking.openURL(url);
  };

  const openGoogleMidpoint = () => {
    const url = getGoogleMapsMidpointUrl(
      state.me.lat,
      state.me.lng,
      state.partner.lat,
      state.partner.lng
    );
    void Linking.openURL(url);
  };

  const shortDist = bothLocationsReady
    ? formatDistance(distKm)
    : 'Konum bekleniyor';
  const pct = state.reunionProximityPct;
  const showPartnerOnMap = Boolean(state.partner.hasRealGps);
  const fullMapHeight = Math.max(
    360,
    Dimensions.get('window').height - insets.top - insets.bottom - 148
  );

  const gpsSummary = bothHaveRealGps
    ? `İkinizin canlı GPS konumu açık · ${shortDist}`
    : state.me.hasRealGps
      ? `Senin GPS aktif · ${state.partner.name}'in konumu bekleniyor`
      : 'Konum izni için sağ üstteki GPS tuşuna dokun';

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <View style={styles.headerRow}>
          <View style={styles.titleCol}>
            <Text style={styles.cardTitle}>Canlı konum ve kavuşma</Text>
            <Text style={styles.cardDesc}>{gpsSummary}</Text>
          </View>
          <View style={styles.headerActions}>
            <Pressable
              onPress={() => {
                setMapFocus((prev) => (prev === 'me' ? 'both' : 'me'));
                setFocusTick((t) => t + 1);
              }}
              style={({ pressed }) => [
                styles.focusBtn,
                mapFocus === 'me' && styles.focusBtnActive,
                pressed && styles.pressedScale,
              ]}
            >
              <Text
                style={[
                  styles.focusBtnText,
                  mapFocus === 'me' && styles.focusBtnTextActive,
                ]}
              >
                {mapFocus === 'me' ? 'Ben' : 'İkimiz'}
              </Text>
            </Pressable>
            <Pressable
              onPress={() => void handleUseRealGps()}
              style={({ pressed }) => [
                styles.gpsBtn,
                pressed && styles.pressedScale,
              ]}
            >
              <LocateFixed
                size={15}
                color={COLORS.textPrimary}
                strokeWidth={1.5}
              />
              <Text style={styles.gpsBtnText}>GPS</Text>
            </Pressable>
            <Pressable
              onPress={() => setFullScreenMapOpen(true)}
              accessibilityLabel="Tam ekran haritayı aç"
              style={({ pressed }) => [
                styles.iconSquareBtn,
                pressed && styles.pressedScale,
              ]}
            >
              <Maximize2
                size={15}
                color={COLORS.textPrimary}
                strokeWidth={1.5}
              />
            </Pressable>
          </View>
        </View>

        {/* Modül 1: "Yanına Geliyorum" Kavuşma Radarı */}
        <Pressable
          onPress={handleToggleTravelRadar}
          style={({ pressed }) => [
            styles.travelBanner,
            state.isTravelingToPartner && styles.travelBannerActive,
            pressed && styles.pressedScale,
          ]}
        >
          <Radar
            size={16}
            color={
              state.isTravelingToPartner ? COLORS.onAccent : COLORS.accent
            }
            strokeWidth={1.5}
          />
          <View style={{ flex: 1 }}>
            <Text
              style={[
                styles.travelTitle,
                {
                  color: state.isTravelingToPartner
                    ? COLORS.onAccent
                    : COLORS.textPrimary,
                },
              ]}
            >
              {state.isTravelingToPartner
                ? 'Kavuşma Radarı Aktif · Yoldasın'
                : '"Yanına Geliyorum" Modunu Başlat'}
            </Text>
            <Text
              style={[
                styles.travelSub,
                {
                  color: state.isTravelingToPartner
                    ? COLORS.honeySurface
                    : COLORS.textSecondary,
                },
              ]}
            >
              {state.isTravelingToPartner
                ? `Kalan mesafe ${shortDist} · Widget'ta "Yolda" görünür`
                : 'Canlı GPS yaklaşmasını ve widget kavuşma modunu açar'}
            </Text>
          </View>
        </Pressable>

        {/* Gömülü Çevrimdışı Motorlu Leaflet Harita */}
        <FreeLeafletMap
          me={state.me}
          partner={state.partner}
          isUnder100m={isUnder100m}
          showPartner={showPartnerOnMap}
          focusMode={mapFocus}
          focusTick={focusTick}
          height={280}
          onInteractionChange={onScrollLockChange}
        />

        {/* Canlı GPS Mesafe ve Kapsül Kilidi Durumu */}
        <View style={styles.simPanel}>
          <View style={styles.simTopRow}>
            <Text style={styles.simLabel}>Mesafe ve kapsül kilidi</Text>
            <Text style={styles.simBadge}>
              {!bothLocationsReady
                ? 'Konum bekleniyor'
                : isUnder100m
                  ? `${shortDist} · Buluştunuz`
                  : `${shortDist} kaldı`}
            </Text>
          </View>

          <View style={styles.progressBox}>
            <View
              style={[
                styles.progressFill,
                { width: `${Math.max(4, bothLocationsReady ? pct : 6)}%` },
              ]}
            />
            <Text style={styles.progressLeft}>
              {bothLocationsReady
                ? `Yaklaşma: %${pct}`
                : 'İki telefonun GPS verisi bekleniyor'}
            </Text>
            <Text style={styles.progressRight}>
              {isUnder100m
                ? 'Zaman kapsülü açıldı'
                : '100 m altında kapsül açılır'}
            </Text>
          </View>
        </View>

        {/* Güvenli Varış Bölgeleri (Geofencing) */}
        <View style={styles.geoSection}>
          <View style={styles.geoHeader}>
            <View style={styles.geoHeaderLeft}>
              <ShieldCheck size={16} color={COLORS.positive} strokeWidth={1.5} />
              <Text style={styles.geoTitle}>
                Güvenli varış bölgeleri (dokunarak konumunu kaydet)
              </Text>
            </View>
            <Pressable
              onPress={() => void toggleBackgroundGeofencing()}
              style={({ pressed }) => [
                styles.geoAutoBtn,
                geofencingActive && styles.geoAutoBtnActive,
                pressed && styles.pressedScale,
              ]}
            >
              <Text
                style={[
                  styles.geoAutoBtnText,
                  geofencingActive && styles.geoAutoBtnTextActive,
                ]}
              >
                {geofencingActive ? 'Oto açık' : 'Oto-algılama'}
              </Text>
            </Pressable>
          </View>
          <View style={styles.geoRow}>
            {GEOFENCE_ZONES.map((zone) => (
              <Pressable
                key={zone}
                onPress={() => saveGeofenceHere(zone)}
                style={({ pressed }) => [
                  styles.geoChip,
                  pressed && styles.pressedScale,
                ]}
              >
                <Text style={styles.geoChipText}>{zone}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Ücretsiz Google Haritalar Deep Link Butonları */}
        <View style={styles.linkGrid}>
          <Pressable
            onPress={openGoogleDirections}
            style={({ pressed }) => [
              styles.dirBtn,
              pressed && styles.pressedScale,
            ]}
          >
            <Navigation size={15} color={COLORS.onAccent} strokeWidth={1.5} />
            <Text style={styles.dirBtnText}>Yol tarifi al</Text>
          </Pressable>

          <Pressable
            onPress={openGoogleMidpoint}
            style={({ pressed }) => [
              styles.midBtn,
              pressed && styles.pressedScale,
            ]}
          >
            <Coffee size={15} color={COLORS.textPrimary} strokeWidth={1.5} />
            <Text style={styles.midBtnText}>Orta noktada buluş</Text>
          </Pressable>
        </View>
      </View>

      {/* Tam Ekran Harita Modalı */}
      <Modal
        visible={fullScreenMapOpen}
        animationType="slide"
        onRequestClose={() => setFullScreenMapOpen(false)}
      >
        <View
          style={[
            styles.fsRoot,
            { paddingTop: insets.top + 12, paddingBottom: insets.bottom + 12 },
          ]}
        >
          <View style={styles.fsHeader}>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardTitle}>Canlı harita</Text>
              <Text style={styles.cardDesc}>{gpsSummary}</Text>
            </View>
            <Pressable
              onPress={() => {
                setMapFocus((prev) => (prev === 'me' ? 'both' : 'me'));
                setFocusTick((t) => t + 1);
              }}
              style={[
                styles.focusBtn,
                mapFocus === 'me' && styles.focusBtnActive,
              ]}
            >
              <Text
                style={[
                  styles.focusBtnText,
                  mapFocus === 'me' && styles.focusBtnTextActive,
                ]}
              >
                {mapFocus === 'me' ? 'Ben' : 'İkimiz'}
              </Text>
            </Pressable>
            <Pressable
              onPress={() => void handleUseRealGps()}
              style={styles.gpsBtn}
            >
              <LocateFixed
                size={15}
                color={COLORS.textPrimary}
                strokeWidth={1.5}
              />
              <Text style={styles.gpsBtnText}>GPS</Text>
            </Pressable>
            <Pressable
              onPress={() => setFullScreenMapOpen(false)}
              accessibilityLabel="Tam ekran haritayı kapat"
              style={styles.iconSquareBtn}
            >
              <X size={16} color={COLORS.textPrimary} strokeWidth={1.5} />
            </Pressable>
          </View>

          <View style={styles.fsMapWrap}>
            <FreeLeafletMap
              me={state.me}
              partner={state.partner}
              isUnder100m={isUnder100m}
              showPartner={showPartnerOnMap}
              focusMode={mapFocus}
              focusTick={focusTick}
              height={fullMapHeight}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 16,
  },
  card: {
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    borderRadius: 16,
    padding: 20,
    gap: 16,
    shadowColor: '#182538',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
  },
  titleCol: {
    flex: 1,
    gap: 4,
  },
  cardTitle: {
    fontFamily: FONTS.sansMedium,
    fontSize: 16,
    color: COLORS.textPrimary,
  },
  cardDesc: {
    fontFamily: FONTS.sansRegular,
    fontSize: 12,
    lineHeight: 18,
    color: COLORS.textSecondary,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  focusBtn: {
    height: 32,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: COLORS.bgRaised,
    borderWidth: 1,
    borderColor: COLORS.hairlineStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  focusBtnActive: {
    backgroundColor: COLORS.accentSoft,
    borderColor: COLORS.accent,
  },
  focusBtnText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  focusBtnTextActive: {
    color: COLORS.accent,
  },
  gpsBtn: {
    height: 32,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: COLORS.bgRaised,
    borderWidth: 1,
    borderColor: COLORS.hairlineStrong,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  gpsBtnText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 12,
    color: COLORS.textPrimary,
  },
  iconSquareBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: COLORS.bgRaised,
    borderWidth: 1,
    borderColor: COLORS.hairlineStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  travelBanner: {
    borderRadius: 12,
    padding: 12,
    backgroundColor: COLORS.bgRaised,
    borderWidth: 1,
    borderColor: COLORS.hairlineStrong,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  travelBannerActive: {
    backgroundColor: COLORS.accent,
    borderColor: COLORS.accentHover,
  },
  travelTitle: {
    fontFamily: FONTS.sansMedium,
    fontSize: 13,
  },
  travelSub: {
    fontFamily: FONTS.sansRegular,
    fontSize: 11,
    marginTop: 2,
  },
  simPanel: {
    backgroundColor: COLORS.bgRaised,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    borderRadius: 12,
    padding: 16,
    gap: 12,
  },
  simTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  simLabel: {
    fontFamily: FONTS.sansMedium,
    fontSize: 12,
    color: COLORS.textPrimary,
  },
  simBadge: {
    fontFamily: FONTS.monoRegular,
    fontSize: 12,
    color: COLORS.accent,
  },
  progressBox: {
    height: 40,
    borderRadius: 8,
    backgroundColor: COLORS.bgDeep,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  progressFill: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: COLORS.accentSoft,
  },
  progressLeft: {
    fontFamily: FONTS.monoRegular,
    fontSize: 12,
    color: COLORS.textPrimary,
  },
  progressRight: {
    fontFamily: FONTS.sansRegular,
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  geoSection: {
    gap: 8,
  },
  geoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  geoHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  geoTitle: {
    fontFamily: FONTS.sansRegular,
    fontSize: 11,
    color: COLORS.textMuted,
    flexShrink: 1,
  },
  geoAutoBtn: {
    height: 28,
    paddingHorizontal: 8,
    borderRadius: 8,
    backgroundColor: COLORS.bgRaised,
    borderWidth: 1,
    borderColor: COLORS.hairlineStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  geoAutoBtnActive: {
    backgroundColor: COLORS.positiveSoft,
    borderColor: COLORS.positive,
  },
  geoAutoBtnText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  geoAutoBtnTextActive: {
    color: COLORS.positive,
  },
  geoRow: {
    flexDirection: 'row',
    gap: 8,
  },
  geoChip: {
    flex: 1,
    height: 34,
    borderRadius: 8,
    backgroundColor: COLORS.bgRaised,
    borderWidth: 1,
    borderColor: COLORS.hairlineStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  geoChipText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 12,
    color: COLORS.textPrimary,
  },
  linkGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  dirBtn: {
    flex: 1,
    height: 44,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: COLORS.accent,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  dirBtnText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 12,
    color: COLORS.onAccent,
  },
  midBtn: {
    flex: 1,
    height: 44,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: COLORS.bgRaised,
    borderWidth: 1,
    borderColor: COLORS.hairlineStrong,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  midBtnText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 12,
    color: COLORS.textPrimary,
  },
  fsRoot: {
    flex: 1,
    backgroundColor: COLORS.bgPage,
    paddingHorizontal: 14,
    gap: 12,
  },
  fsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    borderRadius: 12,
    padding: 12,
  },
  fsMapWrap: {
    flex: 1,
  },
  pressedScale: {
    transform: [{ scale: 0.98 }],
  },
});
