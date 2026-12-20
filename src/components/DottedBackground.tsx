import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, Pattern, Rect } from 'react-native-svg';
import { COLORS } from '../theme/tokens';

export function DottedBackground() {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg width="100%" height="100%">
        <Defs>
          <Pattern
            id="notebook-dots"
            width={20}
            height={20}
            patternUnits="userSpaceOnUse"
          >
            <Circle cx={10} cy={10} r={1} fill={COLORS.accent} opacity={0.11} />
          </Pattern>
        </Defs>
        <Rect width="100%" height="100%" fill={COLORS.bgPage} />
        <Rect width="100%" height="100%" fill="url(#notebook-dots)" />
      </Svg>
    </View>
  );
}
