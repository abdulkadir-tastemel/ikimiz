import { BatteryCharging, Heart, SlidersHorizontal } from 'lucide-react-native';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useCouple } from '../context/CoupleContext';
import { COLORS, FONTS } from '../theme/tokens';
import { BrandLogo } from './BrandLogo';

export function AppHeader() {
  const { state, sendNudge, openAvatarModal, openWidgetModal } = useCouple();

  return (
    <View style={styles.header}>
      <View style={styles.leftGroup}>
        <BrandLogo />
        <View style={styles.titleBlock}>
          <View style={styles.titleRow}>
            <Text style={styles.title}>İkimiz</Text>
            <Text style={styles.daysBadge}>{state.togetherDays}. gün</Text>
          </View>
          <Text style={styles.subtitle} numberOfLines={1}>
            {state.partnerJoined
              ? `${state.me.name} ve ${state.partner.name} · Kalpler bağlı`
              : `${state.me.name} · Kod: ${state.pairingCode}`}
          </Text>
        </View>
      </View>

      <View style={styles.actions}>
        <Pressable
          onPress={() => sendNudge(false)}
          accessibilityLabel="Kilit ekranına sevgi dürtmesi gönder"
          style={({ pressed }) => [
            styles.nudgeBtn,
            pressed && styles.pressedScale,
          ]}
        >
          <Heart size={16} color={COLORS.accent} strokeWidth={1.5} />
          <Text style={styles.nudgeText}>Dürt</Text>
        </Pressable>

        <Pressable
          onPress={openWidgetModal}
          accessibilityLabel="Pil sihirbazı ve arka plan ayarları"
          style={({ pressed }) => [
            styles.iconBtn,
            pressed && styles.pressedScale,
          ]}
        >
          <BatteryCharging size={16} color={COLORS.textPrimary} strokeWidth={1.5} />
        </Pressable>

        <Pressable
          onPress={() => openAvatarModal('me')}
          accessibilityLabel="Avatar ve isim ayarları"
          style={({ pressed }) => [
            styles.iconBtn,
            pressed && styles.pressedScale,
          ]}
        >
          <SlidersHorizontal
            size={16}
            color={COLORS.textPrimary}
            strokeWidth={1.5}
          />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    height: 56,
    paddingHorizontal: 16,
    backgroundColor: COLORS.bgPage,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.hairline,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  leftGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
    minWidth: 0,
  },
  titleBlock: {
    flex: 1,
    minWidth: 0,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 16,
    lineHeight: 18,
    color: COLORS.textPrimary,
  },
  daysBadge: {
    fontFamily: FONTS.monoRegular,
    fontSize: 12,
    color: COLORS.honeyInk,
  },
  subtitle: {
    fontFamily: FONTS.sansRegular,
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginLeft: 8,
  },
  nudgeBtn: {
    height: 32,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: COLORS.bgRaised,
    borderWidth: 1,
    borderColor: COLORS.hairlineStrong,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  nudgeText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 12,
    color: COLORS.textPrimary,
  },
  iconBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: COLORS.bgRaised,
    borderWidth: 1,
    borderColor: COLORS.hairlineStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressedScale: {
    transform: [{ scale: 0.96 }],
    backgroundColor: COLORS.bgRaisedHover,
  },
});
