import {
  Activity,
  Camera,
  Check,
  Heart,
  LocateFixed,
  Lock,
  MapPin,
  Mic,
  PenTool,
  Send,
  SlidersHorizontal,
  Trash2,
  Unlock,
} from 'lucide-react-native';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useCouple } from '../context/CoupleContext';
import { COLORS, FONTS } from '../theme/tokens';
import type { ToastIconName } from '../types/app';

function renderToastIcon(icon: ToastIconName) {
  const props = { size: 16, color: COLORS.accent, strokeWidth: 1.5 };
  switch (icon) {
    case 'heart':
      return <Heart {...props} />;
    case 'check':
      return <Check {...props} />;
    case 'map-pin':
      return <MapPin {...props} />;
    case 'locate-fixed':
      return <LocateFixed {...props} />;
    case 'pen-tool':
      return <PenTool {...props} />;
    case 'trash-2':
      return <Trash2 {...props} />;
    case 'send':
      return <Send {...props} />;
    case 'unlock':
      return <Unlock {...props} />;
    case 'lock':
      return <Lock {...props} />;
    case 'activity':
      return <Activity {...props} />;
    case 'sliders-horizontal':
      return <SlidersHorizontal {...props} />;
    case 'camera':
      return <Camera {...props} />;
    case 'mic':
      return <Mic {...props} />;
  }
}

export function ToastBanner() {
  const { toast } = useCouple();
  const insets = useSafeAreaInsets();

  if (!toast) return null;

  return (
    <View
      pointerEvents="none"
      style={[styles.wrapper, { bottom: 72 + Math.max(insets.bottom - 6, 0) }]}
    >
      <View style={styles.pill}>
        {renderToastIcon(toast.icon)}
        <Text style={styles.text} numberOfLines={1}>
          {toast.text}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 16,
    right: 16,
    alignItems: 'center',
    zIndex: 50,
  },
  pill: {
    maxWidth: 360,
    height: 40,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: COLORS.hairlineStrong,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    shadowColor: '#182538',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 4,
  },
  text: {
    fontFamily: FONTS.sansRegular,
    fontSize: 12,
    color: COLORS.textPrimary,
    flexShrink: 1,
  },
});
