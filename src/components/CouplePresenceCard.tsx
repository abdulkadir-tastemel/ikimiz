import {
  BookOpen,
  Coffee,
  Eye,
  Flame,
  Heart,
  MapPin,
  Moon,
  Music,
  Navigation,
  PencilLine,
  Shirt,
  Smartphone,
  Smile,
  Sparkles,
  Utensils,
} from 'lucide-react-native';
import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Svg, { Circle, G, Path } from 'react-native-svg';
import { useCouple } from '../context/CoupleContext';
import { COLORS, FONTS } from '../theme/tokens';
import {
  estimateDriveMinutes,
  formatDistance,
  formatSteps,
} from '../utils/geo';
import { AvatarSvg, CoupleHugSvg } from './AvatarSvg';
import { MoodEmoji3DSvg, getMoodEmojiMeta } from './MoodEmoji3D';

const MOODS = [
  { key: 'Seni düşünüp sırıtıyor', label: 'Seni düşünüp sırıtıyor', Icon: Smile },
  { key: 'Dudaklarını özledi', label: 'Dudaklarını özledi', Icon: Flame },
  { key: 'Sana sarılmak istiyor', label: 'Sana sarılmak istiyor', Icon: Heart },
  { key: 'Dersle bakışıyor, ders kazanıyor', label: 'Dersle bakışıyor, ders kazanıyor', Icon: BookOpen },
  { key: 'Reels batağına düştü', label: 'Reels batağına düştü', Icon: Smartphone },
  { key: 'Sana trip hazırlığında', label: 'Sana trip hazırlığında', Icon: Sparkles },
  { key: 'Dedikodu biriktiriyor', label: 'Dedikodu biriktiriyor', Icon: Eye },
  { key: 'Acıktı, yemek hayal ediyor', label: 'Acıktı, yemek hayal ediyor', Icon: Utensils },
  { key: 'Yatakta tavanı izliyor', label: 'Yatakta tavanı izliyor', Icon: Moon },
  { key: 'Kahveyle hayatta kalıyor', label: 'Kahveyle hayatta kalıyor', Icon: Coffee },
  { key: 'Üşengeçlik makamında', label: 'Üşengeçlik makamında', Icon: Moon },
  { key: 'Buluşma kıyafeti seçiyor', label: 'Buluşma kıyafeti seçiyor', Icon: Shirt },
  { key: 'Müzik dinleyip daldı', label: 'Müzik dinleyip daldı', Icon: Music },
  { key: 'Okulda sürünüyor', label: 'Okulda sürünüyor', Icon: MapPin },
  { key: 'Yolda koşturuyor', label: 'Yolda koşturuyor', Icon: Navigation },
  { key: 'Mışıl mışıl uyuyor', label: 'Mışıl mışıl uyuyor', Icon: Moon },
] as const;

export function CouplePresenceCard() {
  const {
    state,
    distKm,
    bothLocationsReady,
    isUnder100m,
    loveSignalTick,
    stepSensorStatus,
    stepSource,
    openAvatarModal,
    setMyActivity,
    refreshMyGpsLocation,
  } = useCouple();

  const [customStatusOpen, setCustomStatusOpen] = useState(false);
  const [customStatusText, setCustomStatusText] = useState('');

  const handleSaveCustomStatus = () => {
    const trimmed = customStatusText.trim().slice(0, 36);
    if (!trimmed) return;
    setMyActivity(trimmed);
    setCustomStatusText('');
    setCustomStatusOpen(false);
  };

  const myMoodMeta = getMoodEmojiMeta(state.me.moodEmoji ?? 'heart_eyes');
  const partnerMoodMeta = getMoodEmojiMeta(state.partner.moodEmoji ?? 'kiss_lips');

  const heartScale = useRef(new Animated.Value(1)).current;
  const rippleScale = useRef(new Animated.Value(0.95)).current;
  const rippleOpacity = useRef(new Animated.Value(0)).current;
  const glideAnim = useRef(new Animated.Value(0)).current;

  const riseHeart1 = useRef(new Animated.Value(0)).current;
  const riseHeart2 = useRef(new Animated.Value(0)).current;
  const riseHeart3 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(glideAnim, {
      toValue: isUnder100m ? 4 : 0,
      duration: 280,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [isUnder100m, glideAnim]);

  useEffect(() => {
    if (!isUnder100m) {
      riseHeart1.stopAnimation();
      riseHeart2.stopAnimation();
      riseHeart3.stopAnimation();
      riseHeart1.setValue(0);
      riseHeart2.setValue(0);
      riseHeart3.setValue(0);
      return;
    }

    const startLoop = (anim: Animated.Value, duration: number) => {
      anim.setValue(0);
      const loop = Animated.loop(
        Animated.timing(anim, {
          toValue: 1,
          duration,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        })
      );
      loop.start();
      return loop;
    };

    const loops: Animated.CompositeAnimation[] = [];
    const timers: Array<ReturnType<typeof setTimeout>> = [];

    timers.push(
      setTimeout(() => {
        loops.push(startLoop(riseHeart1, 2100));
      }, 0)
    );
    timers.push(
      setTimeout(() => {
        loops.push(startLoop(riseHeart2, 2300));
      }, 650)
    );
    timers.push(
      setTimeout(() => {
        loops.push(startLoop(riseHeart3, 2500));
      }, 1300)
    );

    return () => {
      timers.forEach((t) => clearTimeout(t));
      loops.forEach((l) => l.stop());
    };
  }, [isUnder100m, riseHeart1, riseHeart2, riseHeart3]);

  useEffect(() => {
    if (loveSignalTick === 0) return;

    heartScale.setValue(1);
    rippleScale.setValue(0.95);
    rippleOpacity.setValue(0.75);

    Animated.parallel([
      Animated.sequence([
        Animated.timing(heartScale, {
          toValue: 1.24,
          duration: 120,
          useNativeDriver: true,
        }),
        Animated.timing(heartScale, {
          toValue: 0.95,
          duration: 110,
          useNativeDriver: true,
        }),
        Animated.timing(heartScale, {
          toValue: 1.14,
          duration: 110,
          useNativeDriver: true,
        }),
        Animated.timing(heartScale, {
          toValue: 1,
          duration: 120,
          useNativeDriver: true,
        }),
      ]),
      Animated.timing(rippleScale, {
        toValue: 1.32,
        duration: 540,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(rippleOpacity, {
        toValue: 0,
        duration: 540,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, [loveSignalTick, heartScale, rippleOpacity, rippleScale]);

  const shortDist = bothLocationsReady
    ? formatDistance(distKm)
    : 'Konum bekleniyor';
  const driveMins = estimateDriveMinutes(distKm);
  const statusHint = !bothLocationsReady
    ? state.me.hasRealGps
      ? `${state.partner.name}'in GPS bekleniyor`
      : 'GPS bekleniyor · Dokun'
    : isUnder100m
      ? 'Yan yanasınız'
      : `Araçla ~${driveMins} dk`;
  const curveD = isUnder100m
    ? 'M 6 16 Q 36 14, 64 16 T 122 16'
    : 'M 6 16 Q 36 8, 64 16 T 122 16';

  const malePerson = state.me.gender === 'female' ? state.partner : state.me;
  const femalePerson = state.me.gender === 'female' ? state.me : state.partner;

  const renderRisingHeart = (
    driver: Animated.Value,
    color: string,
    size: number,
    offsetX: number
  ) => {
    const translateY = driver.interpolate({
      inputRange: [0, 1],
      outputRange: [8, -22],
    });
    const scale = driver.interpolate({
      inputRange: [0, 0.35, 1],
      outputRange: [0.55, 1.05, 0.85],
    });
    const opacity = driver.interpolate({
      inputRange: [0, 0.2, 0.8, 1],
      outputRange: [0, 0.96, 0.72, 0],
    });

    return (
      <Animated.View
        pointerEvents="none"
        style={[
          styles.risingHeartItem,
          {
            transform: [{ translateX: offsetX }, { translateY }, { scale }],
            opacity,
          },
        ]}
      >
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path
            d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"
            fill={color}
          />
        </Svg>
      </Animated.View>
    );
  };

  return (
    <View style={styles.card}>
      {isUnder100m ? (
        <View style={styles.reunionSection}>
          <View style={styles.reunionHugStage}>
            <View pointerEvents="none" style={styles.risingHeartsLayer}>
              {renderRisingHeart(riseHeart1, COLORS.accent, 16, 0)}
              {renderRisingHeart(riseHeart2, COLORS.honeyMark, 13, -18)}
              {renderRisingHeart(riseHeart3, COLORS.accent, 13, 18)}
            </View>

            <Pressable
              onPress={() => openAvatarModal('me')}
              accessibilityLabel="Buluşma avatarını düzenle"
              style={styles.reunionHugFrame}
            >
              <CoupleHugSvg
                male={malePerson}
                female={femalePerson}
                width={138}
                height={92}
              />
            </Pressable>

            <Pressable
              onPress={() =>
                void refreshMyGpsLocation({ requestPermission: true, silent: false })
              }
              style={styles.reunionPill}
            >
              <Text style={styles.reunionPillText}>
                {shortDist} · Yan yanasınız
              </Text>
            </Pressable>
          </View>

          <View style={styles.reunionNamesRow}>
            <Pressable
              onPress={() => openAvatarModal('me')}
              style={styles.reunionPersonCol}
            >
              <View style={styles.reunionNameLine}>
                <View
                  style={[
                    styles.reunionStatusDot,
                    { backgroundColor: COLORS.positive },
                  ]}
                />
                <Text style={styles.personName} numberOfLines={1}>
                  {state.me.name}
                </Text>
              </View>
              <Text style={styles.stepsText}>
                {formatSteps(state.me.steps)} adım
              </Text>
              <Text style={styles.myActivityText} numberOfLines={1}>
                {state.me.activity}
              </Text>
            </Pressable>

            <Pressable
              onPress={() => openAvatarModal('partner')}
              style={styles.reunionPersonCol}
            >
              <View style={styles.reunionNameLine}>
                <View
                  style={[
                    styles.reunionStatusDot,
                    { backgroundColor: COLORS.honeyMark },
                  ]}
                />
                <Text style={styles.personName} numberOfLines={1}>
                  {state.partner.name}
                </Text>
              </View>
              <Text style={styles.stepsText}>
                {formatSteps(state.partner.steps)} adım
              </Text>
              <Text style={styles.partnerActivityText} numberOfLines={1}>
                {state.partner.activity}
              </Text>
            </Pressable>
          </View>
        </View>
      ) : (
        <View style={styles.topRow}>
          {/* Ben */}
          <View style={styles.personCol}>
            <Animated.View style={{ transform: [{ translateX: glideAnim }] }}>
              <Pressable
                onPress={() => openAvatarModal('me')}
                accessibilityLabel="Senin avatarını düzenle"
                style={styles.avatarBox}
              >
                <View style={styles.avatarClip}>
                  <AvatarSvg person={state.me} size={56} />
                </View>
                <View style={styles.moodBadgeLeft}>
                  <MoodEmoji3DSvg id={myMoodMeta.id} size={28} />
                </View>
                <View
                  style={[
                    styles.presenceDot,
                    { backgroundColor: COLORS.positive },
                  ]}
                />
              </Pressable>
            </Animated.View>
            <Text style={styles.personName} numberOfLines={1}>
              {state.me.name}
            </Text>
            <Text style={styles.stepsText}>
              {formatSteps(state.me.steps)} adım
            </Text>
            <Text style={styles.myActivityText} numberOfLines={2}>
              {state.me.activity}
            </Text>
          </View>

          {/* Orta Kavuşma İpi */}
          <Pressable
            onPress={() =>
              void refreshMyGpsLocation({ requestPermission: true, silent: false })
            }
            style={styles.centerThreadCol}
          >
            <Text
              style={[
                styles.distanceValue,
                !bothLocationsReady && {
                  fontSize: 12,
                  color: COLORS.textSecondary,
                },
              ]}
              numberOfLines={1}
            >
              {shortDist}
            </Text>

            <View style={styles.threadWrap}>
              <Svg width="100%" height={32} viewBox="0 0 128 32">
                <Path
                  d={curveD}
                  fill="none"
                  stroke={COLORS.threadDashed}
                  strokeWidth={1.5}
                  strokeDasharray="4 4"
                />
                <Circle cx={6} cy={16} r={2.2} fill={COLORS.accent} />
                <Circle cx={122} cy={16} r={2.2} fill={COLORS.honeyMark} />
                <G transform="translate(64, 16)">
                  <Circle cx={0} cy={0} r={9} fill={COLORS.bgCard} />
                </G>
              </Svg>
              <Animated.View
                pointerEvents="none"
                style={[
                  styles.threadHeartOverlay,
                  { transform: [{ scale: heartScale }] },
                ]}
              >
                <Svg width={14} height={14} viewBox="-7 -7 14 14">
                  <Path
                    d="M 0 -2.2 C 0 -5.2, -5.5 -5.2, -5.5 -1.4 C -5.5 2, 0 4.8, 0 6.5 C 0 4.8, 5.5 2, 5.5 -1.4 C 5.5 -5.2, 0 -5.2, 0 -2.2 Z"
                    fill={COLORS.honeySurface}
                    stroke={COLORS.accent}
                    strokeWidth={1.5}
                    strokeLinejoin="round"
                  />
                </Svg>
              </Animated.View>
            </View>

            <Text style={styles.etaText} numberOfLines={2}>
              {statusHint}
            </Text>
          </Pressable>

          {/* Partner */}
          <View style={styles.personCol}>
            <Animated.View
              style={{
                transform: [{ translateX: Animated.multiply(glideAnim, -1) }],
              }}
            >
              <Pressable
                onPress={() => openAvatarModal('partner')}
                accessibilityLabel="Partner avatarını düzenle"
                style={styles.avatarBox}
              >
                <View style={styles.avatarClip}>
                  <AvatarSvg person={state.partner} size={56} />
                </View>
                <View style={styles.moodBadgeRight}>
                  <MoodEmoji3DSvg id={partnerMoodMeta.id} size={28} />
                </View>
                <Animated.View
                  pointerEvents="none"
                  style={[
                    styles.rippleRing,
                    {
                      opacity: rippleOpacity,
                      transform: [{ scale: rippleScale }],
                    },
                  ]}
                />
                <View
                  style={[
                    styles.presenceDot,
                    { backgroundColor: COLORS.honeyMark },
                  ]}
                />
              </Pressable>
            </Animated.View>
            <Text style={styles.personName} numberOfLines={1}>
              {state.partner.name}
            </Text>
            <Text style={styles.stepsText}>
              {formatSteps(state.partner.steps)} adım
            </Text>
            <Text style={styles.partnerActivityText} numberOfLines={2}>
              {state.partner.activity}
            </Text>
            <View style={styles.partnerMoodPill}>
              <Text style={styles.partnerMoodPillText} numberOfLines={1}>
                {partnerMoodMeta.label}
              </Text>
            </View>
          </View>
        </View>
      )}

      {/* Hızlı Durum */}
      <View style={styles.activityFooter}>
        <View style={styles.activityHeader}>
          <Text style={styles.activityPrompt}>
            {stepSource === 'health_connect'
              ? 'Şu an ne yapıyorsun? · Health Connect aktif'
              : stepSensorStatus === 'live'
                ? 'Şu an ne yapıyorsun? · Sensör aktif'
                : 'Şu an ne yapıyorsun?'}
          </Text>
          <Pressable
            onPress={() => setCustomStatusOpen((prev) => !prev)}
            style={styles.customStatusToggle}
          >
            <PencilLine size={13} color={COLORS.accent} strokeWidth={1.6} />
            <Text style={styles.customStatusToggleText}>
              {customStatusOpen ? 'Kapat' : 'Kendin yaz'}
            </Text>
          </Pressable>
        </View>

        {customStatusOpen && (
          <View style={styles.customInputRow}>
            <TextInput
              value={customStatusText}
              onChangeText={setCustomStatusText}
              maxLength={36}
              placeholder="Komik bir durum yaz..."
              placeholderTextColor={COLORS.textMuted}
              style={styles.customStatusInput}
              onSubmitEditing={handleSaveCustomStatus}
            />
            <Pressable
              onPress={handleSaveCustomStatus}
              style={({ pressed }) => [
                styles.customSaveBtn,
                pressed && styles.pressedScale,
              ]}
            >
              <Text style={styles.customSaveBtnText}>Kaydet</Text>
            </Pressable>
          </View>
        )}

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.moodStrip}
        >
          {MOODS.map(({ key, label, Icon }) => {
            const active = state.me.activity === key;
            return (
              <Pressable
                key={key}
                onPress={() => setMyActivity(key)}
                style={({ pressed }) => [
                  styles.moodChip,
                  active ? styles.moodChipActive : styles.moodChipIdle,
                  pressed && styles.pressedScale,
                ]}
              >
                <Icon
                  size={15}
                  color={active ? COLORS.textPrimary : COLORS.textSecondary}
                  strokeWidth={1.5}
                />
                <Text
                  style={[
                    styles.moodChipText,
                    { color: active ? COLORS.textPrimary : COLORS.textSecondary },
                  ]}
                >
                  {label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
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
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  reunionSection: {
    alignItems: 'center',
    gap: 12,
  },
  reunionHugStage: {
    width: '100%',
    alignItems: 'center',
    paddingTop: 18,
    gap: 8,
  },
  risingHeartsLayer: {
    position: 'absolute',
    top: 2,
    left: 0,
    right: 0,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 4,
  },
  risingHeartItem: {
    position: 'absolute',
  },
  reunionHugFrame: {
    width: 146,
    height: 94,
    borderRadius: 14,
    backgroundColor: COLORS.bgRaised,
    borderWidth: 1,
    borderColor: 'rgba(43, 84, 138, 0.24)',
    alignItems: 'center',
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  reunionPill: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: COLORS.honeySurface,
    borderWidth: 1,
    borderColor: 'rgba(201, 147, 46, 0.35)',
  },
  reunionPillText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 12,
    color: COLORS.honeyInk,
  },
  reunionNamesRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-around',
    gap: 12,
    paddingTop: 2,
  },
  reunionPersonCol: {
    flex: 1,
    alignItems: 'center',
  },
  reunionNameLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  reunionStatusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    marginTop: 8,
  },
  personCol: {
    width: 102,
    alignItems: 'center',
  },
  avatarBox: {
    width: 58,
    height: 58,
    borderRadius: 12,
    backgroundColor: COLORS.bgRaised,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'visible',
  },
  avatarClip: {
    width: 56,
    height: 56,
    borderRadius: 11,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  rippleRing: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: COLORS.accent,
  },
  presenceDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    position: 'absolute',
    bottom: -2,
    right: -2,
    borderWidth: 2,
    borderColor: COLORS.bgCard,
  },
  personName: {
    fontFamily: FONTS.sansMedium,
    fontSize: 14,
    color: COLORS.textPrimary,
    marginTop: 8,
  },
  stepsText: {
    fontFamily: FONTS.monoRegular,
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  myActivityText: {
    fontFamily: FONTS.sansRegular,
    fontSize: 12,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginTop: 4,
  },
  partnerActivityText: {
    fontFamily: FONTS.sansRegular,
    fontSize: 12,
    color: COLORS.accent,
    textAlign: 'center',
    marginTop: 4,
  },
  centerThreadCol: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 8,
    paddingHorizontal: 4,
  },
  distanceValue: {
    fontFamily: FONTS.monoMedium,
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  threadWrap: {
    width: '100%',
    height: 32,
    marginVertical: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  threadHeartOverlay: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  etaText: {
    fontFamily: FONTS.sansRegular,
    fontSize: 12,
    color: COLORS.textMuted,
    textAlign: 'center',
  },
  activityFooter: {
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.hairline,
    gap: 12,
  },
  activityHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  activityPrompt: {
    fontFamily: FONTS.sansRegular,
    fontSize: 12,
    color: COLORS.textMuted,
  },
  moodStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingBottom: 2,
  },
  moodChip: {
    height: 32,
    paddingHorizontal: 12,
    borderRadius: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  moodChipActive: {
    backgroundColor: COLORS.bgRaised,
    borderWidth: 1,
    borderColor: COLORS.accent,
  },
  moodChipIdle: {
    backgroundColor: COLORS.bgDeep,
    borderWidth: 1,
    borderColor: COLORS.hairline,
  },
  moodChipText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 12,
  },
  moodBadgeLeft: {
    position: 'absolute',
    top: -11,
    left: -12,
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 5,
  },
  moodBadgeRight: {
    position: 'absolute',
    top: -11,
    right: -12,
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 5,
  },
  partnerMoodPill: {
    marginTop: 4,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 999,
    backgroundColor: COLORS.honeySurface,
    borderWidth: 1,
    borderColor: COLORS.honeyBorder,
    maxWidth: 100,
  },
  partnerMoodPillText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 10,
    color: COLORS.honeyInk,
  },
  customStatusToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: COLORS.bgRaised,
    borderWidth: 1,
    borderColor: COLORS.hairlineStrong,
  },
  customStatusToggleText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 11,
    color: COLORS.accent,
  },
  customInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  customStatusInput: {
    flex: 1,
    height: 36,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: COLORS.bgRaised,
    borderWidth: 1,
    borderColor: COLORS.hairlineStrong,
    fontFamily: FONTS.sansRegular,
    fontSize: 13,
    color: COLORS.textPrimary,
  },
  customSaveBtn: {
    height: 36,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  customSaveBtnText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 12,
    color: COLORS.onAccent,
  },
  pressedScale: {
    transform: [{ scale: 0.97 }],
  },
});
