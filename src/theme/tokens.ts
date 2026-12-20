// Matte Cream Notebook, Blue Ink & Soft Honey Palette (ikimiz_v2_sade.html)
export const COLORS = {
  bgDeep: '#EAE3D4',
  bgPage: '#F3EFE4',
  bgCard: '#FAF7F0',
  bgRaised: '#EFEADF',
  bgRaisedHover: '#E6DFD1',
  canvasPaper: '#FCF9F1',
  canvasDot: '#DBD3C2',
  sealedPaper: '#E5DEC9',

  hairline: 'rgba(24, 37, 56, 0.10)',
  hairlineStrong: 'rgba(24, 37, 56, 0.18)',
  hairlineActive: 'rgba(24, 37, 56, 0.26)',

  textPrimary: '#182538',
  textSecondary: '#47586E',
  textMuted: '#536377',

  accent: '#2B548A',
  accentHover: '#224472',
  accentSoft: 'rgba(43, 84, 138, 0.11)',
  threadDashed: 'rgba(43, 84, 138, 0.36)',
  onAccent: '#FAF7F0',

  honeySurface: '#F4E9C8',
  honeyBorder: 'rgba(154, 114, 38, 0.30)',
  honeyInk: '#7A5714',
  honeyMark: '#C9932E',

  positive: '#1F6E4A',
  positiveSoft: 'rgba(31, 110, 74, 0.12)',
  negative: '#B83A3A',

  modalBackdrop: 'rgba(24, 37, 56, 0.45)',
} as const;

export const FONTS = {
  sansRegular: 'InstrumentSans_400Regular',
  sansMedium: 'InstrumentSans_500Medium',
  sansSemiBold: 'InstrumentSans_600SemiBold',
  monoRegular: 'JetBrainsMono_400Regular',
  monoMedium: 'JetBrainsMono_500Medium',
  handMedium: 'Caveat_500Medium',
  handSemiBold: 'Caveat_600SemiBold',
} as const;

export const INK_COLORS = [
  { color: '#182538', label: 'Gece laciverti' },
  { color: '#2B548A', label: 'Dolmakalem mavisi' },
  { color: '#4E77A8', label: 'Gök mavisi' },
  { color: '#2F6B54', label: 'Adaçayı yeşili' },
  { color: '#5D7A3A', label: 'Zeytin yeşili' },
  { color: '#B5801E', label: 'Bal sarısı' },
  { color: '#C4622D', label: 'Kiremit mürekkep' },
  { color: '#A93B42', label: 'Bordo mürekkep' },
  { color: '#B86B77', label: 'Gül kurusu' },
  { color: '#634B78', label: 'Mürekkep eriği' },
] as const;

export const HAIR_COLORS = [
  { color: '#1E1B18', label: 'Siyah saç' },
  { color: '#5C3A21', label: 'Kahverengi saç' },
  { color: '#A86A36', label: 'Kumral saç' },
  { color: '#8C3B2B', label: 'Kızıl kahve saç' },
  { color: '#C5954E', label: 'Bal kumral saç' },
  { color: '#3E3A35', label: 'Koyu gri saç' },
] as const;

export const SHIRT_COLORS = [
  { color: '#2B548A', label: 'Dolmakalem mavisi kıyafet' },
  { color: '#C28D2E', label: 'Bal sarısı kıyafet' },
  { color: '#4E77A8', label: 'Gök mavisi kıyafet' },
  { color: '#B86B77', label: 'Gül kurusu kıyafet' },
  { color: '#2F6B54', label: 'Adaçayı yeşili kıyafet' },
  { color: '#263447', label: 'Lacivert kıyafet' },
] as const;
