import * as Haptics from 'expo-haptics';
import { Check, Clock, Heart } from 'lucide-react-native';
import React, { useMemo, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import {
  MOOD_EMOJIS_3D,
  MoodEmoji3DSvg,
  getMoodEmojiMeta,
} from '../components/MoodEmoji3D';
import { useCouple } from '../context/CoupleContext';
import { COLORS, FONTS } from '../theme/tokens';
import type { MoodEmojiId } from '../types/app';

const EASE_OUT = Easing.bezier(0.22, 1, 0.36, 1);

const FLOATING_PARTICLES = [
  { dx: -14, delay: 0, fill: COLORS.accent },
  { dx: 0, delay: 60, fill: COLORS.honeyMark },
  { dx: 14, delay: 120, fill: COLORS.accent },
] as const;

type MoodFilter = 'all' | 'passion' | 'daily';

export function BizScreen() {
  const { state, tapDailyHeart, setMyMoodEmoji } = useCouple();
  const [moodFilter, setMoodFilter] = useState<MoodFilter>('all');

  const heartScale = useRef(new Animated.Value(1)).current;
  const contourScale = useRef(new Animated.Value(0.7)).current;
  const contourOpacity = useRef(new Animated.Value(0)).current;
  const emojiPopScale = useRef(new Animated.Value(1)).current;

  const p1Progress = useRef(new Animated.Value(0)).current;
  const p2Progress = useRef(new Animated.Value(0)).current;
  const p3Progress = useRef(new Animated.Value(0)).current;
  const particleProgresses = [p1Progress, p2Progress, p3Progress];

  const myMoodMeta = getMoodEmojiMeta(state.me.moodEmoji ?? 'heart_eyes');
  const partnerMoodMeta = getMoodEmojiMeta(state.partner.moodEmoji ?? 'kiss_lips');

  const filteredMoods = useMemo(() => {
    if (moodFilter === 'all') return MOOD_EMOJIS_3D;
    return MOOD_EMOJIS_3D.filter((item) => item.category === moodFilter);
  }, [moodFilter]);

  const pressedCount =
    (state.mePressedToday ? 1 : 0) + (state.partnerPressedToday ? 1 : 0);

  const streakSubtitle =
    pressedCount === 2
      ? `İkiniz de bugün kalp bıraktınız (2/2) · Seri ${state.streakDays} güne ulaştı.`
      : state.mePressedToday
        ? `Sen kalbini bıraktın (1/2) · ${state.partner.name} de basınca seri +1 artacak.`
        : state.partnerPressedToday
          ? `${state.partner.name} kalbini bıraktı (1/2) · Sen de basınca seri +1 artacak.`
          : 'İkiniz de kalp bıraktığınızda günlük seri +1 artar.';

  const playHeartBurst = () => {
    heartScale.setValue(1);
    contourScale.setValue(0.7);
    contourOpacity.setValue(0.85);
    particleProgresses.forEach((p) => p.setValue(0));

    Animated.parallel([
      Animated.sequence([
        Animated.timing(heartScale, {
          toValue: 1.22,
          duration: 110,
          easing: EASE_OUT,
          useNativeDriver: true,
        }),
        Animated.timing(heartScale, {
          toValue: 0.96,
          duration: 100,
          easing: EASE_OUT,
          useNativeDriver: true,
        }),
        Animated.timing(heartScale, {
          toValue: 1.12,
          duration: 110,
          easing: EASE_OUT,
          useNativeDriver: true,
        }),
        Animated.timing(heartScale, {
          toValue: 1,
          duration: 120,
          easing: EASE_OUT,
          useNativeDriver: true,
        }),
      ]),
      Animated.timing(contourScale, {
        toValue: 1.9,
        duration: 520,
        easing: EASE_OUT,
        useNativeDriver: true,
      }),
      Animated.timing(contourOpacity, {
        toValue: 0,
        duration: 520,
        easing: EASE_OUT,
        useNativeDriver: true,
      }),
      ...particleProgresses.map((progress, idx) =>
        Animated.sequence([
          Animated.delay(FLOATING_PARTICLES[idx].delay),
          Animated.timing(progress, {
            toValue: 1,
            duration: 560,
            easing: EASE_OUT,
            useNativeDriver: true,
          }),
        ])
      ),
    ]).start();
  };

  const handleHeartPress = () => {
    tapDailyHeart();
    playHeartBurst();
  };

  const handleSelectMoodEmoji = (emojiId: MoodEmojiId) => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    emojiPopScale.setValue(0.78);
    Animated.spring(emojiPopScale, {
      toValue: 1,
      friction: 4,
      tension: 140,
      useNativeDriver: true,
    }).start();
    setMyMoodEmoji(emojiId);
  };

  return (
    <View style={styles.container}>
      {/* Ruh Halin · 3D Emoji Bırak */}
      <View style={styles.card}>
        <View style={styles.moodCardHeader}>
          <View style={styles.moodTitleCol}>
            <Text style={styles.cardTitle}>Ruh halin · 3D Emoji</Text>
            <Text style={styles.cardDesc}>
              Seçtiğin 3D emoji anında {state.partner.name} ekranına ve ana ekran 1×1 widgetına düşer.
            </Text>
          </View>
        </View>

        {/* Karşılıklı Büyük 3D Kafa Emojileri */}
        <View style={styles.duoMoodStage}>
          <View style={styles.duoMoodSlot}>
            <Animated.View style={{ transform: [{ scale: emojiPopScale }] }}>
              <MoodEmoji3DSvg id={myMoodMeta.id} size={52} />
            </Animated.View>
            <Text style={styles.duoMoodName} numberOfLines={1}>
              Sen · {myMoodMeta.label}
            </Text>
          </View>

          <View style={styles.duoMoodDivider} />

          <View style={styles.duoMoodSlot}>
            <MoodEmoji3DSvg id={partnerMoodMeta.id} size={52} />
            <Text style={styles.duoMoodNamePartner} numberOfLines={1}>
              {state.partner.name} · {partnerMoodMeta.label}
            </Text>
          </View>
        </View>

        {/* Kategori Filtreleri */}
        <View style={styles.filterRow}>
          {(
            [
              { id: 'all', label: 'Tümü (16)' },
              { id: 'passion', label: 'Aşk & Tutku' },
              { id: 'daily', label: 'Günlük Mod' },
            ] as const
          ).map((tab) => {
            const active = moodFilter === tab.id;
            return (
              <Pressable
                key={tab.id}
                onPress={() => setMoodFilter(tab.id)}
                style={[
                  styles.filterChip,
                  active && styles.filterChipActive,
                ]}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    active && styles.filterChipTextActive,
                  ]}
                >
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* 4 Sütunlu 3D Emoji Seçim Izgarası */}
        <View style={styles.emojiGrid}>
          {filteredMoods.map((emoji) => {
            const active = myMoodMeta.id === emoji.id;
            return (
              <Pressable
                key={emoji.id}
                onPress={() => handleSelectMoodEmoji(emoji.id)}
                accessibilityLabel={`${emoji.label} ruh halini seç`}
                style={({ pressed }) => [
                  styles.emojiCell,
                  active && styles.emojiCellActive,
                  pressed && styles.pressedScale,
                ]}
              >
                <MoodEmoji3DSvg id={emoji.id} size={46} />
                <Text
                  style={[
                    styles.emojiLabel,
                    active && styles.emojiLabelActive,
                  ]}
                  numberOfLines={1}
                >
                  {emoji.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Günlük Kalp Sözü Kartı */}
      <View style={styles.card}>
        <View style={styles.streakHeader}>
          <View style={styles.streakTitleCol}>
            <Text style={styles.cardTitle}>Günlük kalp sözü</Text>
            <Text style={styles.cardDesc}>{streakSubtitle}</Text>
          </View>
          <View style={styles.streakCounter}>
            <Text style={styles.streakNumber}>{state.streakDays}</Text>
            <Text style={styles.streakUnit}>gün seri · {pressedCount}/2</Text>
          </View>
        </View>

        <View style={styles.streakPanel}>
          <View style={styles.checkList}>
            <View style={styles.checkRow}>
              <View
                style={[
                  styles.checkIconBox,
                  {
                    backgroundColor: state.mePressedToday
                      ? COLORS.positiveSoft
                      : COLORS.honeySurface,
                  },
                ]}
              >
                {state.mePressedToday ? (
                  <Check size={16} color={COLORS.positive} strokeWidth={1.5} />
                ) : (
                  <Clock size={16} color={COLORS.honeyInk} strokeWidth={1.5} />
                )}
              </View>
              <Text style={styles.checkText} numberOfLines={1}>
                {state.mePressedToday
                  ? `Sen · ${state.mePressedTime || 'Az önce'} kalp bıraktın`
                  : 'Senin kalbin bekleniyor'}
              </Text>
            </View>

            <View style={styles.checkRow}>
              <View
                style={[
                  styles.checkIconBox,
                  {
                    backgroundColor: state.partnerPressedToday
                      ? COLORS.positiveSoft
                      : COLORS.honeySurface,
                  },
                ]}
              >
                {state.partnerPressedToday ? (
                  <Check size={16} color={COLORS.positive} strokeWidth={1.5} />
                ) : (
                  <Clock size={16} color={COLORS.honeyInk} strokeWidth={1.5} />
                )}
              </View>
              <Text style={styles.checkText} numberOfLines={1}>
                {state.partnerPressedToday
                  ? `${state.partner.name} · ${state.partnerPressedTime || 'Az önce'} kalp bıraktı`
                  : `${state.partner.name}'in kalbi bekleniyor`}
              </Text>
            </View>
          </View>

          <View style={styles.heartBtnStage}>
            <Animated.View
              pointerEvents="none"
              style={[
                styles.heartWaveWrap,
                {
                  opacity: contourOpacity,
                  transform: [{ scale: contourScale }],
                },
              ]}
            >
              <Svg width={44} height={44} viewBox="0 0 24 24">
                <Path
                  d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"
                  fill="none"
                  stroke={COLORS.accent}
                  strokeWidth={1.4}
                  strokeLinejoin="round"
                />
              </Svg>
            </Animated.View>

            {FLOATING_PARTICLES.map((particle, idx) => {
              const prog = particleProgresses[idx];
              const translateY = prog.interpolate({
                inputRange: [0, 1],
                outputRange: [0, -36],
              });
              const translateX = prog.interpolate({
                inputRange: [0, 1],
                outputRange: [0, particle.dx],
              });
              const scale = prog.interpolate({
                inputRange: [0, 0.25, 1],
                outputRange: [0.6, 1.05, 0.85],
              });
              const opacity = prog.interpolate({
                inputRange: [0, 0.15, 0.75, 1],
                outputRange: [0, 0.95, 0.6, 0],
              });

              return (
                <Animated.View
                  key={idx}
                  pointerEvents="none"
                  style={[
                    styles.floatingHeart,
                    {
                      opacity,
                      transform: [{ translateX }, { translateY }, { scale }],
                    },
                  ]}
                >
                  <Svg width={12} height={12} viewBox="0 0 24 24">
                    <Path
                      d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"
                      fill={particle.fill}
                    />
                  </Svg>
                </Animated.View>
              );
            })}

            <Pressable
              onPress={handleHeartPress}
              accessibilityLabel={
                state.mePressedToday
                  ? 'Partnerine kalp gönder'
                  : 'Günlük kalbini bırak'
              }
              style={({ pressed }) => [
                styles.heartButton,
                state.mePressedToday
                  ? styles.heartButtonDone
                  : styles.heartButtonPrimary,
                pressed && styles.pressedScale,
              ]}
            >
              <Animated.View style={{ transform: [{ scale: heartScale }] }}>
                <Heart
                  size={20}
                  color={state.mePressedToday ? COLORS.accent : COLORS.onAccent}
                  fill={state.mePressedToday ? COLORS.accent : 'none'}
                  strokeWidth={1.5}
                />
              </Animated.View>
            </Pressable>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 16,
    overflow: 'visible',
  },
  card: {
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    borderRadius: 16,
    padding: 20,
    gap: 14,
    overflow: 'visible',
    shadowColor: '#182538',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  moodCardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  moodTitleCol: {
    flex: 1,
    gap: 4,
  },
  duoMoodStage: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bgRaised,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 10,
    gap: 8,
  },
  duoMoodSlot: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
    minWidth: 0,
  },
  duoMoodDivider: {
    width: 1,
    height: 54,
    backgroundColor: COLORS.hairlineStrong,
  },
  duoMoodName: {
    fontFamily: FONTS.sansMedium,
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  duoMoodNamePartner: {
    fontFamily: FONTS.sansMedium,
    fontSize: 11,
    color: COLORS.accent,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: COLORS.bgDeep,
    borderWidth: 1,
    borderColor: COLORS.hairline,
  },
  filterChipActive: {
    backgroundColor: COLORS.honeySurface,
    borderColor: COLORS.honeyBorder,
  },
  filterChipText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  filterChipTextActive: {
    color: COLORS.honeyInk,
  },
  emojiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  emojiCell: {
    width: '22.8%',
    flexGrow: 1,
    minWidth: 68,
    maxWidth: '24%',
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderRadius: 12,
    backgroundColor: COLORS.bgRaised,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    alignItems: 'center',
    gap: 4,
  },
  emojiCellActive: {
    backgroundColor: COLORS.honeySurface,
    borderColor: COLORS.accent,
    borderWidth: 1.4,
  },
  emojiLabel: {
    fontFamily: FONTS.sansMedium,
    fontSize: 10,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  emojiLabelActive: {
    color: COLORS.textPrimary,
  },
  streakHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 16,
  },
  streakTitleCol: {
    flex: 1,
    gap: 4,
  },
  cardTitle: {
    fontFamily: FONTS.sansMedium,
    fontSize: 16,
    lineHeight: 22,
    color: COLORS.textPrimary,
  },
  cardDesc: {
    fontFamily: FONTS.sansRegular,
    fontSize: 12,
    lineHeight: 18,
    color: COLORS.textSecondary,
  },
  streakCounter: {
    alignItems: 'flex-end',
  },
  streakNumber: {
    fontFamily: FONTS.monoMedium,
    fontSize: 28,
    lineHeight: 30,
    color: COLORS.accent,
  },
  streakUnit: {
    fontFamily: FONTS.sansRegular,
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 4,
  },
  streakPanel: {
    backgroundColor: COLORS.bgRaised,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    overflow: 'visible',
  },
  checkList: {
    flex: 1,
    gap: 8,
    minWidth: 0,
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  checkIconBox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkText: {
    fontFamily: FONTS.sansRegular,
    fontSize: 12,
    color: COLORS.textSecondary,
    flexShrink: 1,
  },
  heartBtnStage: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'visible',
  },
  heartWaveWrap: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  floatingHeart: {
    position: 'absolute',
    top: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heartButton: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heartButtonPrimary: {
    backgroundColor: COLORS.accent,
  },
  heartButtonDone: {
    backgroundColor: COLORS.honeySurface,
    borderWidth: 1,
    borderColor: COLORS.honeyBorder,
  },
  pressedScale: {
    transform: [{ scale: 0.96 }],
  },
});
