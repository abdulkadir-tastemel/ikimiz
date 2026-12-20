import { Fingerprint, Home, Map, PenTool } from 'lucide-react-native';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useCouple } from '../context/CoupleContext';
import { COLORS, FONTS } from '../theme/tokens';
import type { TabId } from '../types/app';

const TABS: Array<{
  id: TabId;
  label: string;
  Icon: typeof Home;
}> = [
  { id: 'home', label: 'Biz', Icon: Home },
  { id: 'map', label: 'Harita', Icon: Map },
  { id: 'draw', label: 'Tuval', Icon: PenTool },
  { id: 'sync', label: 'Yakınlık', Icon: Fingerprint },
];

export function BottomTabBar() {
  const { activeTab, setActiveTab } = useCouple();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.bar,
        {
          paddingBottom: Math.max(insets.bottom, 6),
          height: 60 + Math.max(insets.bottom - 6, 0),
        },
      ]}
    >
      {TABS.map(({ id, label, Icon }) => {
        const isActive = activeTab === id;
        const color = isActive ? COLORS.accent : COLORS.textMuted;
        return (
          <Pressable
            key={id}
            onPress={() => setActiveTab(id)}
            style={styles.tabBtn}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
          >
            <Icon size={18} color={color} strokeWidth={1.5} />
            <Text
              style={[
                styles.tabLabel,
                {
                  color,
                  fontFamily: isActive ? FONTS.sansMedium : FONTS.sansRegular,
                },
              ]}
            >
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 8,
    backgroundColor: COLORS.bgPage,
    borderTopWidth: 1,
    borderTopColor: COLORS.hairline,
  },
  tabBtn: {
    flex: 1,
    height: 48,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  tabLabel: {
    fontSize: 12,
  },
});
