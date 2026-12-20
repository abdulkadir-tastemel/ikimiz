import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  COLORS,
  FONTS,
  HAIR_COLORS,
  SHIRT_COLORS,
} from '../theme/tokens';
import type { Gender, PersonProfile } from '../types/app';
import {
  AvatarSvg,
  FEMALE_HAIR_STYLES,
  GLASSES_OPTIONS,
  MALE_HAIR_STYLES,
} from './AvatarSvg';

interface AvatarEditorFieldsProps {
  person: PersonProfile;
  gender: Gender;
  namePlaceholder?: string;
  onChange: (patch: Partial<PersonProfile>) => void;
}

export function AvatarEditorFields({
  person,
  gender,
  namePlaceholder = 'İsim',
  onChange,
}: AvatarEditorFieldsProps) {
  const hairOptions = gender === 'female' ? FEMALE_HAIR_STYLES : MALE_HAIR_STYLES;
  const activeGlasses = person.glasses ?? 'none';

  return (
    <View style={styles.root}>
      {/* Canlı Avatar Önizleme */}
      <View style={styles.previewWrap}>
        <View style={styles.previewBox}>
          <AvatarSvg person={{ ...person, gender }} size={82} />
        </View>
        <Text style={styles.genderHint}>
          {gender === 'female' ? 'Kadın avatarı' : 'Erkek avatarı'}
        </Text>
      </View>

      {/* İsim */}
      <View style={styles.fieldGroup}>
        <Text style={styles.fieldLabel}>İsim</Text>
        <TextInput
          value={person.name}
          onChangeText={(val) => onChange({ name: val })}
          placeholder={namePlaceholder}
          placeholderTextColor={COLORS.textMuted}
          style={styles.textInput}
        />
      </View>

      {/* Saç Stili */}
      <View style={styles.fieldGroup}>
        <Text style={styles.fieldLabel}>Saç stili</Text>
        <View style={styles.optionRow}>
          {hairOptions.map((item) => {
            const active = person.hairStyle === item.id;
            return (
              <Pressable
                key={item.id}
                onPress={() => onChange({ hairStyle: item.id, gender })}
                style={[
                  styles.optionChip,
                  active ? styles.optionActive : styles.optionIdle,
                ]}
              >
                <Text
                  style={[
                    styles.optionText,
                    { color: active ? COLORS.textPrimary : COLORS.textSecondary },
                  ]}
                >
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Gözlük Eklentisi */}
      <View style={styles.fieldGroup}>
        <Text style={styles.fieldLabel}>Gözlük</Text>
        <View style={styles.optionRow}>
          {GLASSES_OPTIONS.map((item) => {
            const active = activeGlasses === item.id;
            return (
              <Pressable
                key={item.id}
                onPress={() => onChange({ glasses: item.id, gender })}
                style={[
                  styles.optionChip,
                  active ? styles.optionActive : styles.optionIdle,
                ]}
              >
                <Text
                  style={[
                    styles.optionText,
                    { color: active ? COLORS.textPrimary : COLORS.textSecondary },
                  ]}
                >
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Saç Rengi */}
      <View style={styles.fieldGroup}>
        <Text style={styles.fieldLabel}>Saç rengi</Text>
        <View style={styles.swatchRow}>
          {HAIR_COLORS.map(({ color, label }) => {
            const active =
              person.hairColor.toLowerCase() === color.toLowerCase();
            return (
              <Pressable
                key={color}
                onPress={() => onChange({ hairColor: color, gender })}
                accessibilityLabel={label}
                style={[
                  styles.colorCircleWrap,
                  active && styles.colorCircleSelected,
                ]}
              >
                <View
                  style={[styles.colorCircle, { backgroundColor: color }]}
                />
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Kıyafet Rengi */}
      <View style={styles.fieldGroup}>
        <Text style={styles.fieldLabel}>Kıyafet rengi</Text>
        <View style={styles.swatchRow}>
          {SHIRT_COLORS.map(({ color, label }) => {
            const active =
              person.shirtColor.toLowerCase() === color.toLowerCase();
            return (
              <Pressable
                key={color}
                onPress={() => onChange({ shirtColor: color, gender })}
                accessibilityLabel={label}
                style={[
                  styles.colorCircleWrap,
                  active && styles.colorCircleSelected,
                ]}
              >
                <View
                  style={[styles.colorCircle, { backgroundColor: color }]}
                />
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    gap: 14,
  },
  previewWrap: {
    alignItems: 'center',
    gap: 6,
    paddingVertical: 4,
  },
  previewBox: {
    width: 84,
    height: 84,
    borderRadius: 14,
    backgroundColor: COLORS.bgRaised,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  genderHint: {
    fontFamily: FONTS.sansRegular,
    fontSize: 11,
    color: COLORS.textMuted,
  },
  fieldGroup: {
    gap: 8,
  },
  fieldLabel: {
    fontFamily: FONTS.sansMedium,
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  textInput: {
    height: 40,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: COLORS.bgRaised,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    fontFamily: FONTS.sansRegular,
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  optionRow: {
    flexDirection: 'row',
    gap: 8,
  },
  optionChip: {
    flex: 1,
    height: 36,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  optionActive: {
    backgroundColor: COLORS.bgRaised,
    borderWidth: 1,
    borderColor: COLORS.accent,
  },
  optionIdle: {
    backgroundColor: COLORS.bgDeep,
    borderWidth: 1,
    borderColor: COLORS.hairline,
  },
  optionText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 12,
  },
  swatchRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 10,
  },
  colorCircleWrap: {
    width: 34,
    height: 34,
    borderRadius: 17,
    padding: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  colorCircleSelected: {
    borderWidth: 2,
    borderColor: COLORS.accent,
  },
  colorCircle: {
    width: '100%',
    height: '100%',
    borderRadius: 15,
    borderWidth: 2,
    borderColor: COLORS.bgRaised,
  },
});
