import AsyncStorage from '@react-native-async-storage/async-storage';
import type { RealtimeChannel } from '@supabase/supabase-js';
import type {
  CanvasStampItem,
  CanvasStroke,
  CanvasTextItem,
  CapsuleItem,
  CoupleState,
  Gender,
  GeofenceZone,
  GlassesStyle,
  HairStyle,
  MoodEmojiId,
  PartnerRole,
  PersonProfile,
} from '../types/app';
import { isSupabaseConfigured, supabase } from './supabase';
import { clearWidgetSnapshot } from './widgetBridge';

export const STORAGE_KEY = '@ikimiz/couple_state_v4';
const COUPLE_META_KEY = '@ikimiz/couple_meta_v4';
const LEGACY_STORAGE_KEY = '@ikimiz/couple_state_v3';
const LEGACY_COUPLE_META_KEY = '@ikimiz/couple_meta_v3';
const DAILY_STEPS_KEY = '@ikimiz/daily_steps_v1';
const FRESH_SLATE_MARKER_KEY = '@ikimiz/fresh_slate_v106_done';
const META_DELIMITER = '\n__IKMZ__:';

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isUuid(value?: string | null): boolean {
  return Boolean(value && UUID_REGEX.test(value.trim()));
}

export function generateUuidV4(): string {
  const bytes = new Uint8Array(16);
  for (let i = 0; i < 16; i += 1) {
    bytes[i] = Math.floor(Math.random() * 256);
  }
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20, 32)}`;
}

export function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = (now.getMonth() + 1).toString().padStart(2, '0');
  const d = now.getDate().toString().padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export type DbHairStyle = 'short' | 'wavy' | 'bun' | 'curly';

export interface StoredCoupleMeta {
  coupleId: string;
  pairingCode: string;
  myRole: PartnerRole;
  myName: string;
}

export interface PackedPartnerPreset {
  name?: string;
  hairStyle?: HairStyle;
  hairColor?: string;
  shirtColor?: string;
  glasses?: GlassesStyle;
}

export interface PackedProfileMeta {
  hs?: HairStyle;
  g?: Gender;
  gl?: GlassesStyle;
  gps?: boolean;
  em?: MoodEmojiId;
  ndAt?: number;
  ndMsg?: string;
  stDate?: string;
  preset?: PackedPartnerPreset;
  ts?: number;
}

export interface DecodedPartnerExtras {
  nudgeAt?: number;
  nudgeMsg?: string;
  lastStreakDate?: string;
  fcmToken?: string | null;
}

export interface RemoteHydrationResult {
  coupleId: string;
  relationshipStartDate?: string;
  streakDays?: number;
  partnerJoined: boolean;
  partnerProfile?: Partial<PersonProfile>;
  partnerExtras?: DecodedPartnerExtras;
  myDbFcmToken?: string | null;
  canvas?: {
    strokes: CanvasStroke[];
    texts: CanvasTextItem[];
    stamps: CanvasStampItem[];
    author: string;
  };
  capsules?: CapsuleItem[];
  mePressedToday?: boolean;
  partnerPressedToday?: boolean;
  partnerPressedTime?: string;
}

export interface FastPollSnapshot {
  partnerJoined: boolean;
  partnerProfile?: Partial<PersonProfile>;
  partnerExtras?: DecodedPartnerExtras;
  myDbFcmToken?: string | null;
  myDbUserId?: string | null;
  relationshipStartDate?: string;
  streakDays?: number;
  mePressedToday?: boolean;
  partnerPressedToday?: boolean;
  partnerPressedTime?: string;
  capsules?: CapsuleItem[];
  canvas?: {
    strokes: CanvasStroke[];
    texts: CanvasTextItem[];
    stamps: CanvasStampItem[];
    author: string;
  };
}

export type JoinAsPartnerBResult =
  | {
      ok: true;
      coupleId: string;
      relationshipStartDate?: string;
      streakDays?: number;
      creatorProfile: Partial<PersonProfile>;
      inheritedMe: PersonProfile;
      canvas?: RemoteHydrationResult['canvas'];
      capsules?: CapsuleItem[];
      partnerPressedToday: boolean;
      partnerPressedTime?: string;
    }
  | {
      ok: false;
      reason: 'not_configured' | 'auth_failed' | 'not_found' | 'network';
    };

export type CoupleBroadcastEvent =
  | { type: 'profile_patch'; senderRole: PartnerRole; profile: Partial<PersonProfile> }
  | { type: 'request_profile_patch'; targetRole: PartnerRole; profile: Partial<PersonProfile> }
  | {
      type: 'couple_patch';
      senderRole: PartnerRole;
      relationshipStartDate?: string;
      streakDays?: number;
    }
  | { type: 'heart_tap'; senderRole: PartnerRole; timeStr: string; streakDays: number }
  | { type: 'capsule_add'; senderRole: PartnerRole; item: CapsuleItem }
  | { type: 'stroke'; sender: string; stroke: CanvasStroke }
  | { type: 'undo_stroke'; sender: string; strokeId: string }
  | { type: 'text'; sender: string; item: CanvasTextItem }
  | { type: 'move_text'; sender: string; id: string; x: number; y: number }
  | { type: 'stamp'; sender: string; item: CanvasStampItem }
  | { type: 'move_stamp'; sender: string; id: string; cx: number; cy: number }
  | { type: 'clear'; sender: string }
  | { type: 'touch_start'; sender: string }
  | { type: 'touch_end'; sender: string }
  | { type: 'nudge'; sender: string; message: string }
  | { type: 'safe_arrival'; sender: string; zoneLabel: string; steps: number }
  | { type: 'travel_mode'; sender: string; active: boolean };

export function toDbHairStyle(hairStyle?: HairStyle): DbHairStyle {
  if (hairStyle === 'short' || hairStyle === 'bun' || hairStyle === 'curly') {
    return hairStyle;
  }
  return 'wavy';
}

function parseValidHairStyle(raw: unknown, fallback: HairStyle): HairStyle {
  if (
    raw === 'short' ||
    raw === 'straight' ||
    raw === 'wavy' ||
    raw === 'bun' ||
    raw === 'curly'
  ) {
    return raw;
  }
  return fallback;
}

function parseValidGlasses(raw: unknown): GlassesStyle {
  if (raw === 'round' || raw === 'square') return raw;
  return 'none';
}

const VALID_MOOD_EMOJIS = new Set<string>([
  'lip_bite',
  'kiss_lips',
  'fire_desire',
  'heart_eyes',
  'wink_kiss',
  'shy_flirt',
  'melt_love',
  'warm_hug',
  'miss_you',
  'pout_trip',
  'needy_eyes',
  'coffee_coma',
  'sleepy_head',
  'hungry_drool',
  'goofy_tongue',
  'low_battery',
]);

function parseValidMoodEmoji(raw: unknown): MoodEmojiId | undefined {
  if (typeof raw === 'string' && VALID_MOOD_EMOJIS.has(raw)) {
    return raw as MoodEmojiId;
  }
  return undefined;
}

export function encodeFeelingAndMeta(
  feelingText: string | undefined,
  profile: Partial<PersonProfile>,
  partnerPreset?: Partial<PersonProfile> | null,
  extras?: { ndAt?: number; ndMsg?: string; stDate?: string }
): string {
  const cleanFeeling = (feelingText ?? 'Seni özledi').split(META_DELIMITER)[0].trim();
  const meta: PackedProfileMeta = {
    hs: profile.hairStyle,
    g: profile.gender,
    gl: profile.glasses ?? 'none',
    gps: Boolean(profile.hasRealGps),
    em: profile.moodEmoji,
    ndAt: extras?.ndAt,
    ndMsg: extras?.ndMsg,
    stDate: extras?.stDate,
    ts: Date.now(),
  };

  if (partnerPreset) {
    meta.preset = {
      name: partnerPreset.name,
      hairStyle: partnerPreset.hairStyle,
      hairColor: partnerPreset.hairColor,
      shirtColor: partnerPreset.shirtColor,
      glasses: partnerPreset.glasses ?? 'none',
    };
  }

  return `${cleanFeeling}${META_DELIMITER}${JSON.stringify(meta)}`;
}

export function decodeFeelingAndMeta(
  rawFeeling: unknown,
  role: PartnerRole,
  dbHairStyle?: unknown
): {
  feelingText: string;
  hairStyle: HairStyle;
  gender: Gender;
  glasses: GlassesStyle;
  hasRealGps: boolean;
  moodEmoji?: MoodEmojiId;
  ndAt?: number;
  ndMsg?: string;
  stDate?: string;
  partnerPreset?: PackedPartnerPreset;
} {
  const defaultGender: Gender = role === 'partner_b' ? 'female' : 'male';
  const defaultHair: HairStyle = role === 'partner_b' ? 'straight' : 'short';
  const fallbackHair = parseValidHairStyle(dbHairStyle, defaultHair);

  if (typeof rawFeeling !== 'string') {
    return {
      feelingText: 'Seni özledi',
      hairStyle: fallbackHair,
      gender: defaultGender,
      glasses: 'none',
      hasRealGps: false,
    };
  }

  const markerIdx = rawFeeling.indexOf(META_DELIMITER);
  if (markerIdx === -1) {
    return {
      feelingText: rawFeeling.trim() || 'Seni özledi',
      hairStyle: fallbackHair,
      gender: defaultGender,
      glasses: 'none',
      hasRealGps: false,
    };
  }

  const plainFeeling = rawFeeling.slice(0, markerIdx).trim() || 'Seni özledi';
  const jsonPart = rawFeeling.slice(markerIdx + META_DELIMITER.length);

  try {
    const parsed = JSON.parse(jsonPart) as PackedProfileMeta;
    return {
      feelingText: plainFeeling,
      hairStyle: parseValidHairStyle(parsed.hs, fallbackHair),
      gender: defaultGender,
      glasses: parseValidGlasses(parsed.gl),
      hasRealGps: Boolean(parsed.gps),
      moodEmoji: parseValidMoodEmoji(parsed.em),
      ndAt: typeof parsed.ndAt === 'number' ? parsed.ndAt : undefined,
      ndMsg: typeof parsed.ndMsg === 'string' ? parsed.ndMsg : undefined,
      stDate: typeof parsed.stDate === 'string' ? parsed.stDate : undefined,
      partnerPreset: parsed.preset,
    };
  } catch {
    return {
      feelingText: plainFeeling,
      hairStyle: fallbackHair,
      gender: defaultGender,
      glasses: 'none',
      hasRealGps: false,
    };
  }
}

function mapDbRowToProfile(
  row: Record<string, unknown>,
  role: PartnerRole,
  fallbackLat: number,
  fallbackLng: number
): {
  profile: Partial<PersonProfile>;
  partnerPreset?: PackedPartnerPreset;
  extras: DecodedPartnerExtras;
} {
  const decoded = decodeFeelingAndMeta(row.feeling_text, role, row.hair_style);
  const profile: Partial<PersonProfile> = {
    name: typeof row.name === 'string' && row.name.trim() ? row.name.trim() : undefined,
    gender: decoded.gender,
    hairStyle: decoded.hairStyle,
    hairColor: typeof row.hair_color === 'string' ? row.hair_color : undefined,
    shirtColor: typeof row.shirt_color === 'string' ? row.shirt_color : undefined,
    glasses: decoded.glasses,
    steps: typeof row.steps === 'number' ? Math.max(0, row.steps) : undefined,
    activity: typeof row.activity === 'string' ? row.activity : undefined,
    feelingText: decoded.feelingText,
    moodEmoji: decoded.moodEmoji,
    lat: typeof row.lat === 'number' ? Number(row.lat) : fallbackLat,
    lng: typeof row.lng === 'number' ? Number(row.lng) : fallbackLng,
    hasRealGps: decoded.hasRealGps,
  };
  return {
    profile,
    partnerPreset: decoded.partnerPreset,
    extras: {
      nudgeAt: decoded.ndAt,
      nudgeMsg: decoded.ndMsg,
      lastStreakDate: decoded.stDate,
      fcmToken: typeof row.fcm_token === 'string' ? row.fcm_token : null,
    },
  };
}

function formatDuration(totalSec: number): string {
  const safe = Math.max(1, Math.round(totalSec));
  const mins = Math.floor(safe / 60)
    .toString()
    .padStart(2, '0');
  const secs = (safe % 60).toString().padStart(2, '0');
  return `${mins}:${secs}`;
}

function formatClockFromIso(iso?: unknown): string {
  if (typeof iso !== 'string') return '';
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return '';
  const hh = dt.getHours().toString().padStart(2, '0');
  const mm = dt.getMinutes().toString().padStart(2, '0');
  return `${hh}:${mm}`;
}

function parseDurationLabel(label?: string): number | null {
  if (!label) return null;
  const parts = label.split(':');
  if (parts.length !== 2) return null;
  const mins = Number(parts[0]);
  const secs = Number(parts[1]);
  if (!Number.isFinite(mins) || !Number.isFinite(secs)) return null;
  return Math.max(1, Math.round(mins * 60 + secs));
}

function mapDbRowToCapsule(row: Record<string, unknown>): CapsuleItem {
  const kind: CapsuleItem['kind'] =
    row.kind === 'photo' || row.kind === 'audio' ? row.kind : 'text';
  const mediaPath = typeof row.media_path === 'string' ? row.media_path : undefined;

  return {
    id: String(row.id),
    kind,
    title: String(row.title ?? 'Zaman Kapsülü'),
    body: String(row.body ?? ''),
    imageUri: kind === 'photo' ? mediaPath : undefined,
    audioUri: kind === 'audio' ? mediaPath : undefined,
    durationLabel:
      typeof row.duration_sec === 'number'
        ? formatDuration(row.duration_sec)
        : undefined,
    createdAt: String(row.created_at ?? new Date().toISOString()),
  };
}

export async function loadLocalState(): Promise<Partial<CoupleState> | null> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as Partial<CoupleState>;
  } catch {
    return null;
  }
}

export async function saveLocalState(state: CoupleState): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Depolama hatası uygulamayı durdurmamalı
  }
}

async function cleanupOldCloudRoomBestEffort(coupleId: string): Promise<void> {
  if (!isSupabaseConfigured || !supabase || !coupleId) return;
  const client = supabase;
  try {
    const work = (async () => {
      const { data } = await client.auth.getSession();
      const uid = data.session?.user?.id;
      if (!uid) return;

      await Promise.allSettled([
        client
          .from('profiles')
          .update({
            fcm_token: null,
            activity: 'Çıkış yaptı',
            updated_at: new Date().toISOString(),
          })
          .eq('couple_id', coupleId)
          .eq('user_id', uid),
        client.from('nudges').delete().eq('couple_id', coupleId),
        client.from('time_capsules').delete().eq('couple_id', coupleId),
        client.from('daily_hearts').delete().eq('couple_id', coupleId),
        client.from('canvas_notes').delete().eq('couple_id', coupleId),
        client.from('geofences').delete().eq('couple_id', coupleId),
      ]);
    })();

    const timeout = new Promise<void>((resolve) => setTimeout(resolve, 4000));
    await Promise.race([work, timeout]);
  } catch {
    // Bulut temizliği başarısız olursa yerel sıfırlamayı engelleme
  }
}

export async function ensureFreshLaunchSlateOnce(): Promise<void> {
  try {
    const alreadyDone = await AsyncStorage.getItem(FRESH_SLATE_MARKER_KEY);
    if (alreadyDone === '1') return;

    const rawLegacyMeta = await AsyncStorage.getItem(LEGACY_COUPLE_META_KEY);
    if (rawLegacyMeta) {
      try {
        const parsed = JSON.parse(rawLegacyMeta) as Partial<StoredCoupleMeta>;
        if (parsed?.coupleId) {
          await cleanupOldCloudRoomBestEffort(parsed.coupleId);
        }
      } catch {
        // Geçersiz eski meta varsa yoksay
      }
    }

    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut().catch(() => undefined);
    }

    await AsyncStorage.multiRemove([
      LEGACY_STORAGE_KEY,
      LEGACY_COUPLE_META_KEY,
      DAILY_STEPS_KEY,
    ]);
    await clearWidgetSnapshot();
    await AsyncStorage.setItem(FRESH_SLATE_MARKER_KEY, '1');
  } catch {
    // Sıfırlama sırasında beklenmeyen hata açılışı kilitlememeli
  }
}

export async function clearLocalCoupleStorage(): Promise<void> {
  try {
    const rawMeta = await AsyncStorage.getItem(COUPLE_META_KEY);
    if (rawMeta) {
      try {
        const meta = JSON.parse(rawMeta) as Partial<StoredCoupleMeta>;
        if (meta?.coupleId) {
          await cleanupOldCloudRoomBestEffort(meta.coupleId);
        }
      } catch {
        // Meta parse hatası varsa devam et
      }
    }

    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut().catch(() => undefined);
    }

    await AsyncStorage.multiRemove([
      STORAGE_KEY,
      COUPLE_META_KEY,
      LEGACY_STORAGE_KEY,
      LEGACY_COUPLE_META_KEY,
      DAILY_STEPS_KEY,
    ]);
    await clearWidgetSnapshot();
  } catch {
    // Sessizce geç
  }
}

export async function loadCoupleMeta(): Promise<StoredCoupleMeta | null> {
  try {
    const raw = await AsyncStorage.getItem(COUPLE_META_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as StoredCoupleMeta;
  } catch {
    return null;
  }
}

export async function saveCoupleMeta(meta: StoredCoupleMeta): Promise<void> {
  try {
    await AsyncStorage.setItem(COUPLE_META_KEY, JSON.stringify(meta));
  } catch {
    // Sessizce geç
  }
}

export async function patchLocalProfileInStorage(
  patch: Partial<PersonProfile>
): Promise<{ myRole: PartnerRole; myName: string; mergedProfile: PersonProfile } | null> {
  try {
    const current = await loadLocalState();
    if (!current?.me) {
      return null;
    }

    const myRole: PartnerRole = current.myRole === 'partner_b' ? 'partner_b' : 'partner_a';
    const mergedProfile: PersonProfile = {
      ...current.me,
      ...patch,
    };

    const updated: CoupleState = {
      ...(current as CoupleState),
      me: mergedProfile,
    };

    await saveLocalState(updated);
    return { myRole, myName: mergedProfile.name, mergedProfile };
  } catch {
    return null;
  }
}

export async function ensureAnonymousSession(): Promise<string | null> {
  if (!isSupabaseConfigured || !supabase) return null;
  try {
    const { data: sessionData } = await supabase.auth.getSession();
    if (sessionData.session?.user?.id) {
      return sessionData.session.user.id;
    }
    const { data: anonData, error } = await supabase.auth.signInAnonymously();
    if (error) return null;
    return anonData.user?.id ?? null;
  } catch {
    return null;
  }
}

function getPartnerKey(myRole: PartnerRole): PartnerRole {
  return myRole === 'partner_a' ? 'partner_b' : 'partner_a';
}

export async function createCoupleRoomAsPartnerA(
  state: CoupleState,
  fcmToken?: string | null
): Promise<{ ok: boolean; coupleId: string | null }> {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, coupleId: null };
  }

  try {
    const uid = await ensureAnonymousSession();
    if (!uid) return { ok: false, coupleId: null };

    const normalizedCode = state.pairingCode.trim().toUpperCase();
    const { data: joined, error: joinError } = await supabase.rpc('join_couple_by_code', {
      p_pairing_code: normalizedCode,
      p_role: 'partner_a',
      p_name: state.me.name,
      p_hair_style: toDbHairStyle(state.me.hairStyle),
      p_hair_color: state.me.hairColor,
      p_shirt_color: state.me.shirtColor,
      p_fcm_token: fcmToken ?? null,
    });

    const coupleId = (joined as { couple_id?: string } | null)?.couple_id ?? null;
    if (joinError || !coupleId) {
      return { ok: false, coupleId: null };
    }

    await saveCoupleMeta({
      coupleId,
      pairingCode: normalizedCode,
      myRole: 'partner_a',
      myName: state.me.name,
    });

    await supabase
      .from('couples')
      .update({
        relationship_start_date: state.relationshipStartDate,
        streak_days: state.streakDays,
      })
      .eq('id', coupleId);

    await pushProfilePatchToDb(
      coupleId,
      'partner_a',
      {
        ...state.me,
        gender: 'male',
        fcmToken: fcmToken ?? undefined,
      },
      {
        fullMe: { ...state.me, gender: 'male' },
        partnerPreset: state.partner,
      }
    );

    return { ok: true, coupleId };
  } catch {
    return { ok: false, coupleId: null };
  }
}

export async function joinExistingCoupleAsPartnerB(
  pairingCode: string,
  fcmToken?: string | null
): Promise<JoinAsPartnerBResult> {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, reason: 'not_configured' };
  }

  try {
    const uid = await ensureAnonymousSession();
    if (!uid) return { ok: false, reason: 'auth_failed' };

    const normalizedCode = pairingCode.trim().toUpperCase();
    if (normalizedCode.length < 3) {
      return { ok: false, reason: 'not_found' };
    }

    const { data: joined, error: joinError } = await supabase.rpc('join_couple_by_code', {
      p_pairing_code: normalizedCode,
      p_role: 'partner_b',
      p_name: 'Sevgilim',
      p_hair_style: 'wavy',
      p_hair_color: '#5C3A21',
      p_shirt_color: '#C28D2E',
      p_fcm_token: fcmToken ?? null,
    });

    const coupleId = (joined as { couple_id?: string } | null)?.couple_id;
    if (joinError || !coupleId) {
      return { ok: false, reason: 'not_found' };
    }

    const [creatorRes, coupleRes, canvasRes, capsulesRes, heartsRes] =
      await Promise.all([
        supabase
          .from('profiles')
          .select(
            'name, hair_style, hair_color, shirt_color, steps, activity, feeling_text, lat, lng'
          )
          .eq('couple_id', coupleId)
          .eq('role', 'partner_a')
          .maybeSingle(),
        supabase
          .from('couples')
          .select('relationship_start_date, streak_days')
          .eq('id', coupleId)
          .maybeSingle(),
        supabase
          .from('canvas_notes')
          .select('author_name, strokes_json, texts_json, stamps_json')
          .eq('couple_id', coupleId)
          .maybeSingle(),
        supabase
          .from('time_capsules')
          .select('id, author_name, kind, title, body, media_path, duration_sec, created_at')
          .eq('couple_id', coupleId)
          .order('created_at', { ascending: false })
          .limit(30),
        supabase
          .from('daily_hearts')
          .select('user_id, pressed_at')
          .eq('couple_id', coupleId)
          .eq('heart_date', getTodayIsoDate()),
      ]);

    const creatorRow = creatorRes.data as Record<string, unknown> | null;
    if (!creatorRow) {
      return { ok: false, reason: 'not_found' };
    }

    const { profile: creatorProfile, partnerPreset } = mapDbRowToProfile(
      creatorRow,
      'partner_a',
      36.86644,
      30.63031
    );

    const inheritedMe: PersonProfile = {
      name: partnerPreset?.name?.trim() || 'Sevgilim',
      gender: 'female',
      hairStyle: partnerPreset?.hairStyle ?? 'straight',
      hairColor: partnerPreset?.hairColor ?? '#5C3A21',
      shirtColor: partnerPreset?.shirtColor ?? '#C28D2E',
      glasses: partnerPreset?.glasses ?? 'none',
      steps: 0,
      activity: 'Yeni katıldı',
      feelingText: 'Seni özledi',
      lat: creatorProfile.lat ?? 36.88694,
      lng: creatorProfile.lng ?? 30.70333,
      hasRealGps: false,
    };

    await saveCoupleMeta({
      coupleId,
      pairingCode: normalizedCode,
      myRole: 'partner_b',
      myName: inheritedMe.name,
    });

    await pushProfilePatchToDb(
      coupleId,
      'partner_b',
      {
        ...inheritedMe,
        fcmToken: fcmToken ?? undefined,
      },
      { fullMe: inheritedMe }
    );

    const joinedInfo = joined as {
      relationship_start_date?: string;
      streak_days?: number;
    };
    const coupleRow = coupleRes.data as {
      relationship_start_date?: string;
      streak_days?: number;
    } | null;

    const canvasRow = canvasRes.data as Record<string, unknown> | null;
    const canvas = canvasRow
      ? {
          author: String(canvasRow.author_name ?? ''),
          strokes: Array.isArray(canvasRow.strokes_json)
            ? (canvasRow.strokes_json as CanvasStroke[])
            : [],
          texts: Array.isArray(canvasRow.texts_json)
            ? (canvasRow.texts_json as CanvasTextItem[])
            : [],
          stamps: Array.isArray(canvasRow.stamps_json)
            ? (canvasRow.stamps_json as CanvasStampItem[])
            : [],
        }
      : undefined;

    const capsules: CapsuleItem[] | undefined = Array.isArray(capsulesRes.data)
      ? capsulesRes.data.map((row) => mapDbRowToCapsule(row as Record<string, unknown>))
      : undefined;

    const heartUsers = Array.isArray(heartsRes.data)
      ? (heartsRes.data as Array<{ user_id?: string; pressed_at?: string }>)
      : [];
    const partnerHeart = heartUsers.find((h) => h.user_id !== uid);

    return {
      ok: true,
      coupleId,
      relationshipStartDate:
        coupleRow?.relationship_start_date ?? joinedInfo.relationship_start_date,
      streakDays:
        typeof coupleRow?.streak_days === 'number'
          ? coupleRow.streak_days
          : joinedInfo.streak_days,
      creatorProfile,
      inheritedMe,
      canvas,
      capsules,
      partnerPressedToday: Boolean(partnerHeart),
      partnerPressedTime: formatClockFromIso(partnerHeart?.pressed_at) || undefined,
    };
  } catch {
    return { ok: false, reason: 'network' };
  }
}

export async function syncCoupleWithDatabase(
  state: CoupleState,
  fcmToken?: string | null
): Promise<RemoteHydrationResult | null> {
  if (!isSupabaseConfigured || !supabase || !state.onboardingCompleted) return null;
  try {
    const uid = await ensureAnonymousSession();
    if (!uid) return null;

    const me = state.me;
    const myGender: Gender = state.myRole === 'partner_b' ? 'female' : 'male';
    const { data: joined, error: joinError } = await supabase.rpc('join_couple_by_code', {
      p_pairing_code: state.pairingCode,
      p_role: state.myRole,
      p_name: me.name,
      p_hair_style: toDbHairStyle(me.hairStyle),
      p_hair_color: me.hairColor,
      p_shirt_color: me.shirtColor,
      p_fcm_token: fcmToken ?? null,
    });

    const coupleId = (joined as { couple_id?: string } | null)?.couple_id;
    if (joinError || !coupleId) {
      return null;
    }

    await saveCoupleMeta({
      coupleId,
      pairingCode: state.pairingCode,
      myRole: state.myRole,
      myName: me.name,
    });

    await pushProfilePatchToDb(
      coupleId,
      state.myRole,
      {
        name: me.name,
        gender: myGender,
        hairStyle: me.hairStyle,
        hairColor: me.hairColor,
        shirtColor: me.shirtColor,
        glasses: me.glasses ?? 'none',
        steps: me.steps,
        activity: me.activity,
        feelingText: me.feelingText,
        lat: me.lat,
        lng: me.lng,
        hasRealGps: me.hasRealGps,
        fcmToken: fcmToken ?? undefined,
      },
      {
        fullMe: { ...me, gender: myGender },
        partnerPreset: state.myRole === 'partner_a' ? state.partner : undefined,
      }
    );

    const partnerRole = getPartnerKey(state.myRole);
    const todayStr = getTodayIsoDate();

    const [coupleRes, profilesRes, canvasRes, capsulesRes, heartsRes] = await Promise.all([
      supabase
        .from('couples')
        .select('relationship_start_date, streak_days')
        .eq('id', coupleId)
        .maybeSingle(),
      supabase
        .from('profiles')
        .select(
          'role, user_id, name, hair_style, hair_color, shirt_color, steps, activity, feeling_text, lat, lng, fcm_token'
        )
        .eq('couple_id', coupleId),
      supabase
        .from('canvas_notes')
        .select('author_name, strokes_json, texts_json, stamps_json')
        .eq('couple_id', coupleId)
        .maybeSingle(),
      supabase
        .from('time_capsules')
        .select('id, author_name, kind, title, body, media_path, duration_sec, created_at')
        .eq('couple_id', coupleId)
        .order('created_at', { ascending: false })
        .limit(30),
      supabase
        .from('daily_hearts')
        .select('user_id, pressed_at')
        .eq('couple_id', coupleId)
        .eq('heart_date', todayStr),
    ]);

    const joinedInfo = joined as {
      relationship_start_date?: string;
      streak_days?: number;
    };
    const coupleRow = coupleRes.data as {
      relationship_start_date?: string;
      streak_days?: number;
    } | null;

    const allProfiles = Array.isArray(profilesRes.data)
      ? (profilesRes.data as Array<Record<string, unknown>>)
      : [];
    const partnerRow = allProfiles.find((r) => r.role === partnerRole) ?? null;
    const myRow = allProfiles.find((r) => r.role === state.myRole) ?? null;
    const mappedPartner = partnerRow
      ? mapDbRowToProfile(partnerRow, partnerRole, state.partner.lat, state.partner.lng)
      : undefined;

    const canvasRow = canvasRes.data as Record<string, unknown> | null;
    const canvas = canvasRow
      ? {
          author: String(canvasRow.author_name ?? ''),
          strokes: Array.isArray(canvasRow.strokes_json)
            ? (canvasRow.strokes_json as CanvasStroke[])
            : [],
          texts: Array.isArray(canvasRow.texts_json)
            ? (canvasRow.texts_json as CanvasTextItem[])
            : [],
          stamps: Array.isArray(canvasRow.stamps_json)
            ? (canvasRow.stamps_json as CanvasStampItem[])
            : [],
        }
      : undefined;

    const capsules: CapsuleItem[] | undefined = Array.isArray(capsulesRes.data)
      ? capsulesRes.data.map((row) => mapDbRowToCapsule(row as Record<string, unknown>))
      : undefined;

    const heartUsers = Array.isArray(heartsRes.data)
      ? (heartsRes.data as Array<{ user_id?: string; pressed_at?: string }>)
      : [];
    const meHeart = heartUsers.find((h) => h.user_id === uid);
    const partnerHeart = heartUsers.find((h) => h.user_id !== uid);

    return {
      coupleId,
      relationshipStartDate:
        coupleRow?.relationship_start_date ?? joinedInfo.relationship_start_date,
      streakDays:
        typeof coupleRow?.streak_days === 'number'
          ? coupleRow.streak_days
          : joinedInfo.streak_days,
      partnerJoined: Boolean(partnerRow),
      partnerProfile: mappedPartner?.profile,
      partnerExtras: mappedPartner?.extras,
      myDbFcmToken: typeof myRow?.fcm_token === 'string' ? myRow.fcm_token : null,
      canvas,
      capsules,
      mePressedToday: Boolean(meHeart),
      partnerPressedToday: Boolean(partnerHeart),
      partnerPressedTime: formatClockFromIso(partnerHeart?.pressed_at) || undefined,
    };
  } catch {
    return null;
  }
}

export async function pollCoupleFastState(
  coupleId: string | null,
  myRole: PartnerRole,
  myUserId: string | null,
  fallbackLat: number,
  fallbackLng: number
): Promise<FastPollSnapshot | null> {
  if (!isSupabaseConfigured || !supabase || !coupleId) return null;
  try {
    const partnerRole = getPartnerKey(myRole);
    const todayStr = getTodayIsoDate();

    const [profilesRes, coupleRes, heartsRes, capsulesRes, canvasRes] =
      await Promise.all([
        supabase
          .from('profiles')
          .select(
            'role, user_id, name, hair_style, hair_color, shirt_color, steps, activity, feeling_text, lat, lng, fcm_token'
          )
          .eq('couple_id', coupleId),
        supabase
          .from('couples')
          .select('relationship_start_date, streak_days')
          .eq('id', coupleId)
          .maybeSingle(),
        supabase
          .from('daily_hearts')
          .select('user_id, pressed_at')
          .eq('couple_id', coupleId)
          .eq('heart_date', todayStr),
        supabase
          .from('time_capsules')
          .select('id, author_name, kind, title, body, media_path, duration_sec, created_at')
          .eq('couple_id', coupleId)
          .order('created_at', { ascending: false })
          .limit(30),
        supabase
          .from('canvas_notes')
          .select('author_name, strokes_json, texts_json, stamps_json')
          .eq('couple_id', coupleId)
          .maybeSingle(),
      ]);

    const rows = Array.isArray(profilesRes.data)
      ? (profilesRes.data as Array<Record<string, unknown>>)
      : [];
    const partnerRow = rows.find((r) => r.role === partnerRole) ?? null;
    const myRow = rows.find((r) => r.role === myRole) ?? null;
    const mappedPartner = partnerRow
      ? mapDbRowToProfile(partnerRow, partnerRole, fallbackLat, fallbackLng)
      : undefined;

    const coupleRow = coupleRes.data as {
      relationship_start_date?: string;
      streak_days?: number;
    } | null;

    const heartUsers = Array.isArray(heartsRes.data)
      ? (heartsRes.data as Array<{ user_id?: string; pressed_at?: string }>)
      : [];
    const effectiveUid = myUserId || (typeof myRow?.user_id === 'string' ? myRow.user_id : null);
    const meHeart = effectiveUid
      ? heartUsers.find((h) => h.user_id === effectiveUid)
      : undefined;
    const partnerHeart = effectiveUid
      ? heartUsers.find((h) => h.user_id !== effectiveUid)
      : heartUsers[0];

    const capsules: CapsuleItem[] | undefined = Array.isArray(capsulesRes.data)
      ? capsulesRes.data.map((r) => mapDbRowToCapsule(r as Record<string, unknown>))
      : undefined;

    const canvasRow = canvasRes.data as Record<string, unknown> | null;
    const canvas = canvasRow
      ? {
          author: String(canvasRow.author_name ?? ''),
          strokes: Array.isArray(canvasRow.strokes_json)
            ? (canvasRow.strokes_json as CanvasStroke[])
            : [],
          texts: Array.isArray(canvasRow.texts_json)
            ? (canvasRow.texts_json as CanvasTextItem[])
            : [],
          stamps: Array.isArray(canvasRow.stamps_json)
            ? (canvasRow.stamps_json as CanvasStampItem[])
            : [],
        }
      : undefined;

    return {
      partnerJoined: Boolean(partnerRow),
      partnerProfile: mappedPartner?.profile,
      partnerExtras: mappedPartner?.extras,
      myDbFcmToken: typeof myRow?.fcm_token === 'string' ? myRow.fcm_token : null,
      myDbUserId: effectiveUid,
      relationshipStartDate: coupleRow?.relationship_start_date,
      streakDays:
        typeof coupleRow?.streak_days === 'number' ? coupleRow.streak_days : undefined,
      mePressedToday: effectiveUid ? Boolean(meHeart) : undefined,
      partnerPressedToday: Boolean(partnerHeart),
      partnerPressedTime: formatClockFromIso(partnerHeart?.pressed_at) || undefined,
      capsules,
      canvas,
    };
  } catch {
    return null;
  }
}

export async function selfHealMyFcmTokenInDb(
  pairingCode: string,
  myRole: PartnerRole,
  meProfile: PersonProfile,
  fcmToken: string
): Promise<void> {
  if (!isSupabaseConfigured || !supabase || !pairingCode || !fcmToken) return;
  try {
    await ensureAnonymousSession();
    await supabase.rpc('join_couple_by_code', {
      p_pairing_code: pairingCode.trim().toUpperCase(),
      p_role: myRole,
      p_name: meProfile.name,
      p_hair_style: toDbHairStyle(meProfile.hairStyle),
      p_hair_color: meProfile.hairColor,
      p_shirt_color: meProfile.shirtColor,
      p_fcm_token: fcmToken,
    });
  } catch {
    // Sessizce geç
  }
}

export async function fetchPartnerProfileFromDb(
  coupleId: string | null,
  myRole: PartnerRole,
  fallbackLat: number,
  fallbackLng: number
): Promise<{
  partnerJoined: boolean;
  partnerProfile?: Partial<PersonProfile>;
  relationshipStartDate?: string;
  streakDays?: number;
} | null> {
  const snap = await pollCoupleFastState(coupleId, myRole, null, fallbackLat, fallbackLng);
  if (!snap) return null;
  return {
    partnerJoined: snap.partnerJoined,
    partnerProfile: snap.partnerProfile,
    relationshipStartDate: snap.relationshipStartDate,
    streakDays: snap.streakDays,
  };
}

export async function pushCoupleSettingsToDb(
  coupleId: string | null,
  patch: { relationshipStartDate?: string; streakDays?: number }
): Promise<void> {
  if (!isSupabaseConfigured || !supabase || !coupleId) return;
  try {
    const dbPatch: Record<string, unknown> = {};
    if (patch.relationshipStartDate !== undefined) {
      dbPatch.relationship_start_date = patch.relationshipStartDate;
    }
    if (patch.streakDays !== undefined) {
      dbPatch.streak_days = patch.streakDays;
    }
    if (Object.keys(dbPatch).length === 0) return;
    await supabase.from('couples').update(dbPatch).eq('id', coupleId);
  } catch {
    // Sessizce geç
  }
}

export async function pushProfilePatchToDb(
  coupleId: string | null,
  role: PartnerRole,
  patch: Partial<PersonProfile> & { fcmToken?: string },
  options?: {
    fullMe?: Partial<PersonProfile>;
    partnerPreset?: Partial<PersonProfile>;
    nudgeMeta?: { ndAt: number; ndMsg: string };
    lastStreakDate?: string;
  }
): Promise<void> {
  if (!isSupabaseConfigured || !supabase || !coupleId) return;
  try {
    const dbPatch: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };
    if (patch.name !== undefined) dbPatch.name = patch.name;
    if (patch.hairStyle !== undefined) dbPatch.hair_style = toDbHairStyle(patch.hairStyle);
    if (patch.hairColor !== undefined) dbPatch.hair_color = patch.hairColor;
    if (patch.shirtColor !== undefined) dbPatch.shirt_color = patch.shirtColor;
    if (patch.steps !== undefined) dbPatch.steps = Math.max(0, Math.round(patch.steps));
    if (patch.activity !== undefined) dbPatch.activity = patch.activity;
    if (patch.lat !== undefined) dbPatch.lat = patch.lat;
    if (patch.lng !== undefined) dbPatch.lng = patch.lng;
    if (patch.fcmToken !== undefined) dbPatch.fcm_token = patch.fcmToken;

    const shouldPackMeta =
      patch.feelingText !== undefined ||
      patch.hairStyle !== undefined ||
      patch.gender !== undefined ||
      patch.glasses !== undefined ||
      patch.hasRealGps !== undefined ||
      patch.moodEmoji !== undefined ||
      options?.partnerPreset !== undefined ||
      options?.nudgeMeta !== undefined ||
      options?.lastStreakDate !== undefined;

    if (shouldPackMeta) {
      const mergedForMeta: Partial<PersonProfile> = {
        ...(options?.fullMe ?? {}),
        ...patch,
        gender: role === 'partner_b' ? 'female' : 'male',
      };
      dbPatch.feeling_text = encodeFeelingAndMeta(
        mergedForMeta.feelingText,
        mergedForMeta,
        role === 'partner_a' ? options?.partnerPreset : undefined,
        {
          ndAt: options?.nudgeMeta?.ndAt,
          ndMsg: options?.nudgeMeta?.ndMsg,
          stDate: options?.lastStreakDate,
        }
      );
    }

    await supabase
      .from('profiles')
      .update(dbPatch)
      .eq('couple_id', coupleId)
      .eq('role', role);
  } catch {
    // Opsiyonel bulut güncellemesi sessizce geçilir
  }
}

export async function pushCanvasToDb(
  coupleId: string | null,
  canvas: {
    authorName: string;
    strokes: CanvasStroke[];
    texts: CanvasTextItem[];
    stamps: CanvasStampItem[];
    caption?: string;
  }
): Promise<void> {
  if (!isSupabaseConfigured || !supabase || !coupleId) return;
  try {
    await supabase.from('canvas_notes').upsert(
      {
        couple_id: coupleId,
        author_name: canvas.authorName,
        strokes_json: canvas.strokes,
        texts_json: canvas.texts,
        stamps_json: canvas.stamps,
        caption: canvas.caption ?? '',
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'couple_id' }
    );
  } catch {
    // Sessizce geç
  }
}

export async function pushCapsuleToDb(
  coupleId: string | null,
  authorName: string,
  item: CapsuleItem,
  durationSec?: number
): Promise<{ ok: boolean; id: string }> {
  const rowId = isUuid(item.id) ? item.id : generateUuidV4();
  if (!isSupabaseConfigured || !supabase || !coupleId) {
    return { ok: false, id: rowId };
  }
  try {
    const rawMediaPath =
      item.kind === 'photo'
        ? item.imageUri ?? null
        : item.kind === 'audio'
          ? item.audioUri ?? null
          : null;

    // Yerel file:// veya content:// yollarını asla başka cihaza DB üzerinden sızdırma
    if (
      (item.kind === 'photo' || item.kind === 'audio') &&
      (!rawMediaPath ||
        (!rawMediaPath.startsWith('https://') &&
          !rawMediaPath.startsWith('http://') &&
          !rawMediaPath.startsWith('data:')))
    ) {
      return { ok: false, id: rowId };
    }

    const mediaPath = rawMediaPath;

    const resolvedDuration =
      typeof durationSec === 'number'
        ? Math.max(1, Math.round(durationSec))
        : parseDurationLabel(item.durationLabel);

    const { error } = await supabase.from('time_capsules').upsert(
      {
        id: rowId,
        couple_id: coupleId,
        author_name: authorName,
        kind: item.kind,
        title: item.title,
        body: item.body,
        media_path: mediaPath,
        duration_sec: resolvedDuration,
      },
      { onConflict: 'id' }
    );
    return { ok: !error, id: rowId };
  } catch {
    return { ok: false, id: rowId };
  }
}

export async function pushGeofenceToDb(
  coupleId: string | null,
  zone: GeofenceZone
): Promise<void> {
  if (!isSupabaseConfigured || !supabase || !coupleId) return;
  try {
    const { data: existing } = await supabase
      .from('geofences')
      .select('id')
      .eq('couple_id', coupleId)
      .eq('label', zone.label)
      .maybeSingle();

    if (existing?.id) {
      await supabase
        .from('geofences')
        .update({
          lat: zone.lat,
          lng: zone.lng,
          radius_m: zone.radiusM,
        })
        .eq('id', existing.id);
    } else {
      await supabase.from('geofences').insert({
        couple_id: coupleId,
        label: zone.label,
        lat: zone.lat,
        lng: zone.lng,
        radius_m: zone.radiusM,
      });
    }
  } catch {
    // Sessizce geç
  }
}

export async function pushDailyHeartToDb(
  coupleId: string | null,
  streakDays: number,
  shouldUpdateStreak = false
): Promise<void> {
  if (!isSupabaseConfigured || !supabase || !coupleId) return;
  try {
    const uid = await ensureAnonymousSession();
    if (!uid) return;
    const todayStr = getTodayIsoDate();

    const tasks: Array<PromiseLike<unknown>> = [
      supabase.from('daily_hearts').upsert(
        {
          couple_id: coupleId,
          user_id: uid,
          heart_date: todayStr,
          pressed_at: new Date().toISOString(),
        },
        { onConflict: 'couple_id,user_id,heart_date' }
      ),
    ];

    if (shouldUpdateStreak) {
      tasks.push(
        supabase.from('couples').update({ streak_days: streakDays }).eq('id', coupleId)
      );
    }

    await Promise.all(tasks);
  } catch {
    // Sessizce geç
  }
}

export async function pushNudgeToDb(
  coupleId: string | null,
  message: string
): Promise<void> {
  if (!isSupabaseConfigured || !supabase || !coupleId) return;
  try {
    const uid = await ensureAnonymousSession();
    if (!uid) return;
    await supabase.from('nudges').insert({
      couple_id: coupleId,
      sender_id: uid,
      message,
    });
  } catch {
    // Sessizce geç
  }
}

export function subscribeCouplePostgresChanges(
  coupleId: string,
  myRole: PartnerRole,
  myUserId: string | null,
  handlers: {
    onPartnerProfile: (
      patch: Partial<PersonProfile>,
      partnerJoined: boolean,
      extras?: DecodedPartnerExtras
    ) => void;
    onCoupleUpdate?: (patch: {
      relationshipStartDate?: string;
      streakDays?: number;
    }) => void;
    onCanvasUpdate: (canvas: {
      strokes: CanvasStroke[];
      texts: CanvasTextItem[];
      stamps: CanvasStampItem[];
      author: string;
    }) => void;
    onCapsuleInsert: (item: CapsuleItem) => void;
    onPartnerHeartTap?: (timeStr: string) => void;
    onNudgeInsert?: (message: string) => void;
  }
): () => void {
  if (!isSupabaseConfigured || !supabase || !coupleId) {
    return () => undefined;
  }

  const partnerRole = getPartnerKey(myRole);
  const channel = supabase
    .channel(`pg-couple:${coupleId}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'profiles',
        filter: `couple_id=eq.${coupleId}`,
      },
      (payload) => {
        const row = payload.new as Record<string, unknown> | undefined;
        if (!row || row.role !== partnerRole) return;
        const decoded = decodeFeelingAndMeta(
          row.feeling_text,
          partnerRole,
          row.hair_style
        );
        handlers.onPartnerProfile(
          {
            name: typeof row.name === 'string' ? row.name : undefined,
            gender: decoded.gender,
            hairStyle: decoded.hairStyle,
            hairColor:
              typeof row.hair_color === 'string' ? row.hair_color : undefined,
            shirtColor:
              typeof row.shirt_color === 'string' ? row.shirt_color : undefined,
            glasses: decoded.glasses,
            steps: typeof row.steps === 'number' ? row.steps : undefined,
            activity: typeof row.activity === 'string' ? row.activity : undefined,
            feelingText: decoded.feelingText,
            moodEmoji: decoded.moodEmoji,
            lat: typeof row.lat === 'number' ? row.lat : undefined,
            lng: typeof row.lng === 'number' ? row.lng : undefined,
            hasRealGps: decoded.hasRealGps,
          },
          true,
          {
            nudgeAt: decoded.ndAt,
            nudgeMsg: decoded.ndMsg,
            lastStreakDate: decoded.stDate,
            fcmToken: typeof row.fcm_token === 'string' ? row.fcm_token : null,
          }
        );
      }
    )
    .on(
      'postgres_changes',
      {
        event: 'UPDATE',
        schema: 'public',
        table: 'couples',
        filter: `id=eq.${coupleId}`,
      },
      (payload) => {
        const row = payload.new as Record<string, unknown> | undefined;
        if (!row) return;
        handlers.onCoupleUpdate?.({
          relationshipStartDate:
            typeof row.relationship_start_date === 'string'
              ? row.relationship_start_date
              : undefined,
          streakDays:
            typeof row.streak_days === 'number' ? row.streak_days : undefined,
        });
      }
    )
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'canvas_notes',
        filter: `couple_id=eq.${coupleId}`,
      },
      (payload) => {
        const row = payload.new as Record<string, unknown> | undefined;
        if (!row) return;
        handlers.onCanvasUpdate({
          author: String(row.author_name ?? ''),
          strokes: Array.isArray(row.strokes_json)
            ? (row.strokes_json as CanvasStroke[])
            : [],
          texts: Array.isArray(row.texts_json)
            ? (row.texts_json as CanvasTextItem[])
            : [],
          stamps: Array.isArray(row.stamps_json)
            ? (row.stamps_json as CanvasStampItem[])
            : [],
        });
      }
    )
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'time_capsules',
        filter: `couple_id=eq.${coupleId}`,
      },
      (payload) => {
        const row = payload.new as Record<string, unknown> | undefined;
        if (!row) return;
        handlers.onCapsuleInsert(mapDbRowToCapsule(row));
      }
    )
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'daily_hearts',
        filter: `couple_id=eq.${coupleId}`,
      },
      (payload) => {
        const row = payload.new as Record<string, unknown> | undefined;
        if (!row) return;
        if (myUserId && row.user_id === myUserId) return;
        handlers.onPartnerHeartTap?.(formatClockFromIso(row.pressed_at) || 'Az önce');
      }
    )
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'nudges',
        filter: `couple_id=eq.${coupleId}`,
      },
      (payload) => {
        const row = payload.new as Record<string, unknown> | undefined;
        if (!row) return;
        if (myUserId && row.sender_id === myUserId) return;
        if (typeof row.message === 'string') {
          handlers.onNudgeInsert?.(row.message);
        }
      }
    )
    .subscribe();

  return () => {
    void supabase?.removeChannel(channel);
  };
}

export function subscribeCoupleBroadcast(
  pairingCode: string,
  onEvent: (event: CoupleBroadcastEvent) => void
): {
  send: (event: CoupleBroadcastEvent) => void;
  unsubscribe: () => void;
} {
  if (!isSupabaseConfigured || !supabase || !pairingCode.trim()) {
    return {
      send: () => undefined,
      unsubscribe: () => undefined,
    };
  }

  const normalized = pairingCode.trim().toUpperCase();
  const channel: RealtimeChannel = supabase.channel(`couple:${normalized}`, {
    config: {
      broadcast: { self: false },
    },
  });

  channel
    .on('broadcast', { event: 'sync' }, ({ payload }) => {
      if (payload && typeof payload === 'object') {
        onEvent(payload as CoupleBroadcastEvent);
      }
    })
    .subscribe();

  return {
    send: (event: CoupleBroadcastEvent) => {
      void channel.send({
        type: 'broadcast',
        event: 'sync',
        payload: event,
      });
    },
    unsubscribe: () => {
      void supabase?.removeChannel(channel);
    },
  };
}
