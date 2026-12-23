export type Gender = 'male' | 'female';

export type HairStyle = 'short' | 'straight' | 'wavy' | 'bun' | 'curly';

export type GlassesStyle = 'none' | 'round' | 'square';

export type MoodEmojiId =
  | 'lip_bite'
  | 'kiss_lips'
  | 'fire_desire'
  | 'heart_eyes'
  | 'wink_kiss'
  | 'shy_flirt'
  | 'melt_love'
  | 'warm_hug'
  | 'miss_you'
  | 'pout_trip'
  | 'needy_eyes'
  | 'coffee_coma'
  | 'sleepy_head'
  | 'hungry_drool'
  | 'goofy_tongue'
  | 'low_battery';

export type PartnerRole = 'partner_a' | 'partner_b';

export type TabId = 'home' | 'map' | 'draw' | 'sync';

export type StampKind =
  | 'heart'
  | 'star'
  | 'coffee'
  | 'moon'
  | 'cherry'
  | 'avocado'
  | 'tangerine'
  | 'caterpillar';

export type GeofenceLabel = 'Yurt' | 'Okul' | 'Kütüphane';

export type StepSource = 'health_connect' | 'pedometer' | 'manual';

export type ToastIconName =
  | 'heart'
  | 'check'
  | 'map-pin'
  | 'locate-fixed'
  | 'pen-tool'
  | 'trash-2'
  | 'send'
  | 'unlock'
  | 'lock'
  | 'activity'
  | 'sliders-horizontal'
  | 'camera'
  | 'mic';

export interface PersonProfile {
  name: string;
  lat: number;
  lng: number;
  steps: number;
  activity: string;
  feelingText?: string;
  gender?: Gender;
  hairStyle: HairStyle;
  hairColor: string;
  shirtColor: string;
  glasses?: GlassesStyle;
  hasRealGps?: boolean;
  moodEmoji?: MoodEmojiId;
}

export interface CanvasStroke {
  id: string;
  points: Array<{ x: number; y: number }>;
  color: string;
  width: number;
  isEraser: boolean;
}

export interface CanvasTextItem {
  id: string;
  text: string;
  x: number;
  y: number;
  color: string;
  size: number;
  align?: 'left' | 'center' | 'right';
}

export interface CanvasStampItem {
  id: string;
  kind: StampKind;
  cx: number;
  cy: number;
  color: string;
  size?: number;
}

export interface CapsuleItem {
  id: string;
  kind: 'text' | 'audio' | 'photo';
  title: string;
  body: string;
  durationLabel?: string;
  imageUri?: string;
  audioUri?: string;
  createdAt?: string;
}

export interface GeofenceZone {
  id: string;
  label: GeofenceLabel;
  lat: number;
  lng: number;
  radiusM: number;
}

export interface LockNotification {
  title: string;
  body: string;
  time: string;
}

export interface ToastMessage {
  id: number;
  icon: ToastIconName;
  text: string;
}

export interface CoupleState {
  onboardingCompleted?: boolean;
  partnerJoined?: boolean;
  myRole: PartnerRole;
  pairingCode: string;
  relationshipStartDate: string;
  togetherDays: number;
  streakDays: number;
  lastStreakDate?: string;
  mePressedToday: boolean;
  mePressedTime: string | null;
  partnerPressedToday: boolean;
  partnerPressedTime: string;
  reunionProximityPct: number;
  isTravelingToPartner: boolean;
  me: PersonProfile;
  partner: PersonProfile;
  capsules: CapsuleItem[];
  drawingAuthor: string;
  canvasShowInitialArt: boolean;
  canvasStrokes: CanvasStroke[];
  canvasTexts: CanvasTextItem[];
  canvasStamps: CanvasStampItem[];
  geofences: GeofenceZone[];
  lastNotification: LockNotification;
}
