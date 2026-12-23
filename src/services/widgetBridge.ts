import { File, Paths } from 'expo-file-system';
import { NativeModules, Platform } from 'react-native';

export const WIDGET_STATE_FILENAME = 'ikimiz_widget_state.json';

export interface WidgetAvatarSnapshot {
  gender?: string;
  hairStyle?: string;
  hairColor?: string;
  shirtColor?: string;
  glasses?: string;
}

export interface WidgetCanvasStroke {
  color: string;
  width: number;
  d: string;
}

export interface WidgetCanvasTextItem {
  text: string;
  color: string;
  x: number;
  y: number;
}

export interface WidgetCanvasStampItem {
  kind: string;
  cx: number;
  cy: number;
  color: string;
}

export interface WidgetSnapshotPayload {
  partnerName: string;
  myName: string;
  partnerActivity: string;
  partnerFeeling: string;
  partnerMoodEmoji: string;
  myMoodEmoji: string;
  partnerStepsFormatted?: string;
  myStepsFormatted?: string;
  distanceLabel: string;
  shortDistance: string;
  badgeLabel: string;
  streakLabel: string;
  streakDays: number;
  drawingAuthor: string;
  isUnder100m: boolean;
  bothLocationsReady: boolean;
  meLat: number;
  meLng: number;
  partnerLat: number;
  partnerLng: number;
  togetherDays?: number;
  partnerPressedToday?: boolean;
  mePressedToday?: boolean;
  lastNudgeBody?: string;
  partnerAvatar?: WidgetAvatarSnapshot;
  myAvatar?: WidgetAvatarSnapshot;
  canvasShowInitialArt?: boolean;
  canvasStrokes?: WidgetCanvasStroke[];
  canvasTexts?: WidgetCanvasTextItem[];
  canvasStamps?: WidgetCanvasStampItem[];
  supabaseUrl?: string;
  supabaseAnonKey?: string;
  accessToken?: string | null;
  coupleId?: string | null;
  myRole?: 'partner_a' | 'partner_b';
  myUserId?: string | null;
  updatedAt: number;
}

export function triggerNativeWidgetRefresh(): void {
  if (Platform.OS !== 'android') return;
  try {
    const mod = NativeModules?.IkimizWidgetBridge as
      | { refreshWidgets?: () => void }
      | undefined;
    mod?.refreshWidgets?.();
  } catch {
    // Expo Go veya native modül henüz bağlı değilse sessizce geç
  }
}

export async function syncWidgetSnapshot(
  payload: WidgetSnapshotPayload
): Promise<void> {
  if (Platform.OS !== 'android') return;
  try {
    const file = new File(Paths.document, WIDGET_STATE_FILENAME);
    await file.write(JSON.stringify(payload));
    triggerNativeWidgetRefresh();
  } catch {
    // Expo Go veya dosya erişimi yoksa sessizce geç
  }
}

export async function patchWidgetLocation(params: {
  meLat: number;
  meLng: number;
  partnerLat: number;
  partnerLng: number;
  bothLocationsReady: boolean;
  isUnder100m: boolean;
  shortDistance: string;
  distanceLabel: string;
  badgeLabel?: string;
}): Promise<void> {
  if (Platform.OS !== 'android') return;
  try {
    const file = new File(Paths.document, WIDGET_STATE_FILENAME);
    if (!file.exists) return;
    const raw = await file.text();
    const parsed = JSON.parse(raw) as Partial<WidgetSnapshotPayload>;
    const updated: Partial<WidgetSnapshotPayload> = {
      ...parsed,
      ...params,
      updatedAt: Date.now(),
    };
    await file.write(JSON.stringify(updated));
    triggerNativeWidgetRefresh();
  } catch {
    // Sessizce geç
  }
}

export async function clearWidgetSnapshot(): Promise<void> {
  if (Platform.OS !== 'android') return;
  try {
    const file = new File(Paths.document, WIDGET_STATE_FILENAME);
    if (file.exists) {
      file.delete();
    }
    triggerNativeWidgetRefresh();
  } catch {
    // Sessizce geç
  }
}
