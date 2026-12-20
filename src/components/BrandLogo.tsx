import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { COLORS } from '../theme/tokens';

export function BrandLogo() {
  return (
    <View style={styles.container}>
      <Svg width={20} height={18} viewBox="0 0 22 18" fill="none">
        <Path
          d="M8 6.2C8 4 4.2 3.8 4.2 6.8C4.2 9.6 8 12.2 8 13.4C8 12.2 11.8 9.6 11.8 6.8C11.8 3.8 8 4 8 6.2Z"
          fill={COLORS.accentSoft}
          stroke={COLORS.accent}
          strokeWidth={1.5}
          strokeLinejoin="round"
        />
        <Path
          d="M14 6.2C14 4 10.2 3.8 10.2 6.8C10.2 9.6 14 12.2 14 13.4C14 12.2 17.8 9.6 17.8 6.8C17.8 3.8 14 4 14 6.2Z"
          fill={COLORS.honeySurface}
          fillOpacity={0.75}
          stroke={COLORS.honeyMark}
          strokeWidth={1.5}
          strokeLinejoin="round"
        />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: COLORS.bgRaised,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
