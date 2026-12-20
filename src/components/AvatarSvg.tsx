import React from 'react';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import type { Gender, GlassesStyle, HairStyle, PersonProfile } from '../types/app';

export const MALE_HAIR_STYLES: Array<{ id: HairStyle; label: string }> = [
  { id: 'short', label: 'Kısa' },
  { id: 'straight', label: 'Düz' },
  { id: 'wavy', label: 'Dalgalı' },
  { id: 'curly', label: 'Kıvırcık' },
];

export const FEMALE_HAIR_STYLES: Array<{ id: HairStyle; label: string }> = [
  { id: 'straight', label: 'Düz uzun' },
  { id: 'wavy', label: 'Dalgalı' },
  { id: 'bun', label: 'Topuz' },
  { id: 'curly', label: 'Kıvırcık' },
];

export const GLASSES_OPTIONS: Array<{ id: GlassesStyle; label: string }> = [
  { id: 'none', label: 'Yok' },
  { id: 'round', label: 'Yuvarlak' },
  { id: 'square', label: 'Köşeli' },
];

export type AvatarRenderPerson = Pick<
  PersonProfile,
  'hairStyle' | 'hairColor' | 'shirtColor'
> & {
  gender?: Gender;
  glasses?: GlassesStyle;
};

interface AvatarSvgProps {
  person: AvatarRenderPerson;
  size?: number;
}

interface CoupleHugSvgProps {
  male: AvatarRenderPerson;
  female: AvatarRenderPerson;
  width?: number;
  height?: number;
}

const OUTLINE = '#182538';
const SKIN = '#F6D8BE';
const SKIN_SHADOW = '#E0B490';
const NOSE_STROKE = '#C99370';
const GLASSES_FRAME = '#243247';

const MALE_CURLY_BACK =
  'M 32 54 C 28 49, 28 41, 32 37 C 28 30, 32 21, 40 19 C 43 12, 52 10, 60 12 C 68 10, 77 12, 80 19 C 88 21, 92 30, 88 37 C 92 41, 92 49, 88 54 L 84 62 L 36 62 Z';
const MALE_CURLY_FRONT =
  'M 35 49 C 29 44, 29 36, 33 31 C 29 24, 33 17, 41 16 C 43 10, 51 8, 57 11 C 61 7, 67 8, 70 12 C 77 9, 84 14, 83 20 C 89 22, 91 29, 87 34 C 91 39, 90 45, 85 49 C 83 42, 80 39, 76.5 40.5 C 74.5 34.5, 69 33, 65.5 37 C 62.5 32, 57.5 32, 54.5 37 C 50 32.5, 44 34, 42.5 39.5 C 39 38.5, 36.5 42, 35 49 Z';
const MALE_CURLY_SHADOW_STROKES = [
  'M 41 25 C 43 19, 51 20, 50 26 C 49 29, 44 29, 45 25',
  'M 55 19 C 58 14, 65 15, 64 21 C 63 24, 58 24, 59 20',
  'M 68 23 C 72 18, 79 20, 77 26 C 75 29, 71 28, 72 24',
  'M 36 35 C 38 30, 44 31, 43 36',
  'M 77 35 C 80 30, 85 32, 83 37',
  'M 51 31 C 54 27, 60 27, 61 32',
  'M 63 30 C 66 26, 72 27, 72 32',
] as const;
const MALE_CURLY_HI_STROKES = [
  'M 44 20 Q 48 16, 52 19',
  'M 59 15 Q 63 12, 67 15',
  'M 72 19 Q 76 17, 79 21',
  'M 47 36 C 48 39, 44 40, 44 37',
  'M 68 35 C 67 38, 71 39, 72 36',
] as const;

const FEMALE_CURLY_BACK =
  'M 28 38 C 21 30, 24 18, 34 15 C 39 7, 51 6, 60 10 C 69 6, 81 7, 86 15 C 96 18, 99 30, 92 38 C 99 46, 98 57, 92 64 C 98 73, 96 86, 89 94 C 93 102, 87 110, 79 111 L 41 111 C 33 110, 27 102, 31 94 C 24 86, 22 73, 28 64 C 22 57, 21 46, 28 38 Z';
const FEMALE_CURLY_BACK_SHADOW =
  'M 31 68 C 28 73, 30 79, 34 81 M 29 84 C 28 90, 32 95, 36 96 M 89 68 C 92 73, 90 79, 86 81 M 91 84 C 92 90, 88 95, 84 96';
const FEMALE_CURLY_FRONT =
  'M 34 49 C 29 44, 29 36, 33 31 C 29 24, 34 16, 42 15 C 46 9, 54 8, 60 11 C 66 8, 74 9, 78 15 C 86 16, 91 24, 87 31 C 91 36, 91 44, 86 49 C 83 40, 77 35, 71 38 C 67 32, 62 32, 60 36 C 58 32, 53 32, 49 38 C 43 35, 37 40, 34 49 Z';
const FEMALE_CURLY_SIDE_LEFT =
  'M 35 45 C 28 48, 27 57, 32 61 C 27 66, 28 75, 33 79 C 29 84, 32 91, 38 90 C 40 83, 39 73, 38 62 C 39 54, 38 48, 35 45 Z';
const FEMALE_CURLY_SIDE_RIGHT =
  'M 85 45 C 92 48, 93 57, 88 61 C 93 66, 92 75, 87 79 C 91 84, 88 91, 82 90 C 80 83, 81 73, 82 62 C 81 54, 82 48, 85 45 Z';
const FEMALE_CURLY_SHADOW_STROKES = [
  'M 42 24 C 44 18, 52 19, 51 25 C 50 28, 45 28, 46 24',
  'M 68 24 C 71 18, 78 19, 76 25 C 74 28, 70 28, 71 24',
  'M 55 20 C 58 15, 65 16, 63 22',
  'M 32 54 C 30 57, 34 60, 35 56 M 32 69 C 29 73, 34 76, 36 72 M 33 82 C 31 86, 35 88, 37 84',
  'M 88 54 C 90 57, 86 60, 85 56 M 88 69 C 91 73, 86 76, 84 72 M 87 82 C 89 86, 85 88, 83 84',
] as const;
const FEMALE_CURLY_HI_STROKES = [
  'M 45 19 Q 50 15, 55 18',
  'M 64 18 Q 70 15, 74 19',
  'M 36 33 C 38 29, 43 30, 42 34',
  'M 77 34 C 78 29, 83 30, 83 34',
] as const;

const HUG_MALE_CURLY_FRONT =
  'M 36.5 49 C 31.5 44, 31 36, 35 31 C 31 24, 36 17, 43 16 C 46 10, 54 9, 59 12 C 63 8, 69 9, 72 13 C 78 10, 84 15, 83 21 C 88 23, 89 30, 86 35 C 89 40, 88 45, 83.5 49 C 81.5 42, 79 39, 75.5 40.5 C 73.5 35, 68.5 33.5, 65 37 C 62 32, 57.5 32, 54.5 37 C 50.5 33, 45 34.5, 43.5 39.5 C 40 38.5, 38 42, 36.5 49 Z';
const HUG_FEMALE_CURLY_BACK =
  'M 29 38 C 23 30, 26 18, 36 15 C 41 8, 52 7, 59 11 C 67 7, 78 8, 83 15 C 92 18, 95 30, 89 38 C 95 46, 94 56, 89 63 C 94 72, 92 84, 86 92 C 89 98, 84 103, 77 104 L 41 104 C 34 103, 29 98, 32 92 C 26 84, 24 72, 29 63 C 24 56, 23 46, 29 38 Z';
const HUG_FEMALE_CURLY_FRONT =
  'M 35 48 C 30 43, 30 35, 34 30 C 30 23, 36 16, 44 15 C 48 10, 54 9, 59 12 C 64 9, 71 10, 75 15 C 82 16, 87 23, 84 30 C 88 35, 87 43, 83 48 C 80 40, 75 35, 69 38 C 65 32, 61 32, 59 36 C 57 32, 52 32, 48 38 C 42 35, 38 40, 35 48 Z';

function adjustHex(hex: string, amt: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return hex;
  const num = parseInt(clean, 16);
  if (Number.isNaN(num)) return hex;
  const r = Math.min(255, Math.max(0, (num >> 16) + amt));
  const g = Math.min(255, Math.max(0, ((num >> 8) & 0xff) + amt));
  const b = Math.min(255, Math.max(0, (num & 0xff) + amt));
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

function resolveAttrs(
  person: AvatarRenderPerson,
  forcedGender?: Gender
): {
  gender: Gender;
  glasses: GlassesStyle;
  hairStyle: HairStyle;
  hairColor: string;
  shirtColor: string;
  hiHair: string;
  shadowHair: string;
  darkShirt: string;
} {
  const gender: Gender =
    forcedGender ?? (person.gender === 'female' ? 'female' : 'male');
  const glasses: GlassesStyle =
    person.glasses === 'round' || person.glasses === 'square'
      ? person.glasses
      : 'none';
  const defaultHair: HairStyle = gender === 'female' ? 'straight' : 'short';
  const hairStyle: HairStyle = person.hairStyle ?? defaultHair;
  const hairColor =
    person.hairColor || (gender === 'female' ? '#5C3A21' : '#1E1B18');
  const shirtColor =
    person.shirtColor || (gender === 'female' ? '#C28D2E' : '#2B548A');

  return {
    gender,
    glasses,
    hairStyle,
    hairColor,
    shirtColor,
    hiHair: adjustHex(hairColor, 26),
    shadowHair: adjustHex(hairColor, -22),
    darkShirt: adjustHex(shirtColor, -22),
  };
}

export function AvatarSvg({ person, size = 56 }: AvatarSvgProps) {
  const {
    gender,
    glasses,
    hairStyle,
    hairColor,
    shirtColor,
    hiHair,
    shadowHair,
    darkShirt,
  } = resolveAttrs(person);

  const neckW = gender === 'female' ? 7.2 : 9.4;

  return (
    <Svg width={size} height={size} viewBox="0 0 120 120">
      {/* Arka saç katmanı (kadın) */}
      {gender === 'female' && hairStyle === 'straight' && (
        <>
          <Path
            d="M 30 46 C 29 19, 43 11, 60 11 C 77 11, 91 19, 90 46 L 94 118 L 26 118 Z"
            fill={hairColor}
            stroke={OUTLINE}
            strokeWidth={0.9}
            strokeLinejoin="round"
          />
          <Path
            d="M 38 72 L 36 118 L 84 118 L 82 72 Z"
            fill={shadowHair}
            opacity={0.65}
          />
        </>
      )}

      {gender === 'female' && hairStyle === 'wavy' && (
        <>
          <Path
            d="M 29 45 C 28 19, 43 11, 60 11 C 77 11, 92 19, 91 45 C 96 60, 88 73, 93 88 C 96 100, 91 112, 87 118 L 33 118 C 29 112, 24 100, 27 88 C 32 73, 24 60, 29 45 Z"
            fill={hairColor}
            stroke={OUTLINE}
            strokeWidth={0.9}
            strokeLinejoin="round"
          />
          <Path
            d="M 37 72 L 36 118 L 84 118 L 83 72 Z"
            fill={shadowHair}
            opacity={0.58}
          />
        </>
      )}

      {gender === 'male' && hairStyle === 'curly' && (
        <Path
          d={MALE_CURLY_BACK}
          fill={shadowHair}
          stroke={OUTLINE}
          strokeWidth={0.9}
          strokeLinejoin="round"
        />
      )}

      {gender === 'female' && hairStyle === 'curly' && (
        <>
          <Path
            d={FEMALE_CURLY_BACK}
            fill={hairColor}
            stroke={OUTLINE}
            strokeWidth={0.9}
            strokeLinejoin="round"
          />
          <Path
            d="M 35 76 L 35 110 L 85 110 L 85 76 Z"
            fill={shadowHair}
            opacity={0.45}
          />
          <Path
            d={FEMALE_CURLY_BACK_SHADOW}
            fill="none"
            stroke={shadowHair}
            strokeWidth={1.6}
            strokeLinecap="round"
          />
        </>
      )}

      {gender === 'female' && hairStyle === 'bun' && (
        <>
          <Circle
            cx={60}
            cy={14}
            r={12}
            fill={shadowHair}
            stroke={OUTLINE}
            strokeWidth={0.9}
          />
          <Ellipse cx={60} cy={12.5} rx={9.5} ry={7.8} fill={hairColor} />
          <Path
            d="M 53 11.5 Q 60 8.5, 67 11.5"
            fill="none"
            stroke="rgba(255,255,255,0.22)"
            strokeWidth={1.3}
            strokeLinecap="round"
          />
        </>
      )}

      {/* Kıyafet (Tip 1 Editoryal) */}
      {gender === 'female' ? (
        <>
          <Path
            d="M 16 120 C 18 96, 33 88, 52 87 L 60 96 L 68 87 C 87 88, 102 96, 104 120 Z"
            fill={shirtColor}
            stroke={OUTLINE}
            strokeWidth={1.05}
            strokeLinejoin="round"
          />
          <Path
            d="M 48 87.5 Q 60 100, 72 87.5 L 69 86 Q 60 95.5, 51 86 Z"
            fill="#FAF7F0"
            opacity={0.95}
          />
          <Path
            d="M 52 88 Q 60 96.5, 68 88"
            fill="none"
            stroke="#C9932E"
            strokeWidth={0.95}
            opacity={0.8}
          />
          <Circle cx={60} cy={96} r={1.6} fill="#C9932E" />
        </>
      ) : (
        <>
          <Path
            d="M 10 120 C 13 94, 30 85.5, 50 85 L 60 94 L 70 85 C 90 85.5, 107 94, 110 120 Z"
            fill={shirtColor}
            stroke={OUTLINE}
            strokeWidth={1.05}
            strokeLinejoin="round"
          />
          <Path
            d="M 50 85 Q 60 97, 70 85 L 67 84 Q 60 92, 53 84 Z"
            fill="#FAF7F0"
          />
          <Path
            d="M 47 86 Q 53 96, 60 96 Q 67 96, 73 86"
            fill="none"
            stroke={darkShirt}
            strokeWidth={2}
            strokeLinecap="round"
          />
        </>
      )}

      {/* Boyun & Çene Altı Gölgesi */}
      <Path
        d={`M ${60 - neckW} 73 L ${60 - neckW} 91 Q 60 95, ${60 + neckW} 91 L ${60 + neckW} 73 Z`}
        fill={SKIN}
      />
      <Path
        d={`M ${60 - neckW} 74 Q 60 84, ${60 + neckW} 74 L ${60 + neckW} 82 Q 60 87, ${60 - neckW} 82 Z`}
        fill={SKIN_SHADOW}
      />

      {/* Kulaklar & İnci Küpe */}
      <Ellipse
        cx={36}
        cy={54}
        rx={3.4}
        ry={5.5}
        fill={SKIN}
        stroke={OUTLINE}
        strokeWidth={0.89}
      />
      <Ellipse
        cx={84}
        cy={54}
        rx={3.4}
        ry={5.5}
        fill={SKIN}
        stroke={OUTLINE}
        strokeWidth={0.89}
      />
      <Path
        d="M 35.5 52 Q 34.8 54, 36 55.8 M 84.5 52 Q 85.2 54, 84 55.8"
        fill="none"
        stroke={SKIN_SHADOW}
        strokeWidth={1}
        strokeLinecap="round"
      />
      {gender === 'female' && (
        <>
          <Circle
            cx={36}
            cy={59.5}
            r={1.9}
            fill="#FAF7F0"
            stroke="#C9932E"
            strokeWidth={0.9}
          />
          <Circle
            cx={84}
            cy={59.5}
            r={1.9}
            fill="#FAF7F0"
            stroke="#C9932E"
            strokeWidth={0.9}
          />
        </>
      )}

      {/* Yüz Konturu (Dengeli çene hattı) */}
      <Path
        d={
          gender === 'female'
            ? 'M 37 45 C 37 27, 83 27, 83 45 C 83 55.5, 80.5 65.5, 72.5 73.5 C 67.5 78.5, 63 79.8, 60 79.8 C 57 79.8, 52.5 78.5, 47.5 73.5 C 39.5 65.5, 37 55.5, 37 45 Z'
            : 'M 36.5 44 C 36.5 25.5, 83.5 25.5, 83.5 44 C 83.5 53.5, 82.2 61.5, 79.8 66.8 C 77.5 72, 69 78.8, 63.5 80.2 L 56.5 80.2 C 51 78.8, 42.5 72, 40.2 66.8 C 37.8 61.5, 36.5 53.5, 36.5 44 Z'
        }
        fill={SKIN}
        stroke={OUTLINE}
        strokeWidth={1.05}
      />

      {/* Yanak Allığı */}
      <Ellipse
        cx={43.5}
        cy={60.2}
        rx={5}
        ry={2.6}
        fill="#E89A91"
        opacity={gender === 'female' ? 0.35 : 0.15}
      />
      <Ellipse
        cx={76.5}
        cy={60.2}
        rx={5}
        ry={2.6}
        fill="#E89A91"
        opacity={gender === 'female' ? 0.35 : 0.15}
      />

      {/* Badem Gözler, Kirpikler ve Işık Yansıması */}
      <Ellipse
        cx={48.5}
        cy={52}
        rx={5.5}
        ry={gender === 'female' ? 4.1 : 3.6}
        fill="#FCF9F1"
      />
      <Ellipse
        cx={71.5}
        cy={52}
        rx={5.5}
        ry={gender === 'female' ? 4.1 : 3.6}
        fill="#FCF9F1"
      />
      <Ellipse
        cx={48.5}
        cy={52}
        rx={gender === 'female' ? 3.5 : 3.2}
        ry={gender === 'female' ? 3.6 : 3.1}
        fill="#212A3E"
      />
      <Ellipse
        cx={71.5}
        cy={52}
        rx={gender === 'female' ? 3.5 : 3.2}
        ry={gender === 'female' ? 3.6 : 3.1}
        fill="#212A3E"
      />
      <Circle cx={48.5} cy={52.3} r={1.5} fill="#0F1724" />
      <Circle cx={71.5} cy={52.3} r={1.5} fill="#0F1724" />
      <Circle cx={47.1} cy={50.2} r={1.35} fill="#FFFFFF" />
      <Circle cx={70.1} cy={50.2} r={1.35} fill="#FFFFFF" />

      {gender === 'female' ? (
        <>
          <Path
            d="M 42.6 51.6 Q 48.5 46.8, 54.4 51.6 M 65.6 51.6 Q 71.5 46.8, 77.4 51.6"
            fill="none"
            stroke={OUTLINE}
            strokeWidth={1.85}
            strokeLinecap="round"
          />
          <Path
            d="M 43.2 50.8 L 40.3 48.8 M 44.3 49.6 L 42.1 47.4 M 76.8 50.8 L 79.7 48.8 M 75.7 49.6 L 77.9 47.4"
            fill="none"
            stroke={OUTLINE}
            strokeWidth={1.25}
            strokeLinecap="round"
          />
          <Path
            d="M 44 46.4 Q 48.5 44.4, 53.2 46.2 M 66.8 46.2 Q 71.5 44.4, 76 46.4"
            fill="none"
            stroke={SKIN_SHADOW}
            strokeWidth={0.95}
            opacity={0.75}
            strokeLinecap="round"
          />
          <Path
            d="M 42.2 43 Q 48.5 40, 54.8 42.4 M 65.2 42.4 Q 71.5 40, 77.8 43"
            fill="none"
            stroke={shadowHair}
            strokeWidth={1.7}
            strokeLinecap="round"
          />
          <Path
            d="M 59 59.8 Q 60 61.6, 61.5 59.8"
            fill="none"
            stroke={NOSE_STROKE}
            strokeWidth={1.35}
            strokeLinecap="round"
          />
          <Path
            d="M 54.4 68.4 Q 57.5 66.8, 60 67.8 Q 62.5 66.8, 65.6 68.4 Q 62.5 69.6, 60 69.2 Q 57.5 69.6, 54.4 68.4 Z"
            fill="#C9736F"
          />
          <Path
            d="M 55.5 69 Q 60 73, 64.5 69 Q 60 69.8, 55.5 69 Z"
            fill="#DD8D89"
          />
          <Path
            d="M 54.2 68.3 Q 60 70.1, 65.8 68.3"
            fill="none"
            stroke="#9C4D4B"
            strokeWidth={0.9}
            strokeLinecap="round"
          />
        </>
      ) : (
        <>
          <Path
            d="M 42.6 51.4 Q 48.5 47.6, 54.4 51.2 M 65.6 51.2 Q 71.5 47.6, 77.4 51.4"
            fill="none"
            stroke={OUTLINE}
            strokeWidth={1.85}
            strokeLinecap="round"
          />
          <Path
            d="M 44 46.8 Q 48.5 45.2, 53.2 46.6 M 66.8 46.6 Q 71.5 45.2, 76 46.8"
            fill="none"
            stroke={SKIN_SHADOW}
            strokeWidth={0.95}
            opacity={0.7}
            strokeLinecap="round"
          />
          <Path
            d="M 41.5 43 Q 48.4 40.4, 55.2 42.2 M 64.8 42.2 Q 71.6 40.4, 78.5 43"
            fill="none"
            stroke={shadowHair}
            strokeWidth={2.4}
            strokeLinecap="round"
          />
          <Path
            d="M 59.5 51.8 L 58.5 59.2 Q 60 60.8, 62.2 59.8"
            fill="none"
            stroke={NOSE_STROKE}
            strokeWidth={1.35}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M 54 68.2 Q 60 72.4, 66 68.2"
            fill="none"
            stroke="#8A4E3F"
            strokeWidth={1.75}
            strokeLinecap="round"
          />
          <Path
            d="M 57.4 71.8 Q 60 73.1, 62.6 71.8"
            fill="none"
            stroke="#D5A17D"
            strokeWidth={1.1}
            strokeLinecap="round"
          />
        </>
      )}

      {/* Ön Saç Stili */}
      {gender === 'female' ? (
        <>
          {hairStyle === 'bun' && (
            <>
              <Path
                d="M 48 22.5 Q 60 18.5, 72 22.5"
                fill="none"
                stroke={shirtColor}
                strokeWidth={3.2}
                strokeLinecap="round"
              />
              <Path
                d="M 35 49 C 34 24, 46 17, 60 17 C 74 17, 86 24, 85 49 C 82 36, 70 28, 60 32 C 50 28, 38 36, 35 49 Z"
                fill={hairColor}
                stroke={OUTLINE}
                strokeWidth={0.9}
                strokeLinejoin="round"
              />
              <Path
                d="M 37 42 Q 33 58, 38 71"
                fill="none"
                stroke={hairColor}
                strokeWidth={2.8}
                strokeLinecap="round"
              />
              <Path
                d="M 83 42 Q 87 58, 82 71"
                fill="none"
                stroke={hairColor}
                strokeWidth={2.8}
                strokeLinecap="round"
              />
              <Path
                d="M 45 24 Q 54 20, 62 22"
                fill="none"
                stroke={hiHair}
                strokeWidth={1.6}
                opacity={0.32}
                strokeLinecap="round"
              />
            </>
          )}

          {hairStyle === 'curly' && (
            <>
              <Path
                d={FEMALE_CURLY_SIDE_LEFT}
                fill={hairColor}
                stroke={OUTLINE}
                strokeWidth={0.75}
                strokeLinejoin="round"
              />
              <Path
                d={FEMALE_CURLY_SIDE_RIGHT}
                fill={hairColor}
                stroke={OUTLINE}
                strokeWidth={0.75}
                strokeLinejoin="round"
              />
              <Path
                d={FEMALE_CURLY_FRONT}
                fill={hairColor}
                stroke={OUTLINE}
                strokeWidth={0.9}
                strokeLinejoin="round"
              />
              {FEMALE_CURLY_SHADOW_STROKES.map((d, idx) => (
                <Path
                  key={`fcs-${idx}`}
                  d={d}
                  fill="none"
                  stroke={shadowHair}
                  strokeWidth={1.55}
                  strokeLinecap="round"
                />
              ))}
              {FEMALE_CURLY_HI_STROKES.map((d, idx) => (
                <Path
                  key={`fch-${idx}`}
                  d={d}
                  fill="none"
                  stroke={hiHair}
                  strokeWidth={1.4}
                  opacity={0.38}
                  strokeLinecap="round"
                />
              ))}
            </>
          )}

          {(hairStyle === 'straight' || hairStyle === 'wavy' || hairStyle === 'short') && (
            <>
              {hairStyle === 'wavy' ? (
                <>
                  <Path
                    d="M 35 42 C 31 58, 36 74, 33 96 C 37 90, 41 72, 39 52 Z"
                    fill={hairColor}
                  />
                  <Path
                    d="M 85 42 C 89 58, 84 74, 87 96 C 83 90, 79 72, 81 52 Z"
                    fill={hairColor}
                  />
                </>
              ) : hairStyle === 'straight' ? (
                <>
                  <Path
                    d="M 35 42 C 33 62, 33 84, 36 108 C 40 94, 41 72, 39 48 Z"
                    fill={hairColor}
                  />
                  <Path
                    d="M 85 42 C 87 62, 87 84, 84 108 C 80 94, 79 72, 81 48 Z"
                    fill={hairColor}
                  />
                </>
              ) : null}
              <Path
                d="M 34 49 C 34 20, 46 15, 60 15 C 74 15, 86 20, 86 49 C 83 35, 72 28, 61 33 C 57 29, 39 34, 34 49 Z"
                fill={hairColor}
                stroke={OUTLINE}
                strokeWidth={0.9}
                strokeLinejoin="round"
              />
              <Path
                d="M 44 23 Q 55 19, 64 21.5"
                fill="none"
                stroke={hiHair}
                strokeWidth={1.8}
                opacity={0.32}
                strokeLinecap="round"
              />
            </>
          )}
        </>
      ) : (
        <>
          <Path
            d="M 35 49 L 38 49 L 38 38 Z M 85 49 L 82 49 L 82 38 Z"
            fill={shadowHair}
          />
          {hairStyle === 'short' && (
            <>
              <Path
                d="M 35 50 C 34 32, 38 17, 60 17 C 82 17, 86 32, 85 50 L 82 46 C 81 36, 75 28, 62 29.5 C 50 31, 41 34, 38 46 Z"
                fill={hairColor}
                stroke={OUTLINE}
                strokeWidth={0.9}
                strokeLinejoin="round"
              />
              <Path
                d="M 46 24 Q 58 20, 71 23"
                fill="none"
                stroke={hiHair}
                strokeWidth={1.6}
                opacity={0.3}
                strokeLinecap="round"
              />
            </>
          )}
          {hairStyle === 'straight' && (
            <>
              <Path
                d="M 34.5 50 C 33 28, 43 15, 60 15 C 77 15, 87 28, 85.5 50 L 82 44 C 79 34, 70 31, 63 39 C 60 35, 57 34, 52 39 C 46 33, 40 36, 38 44 Z"
                fill={hairColor}
                stroke={OUTLINE}
                strokeWidth={0.9}
                strokeLinejoin="round"
              />
              <Path
                d="M 46 23 Q 59 19, 72 23"
                fill="none"
                stroke={hiHair}
                strokeWidth={1.6}
                opacity={0.3}
                strokeLinecap="round"
              />
            </>
          )}
          {hairStyle === 'wavy' && (
            <>
              <Path
                d="M 34.5 50 C 33 29, 41 14, 60 13.5 C 79 14, 87 29, 85.5 50 L 82 44 C 78 32, 67 27, 57 35 C 51 39, 42 33, 38 44 Z"
                fill={hairColor}
                stroke={OUTLINE}
                strokeWidth={0.9}
                strokeLinejoin="round"
              />
              <Path
                d="M 45 23 Q 57 17, 70 23"
                fill="none"
                stroke={hiHair}
                strokeWidth={1.8}
                opacity={0.32}
                strokeLinecap="round"
              />
            </>
          )}
          {hairStyle === 'curly' && (
            <>
              <Path
                d={MALE_CURLY_FRONT}
                fill={hairColor}
                stroke={OUTLINE}
                strokeWidth={0.9}
                strokeLinejoin="round"
              />
              {MALE_CURLY_SHADOW_STROKES.map((d, idx) => (
                <Path
                  key={`mcs-${idx}`}
                  d={d}
                  fill="none"
                  stroke={shadowHair}
                  strokeWidth={1.55}
                  strokeLinecap="round"
                />
              ))}
              {MALE_CURLY_HI_STROKES.map((d, idx) => (
                <Path
                  key={`mch-${idx}`}
                  d={d}
                  fill="none"
                  stroke={hiHair}
                  strokeWidth={1.35}
                  opacity={0.42}
                  strokeLinecap="round"
                />
              ))}
            </>
          )}
          {hairStyle === 'bun' && (
            <Path
              d="M 35 50 C 34 32, 38 17, 60 17 C 82 17, 86 32, 85 50 L 82 46 C 81 36, 75 28, 62 29.5 C 50 31, 41 34, 38 46 Z"
              fill={hairColor}
              stroke={OUTLINE}
              strokeWidth={0.9}
              strokeLinejoin="round"
            />
          )}
        </>
      )}

      {/* Gözlük Eklentisi */}
      {glasses === 'round' && (
        <>
          <Circle
            cx={48.5}
            cy={52}
            r={8}
            fill="rgba(255,255,255,0.16)"
            stroke={GLASSES_FRAME}
            strokeWidth={1.7}
          />
          <Circle
            cx={71.5}
            cy={52}
            r={8}
            fill="rgba(255,255,255,0.16)"
            stroke={GLASSES_FRAME}
            strokeWidth={1.7}
          />
          <Path
            d="M 56.5 51.6 Q 60 49.5, 63.5 51.6 M 37 50.2 L 40.5 51.5 M 79.5 51.5 L 83 50.2"
            fill="none"
            stroke={GLASSES_FRAME}
            strokeWidth={1.7}
            strokeLinecap="round"
          />
          <Path
            d="M 44.5 48.2 L 47 46.8 M 67.5 48.2 L 70 46.8"
            fill="none"
            stroke="rgba(255,255,255,0.65)"
            strokeWidth={1.2}
            strokeLinecap="round"
          />
        </>
      )}

      {glasses === 'square' && (
        <>
          <Rect
            x={40.2}
            y={46.4}
            width={16.4}
            height={11.4}
            rx={2.8}
            fill="rgba(255,255,255,0.16)"
            stroke={GLASSES_FRAME}
            strokeWidth={1.7}
          />
          <Rect
            x={63.4}
            y={46.4}
            width={16.4}
            height={11.4}
            rx={2.8}
            fill="rgba(255,255,255,0.16)"
            stroke={GLASSES_FRAME}
            strokeWidth={1.7}
          />
          <Path
            d="M 56.6 50.6 L 63.4 50.6 M 36.8 49.6 L 40.2 50.2 M 79.8 50.2 L 83.2 49.6"
            fill="none"
            stroke={GLASSES_FRAME}
            strokeWidth={1.7}
            strokeLinecap="round"
          />
          <Path
            d="M 43 48.6 L 46 47.5 M 66 48.6 L 69 47.5"
            fill="none"
            stroke="rgba(255,255,255,0.65)"
            strokeWidth={1.2}
            strokeLinecap="round"
          />
        </>
      )}
    </Svg>
  );
}

export function CoupleHugSvg({
  male,
  female,
  width = 148,
  height = 98,
}: CoupleHugSvgProps) {
  const m = resolveAttrs(male, 'male');
  const f = resolveAttrs(female, 'female');

  return (
    <Svg width={width} height={height} viewBox="0 0 180 120">
      {/* Kadının arka saç katmanı (-8° sola eğilmiş başla aynı eksende) */}
      <G x={61} y={5}>
        <G rotation={-8} originX={59} originY={56}>
          {f.hairStyle === 'bun' ? (
            <>
              <Circle
                cx={59}
                cy={14}
                r={10.5}
                fill={f.shadowHair}
                stroke={OUTLINE}
                strokeWidth={0.9}
              />
              <Ellipse cx={59} cy={12.5} rx={8.2} ry={6.8} fill={f.hairColor} />
            </>
          ) : f.hairStyle === 'wavy' ? (
            <Path
              d="M 32 42 C 31 16, 44 12, 59 12 C 74 12, 87 16, 86 42 C 91 58, 86 78, 89 98 L 31 98 C 28 78, 27 58, 32 42 Z"
              fill={f.hairColor}
              stroke={OUTLINE}
              strokeWidth={0.9}
              strokeLinejoin="round"
            />
          ) : f.hairStyle === 'curly' ? (
            <>
              <Path
                d={HUG_FEMALE_CURLY_BACK}
                fill={f.hairColor}
                stroke={OUTLINE}
                strokeWidth={0.9}
                strokeLinejoin="round"
              />
              <Path
                d={FEMALE_CURLY_BACK_SHADOW}
                fill="none"
                stroke={f.shadowHair}
                strokeWidth={1.5}
                strokeLinecap="round"
              />
            </>
          ) : (
            <Path
              d="M 32 42 C 32 16, 44 12, 59 12 C 74 12, 86 16, 86 42 L 89 102 L 29 102 Z"
              fill={f.hairColor}
              stroke={OUTLINE}
              strokeWidth={0.9}
              strokeLinejoin="round"
            />
          )}
        </G>
      </G>

      {/* Erkek Gövde & Boyun */}
      <Path
        d="M 16 120 C 18 92, 34 84, 58 84 C 74 84, 88 90, 96 102 L 96 120 Z"
        fill={m.shirtColor}
        stroke={OUTLINE}
        strokeWidth={1.1}
        strokeLinejoin="round"
      />
      <Path d="M 48 84 Q 58 95, 68 84 Z" fill="#FAF7F0" />
      <Path d="M 48 72 L 48 89 Q 58 93, 66 88 L 66 72 Z" fill={SKIN} />
      <Path
        d="M 48 73 Q 57 81, 66 73 L 66 79 Q 57 84, 48 79 Z"
        fill={SKIN_SHADOW}
      />

      {/* Kadın Gövde & Boyun */}
      <Path
        d="M 78 120 L 82 100 C 89 88, 103 84, 120 84 C 142 84, 158 93, 160 120 Z"
        fill={f.shirtColor}
        stroke={OUTLINE}
        strokeWidth={1.1}
        strokeLinejoin="round"
      />
      <Path d="M 110 73 L 110 89 Q 118 93, 126 89 L 126 73 Z" fill={SKIN} />
      <Path
        d="M 110 74 Q 118 81, 126 74 L 126 80 Q 118 84, 110 80 Z"
        fill={SKIN_SHADOW}
      />

      {/* Erkek Kafa (+7° sağa yaslı, gülümseyen gözler) */}
      <G x={4} y={3}>
        <G rotation={7} originX={60} originY={56}>
          <Ellipse
            cx={38}
            cy={54}
            rx={3.2}
            ry={5}
            fill={SKIN}
            stroke={OUTLINE}
            strokeWidth={0.9}
          />
          <Path
            d="M 38.5 44 C 38.5 27, 81.5 27, 81.5 44 C 81.5 54, 79.5 64, 73 72 C 67 77.5, 62 78.5, 59 78.5 C 54 78.5, 45 72, 42 66 C 39.5 60.5, 38.5 53, 38.5 44 Z"
            fill={SKIN}
            stroke={OUTLINE}
            strokeWidth={1.05}
          />
          <Ellipse cx={47} cy={59.5} rx={4.5} ry={2.4} fill="#E89A91" opacity={0.24} />
          <Ellipse cx={74} cy={59.5} rx={4.5} ry={2.4} fill="#E89A91" opacity={0.24} />
          <Path
            d="M 46 52 Q 51.5 47.5, 57 52 M 66 52 Q 71.5 47.5, 77 52"
            fill="none"
            stroke={OUTLINE}
            strokeWidth={1.9}
            strokeLinecap="round"
          />
          <Path
            d="M 45 43.5 Q 51.5 41.2, 57.5 43 M 65.5 43 Q 71.5 41.2, 78 43.5"
            fill="none"
            stroke={m.shadowHair}
            strokeWidth={2.1}
            strokeLinecap="round"
          />
          <Path
            d="M 60 58.5 Q 61.5 60.2, 63 59"
            fill="none"
            stroke={NOSE_STROKE}
            strokeWidth={1.3}
            strokeLinecap="round"
          />
          <Path
            d="M 55 67.8 Q 61 72, 67 67.5"
            fill="none"
            stroke="#8A4E3F"
            strokeWidth={1.75}
            strokeLinecap="round"
          />

          {/* Erkek Ön Saç */}
          <Path
            d="M 37.5 49 L 40 49 L 40 39 Z M 82.5 49 L 80 49 L 80 39 Z"
            fill={m.shadowHair}
          />
          {m.hairStyle === 'straight' ? (
            <Path
              d="M 36.5 49 C 35 29, 44 16, 60 16 C 76 16, 85 29, 83.5 49 L 80 43 C 77 33, 69 30, 62.5 38 C 59.5 34, 57 33, 52.5 38 C 47 32, 41 35, 39.5 43 Z"
              fill={m.hairColor}
              stroke={OUTLINE}
              strokeWidth={0.9}
              strokeLinejoin="round"
            />
          ) : m.hairStyle === 'wavy' ? (
            <Path
              d="M 36.5 49 C 35 29, 43 15, 60 14.5 C 77 15, 85 29, 83.5 49 L 80 43 C 77 31, 67 27, 57 34.5 C 51 38, 43 33, 39.5 43 Z"
              fill={m.hairColor}
              stroke={OUTLINE}
              strokeWidth={0.9}
              strokeLinejoin="round"
            />
          ) : m.hairStyle === 'curly' ? (
            <>
              <Path
                d={HUG_MALE_CURLY_FRONT}
                fill={m.hairColor}
                stroke={OUTLINE}
                strokeWidth={0.9}
                strokeLinejoin="round"
              />
              {MALE_CURLY_SHADOW_STROKES.map((d, idx) => (
                <Path
                  key={`hmcs-${idx}`}
                  d={d}
                  fill="none"
                  stroke={m.shadowHair}
                  strokeWidth={1.5}
                  strokeLinecap="round"
                />
              ))}
              {MALE_CURLY_HI_STROKES.map((d, idx) => (
                <Path
                  key={`hmch-${idx}`}
                  d={d}
                  fill="none"
                  stroke={m.hiHair}
                  strokeWidth={1.3}
                  opacity={0.4}
                  strokeLinecap="round"
                />
              ))}
            </>
          ) : m.hairStyle === 'bun' ? (
            <Path
              d="M 37 49 C 36 31, 41 17, 60 17 C 79 17, 84 31, 83 49 L 80 44 C 79 34, 73 27, 61 29 C 50 30.5, 42 34, 40 44 Z"
              fill={m.hairColor}
              stroke={OUTLINE}
              strokeWidth={0.9}
              strokeLinejoin="round"
            />
          ) : (
            <Path
              d="M 37 49 C 36 31, 41 17, 60 17 C 79 17, 84 31, 83 49 L 80 44 C 79 34, 73 27, 61 29 C 50 30.5, 42 34, 40 44 Z"
              fill={m.hairColor}
              stroke={OUTLINE}
              strokeWidth={0.9}
              strokeLinejoin="round"
            />
          )}

          {/* Erkek Gözlük */}
          {m.glasses === 'round' && (
            <>
              <Circle
                cx={52}
                cy={52}
                r={7.2}
                fill="rgba(255,255,255,0.16)"
                stroke={GLASSES_FRAME}
                strokeWidth={1.6}
              />
              <Circle
                cx={71}
                cy={52}
                r={7.2}
                fill="rgba(255,255,255,0.16)"
                stroke={GLASSES_FRAME}
                strokeWidth={1.6}
              />
              <Path
                d="M 59.2 51.6 Q 61.5 50, 63.8 51.6"
                fill="none"
                stroke={GLASSES_FRAME}
                strokeWidth={1.6}
              />
            </>
          )}
          {m.glasses === 'square' && (
            <>
              <Rect
                x={44.6}
                y={46.8}
                width={14.6}
                height={10.4}
                rx={2.5}
                fill="rgba(255,255,255,0.16)"
                stroke={GLASSES_FRAME}
                strokeWidth={1.6}
              />
              <Rect
                x={63.8}
                y={46.8}
                width={14.6}
                height={10.4}
                rx={2.5}
                fill="rgba(255,255,255,0.16)"
                stroke={GLASSES_FRAME}
                strokeWidth={1.6}
              />
              <Path
                d="M 59.2 50.8 L 63.8 50.8"
                fill="none"
                stroke={GLASSES_FRAME}
                strokeWidth={1.6}
              />
            </>
          )}
        </G>
      </G>

      {/* Kadın Kafa (-8° sola yaslı, başını erkeğin omzuna yaslamış) */}
      <G x={61} y={5}>
        <G rotation={-8} originX={59} originY={56}>
          <Ellipse
            cx={81}
            cy={54}
            rx={3.2}
            ry={5}
            fill={SKIN}
            stroke={OUTLINE}
            strokeWidth={0.9}
          />
          <Circle
            cx={81}
            cy={59.2}
            r={1.8}
            fill="#FAF7F0"
            stroke="#C9932E"
            strokeWidth={0.9}
          />
          <Path
            d="M 37.5 45 C 37.5 27, 81 27, 81 45 C 81 55, 78 65, 70 73 C 65 77.5, 61.5 78.8, 58.5 78.8 C 55.5 78.8, 51.5 77, 46.5 72.5 C 39.5 65, 37.5 55, 37.5 45 Z"
            fill={SKIN}
            stroke={OUTLINE}
            strokeWidth={1.05}
          />
          <Ellipse cx={44} cy={59.5} rx={4.6} ry={2.4} fill="#E89A91" opacity={0.4} />
          <Ellipse cx={72} cy={59.5} rx={4.6} ry={2.4} fill="#E89A91" opacity={0.4} />
          <Path
            d="M 43 52 Q 48.2 47.4, 53.5 52 M 61.5 52 Q 66.8 47.4, 72 52"
            fill="none"
            stroke={OUTLINE}
            strokeWidth={1.9}
            strokeLinecap="round"
          />
          <Path
            d="M 43.2 51.3 L 40.6 49.4 M 71.8 51.3 L 74.4 49.4"
            fill="none"
            stroke={OUTLINE}
            strokeWidth={1.25}
            strokeLinecap="round"
          />
          <Path
            d="M 42.5 43.5 Q 48 40.8, 53.8 43 M 61.2 43 Q 67 40.8, 72.8 43.5"
            fill="none"
            stroke={f.shadowHair}
            strokeWidth={1.6}
            strokeLinecap="round"
          />
          <Path
            d="M 55.5 59.5 Q 57 61, 58.2 59.5"
            fill="none"
            stroke={NOSE_STROKE}
            strokeWidth={1.25}
            strokeLinecap="round"
          />
          <Path
            d="M 52 68 Q 55 66.5, 57.5 67.5 Q 60 66.5, 63 68 Q 60 69.2, 57.5 68.8 Q 55 69.2, 52 68 Z"
            fill="#C9736F"
          />
          <Path d="M 53 68.5 Q 57.5 72.2, 62 68.5 Z" fill="#DD8D89" />

          {/* Kadın Ön Saç */}
          {f.hairStyle === 'bun' ? (
            <>
              <Path
                d="M 46 23 Q 58 19, 70 23"
                fill="none"
                stroke={f.shirtColor}
                strokeWidth={3}
                strokeLinecap="round"
              />
              <Path
                d="M 36 48 C 35 24, 46 18, 59 18 C 72 18, 83 24, 82 48 C 79 36, 68 28, 59 32 C 49 28, 39 36, 36 48 Z"
                fill={f.hairColor}
                stroke={OUTLINE}
                strokeWidth={0.9}
                strokeLinejoin="round"
              />
            </>
          ) : f.hairStyle === 'curly' ? (
            <>
              <Path
                d={FEMALE_CURLY_SIDE_LEFT}
                fill={f.hairColor}
                stroke={OUTLINE}
                strokeWidth={0.75}
                strokeLinejoin="round"
              />
              <Path
                d={FEMALE_CURLY_SIDE_RIGHT}
                fill={f.hairColor}
                stroke={OUTLINE}
                strokeWidth={0.75}
                strokeLinejoin="round"
              />
              <Path
                d={HUG_FEMALE_CURLY_FRONT}
                fill={f.hairColor}
                stroke={OUTLINE}
                strokeWidth={0.9}
                strokeLinejoin="round"
              />
              {FEMALE_CURLY_SHADOW_STROKES.map((d, idx) => (
                <Path
                  key={`hfcs-${idx}`}
                  d={d}
                  fill="none"
                  stroke={f.shadowHair}
                  strokeWidth={1.45}
                  strokeLinecap="round"
                />
              ))}
              {FEMALE_CURLY_HI_STROKES.map((d, idx) => (
                <Path
                  key={`hfch-${idx}`}
                  d={d}
                  fill="none"
                  stroke={f.hiHair}
                  strokeWidth={1.3}
                  opacity={0.36}
                  strokeLinecap="round"
                />
              ))}
            </>
          ) : (
            <>
              <Path
                d="M 36 42 C 34 62, 34 84, 37 104 C 41 90, 41 72, 40 48 Z"
                fill={f.hairColor}
              />
              <Path
                d="M 82 42 C 84 62, 84 84, 81 104 C 77 90, 77 72, 78 48 Z"
                fill={f.hairColor}
              />
              <Path
                d="M 35 48 C 35 20, 46 16, 59 16 C 72 16, 83 20, 83 48 C 80 35, 70 28, 59 33 C 54 29, 39 34, 35 48 Z"
                fill={f.hairColor}
                stroke={OUTLINE}
                strokeWidth={0.9}
                strokeLinejoin="round"
              />
            </>
          )}

          {/* Kadın Gözlük */}
          {f.glasses === 'round' && (
            <>
              <Circle
                cx={48}
                cy={52}
                r={7.1}
                fill="rgba(255,255,255,0.16)"
                stroke={GLASSES_FRAME}
                strokeWidth={1.6}
              />
              <Circle
                cx={67}
                cy={52}
                r={7.1}
                fill="rgba(255,255,255,0.16)"
                stroke={GLASSES_FRAME}
                strokeWidth={1.6}
              />
              <Path
                d="M 55.1 51.6 Q 57.5 50, 59.9 51.6"
                fill="none"
                stroke={GLASSES_FRAME}
                strokeWidth={1.6}
              />
            </>
          )}
          {f.glasses === 'square' && (
            <>
              <Rect
                x={41}
                y={46.8}
                width={14.2}
                height={10.4}
                rx={2.5}
                fill="rgba(255,255,255,0.16)"
                stroke={GLASSES_FRAME}
                strokeWidth={1.6}
              />
              <Rect
                x={59.8}
                y={46.8}
                width={14.2}
                height={10.4}
                rx={2.5}
                fill="rgba(255,255,255,0.16)"
                stroke={GLASSES_FRAME}
                strokeWidth={1.6}
              />
              <Path
                d="M 55.2 50.8 L 59.8 50.8"
                fill="none"
                stroke={GLASSES_FRAME}
                strokeWidth={1.6}
              />
            </>
          )}
        </G>
      </G>

      {/* Ön Sarılan Kollar & Eller */}
      <Path
        d="M 32 102 C 52 108, 86 106, 114 96 C 122 93, 127 98, 124 104 C 118 112, 82 119, 36 118 Z"
        fill={m.shirtColor}
        stroke={OUTLINE}
        strokeWidth={1.05}
        strokeLinejoin="round"
      />
      <Ellipse
        cx={122}
        cy={99}
        rx={5.2}
        ry={4}
        fill={SKIN}
        stroke={OUTLINE}
        strokeWidth={0.95}
      />
      <Path
        d="M 142 102 C 124 94, 102 90, 80 94 C 73 95, 70 100, 74 105 C 82 110, 114 112, 138 115 Z"
        fill={f.shirtColor}
        stroke={OUTLINE}
        strokeWidth={1.05}
        strokeLinejoin="round"
      />
      <Ellipse
        cx={75}
        cy={98.5}
        rx={4.8}
        ry={3.8}
        fill={SKIN}
        stroke={OUTLINE}
        strokeWidth={0.95}
      />
    </Svg>
  );
}

export function buildAvatarHtmlSvg(person: AvatarRenderPerson): string {
  const {
    gender,
    glasses,
    hairStyle,
    hairColor,
    shirtColor,
    hiHair,
    shadowHair,
    darkShirt,
  } = resolveAttrs(person);

  let backHairMarkup =
    gender === 'male' && hairStyle === 'curly'
      ? `<path d="${MALE_CURLY_BACK}" fill="${hairColor}" stroke="${OUTLINE}" stroke-width="0.9" stroke-linejoin="round" />`
      : '';
  if (gender === 'female') {
    if (hairStyle === 'straight') {
      backHairMarkup =
        `<path d="M 30 46 C 29 19, 43 11, 60 11 C 77 11, 91 19, 90 46 L 94 118 L 26 118 Z" fill="${hairColor}" stroke="${OUTLINE}" stroke-width="0.9" stroke-linejoin="round" />` +
        `<path d="M 38 72 L 36 118 L 84 118 L 82 72 Z" fill="${shadowHair}" opacity="0.65" />`;
    } else if (hairStyle === 'wavy') {
      backHairMarkup =
        `<path d="M 29 45 C 28 19, 43 11, 60 11 C 77 11, 92 19, 91 45 C 96 60, 88 73, 93 88 C 96 100, 91 112, 87 118 L 33 118 C 29 112, 24 100, 27 88 C 32 73, 24 60, 29 45 Z" fill="${hairColor}" stroke="${OUTLINE}" stroke-width="0.9" stroke-linejoin="round" />` +
        `<path d="M 37 72 L 36 118 L 84 118 L 83 72 Z" fill="${shadowHair}" opacity="0.58" />`;
    } else if (hairStyle === 'curly') {
      backHairMarkup =
        `<path d="${FEMALE_CURLY_BACK}" fill="${hairColor}" stroke="${OUTLINE}" stroke-width="0.9" stroke-linejoin="round" />` +
        `<path d="${FEMALE_CURLY_BACK_SHADOW}" fill="none" stroke="${adjustHex(hairColor, -26)}" stroke-width="1.5" stroke-linecap="round" opacity="0.5" />`;
    } else {
      backHairMarkup =
        `<circle cx="60" cy="14" r="12" fill="${shadowHair}" stroke="${OUTLINE}" stroke-width="0.9" />` +
        `<ellipse cx="60" cy="12.5" rx="9.5" ry="7.8" fill="${hairColor}" />` +
        `<path d="M 53 11.5 Q 60 8.5, 67 11.5" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="1.3" stroke-linecap="round" />`;
    }
  }

  const clothingMarkup =
    gender === 'female'
      ? `<path d="M 16 120 C 18 96, 33 88, 52 87 L 60 96 L 68 87 C 87 88, 102 96, 104 120 Z" fill="${shirtColor}" stroke="${OUTLINE}" stroke-width="1.05" stroke-linejoin="round" />` +
        `<path d="M 48 87.5 Q 60 100, 72 87.5 L 69 86 Q 60 95.5, 51 86 Z" fill="#FAF7F0" opacity="0.95" />` +
        `<path d="M 52 88 Q 60 96.5, 68 88" fill="none" stroke="#C9932E" stroke-width="0.95" opacity="0.8" />` +
        `<circle cx="60" cy="96" r="1.6" fill="#C9932E" />`
      : `<path d="M 10 120 C 13 94, 30 85.5, 50 85 L 60 94 L 70 85 C 90 85.5, 107 94, 110 120 Z" fill="${shirtColor}" stroke="${OUTLINE}" stroke-width="1.05" stroke-linejoin="round" />` +
        `<path d="M 50 85 Q 60 97, 70 85 L 67 84 Q 60 92, 53 84 Z" fill="#FAF7F0" />` +
        `<path d="M 47 86 Q 53 96, 60 96 Q 67 96, 73 86" fill="none" stroke="${darkShirt}" stroke-width="2" stroke-linecap="round" />`;

  const neckW = gender === 'female' ? 7.2 : 9.4;
  const neckMarkup =
    `<path d="M ${60 - neckW} 73 L ${60 - neckW} 91 Q 60 95, ${60 + neckW} 91 L ${60 + neckW} 73 Z" fill="${SKIN}" />` +
    `<path d="M ${60 - neckW} 74 Q 60 84, ${60 + neckW} 74 L ${60 + neckW} 82 Q 60 87, ${60 - neckW} 82 Z" fill="${SKIN_SHADOW}" />`;

  const earringsMarkup =
    gender === 'female'
      ? `<circle cx="36" cy="59.5" r="1.9" fill="#FAF7F0" stroke="#C9932E" stroke-width="0.9" /><circle cx="84" cy="59.5" r="1.9" fill="#FAF7F0" stroke="#C9932E" stroke-width="0.9" />`
      : '';
  const earsMarkup =
    `<ellipse cx="36" cy="54" rx="3.4" ry="5.5" fill="${SKIN}" stroke="${OUTLINE}" stroke-width="0.89" />` +
    `<ellipse cx="84" cy="54" rx="3.4" ry="5.5" fill="${SKIN}" stroke="${OUTLINE}" stroke-width="0.89" />` +
    `<path d="M 35.5 52 Q 34.8 54, 36 55.8 M 84.5 52 Q 85.2 54, 84 55.8" fill="none" stroke="${SKIN_SHADOW}" stroke-width="1" stroke-linecap="round" />` +
    earringsMarkup;

  const headPath =
    gender === 'female'
      ? 'M 37 45 C 37 27, 83 27, 83 45 C 83 55.5, 80.5 65.5, 72.5 73.5 C 67.5 78.5, 63 79.8, 60 79.8 C 57 79.8, 52.5 78.5, 47.5 73.5 C 39.5 65.5, 37 55.5, 37 45 Z'
      : 'M 36.5 44 C 36.5 25.5, 83.5 25.5, 83.5 44 C 83.5 53.5, 82.2 61.5, 79.8 66.8 C 77.5 72, 69 78.8, 63.5 80.2 L 56.5 80.2 C 51 78.8, 42.5 72, 40.2 66.8 C 37.8 61.5, 36.5 53.5, 36.5 44 Z';

  const blushOp = gender === 'female' ? '0.35' : '0.15';
  const eyeRy = gender === 'female' ? 3.6 : 3.1;
  const eyeRx = gender === 'female' ? 3.5 : 3.2;

  const faceDetailsMarkup =
    `<ellipse cx="43.5" cy="60.2" rx="5" ry="2.6" fill="#E89A91" opacity="${blushOp}" />` +
    `<ellipse cx="76.5" cy="60.2" rx="5" ry="2.6" fill="#E89A91" opacity="${blushOp}" />` +
    `<ellipse cx="48.5" cy="52" rx="5.5" ry="${eyeRy + 0.5}" fill="#FCF9F1" />` +
    `<ellipse cx="71.5" cy="52" rx="5.5" ry="${eyeRy + 0.5}" fill="#FCF9F1" />` +
    `<ellipse cx="48.5" cy="52" rx="${eyeRx}" ry="${eyeRy}" fill="#212A3E" />` +
    `<ellipse cx="71.5" cy="52" rx="${eyeRx}" ry="${eyeRy}" fill="#212A3E" />` +
    `<circle cx="48.5" cy="52.3" r="1.5" fill="#0F1724" />` +
    `<circle cx="71.5" cy="52.3" r="1.5" fill="#0F1724" />` +
    `<circle cx="47.1" cy="50.2" r="1.35" fill="#FFFFFF" />` +
    `<circle cx="70.1" cy="50.2" r="1.35" fill="#FFFFFF" />` +
    (gender === 'female'
      ? `<path d="M 42.6 51.6 Q 48.5 46.8, 54.4 51.6 M 65.6 51.6 Q 71.5 46.8, 77.4 51.6" fill="none" stroke="${OUTLINE}" stroke-width="1.85" stroke-linecap="round" />` +
        `<path d="M 43.2 50.8 L 40.3 48.8 M 44.3 49.6 L 42.1 47.4 M 76.8 50.8 L 79.7 48.8 M 75.7 49.6 L 77.9 47.4" fill="none" stroke="${OUTLINE}" stroke-width="1.25" stroke-linecap="round" />` +
        `<path d="M 44 46.4 Q 48.5 44.4, 53.2 46.2 M 66.8 46.2 Q 71.5 44.4, 76 46.4" fill="none" stroke="${SKIN_SHADOW}" stroke-width="0.95" opacity="0.75" stroke-linecap="round" />` +
        `<path d="M 42.2 43 Q 48.5 40, 54.8 42.4 M 65.2 42.4 Q 71.5 40, 77.8 43" fill="none" stroke="${shadowHair}" stroke-width="1.7" stroke-linecap="round" />` +
        `<path d="M 59 59.8 Q 60 61.6, 61.5 59.8" fill="none" stroke="${NOSE_STROKE}" stroke-width="1.35" stroke-linecap="round" />` +
        `<path d="M 54.4 68.4 Q 57.5 66.8, 60 67.8 Q 62.5 66.8, 65.6 68.4 Q 62.5 69.6, 60 69.2 Q 57.5 69.6, 54.4 68.4 Z" fill="#C9736F" />` +
        `<path d="M 55.5 69 Q 60 73, 64.5 69 Q 60 69.8, 55.5 69 Z" fill="#DD8D89" />` +
        `<path d="M 54.2 68.3 Q 60 70.1, 65.8 68.3" fill="none" stroke="#9C4D4B" stroke-width="0.9" stroke-linecap="round" />`
      : `<path d="M 42.6 51.4 Q 48.5 47.6, 54.4 51.2 M 65.6 51.2 Q 71.5 47.6, 77.4 51.4" fill="none" stroke="${OUTLINE}" stroke-width="1.85" stroke-linecap="round" />` +
        `<path d="M 44 46.8 Q 48.5 45.2, 53.2 46.6 M 66.8 46.6 Q 71.5 45.2, 76 46.8" fill="none" stroke="${SKIN_SHADOW}" stroke-width="0.95" opacity="0.7" stroke-linecap="round" />` +
        `<path d="M 41.5 43 Q 48.4 40.4, 55.2 42.2 M 64.8 42.2 Q 71.6 40.4, 78.5 43" fill="none" stroke="${shadowHair}" stroke-width="2.4" stroke-linecap="round" />` +
        `<path d="M 59.5 51.8 L 58.5 59.2 Q 60 60.8, 62.2 59.8" fill="none" stroke="${NOSE_STROKE}" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" />` +
        `<path d="M 54 68.2 Q 60 72.4, 66 68.2" fill="none" stroke="#8A4E3F" stroke-width="1.75" stroke-linecap="round" />` +
        `<path d="M 57.4 71.8 Q 60 73.1, 62.6 71.8" fill="none" stroke="#D5A17D" stroke-width="1.1" stroke-linecap="round" />`);

  let frontHairMarkup = '';
  if (gender === 'female') {
    if (hairStyle === 'bun') {
      frontHairMarkup =
        `<path d="M 48 22.5 Q 60 18.5, 72 22.5" fill="none" stroke="${shirtColor}" stroke-width="3.2" stroke-linecap="round" />` +
        `<path d="M 35 49 C 34 24, 46 17, 60 17 C 74 17, 86 24, 85 49 C 82 36, 70 28, 60 32 C 50 28, 38 36, 35 49 Z" fill="${hairColor}" stroke="${OUTLINE}" stroke-width="0.9" stroke-linejoin="round" />` +
        `<path d="M 37 42 Q 33 58, 38 71 M 83 42 Q 87 58, 82 71" fill="none" stroke="${hairColor}" stroke-width="2.8" stroke-linecap="round" />` +
        `<path d="M 45 24 Q 54 20, 62 22" fill="none" stroke="${hiHair}" stroke-width="1.6" opacity="0.32" stroke-linecap="round" />`;
    } else if (hairStyle === 'curly') {
      frontHairMarkup =
        `<path d="${FEMALE_CURLY_FRONT}" fill="${hairColor}" stroke="${OUTLINE}" stroke-width="0.9" stroke-linejoin="round" />` +
        `<path d="${FEMALE_CURLY_SIDE_LEFT}" fill="${hairColor}" stroke="${OUTLINE}" stroke-width="0.85" stroke-linejoin="round" />` +
        `<path d="${FEMALE_CURLY_SIDE_RIGHT}" fill="${hairColor}" stroke="${OUTLINE}" stroke-width="0.85" stroke-linejoin="round" />` +
        FEMALE_CURLY_SHADOW_STROKES.map(
          (d) =>
            `<path d="${d}" fill="none" stroke="${adjustHex(hairColor, -26)}" stroke-width="1.35" stroke-linecap="round" opacity="0.55" />`
        ).join('') +
        FEMALE_CURLY_HI_STROKES.map(
          (d) =>
            `<path d="${d}" fill="none" stroke="${hiHair}" stroke-width="1.35" stroke-linecap="round" opacity="0.34" />`
        ).join('');
    } else {
      const locks =
        hairStyle === 'wavy'
          ? `<path d="M 35 42 C 31 58, 36 74, 33 96 C 37 90, 41 72, 39 52 Z" fill="${hairColor}" /><path d="M 85 42 C 89 58, 84 74, 87 96 C 83 90, 79 72, 81 52 Z" fill="${hairColor}" />`
          : hairStyle === 'straight'
            ? `<path d="M 35 42 C 33 62, 33 84, 36 108 C 40 94, 41 72, 39 48 Z" fill="${hairColor}" /><path d="M 85 42 C 87 62, 87 84, 84 108 C 80 94, 79 72, 81 48 Z" fill="${hairColor}" />`
            : '';
      frontHairMarkup =
        locks +
        `<path d="M 34 49 C 34 20, 46 15, 60 15 C 74 15, 86 20, 86 49 C 83 35, 72 28, 61 33 C 57 29, 39 34, 34 49 Z" fill="${hairColor}" stroke="${OUTLINE}" stroke-width="0.9" stroke-linejoin="round" />` +
        `<path d="M 44 23 Q 55 19, 64 21.5" fill="none" stroke="${hiHair}" stroke-width="1.8" opacity="0.32" stroke-linecap="round" />`;
    }
  } else {
    const sideburns = `<path d="M 35 49 L 38 49 L 38 38 Z M 85 49 L 82 49 L 82 38 Z" fill="${shadowHair}" />`;
    if (hairStyle === 'straight') {
      frontHairMarkup =
        sideburns +
        `<path d="M 34.5 50 C 33 28, 43 15, 60 15 C 77 15, 87 28, 85.5 50 L 82 44 C 79 34, 70 31, 63 39 C 60 35, 57 34, 52 39 C 46 33, 40 36, 38 44 Z" fill="${hairColor}" stroke="${OUTLINE}" stroke-width="0.9" stroke-linejoin="round" />` +
        `<path d="M 46 23 Q 59 19, 72 23" fill="none" stroke="${hiHair}" stroke-width="1.6" opacity="0.3" stroke-linecap="round" />`;
    } else if (hairStyle === 'wavy') {
      frontHairMarkup =
        sideburns +
        `<path d="M 34.5 50 C 33 29, 41 14, 60 13.5 C 79 14, 87 29, 85.5 50 L 82 44 C 78 32, 67 27, 57 35 C 51 39, 42 33, 38 44 Z" fill="${hairColor}" stroke="${OUTLINE}" stroke-width="0.9" stroke-linejoin="round" />` +
        `<path d="M 45 23 Q 57 17, 70 23" fill="none" stroke="${hiHair}" stroke-width="1.8" opacity="0.32" stroke-linecap="round" />`;
    } else if (hairStyle === 'curly') {
      frontHairMarkup =
        sideburns +
        `<path d="${MALE_CURLY_FRONT}" fill="${hairColor}" stroke="${OUTLINE}" stroke-width="0.9" stroke-linejoin="round" />` +
        MALE_CURLY_SHADOW_STROKES.map(
          (d) =>
            `<path d="${d}" fill="none" stroke="${adjustHex(hairColor, -26)}" stroke-width="1.35" stroke-linecap="round" opacity="0.58" />`
        ).join('') +
        MALE_CURLY_HI_STROKES.map(
          (d) =>
            `<path d="${d}" fill="none" stroke="${hiHair}" stroke-width="1.35" stroke-linecap="round" opacity="0.34" />`
        ).join('');
    } else if (hairStyle === 'bun') {
      frontHairMarkup =
        sideburns +
        `<path d="M 34.5 50 C 31 35, 35 19, 47 16 C 53 11, 67 11, 73 16 C 85 19, 89 35, 85.5 50 L 82 44 C 78 34, 71 32, 65 37 C 61 31, 56 31, 51 37 C 46 32, 41 35, 38 44 Z" fill="${hairColor}" stroke="${OUTLINE}" stroke-width="0.9" stroke-linejoin="round" />` +
        `<path d="M 47 22 Q 54 18, 60 22 Q 66 18, 73 22" fill="none" stroke="${hiHair}" stroke-width="1.6" opacity="0.3" stroke-linecap="round" />`;
    } else {
      frontHairMarkup =
        sideburns +
        `<path d="M 35 50 C 34 32, 38 17, 60 17 C 82 17, 86 32, 85 50 L 82 46 C 81 36, 75 28, 62 29.5 C 50 31, 41 34, 38 46 Z" fill="${hairColor}" stroke="${OUTLINE}" stroke-width="0.9" stroke-linejoin="round" />` +
        `<path d="M 46 24 Q 58 20, 71 23" fill="none" stroke="${hiHair}" stroke-width="1.6" opacity="0.3" stroke-linecap="round" />`;
    }
  }

  let glassesMarkup = '';
  if (glasses === 'round') {
    glassesMarkup =
      `<circle cx="48.5" cy="52" r="8" fill="rgba(255,255,255,0.16)" stroke="${GLASSES_FRAME}" stroke-width="1.7" />` +
      `<circle cx="71.5" cy="52" r="8" fill="rgba(255,255,255,0.16)" stroke="${GLASSES_FRAME}" stroke-width="1.7" />` +
      `<path d="M 56.5 51.6 Q 60 49.5, 63.5 51.6 M 37 50.2 L 40.5 51.5 M 79.5 51.5 L 83 50.2" fill="none" stroke="${GLASSES_FRAME}" stroke-width="1.7" stroke-linecap="round" />` +
      `<path d="M 44.5 48.2 L 47 46.8 M 67.5 48.2 L 70 46.8" fill="none" stroke="rgba(255,255,255,0.65)" stroke-width="1.2" stroke-linecap="round" />`;
  } else if (glasses === 'square') {
    glassesMarkup =
      `<rect x="40.2" y="46.4" width="16.4" height="11.4" rx="2.8" fill="rgba(255,255,255,0.16)" stroke="${GLASSES_FRAME}" stroke-width="1.7" />` +
      `<rect x="63.4" y="46.4" width="16.4" height="11.4" rx="2.8" fill="rgba(255,255,255,0.16)" stroke="${GLASSES_FRAME}" stroke-width="1.7" />` +
      `<path d="M 56.6 50.6 L 63.4 50.6 M 36.8 49.6 L 40.2 50.2 M 79.8 50.2 L 83.2 49.6" fill="none" stroke="${GLASSES_FRAME}" stroke-width="1.7" stroke-linecap="round" />` +
      `<path d="M 43 48.6 L 46 47.5 M 66 48.6 L 69 47.5" fill="none" stroke="rgba(255,255,255,0.65)" stroke-width="1.2" stroke-linecap="round" />`;
  }

  return `<svg viewBox="0 0 120 120" width="100%" height="100%">
    ${backHairMarkup}
    ${clothingMarkup}
    ${neckMarkup}
    ${earsMarkup}
    <path d="${headPath}" fill="${SKIN}" stroke="${OUTLINE}" stroke-width="1.05" />
    ${faceDetailsMarkup}
    ${frontHairMarkup}
    ${glassesMarkup}
  </svg>`;
}

export function buildCoupleHugHtmlSvg(
  male: AvatarRenderPerson,
  female: AvatarRenderPerson
): string {
  const m = resolveAttrs(male, 'male');
  const f = resolveAttrs(female, 'female');

  const mBack =
    m.hairStyle === 'curly'
      ? `<g transform="translate(4,3) rotate(7 60 56)"><path d="${MALE_CURLY_BACK}" fill="${m.hairColor}" stroke="${OUTLINE}" stroke-width="0.9" stroke-linejoin="round" /></g>`
      : '';

  const fBack =
    f.hairStyle === 'bun'
      ? `<g transform="translate(61,5) rotate(-8 59 56)"><circle cx="59" cy="14" r="10.5" fill="${f.shadowHair}" stroke="${OUTLINE}" stroke-width="0.9" /><ellipse cx="59" cy="12.5" rx="8.2" ry="6.8" fill="${f.hairColor}" /></g>`
      : f.hairStyle === 'wavy'
        ? `<g transform="translate(61,5) rotate(-8 59 56)"><path d="M 32 42 C 31 16, 44 12, 59 12 C 74 12, 87 16, 86 42 C 91 58, 86 78, 89 98 L 31 98 C 28 78, 27 58, 32 42 Z" fill="${f.hairColor}" stroke="${OUTLINE}" stroke-width="0.9" stroke-linejoin="round" /></g>`
        : f.hairStyle === 'curly'
          ? `<g transform="translate(61,5) rotate(-8 59 56)"><path d="${HUG_FEMALE_CURLY_BACK}" fill="${f.hairColor}" stroke="${OUTLINE}" stroke-width="0.9" stroke-linejoin="round" /><path d="${FEMALE_CURLY_BACK_SHADOW}" fill="none" stroke="${adjustHex(f.hairColor, -26)}" stroke-width="1.4" stroke-linecap="round" opacity="0.48" /></g>`
          : `<g transform="translate(61,5) rotate(-8 59 56)"><path d="M 32 42 C 32 16, 44 12, 59 12 C 74 12, 86 16, 86 42 L 89 102 L 29 102 Z" fill="${f.hairColor}" stroke="${OUTLINE}" stroke-width="0.9" stroke-linejoin="round" /></g>`;

  const mBody =
    `<path d="M 16 120 C 18 92, 34 84, 58 84 C 74 84, 88 90, 96 102 L 96 120 Z" fill="${m.shirtColor}" stroke="${OUTLINE}" stroke-width="1.1" stroke-linejoin="round" />` +
    `<path d="M 48 84 Q 58 95, 68 84 Z" fill="#FAF7F0" />` +
    `<path d="M 48 72 L 48 89 Q 58 93, 66 88 L 66 72 Z" fill="${SKIN}" />` +
    `<path d="M 48 73 Q 57 81, 66 73 L 66 79 Q 57 84, 48 79 Z" fill="${SKIN_SHADOW}" />`;

  const fBody =
    `<path d="M 78 120 L 82 100 C 89 88, 103 84, 120 84 C 142 84, 158 93, 160 120 Z" fill="${f.shirtColor}" stroke="${OUTLINE}" stroke-width="1.1" stroke-linejoin="round" />` +
    `<path d="M 110 73 L 110 89 Q 118 93, 126 89 L 126 73 Z" fill="${SKIN}" />` +
    `<path d="M 110 74 Q 118 81, 126 74 L 126 80 Q 118 84, 110 80 Z" fill="${SKIN_SHADOW}" />`;

  const mHairFront =
    m.hairStyle === 'straight'
      ? `<path d="M 36.5 49 C 35 29, 44 16, 60 16 C 76 16, 85 29, 83.5 49 L 80 43 C 77 33, 69 30, 62.5 38 C 59.5 34, 57 33, 52.5 38 C 47 32, 41 35, 39.5 43 Z" fill="${m.hairColor}" stroke="${OUTLINE}" stroke-width="0.9" stroke-linejoin="round" />`
      : m.hairStyle === 'wavy'
        ? `<path d="M 36.5 49 C 35 29, 43 15, 60 14.5 C 77 15, 85 29, 83.5 49 L 80 43 C 77 31, 67 27, 57 34.5 C 51 38, 43 33, 39.5 43 Z" fill="${m.hairColor}" stroke="${OUTLINE}" stroke-width="0.9" stroke-linejoin="round" />`
        : m.hairStyle === 'curly'
          ? `<path d="${HUG_MALE_CURLY_FRONT}" fill="${m.hairColor}" stroke="${OUTLINE}" stroke-width="0.9" stroke-linejoin="round" />` +
            MALE_CURLY_SHADOW_STROKES.map(
              (d) =>
                `<path d="${d}" fill="none" stroke="${adjustHex(m.hairColor, -26)}" stroke-width="1.3" stroke-linecap="round" opacity="0.56" />`
            ).join('') +
            MALE_CURLY_HI_STROKES.map(
              (d) =>
                `<path d="${d}" fill="none" stroke="${m.hiHair}" stroke-width="1.3" stroke-linecap="round" opacity="0.32" />`
            ).join('')
          : m.hairStyle === 'bun'
            ? `<path d="M 36.5 49 C 33.5 35, 37 20, 48 17 C 53.5 12, 66.5 12, 72 17 C 83 20, 86.5 35, 83.5 49 L 80 43 C 76 34, 70 32, 65 36.5 C 61 31, 56 31, 52 36.5 C 47 32, 42 35, 39.5 43 Z" fill="${m.hairColor}" stroke="${OUTLINE}" stroke-width="0.9" stroke-linejoin="round" />`
          : `<path d="M 37 49 C 36 31, 41 17, 60 17 C 79 17, 84 31, 83 49 L 80 44 C 79 34, 73 27, 61 29 C 50 30.5, 42 34, 40 44 Z" fill="${m.hairColor}" stroke="${OUTLINE}" stroke-width="0.9" stroke-linejoin="round" />`;

  const mGlass =
    m.glasses === 'round'
      ? `<circle cx="52" cy="52" r="7.2" fill="rgba(255,255,255,0.16)" stroke="${GLASSES_FRAME}" stroke-width="1.6" /><circle cx="71" cy="52" r="7.2" fill="rgba(255,255,255,0.16)" stroke="${GLASSES_FRAME}" stroke-width="1.6" /><path d="M 59.2 51.6 Q 61.5 50, 63.8 51.6" fill="none" stroke="${GLASSES_FRAME}" stroke-width="1.6" />`
      : m.glasses === 'square'
        ? `<rect x="44.6" y="46.8" width="14.6" height="10.4" rx="2.5" fill="rgba(255,255,255,0.16)" stroke="${GLASSES_FRAME}" stroke-width="1.6" /><rect x="63.8" y="46.8" width="14.6" height="10.4" rx="2.5" fill="rgba(255,255,255,0.16)" stroke="${GLASSES_FRAME}" stroke-width="1.6" /><path d="M 59.2 50.8 L 63.8 50.8" fill="none" stroke="${GLASSES_FRAME}" stroke-width="1.6" />`
        : '';

  const mHead =
    `<g transform="translate(4,3) rotate(7 60 56)">` +
    `<ellipse cx="38" cy="54" rx="3.2" ry="5" fill="${SKIN}" stroke="${OUTLINE}" stroke-width="0.9" />` +
    `<path d="M 38.5 44 C 38.5 27, 81.5 27, 81.5 44 C 81.5 54, 79.5 64, 73 72 C 67 77.5, 62 78.5, 59 78.5 C 54 78.5, 45 72, 42 66 C 39.5 60.5, 38.5 53, 38.5 44 Z" fill="${SKIN}" stroke="${OUTLINE}" stroke-width="1.05" />` +
    `<ellipse cx="47" cy="59.5" rx="4.5" ry="2.4" fill="#E89A91" opacity="0.24" /><ellipse cx="74" cy="59.5" rx="4.5" ry="2.4" fill="#E89A91" opacity="0.24" />` +
    `<path d="M 46 52 Q 51.5 47.5, 57 52 M 66 52 Q 71.5 47.5, 77 52" fill="none" stroke="${OUTLINE}" stroke-width="1.9" stroke-linecap="round" />` +
    `<path d="M 45 43.5 Q 51.5 41.2, 57.5 43 M 65.5 43 Q 71.5 41.2, 78 43.5" fill="none" stroke="${m.shadowHair}" stroke-width="2.1" stroke-linecap="round" />` +
    `<path d="M 60 58.5 Q 61.5 60.2, 63 59" fill="none" stroke="${NOSE_STROKE}" stroke-width="1.3" stroke-linecap="round" />` +
    `<path d="M 55 67.8 Q 61 72, 67 67.5" fill="none" stroke="#8A4E3F" stroke-width="1.75" stroke-linecap="round" />` +
    `<path d="M 37.5 49 L 40 49 L 40 39 Z M 82.5 49 L 80 49 L 80 39 Z" fill="${m.shadowHair}" />` +
    mHairFront +
    mGlass +
    `</g>`;

  const fHairFront =
    f.hairStyle === 'bun'
      ? `<path d="M 46 23 Q 58 19, 70 23" fill="none" stroke="${f.shirtColor}" stroke-width="3" stroke-linecap="round" /><path d="M 36 48 C 35 24, 46 18, 59 18 C 72 18, 83 24, 82 48 C 79 36, 68 28, 59 32 C 49 28, 39 36, 36 48 Z" fill="${f.hairColor}" stroke="${OUTLINE}" stroke-width="0.9" stroke-linejoin="round" />`
      : f.hairStyle === 'curly'
        ? `<path d="${FEMALE_CURLY_SIDE_LEFT}" fill="${f.hairColor}" stroke="${OUTLINE}" stroke-width="0.8" stroke-linejoin="round" />` +
          `<path d="${FEMALE_CURLY_SIDE_RIGHT}" fill="${f.hairColor}" stroke="${OUTLINE}" stroke-width="0.8" stroke-linejoin="round" />` +
          `<path d="${HUG_FEMALE_CURLY_FRONT}" fill="${f.hairColor}" stroke="${OUTLINE}" stroke-width="0.9" stroke-linejoin="round" />` +
          FEMALE_CURLY_SHADOW_STROKES.map(
            (d) =>
              `<path d="${d}" fill="none" stroke="${adjustHex(f.hairColor, -26)}" stroke-width="1.3" stroke-linecap="round" opacity="0.54" />`
          ).join('') +
          FEMALE_CURLY_HI_STROKES.map(
            (d) =>
              `<path d="${d}" fill="none" stroke="${f.hiHair}" stroke-width="1.3" stroke-linecap="round" opacity="0.32" />`
          ).join('')
        : `<path d="M 36 42 C 34 62, 34 84, 37 104 C 41 90, 41 72, 40 48 Z" fill="${f.hairColor}" /><path d="M 82 42 C 84 62, 84 84, 81 104 C 77 90, 77 72, 78 48 Z" fill="${f.hairColor}" /><path d="M 35 48 C 35 20, 46 16, 59 16 C 72 16, 83 20, 83 48 C 80 35, 70 28, 59 33 C 54 29, 39 34, 35 48 Z" fill="${f.hairColor}" stroke="${OUTLINE}" stroke-width="0.9" stroke-linejoin="round" />`;

  const fGlass =
    f.glasses === 'round'
      ? `<circle cx="48" cy="52" r="7.1" fill="rgba(255,255,255,0.16)" stroke="${GLASSES_FRAME}" stroke-width="1.6" /><circle cx="67" cy="52" r="7.1" fill="rgba(255,255,255,0.16)" stroke="${GLASSES_FRAME}" stroke-width="1.6" /><path d="M 55.1 51.6 Q 57.5 50, 59.9 51.6" fill="none" stroke="${GLASSES_FRAME}" stroke-width="1.6" />`
      : f.glasses === 'square'
        ? `<rect x="41" y="46.8" width="14.2" height="10.4" rx="2.5" fill="rgba(255,255,255,0.16)" stroke="${GLASSES_FRAME}" stroke-width="1.6" /><rect x="59.8" y="46.8" width="14.2" height="10.4" rx="2.5" fill="rgba(255,255,255,0.16)" stroke="${GLASSES_FRAME}" stroke-width="1.6" /><path d="M 55.2 50.8 L 59.8 50.8" fill="none" stroke="${GLASSES_FRAME}" stroke-width="1.6" />`
        : '';

  const fHead =
    `<g transform="translate(61,5) rotate(-8 59 56)">` +
    `<ellipse cx="81" cy="54" rx="3.2" ry="5" fill="${SKIN}" stroke="${OUTLINE}" stroke-width="0.9" />` +
    `<circle cx="81" cy="59.2" r="1.8" fill="#FAF7F0" stroke="#C9932E" stroke-width="0.9" />` +
    `<path d="M 37.5 45 C 37.5 27, 81 27, 81 45 C 81 55, 78 65, 70 73 C 65 77.5, 61.5 78.8, 58.5 78.8 C 55.5 78.8, 51.5 77, 46.5 72.5 C 39.5 65, 37.5 55, 37.5 45 Z" fill="${SKIN}" stroke="${OUTLINE}" stroke-width="1.05" />` +
    `<ellipse cx="44" cy="59.5" rx="4.6" ry="2.4" fill="#E89A91" opacity="0.4" /><ellipse cx="72" cy="59.5" rx="4.6" ry="2.4" fill="#E89A91" opacity="0.4" />` +
    `<path d="M 43 52 Q 48.2 47.4, 53.5 52 M 61.5 52 Q 66.8 47.4, 72 52" fill="none" stroke="${OUTLINE}" stroke-width="1.9" stroke-linecap="round" />` +
    `<path d="M 43.2 51.3 L 40.6 49.4 M 71.8 51.3 L 74.4 49.4" fill="none" stroke="${OUTLINE}" stroke-width="1.25" stroke-linecap="round" />` +
    `<path d="M 42.5 43.5 Q 48 40.8, 53.8 43 M 61.2 43 Q 67 40.8, 72.8 43.5" fill="none" stroke="${f.shadowHair}" stroke-width="1.6" stroke-linecap="round" />` +
    `<path d="M 55.5 59.5 Q 57 61, 58.2 59.5" fill="none" stroke="${NOSE_STROKE}" stroke-width="1.25" stroke-linecap="round" />` +
    `<path d="M 52 68 Q 55 66.5, 57.5 67.5 Q 60 66.5, 63 68 Q 60 69.2, 57.5 68.8 Q 55 69.2, 52 68 Z" fill="#C9736F" /><path d="M 53 68.5 Q 57.5 72.2, 62 68.5 Z" fill="#DD8D89" />` +
    fHairFront +
    fGlass +
    `</g>`;

  const hugArms =
    `<path d="M 32 102 C 52 108, 86 106, 114 96 C 122 93, 127 98, 124 104 C 118 112, 82 119, 36 118 Z" fill="${m.shirtColor}" stroke="${OUTLINE}" stroke-width="1.05" stroke-linejoin="round" />` +
    `<ellipse cx="122" cy="99" rx="5.2" ry="4" fill="${SKIN}" stroke="${OUTLINE}" stroke-width="0.95" />` +
    `<path d="M 142 102 C 124 94, 102 90, 80 94 C 73 95, 70 100, 74 105 C 82 110, 114 112, 138 115 Z" fill="${f.shirtColor}" stroke="${OUTLINE}" stroke-width="1.05" stroke-linejoin="round" />` +
    `<ellipse cx="75" cy="98.5" rx="4.8" ry="3.8" fill="${SKIN}" stroke="${OUTLINE}" stroke-width="0.95" />`;

  return `<svg viewBox="0 0 180 120" width="100%" height="100%">
    ${mBack}
    ${fBack}
    ${mBody}
    ${fBody}
    ${mHead}
    ${fHead}
    ${hugArms}
  </svg>`;
}
