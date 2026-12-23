import React from 'react';
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
  Text as SvgText,
} from 'react-native-svg';
import type { MoodEmojiId } from '../types/app';

export interface MoodEmojiMeta {
  id: MoodEmojiId;
  label: string;
  category: 'passion' | 'daily';
  hintFeeling: string;
}

export const MOOD_EMOJIS_3D: ReadonlyArray<MoodEmojiMeta> = [
  { id: 'lip_bite', label: 'Dudak Isırma', category: 'passion', hintFeeling: 'Aklından çıkmıyorsun' },
  { id: 'kiss_lips', label: 'Dolgun Dudak', category: 'passion', hintFeeling: 'Dudaklarını özledi' },
  { id: 'fire_desire', label: 'Ateşli', category: 'passion', hintFeeling: 'Sana fena düştü' },
  { id: 'heart_eyes', label: 'Aşk Dolu', category: 'passion', hintFeeling: 'Gözleri kalp dolu' },
  { id: 'wink_kiss', label: 'Öpücük', category: 'passion', hintFeeling: 'Öpücük yolladı' },
  { id: 'shy_flirt', label: 'Utangaç Flört', category: 'passion', hintFeeling: 'Sana bakıp kızardı' },
  { id: 'melt_love', label: 'Sana Eriyor', category: 'passion', hintFeeling: 'Sevginden eridi' },
  { id: 'warm_hug', label: 'Sarılma', category: 'passion', hintFeeling: 'Sana sarılmak istiyor' },
  { id: 'miss_you', label: 'Özledim', category: 'daily', hintFeeling: 'Seni çok özledi' },
  { id: 'pout_trip', label: 'Trip Atıyor', category: 'daily', hintFeeling: 'Tatlı trip modunda' },
  { id: 'needy_eyes', label: 'İlgi İstiyor', category: 'daily', hintFeeling: 'Acil ilgi bekliyor' },
  { id: 'coffee_coma', label: 'Kahve Koması', category: 'daily', hintFeeling: 'Kahveyle ayakta' },
  { id: 'sleepy_head', label: 'Uykusuz', category: 'daily', hintFeeling: 'Gözleri kapanıyor' },
  { id: 'hungry_drool', label: 'Kurt Gibi Aç', category: 'daily', hintFeeling: 'Yemek hayal ediyor' },
  { id: 'goofy_tongue', label: 'Şapşal Mod', category: 'daily', hintFeeling: 'Şapşal şapşal bakıyor' },
  { id: 'low_battery', label: 'Pil Bitti', category: 'daily', hintFeeling: 'Enerjisi tükendi' },
];

export function getMoodEmojiMeta(id?: MoodEmojiId | string | null): MoodEmojiMeta {
  const found = MOOD_EMOJIS_3D.find((item) => item.id === id);
  return found ?? MOOD_EMOJIS_3D[3];
}

function getSpherePalette(id: MoodEmojiId): [string, string, string] {
  switch (id) {
    case 'fire_desire':
      return ['#FFC371', '#F46036', '#A81D2D'];
    case 'kiss_lips':
      return ['#FFE4EC', '#F99DB7', '#C84B78'];
    case 'lip_bite':
    case 'shy_flirt':
      return ['#FFE9DE', '#F9B09F', '#CC685D'];
    case 'melt_love':
      return ['#FFF199', '#F8B53E', '#CE741B'];
    case 'pout_trip':
      return ['#FFE0B2', '#F79D4E', '#C44D29'];
    case 'sleepy_head':
      return ['#FCEB9C', '#E8BD5E', '#A87D2F'];
    case 'low_battery':
      return ['#EFE4B8', '#D3B86A', '#8E7334'];
    default:
      return ['#FFF29C', '#F7BA3E', '#C97814'];
  }
}

export function MoodEmoji3DSvg({
  id = 'heart_eyes',
  size = 44,
}: {
  id?: MoodEmojiId;
  size?: number;
}) {
  const uid = `m3d_${id}`;
  const [cTop, cMid, cBot] = getSpherePalette(id);

  const renderKissLipsCenterpiece = () => (
    <G>
      <Ellipse cx={50} cy={83} rx={30} ry={7} fill="rgba(120, 22, 46, 0.22)" />
      {/* Sculpted glossy 3D ruby lips */}
      <Path
        d="M 14 52 C 22 33, 41 29, 50 40 C 59 29, 78 33, 86 52 C 74 49, 60 54, 50 56 C 40 54, 26 49, 14 52 Z"
        fill={`url(#${uid}_lip_top)`}
        stroke="#7B112B"
        strokeWidth={1.6}
        strokeLinejoin="round"
      />
      <Path
        d="M 14 52 C 23 73, 38 78, 50 78 C 62 78, 77 73, 86 52 C 74 51, 61 55, 50 57 C 39 55, 26 51, 14 52 Z"
        fill={`url(#${uid}_lip_bot)`}
        stroke="#7B112B"
        strokeWidth={1.6}
        strokeLinejoin="round"
      />
      <Path
        d="M 22 52 C 35 55, 65 55, 78 52 C 67 57, 33 57, 22 52 Z"
        fill="#57091B"
      />
      {/* Plump 3D highlights */}
      <Path
        d="M 29 41 C 36 37, 43 39, 47 43"
        fill="none"
        stroke="rgba(255,255,255,0.65)"
        strokeWidth={3.2}
        strokeLinecap="round"
      />
      <Ellipse cx={43} cy={65} rx={12} ry={4.2} fill="rgba(255,255,255,0.52)" transform="rotate(-5 43 65)" />
      <Circle cx={63} cy={62} r={2.8} fill="rgba(255,255,255,0.48)" />
      {/* Floating glossy heart */}
      <Path
        d="M 79 25 C 79 19, 70 19, 70 25 C 70 30, 79 34, 79 37 C 79 34, 88 30, 88 25 C 88 19, 79 19, 79 25 Z"
        fill="#E53955"
        stroke="#8E162B"
        strokeWidth={1}
      />
      <Circle cx={75} cy={23} r={1.8} fill="rgba(255,255,255,0.7)" />
    </G>
  );

  const renderBaseHead = () => (
    <G>
      <Ellipse cx={50} cy={90} rx={30} ry={6.5} fill="rgba(24, 37, 56, 0.16)" />
      <Circle cx={50} cy={49} r={40} fill={`url(#${uid}_sphere)`} stroke="#8D5611" strokeWidth={0.9} strokeOpacity={0.28} />
      {/* Specular 3D gloss */}
      <Ellipse cx={36} cy={25} rx={19} ry={10} fill="rgba(255,255,255,0.55)" transform="rotate(-18 36 25)" />
      <Circle cx={24} cy={35} r={4} fill="rgba(255,255,255,0.38)" />
      {/* Warm rim reflection */}
      <Path
        d="M 22 71 C 32 85, 68 85, 78 71"
        fill="none"
        stroke="rgba(255, 240, 195, 0.42)"
        strokeWidth={3}
        strokeLinecap="round"
      />
      {/* Rosy cheeks */}
      <Ellipse cx={26} cy={56} rx={9.5} ry={6} fill={`url(#${uid}_blush)`} />
      <Ellipse cx={74} cy={56} rx={9.5} ry={6} fill={`url(#${uid}_blush)`} />
    </G>
  );

  const renderHeartShape = (cx: number, cy: number, s: number, fill = '#E53955') => (
    <G transform={`translate(${cx}, ${cy}) scale(${s})`}>
      <Path
        d="M 0 -4 C 0 -10, -10 -10, -10 -2.5 C -10 3.5, 0 8, 0 11.5 C 0 8, 10 3.5, 10 -2.5 C 10 -10, 0 -10, 0 -4 Z"
        fill={fill}
        stroke="#7D142A"
        strokeWidth={1.1}
        strokeLinejoin="round"
      />
      <Ellipse cx={-4} cy={-4.5} rx={2.5} ry={1.6} fill="rgba(255,255,255,0.62)" transform="rotate(-25 -4 -4.5)" />
    </G>
  );

  const renderFace = () => {
    switch (id) {
      case 'lip_bite':
        return (
          <G>
            {/* Flirty eyebrows */}
            <Path d="M 24 34 Q 34 29 42 35" fill="none" stroke="#4D241C" strokeWidth={2.8} strokeLinecap="round" />
            <Path d="M 58 31 Q 68 25 77 33" fill="none" stroke="#4D241C" strokeWidth={2.8} strokeLinecap="round" />
            {/* Half-lidded sultry glossy eyes */}
            <Path d="M 24 44 Q 33 50 42 44" fill="#FFFFFF" stroke="#4D241C" strokeWidth={1.8} />
            <Circle cx={34} cy={45.5} r={3.8} fill="#361614" />
            <Circle cx={32.8} cy={44.2} r={1.3} fill="#FFFFFF" />
            <Path d="M 22 43 Q 33 38 43 44" fill="none" stroke="#361614" strokeWidth={3} strokeLinecap="round" />

            <Path d="M 58 44 Q 67 50 76 44" fill="#FFFFFF" stroke="#4D241C" strokeWidth={1.8} />
            <Circle cx={66} cy={45.5} r={3.8} fill="#361614" />
            <Circle cx={64.8} cy={44.2} r={1.3} fill="#FFFFFF" />
            <Path d="M 57 44 Q 67 38 78 43" fill="none" stroke="#361614" strokeWidth={3} strokeLinecap="round" />

            {/* Glossy crimson lips with teeth biting lower right lip */}
            <Path
              d="M 33 65 C 39 58, 46 58, 50 61 C 55 58, 62 58, 68 65 C 58 64, 42 64, 33 65 Z"
              fill="#D9294C"
              stroke="#6F0F26"
              strokeWidth={1.2}
            />
            <Path
              d="M 34 65 C 38 74, 46 76, 52 76 C 60 76, 65 73, 67 65 C 58 66, 42 66, 34 65 Z"
              fill="#F13D60"
              stroke="#6F0F26"
              strokeWidth={1.2}
            />
            {/* Crisp white upper teeth gently biting right side of lower lip */}
            <Path
              d="M 50 63 L 62 63 Q 63 68 58 68.5 L 51 68.5 Q 49 68 50 63 Z"
              fill="#FFFFFF"
              stroke="#6F0F26"
              strokeWidth={0.9}
            />
            <Ellipse cx={43} cy={71.5} rx={5.5} ry={2.2} fill="rgba(255,255,255,0.58)" />
            {renderHeartShape(81, 22, 0.72, '#E53955')}
          </G>
        );
      case 'fire_desire':
        return (
          <G>
            {/* Flame glow crown */}
            <Path
              d="M 50 4 C 55 13, 66 15, 63 26 C 60 32, 41 32, 37 26 C 34 15, 45 14, 50 4 Z"
              fill="#FF6B2B"
              opacity={0.9}
            />
            <Path
              d="M 50 11 C 53 16, 58 18, 56 24 C 54 27, 46 27, 44 24 C 42 18, 47 16, 50 11 Z"
              fill="#FFE066"
            />
            {/* Intense brows & eyes */}
            <Path d="M 22 38 L 42 43" stroke="#4D1912" strokeWidth={3.2} strokeLinecap="round" />
            <Path d="M 78 38 L 58 43" stroke="#4D1912" strokeWidth={3.2} strokeLinecap="round" />
            <Ellipse cx={33} cy={49} rx={6.5} ry={5.5} fill="#FFFFFF" />
            <Circle cx={34} cy={49} r={3.6} fill="#36110D" />
            <Circle cx={32.8} cy={47.5} r={1.3} fill="#FFFFFF" />
            <Ellipse cx={67} cy={49} rx={6.5} ry={5.5} fill="#FFFFFF" />
            <Circle cx={66} cy={49} r={3.6} fill="#36110D" />
            <Circle cx={64.8} cy={47.5} r={1.3} fill="#FFFFFF" />
            {/* Confident smirk */}
            <Path
              d="M 35 67 Q 50 75 67 62"
              fill="none"
              stroke="#4D1912"
              strokeWidth={3.2}
              strokeLinecap="round"
            />
          </G>
        );
      case 'heart_eyes':
        return (
          <G>
            {renderHeartShape(33, 44, 1.15, '#E52E4D')}
            {renderHeartShape(67, 44, 1.15, '#E52E4D')}
            <Path
              d="M 30 61 Q 50 83 70 61 Z"
              fill="#7A1D1B"
              stroke="#5A1512"
              strokeWidth={1.6}
              strokeLinejoin="round"
            />
            <Path d="M 34 62 Q 50 66 66 62" fill="none" stroke="#FFFFFF" strokeWidth={3.2} strokeLinecap="round" />
            <Path d="M 39 71 Q 50 77 61 71 Q 50 68 39 71 Z" fill="#F25F74" />
          </G>
        );
      case 'wink_kiss':
        return (
          <G>
            {/* Left open glossy eye */}
            <Ellipse cx={33} cy={45} rx={6.2} ry={7.8} fill="#3D220B" />
            <Circle cx={31.5} cy={42} r={2.3} fill="#FFFFFF" />
            <Circle cx={35} cy={48} r={1.1} fill="rgba(255,255,255,0.65)" />
            {/* Right playful wink */}
            <Path d="M 59 46 Q 67 37 75 46" fill="none" stroke="#3D220B" strokeWidth={3.6} strokeLinecap="round" />
            {/* Puckered 3D kiss lips */}
            <Path
              d="M 46 61 C 54 61, 56 66, 51 67 C 57 68, 56 75, 45 73"
              fill="none"
              stroke="#B81D3B"
              strokeWidth={4}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {renderHeartShape(79, 58, 0.85, '#E53955')}
          </G>
        );
      case 'shy_flirt':
        return (
          <G>
            {/* Soft peeking glossy eyes */}
            <Circle cx={34} cy={46} r={6.5} fill="#FFFFFF" stroke="#5A2A22" strokeWidth={1.2} />
            <Circle cx={35} cy={44} r={4.2} fill="#361914" />
            <Circle cx={33.5} cy={42.5} r={1.6} fill="#FFFFFF" />
            <Circle cx={66} cy={46} r={6.5} fill="#FFFFFF" stroke="#5A2A22" strokeWidth={1.2} />
            <Circle cx={65} cy={44} r={4.2} fill="#361914" />
            <Circle cx={63.5} cy={42.5} r={1.6} fill="#FFFFFF" />
            {/* Extra deep blush */}
            <Ellipse cx={24} cy={56} rx={11} ry={6.5} fill="rgba(235, 90, 108, 0.45)" />
            <Ellipse cx={76} cy={56} rx={11} ry={6.5} fill="rgba(235, 90, 108, 0.45)" />
            {/* Cute shy wavy smile */}
            <Path d="M 38 66 Q 44 71 50 67 Q 56 71 62 66" fill="none" stroke="#6F2F28" strokeWidth={3} strokeLinecap="round" />
            {renderHeartShape(50, 22, 0.56, '#E53955')}
          </G>
        );
      case 'melt_love':
        return (
          <G>
            {/* Dripping dreamy wave */}
            <Path
              d="M 14 58 Q 20 88 30 88 Q 38 88 42 78 Q 48 93 58 84 Q 68 91 74 75 Q 84 82 86 58"
              fill={cMid}
              stroke="#B56A13"
              strokeWidth={0.8}
              strokeOpacity={0.35}
            />
            <Path d="M 27 45 Q 34 38 41 45" fill="none" stroke="#522C0B" strokeWidth={3.4} strokeLinecap="round" />
            <Path d="M 59 45 Q 66 38 73 45" fill="none" stroke="#522C0B" strokeWidth={3.4} strokeLinecap="round" />
            <Path d="M 39 62 Q 50 72 61 62" fill="none" stroke="#522C0B" strokeWidth={3.2} strokeLinecap="round" />
            {renderHeartShape(22, 22, 0.65, '#E53955')}
            {renderHeartShape(79, 25, 0.55, '#F25F74')}
          </G>
        );
      case 'warm_hug':
        return (
          <G>
            <Path d="M 26 42 Q 33 34 40 42" fill="none" stroke="#4D290A" strokeWidth={3.6} strokeLinecap="round" />
            <Path d="M 60 42 Q 67 34 74 42" fill="none" stroke="#4D290A" strokeWidth={3.6} strokeLinecap="round" />
            <Path d="M 36 56 Q 50 67 64 56" fill="none" stroke="#4D290A" strokeWidth={3.2} strokeLinecap="round" />
            {/* Cute chubby 3D hugging hands */}
            <Path
              d="M 12 68 C 12 58, 28 57, 36 66 C 40 71, 35 80, 26 79 C 17 78, 12 75, 12 68 Z"
              fill="#F8C652"
              stroke="#9D6014"
              strokeWidth={1.6}
            />
            <Path
              d="M 88 68 C 88 58, 72 57, 64 66 C 60 71, 65 80, 74 79 C 83 78, 88 75, 88 68 Z"
              fill="#F8C652"
              stroke="#9D6014"
              strokeWidth={1.6}
            />
            {renderHeartShape(50, 74, 0.65, '#E53955')}
          </G>
        );
      case 'miss_you':
        return (
          <G>
            <Path d="M 24 33 Q 33 27 42 32" fill="none" stroke="#522C0B" strokeWidth={2.5} strokeLinecap="round" />
            <Path d="M 58 32 Q 67 27 76 33" fill="none" stroke="#522C0B" strokeWidth={2.5} strokeLinecap="round" />
            <Circle cx={33} cy={47} r={9} fill="#2A1707" />
            <Circle cx={30} cy={43.5} r={3.2} fill="#FFFFFF" />
            <Circle cx={36.5} cy={50} r={1.8} fill="#FFFFFF" />
            <Circle cx={67} cy={47} r={9} fill="#2A1707" />
            <Circle cx={64} cy={43.5} r={3.2} fill="#FFFFFF" />
            <Circle cx={70.5} cy={50} r={1.8} fill="#FFFFFF" />
            <Path d="M 38 70 Q 50 62 62 70" fill="none" stroke="#522C0B" strokeWidth={3} strokeLinecap="round" />
          </G>
        );
      case 'pout_trip':
        return (
          <G>
            <Path d="M 22 34 L 42 40" stroke="#4D1912" strokeWidth={3.5} strokeLinecap="round" />
            <Path d="M 78 34 L 58 40" stroke="#4D1912" strokeWidth={3.5} strokeLinecap="round" />
            <Circle cx={33} cy={48} r={5.4} fill="#361614" />
            <Circle cx={67} cy={48} r={5.4} fill="#361614" />
            <Path d="M 35 69 Q 50 60 65 69" fill="none" stroke="#4D1912" strokeWidth={3.4} strokeLinecap="round" />
            {/* Hmph steam puff */}
            <Path d="M 79 25 Q 88 20 87 30 Q 94 31 89 39" fill="none" stroke="#FFFFFF" strokeWidth={3.2} strokeLinecap="round" />
          </G>
        );
      case 'needy_eyes':
        return (
          <G>
            <Circle cx={33} cy={47} r={10} fill="#1F3B63" />
            <Circle cx={33} cy={47} r={7.5} fill="#2B180A" />
            <Circle cx={29.5} cy={43} r={3.5} fill="#FFFFFF" />
            <Circle cx={37} cy={50.5} r={2} fill="rgba(255,255,255,0.85)" />
            <Circle cx={67} cy={47} r={10} fill="#1F3B63" />
            <Circle cx={67} cy={47} r={7.5} fill="#2B180A" />
            <Circle cx={63.5} cy={43} r={3.5} fill="#FFFFFF" />
            <Circle cx={71} cy={50.5} r={2} fill="rgba(255,255,255,0.85)" />
            <Path d="M 41 68 Q 50 63 59 68" fill="none" stroke="#522C0B" strokeWidth={2.8} strokeLinecap="round" />
            {/* Shimmer tear drop */}
            <Path d="M 22 57 Q 18 66 22 69 Q 26 66 22 57 Z" fill="#82D4FF" />
          </G>
        );
      case 'coffee_coma':
        return (
          <G>
            <Circle cx={32} cy={44} r={9.5} fill="#FFFFFF" stroke="#4D290A" strokeWidth={1.6} />
            <Circle cx={32} cy={44} r={2.8} fill="#2B1607" />
            <Circle cx={68} cy={44} r={9.5} fill="#FFFFFF" stroke="#4D290A" strokeWidth={1.6} />
            <Circle cx={68} cy={44} r={2.8} fill="#2B1607" />
            <Path d="M 34 65 Q 40 70 46 65 Q 52 70 58 65 Q 64 70 67 65" fill="none" stroke="#4D290A" strokeWidth={2.8} strokeLinecap="round" />
            {/* Mini coffee cup */}
            <Rect x={67} y={66} width={16} height={15} rx={3} fill="#FAF7F0" stroke="#522C0B" strokeWidth={1.4} />
            <Path d="M 83 70 C 89 70, 89 78, 83 78" fill="none" stroke="#522C0B" strokeWidth={1.8} />
            <Rect x={69} y={69} width={12} height={4} rx={1} fill="#6D4428" />
          </G>
        );
      case 'sleepy_head':
        return (
          <G>
            <Path d="M 24 47 Q 33 54 42 47" fill="none" stroke="#4D290A" strokeWidth={3.4} strokeLinecap="round" />
            <Path d="M 58 47 Q 67 54 76 47" fill="none" stroke="#4D290A" strokeWidth={3.4} strokeLinecap="round" />
            <Ellipse cx={50} cy={67} rx={6} ry={7.5} fill="#6B3715" />
            <SvgText x={66} y={24} fill="#2B548A" fontSize={14} fontWeight="bold">
              Z
            </SvgText>
            <SvgText x={76} y={14} fill="#2B548A" fontSize={10} fontWeight="bold">
              z
            </SvgText>
          </G>
        );
      case 'hungry_drool':
        return (
          <G>
            <Circle cx={33} cy={43} r={7.2} fill="#361B0A" />
            <Circle cx={31} cy={40.5} r={2.4} fill="#FFFFFF" />
            <Circle cx={67} cy={43} r={7.2} fill="#361B0A" />
            <Circle cx={65} cy={40.5} r={2.4} fill="#FFFFFF" />
            <Path d="M 32 60 Q 50 76 68 60 Z" fill="#6D221E" />
            <Path d="M 41 64 C 41 79, 59 79, 59 64 Z" fill="#F25F74" />
            <Path d="M 66 64 Q 73 74 68 82 Q 63 74 66 64 Z" fill="#7FD1FF" />
          </G>
        );
      case 'goofy_tongue':
        return (
          <G>
            <Circle cx={32} cy={44} r={8.5} fill="#FFFFFF" stroke="#4D290A" strokeWidth={1.4} />
            <Circle cx={34} cy={41.5} r={3.5} fill="#2B1607" />
            <Circle cx={68} cy={46} r={5.8} fill="#FFFFFF" stroke="#4D290A" strokeWidth={1.4} />
            <Circle cx={66} cy={47.5} r={3.2} fill="#2B1607" />
            <Path d="M 28 62 Q 50 71 72 62" fill="none" stroke="#4D290A" strokeWidth={3.2} strokeLinecap="round" />
            <Path d="M 45 66 C 45 81, 61 81, 61 65 Z" fill="#F04F72" stroke="#8C1832" strokeWidth={1.2} />
            <Path d="M 53 66 L 53 75" stroke="#8C1832" strokeWidth={1.1} strokeLinecap="round" />
          </G>
        );
      case 'low_battery':
        return (
          <G>
            <Path d="M 24 46 L 42 46" stroke="#522C0B" strokeWidth={3.5} strokeLinecap="round" />
            <Path d="M 58 46 L 76 46" stroke="#522C0B" strokeWidth={3.5} strokeLinecap="round" />
            <Path d="M 38 66 Q 50 61 62 66" fill="none" stroke="#522C0B" strokeWidth={3} strokeLinecap="round" />
            {/* Tiny red battery badge */}
            <Rect x={60} y={71} width={25} height={13} rx={3} fill="#FAF7F0" stroke="#4D290A" strokeWidth={1.4} />
            <Rect x={85} y={74.5} width={3} height={6} rx={1} fill="#4D290A" />
            <Rect x={63} y={74} width={6} height={7} rx={1.2} fill="#B33A2E" />
          </G>
        );
      default:
        return null;
    }
  };

  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Defs>
        <RadialGradient id={`${uid}_sphere`} cx="36%" cy="30%" r="68%">
          <Stop offset="0%" stopColor={cTop} />
          <Stop offset="58%" stopColor={cMid} />
          <Stop offset="100%" stopColor={cBot} />
        </RadialGradient>
        <RadialGradient id={`${uid}_blush`} cx="50%" cy="50%" r="50%">
          <Stop offset="0%" stopColor="#F06A78" stopOpacity="0.48" />
          <Stop offset="100%" stopColor="#F06A78" stopOpacity="0" />
        </RadialGradient>
        <LinearGradient id={`${uid}_lip_top`} x1="0%" y1="0%" x2="0%" y2="100%">
          <Stop offset="0%" stopColor="#FF5277" />
          <Stop offset="100%" stopColor="#B8163B" />
        </LinearGradient>
        <LinearGradient id={`${uid}_lip_bot`} x1="0%" y1="0%" x2="0%" y2="100%">
          <Stop offset="0%" stopColor="#E6224C" />
          <Stop offset="100%" stopColor="#930D2B" />
        </LinearGradient>
      </Defs>
      {id === 'kiss_lips' ? (
        renderKissLipsCenterpiece()
      ) : (
        <G>
          {renderBaseHead()}
          {renderFace()}
        </G>
      )}
    </Svg>
  );
}
