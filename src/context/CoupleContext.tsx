import Constants, { ExecutionEnvironment } from 'expo-constants';
import * as Haptics from 'expo-haptics';
import * as Location from 'expo-location';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AppState, Linking, Platform } from 'react-native';
import {
  isRemoteMediaUrl,
  localFileExists,
  uploadCapsuleMedia,
} from '../services/capsuleStorage';
import {
  clearLocalCoupleStorage,
  createCoupleRoomAsPartnerA,
  ensureAnonymousSession,
  ensureFreshLaunchSlateOnce,
  generateUuidV4,
  getTodayIsoDate,
  isUuid,
  joinExistingCoupleAsPartnerB,
  loadCoupleMeta,
  loadLocalState,
  pollCoupleFastState,
  pushCanvasToDb,
  pushCapsuleToDb,
  pushCoupleSettingsToDb,
  pushDailyHeartToDb,
  pushGeofenceToDb,
  pushNudgeToDb,
  pushProfilePatchToDb,
  saveLocalState,
  selfHealMyFcmTokenInDb,
  subscribeCoupleBroadcast,
  subscribeCouplePostgresChanges,
  syncCoupleWithDatabase,
  type CoupleBroadcastEvent,
  type JoinAsPartnerBResult,
} from '../services/coupleSync';
import {
  isCoupleBackgroundLocationActive,
  isCoupleGeofencingActive,
  startCoupleBackgroundLocation,
  startCoupleGeofencing,
  stopCoupleBackgroundLocation,
  stopCoupleGeofencing,
} from '../services/geofencing';
import {
  isHealthConnectOptedIn,
  markHealthConnectOptedIn,
  openHealthConnectSetup,
  requestHealthConnectPermissions,
} from '../services/healthConnect';
import {
  presentLocalNotification,
  sendPartnerRemotePush,
  setupNotificationsAndGetToken,
  subscribeIncomingNotifications,
  subscribePushTokenChanges,
} from '../services/notifications';
import {
  loadTodayStepRecord,
  registerPeriodicStepSync,
  saveTodayStepRecord,
  startHardwareStepCounter,
  syncTodayStepsFromHealthConnect,
  type StepSensorStatus,
} from '../services/stepCounter';
import {
  isSupabaseConfigured,
  supabase,
  supabaseAnonKey,
  supabaseUrl,
} from '../services/supabase';
import { syncWidgetSnapshot } from '../services/widgetBridge';
import { getMoodEmojiMeta } from '../components/MoodEmoji3D';
import type {
  CanvasStampItem,
  CanvasStroke,
  CanvasTextItem,
  CapsuleItem,
  CoupleState,
  Gender,
  GeofenceLabel,
  MoodEmojiId,
  PersonProfile,
  StepSource,
  TabId,
  ToastIconName,
  ToastMessage,
} from '../types/app';
import {
  calculateDistanceKm,
  computeTogetherDays,
  formatDistance,
  formatSteps,
} from '../utils/geo';

const DEFAULT_NOTIFICATION = {
  title: 'İkimiz hazır',
  body: 'Dürt butonuna basınca sevgilinin kilit ekranına anlık bildirim gider.',
  time: 'Şimdi',
};

const INITIAL_STATE: CoupleState = {
  onboardingCompleted: false,
  partnerJoined: false,
  myRole: 'partner_a',
  pairingCode: 'IKMZ-4821',
  relationshipStartDate: '2025-10-17',
  togetherDays: 412,
  streakDays: 0,
  mePressedToday: false,
  mePressedTime: null,
  partnerPressedToday: false,
  partnerPressedTime: '',
  reunionProximityPct: 45,
  isTravelingToPartner: false,
  me: {
    name: 'Sen',
    lat: 36.86644,
    lng: 30.63031,
    steps: 0,
    activity: 'Ders çalışıyor',
    feelingText: 'Seni özledi',
    gender: 'male',
    hairStyle: 'short',
    hairColor: '#1E1B18',
    shirtColor: '#2B548A',
    glasses: 'none',
    hasRealGps: false,
    moodEmoji: 'heart_eyes',
  },
  partner: {
    name: 'Sevgilim',
    lat: 36.88694,
    lng: 30.70333,
    steps: 0,
    feelingText: 'Seni özledi',
    activity: 'Dinleniyor',
    gender: 'female',
    hairStyle: 'straight',
    hairColor: '#5C3A21',
    shirtColor: '#C28D2E',
    glasses: 'none',
    hasRealGps: false,
    moodEmoji: 'kiss_lips',
  },
  capsules: [],
  drawingAuthor: 'Ortak defter sayfası',
  canvasShowInitialArt: true,
  canvasStrokes: [],
  canvasTexts: [],
  canvasStamps: [],
  geofences: [
    { id: 'gf-yurt', label: 'Yurt', lat: 36.88694, lng: 30.70333, radiusM: 150 },
    { id: 'gf-okul', label: 'Okul', lat: 36.8972, lng: 30.6531, radiusM: 200 },
    {
      id: 'gf-kutuphane',
      label: 'Kütüphane',
      lat: 36.8948,
      lng: 30.6489,
      radiusM: 120,
    },
  ],
  lastNotification: DEFAULT_NOTIFICATION,
};

function getFreshInitialState(): CoupleState {
  return {
    ...INITIAL_STATE,
    togetherDays: computeTogetherDays(INITIAL_STATE.relationshipStartDate),
    me: { ...INITIAL_STATE.me },
    partner: { ...INITIAL_STATE.partner },
    capsules: [],
    canvasStrokes: [],
    canvasTexts: [],
    canvasStamps: [],
    geofences: INITIAL_STATE.geofences.map((g) => ({ ...g })),
  };
}

async function acquireLocationCoords(requestPermission: boolean): Promise<{
  granted: boolean;
  lat?: number;
  lng?: number;
  accuracy?: number | null;
}> {
  try {
    let { status } = await Location.getForegroundPermissionsAsync();
    if (status !== 'granted' && requestPermission) {
      const req = await Location.requestForegroundPermissionsAsync();
      status = req.status;
    }
    if (status !== 'granted') {
      return { granted: false };
    }

    try {
      await Location.enableNetworkProviderAsync();
    } catch {
      // Ağ sağlayıcı ayarı opsiyonel
    }

    try {
      const highPromise = Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      const timeoutPromise = new Promise<null>((resolve) =>
        setTimeout(() => resolve(null), 4500)
      );
      const pos = await Promise.race([highPromise, timeoutPromise]);
      if (pos) {
        return {
          granted: true,
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
        };
      }
    } catch {
      // Balanced konum denenecek
    }

    try {
      const balanced = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      return {
        granted: true,
        lat: balanced.coords.latitude,
        lng: balanced.coords.longitude,
        accuracy: balanced.coords.accuracy,
      };
    } catch {
      // Son bilinen konuma geç
    }

    const last = await Location.getLastKnownPositionAsync({
      maxAge: 300000,
    });
    if (last) {
      return {
        granted: true,
        lat: last.coords.latitude,
        lng: last.coords.longitude,
        accuracy: last.coords.accuracy,
      };
    }

    return { granted: true };
  } catch {
    return { granted: false };
  }
}

interface CoupleContextValue {
  hydrated: boolean;
  state: CoupleState;
  activeTab: TabId;
  setActiveTab: (tab: TabId) => void;
  avatarModalOpen: boolean;
  avatarEditTarget: 'me' | 'partner';
  openAvatarModal: (target: 'me' | 'partner') => void;
  closeAvatarModal: () => void;
  setAvatarEditTarget: (target: 'me' | 'partner') => void;
  widgetModalOpen: boolean;
  openWidgetModal: () => void;
  closeWidgetModal: () => void;
  completeCreatorOnboarding: (params: {
    pairingCode: string;
    relationshipStartDate: string;
    me: PersonProfile;
    partnerPreset: PersonProfile;
  }) => Promise<{ ok: boolean; error?: string }>;
  lookupCoupleByCode: (code: string) => Promise<JoinAsPartnerBResult>;
  finalizePartnerBOnboarding: (params: {
    pairingCode: string;
    result: Extract<JoinAsPartnerBResult, { ok: true }>;
    finalMe: PersonProfile;
  }) => Promise<void>;
  resetCoupleSetup: () => Promise<void>;
  setRelationshipStartDate: (isoDate: string) => void;
  updateProfile: (target: 'me' | 'partner', patch: Partial<PersonProfile>) => void;
  setMyActivity: (activity: string) => void;
  setMyMoodEmoji: (emoji: MoodEmojiId) => void;
  stepSensorStatus: StepSensorStatus;
  stepSource: StepSource;
  geofencingActive: boolean;
  bgLiveLocationActive: boolean;
  pushReady: boolean;
  pushTokenRegistered: boolean;
  isNativeBuild: boolean;
  connectHealthConnect: () => Promise<void>;
  toggleBackgroundGeofencing: () => Promise<void>;
  toggleBackgroundLiveLocation: () => Promise<void>;
  enablePushNotifications: () => Promise<void>;
  refreshMyGpsLocation: (options?: {
    requestPermission?: boolean;
    silent?: boolean;
  }) => Promise<boolean>;
  tapDailyHeart: () => void;
  sendNudge: (fromWidget?: boolean) => void;
  toggleTravelMode: (active?: boolean) => void;
  updateMyCoords: (lat: number, lng: number, isRealGps?: boolean) => void;
  saveGeofenceHere: (label: GeofenceLabel) => void;
  addCapsuleNote: (text: string) => void;
  addPhotoCapsule: (imageUri: string, caption?: string) => void;
  addAudioCapsule: (audioUri: string, durationSec: number) => void;
  addCanvasStroke: (stroke: CanvasStroke) => void;
  undoCanvasStroke: () => void;
  addCanvasText: (item: CanvasTextItem) => void;
  moveCanvasText: (id: string, x: number, y: number, commit?: boolean) => void;
  addCanvasStamp: (item: CanvasStampItem) => void;
  moveCanvasStamp: (id: string, cx: number, cy: number, commit?: boolean) => void;
  clearCanvas: () => void;
  setDrawingAuthor: (author: string) => void;
  toast: ToastMessage | null;
  showToast: (icon: ToastIconName, text: string) => void;
  loveSignalTick: number;
  triggerLoveSignal: () => void;
  distKm: number;
  bothHaveRealGps: boolean;
  bothLocationsReady: boolean;
  isUnder100m: boolean;
  isSupabaseConnected: boolean;
  partnerSyncHolding: boolean;
  broadcastEvent: (event: CoupleBroadcastEvent) => void;
  subscribeRemoteEvents: (
    listener: (event: CoupleBroadcastEvent) => void
  ) => () => void;
}

const CoupleContext = createContext<CoupleContextValue | null>(null);

function strokePointsToSvgPath(points: Array<{ x: number; y: number }>): string {
  if (!Array.isArray(points) || points.length === 0) return '';
  if (points.length === 1) {
    return `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)} l 0.1 0.1`;
  }
  const maxPts = 48;
  const step = points.length > maxPts ? Math.ceil(points.length / maxPts) : 1;
  const parts: string[] = [];
  for (let i = 0; i < points.length; i += step) {
    parts.push(
      `${i === 0 ? 'M' : 'L'} ${points[i].x.toFixed(1)} ${points[i].y.toFixed(1)}`
    );
  }
  const last = points[points.length - 1];
  if ((points.length - 1) % step !== 0 && last) {
    parts.push(`L ${last.x.toFixed(1)} ${last.y.toFixed(1)}`);
  }
  return parts.join(' ');
}

export function CoupleProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<CoupleState>(getFreshInitialState);
  const stateRef = useRef<CoupleState>(state);
  stateRef.current = state;

  const [hydrated, setHydrated] = useState(false);
  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [avatarModalOpen, setAvatarModalOpen] = useState(false);
  const [avatarEditTarget, setAvatarEditTarget] = useState<'me' | 'partner'>('me');
  const [widgetModalOpen, setWidgetModalOpen] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [loveSignalTick, setLoveSignalTick] = useState(0);
  const [partnerSyncHolding, setPartnerSyncHolding] = useState(false);
  const [stepSensorStatus, setStepSensorStatus] =
    useState<StepSensorStatus>('unavailable');
  const [stepSource, setStepSource] = useState<StepSource>('manual');
  const [geofencingActive, setGeofencingActive] = useState(false);
  const [bgLiveLocationActive, setBgLiveLocationActive] = useState(false);
  const [pushReady, setPushReady] = useState(false);
  const [pushTokenRegistered, setPushTokenRegistered] = useState(false);
  const [coupleIdState, setCoupleIdState] = useState<string | null>(null);
  const [accessTokenState, setAccessTokenState] = useState<string | null>(null);

  const isNativeBuild =
    Platform.OS === 'android' &&
    Constants.executionEnvironment !== ExecutionEnvironment.StoreClient;

  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastHandledDeepLinkRef = useRef<{ url: string; ts: number }>({
    url: '',
    ts: 0,
  });
  const lastNudgeHandledRef = useRef<{ msg: string; ts: number }>({
    msg: '',
    ts: 0,
  });
  const healingCapsulesRef = useRef(false);
  const coupleIdRef = useRef<string | null>(null);
  const myUserIdRef = useRef<string | null>(null);
  const fcmTokenRef = useRef<string | null>(null);
  const lastSeenPartnerNudgeAtRef = useRef<number | null>(null);
  const lastTokenHealAtRef = useRef<number>(0);
  const stepFlushTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const canvasDbTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stepSourceRef = useRef<StepSource>('manual');
  stepSourceRef.current = stepSource;
  const lastStepSyncRef = useRef<{ steps: number; time: number }>({
    steps: 0,
    time: 0,
  });
  const listenersRef = useRef<Set<(event: CoupleBroadcastEvent) => void>>(
    new Set()
  );
  const channelRef = useRef<ReturnType<typeof subscribeCoupleBroadcast> | null>(
    null
  );

  // Yerel durum + bugünün adım kaydı + eşleşme meta hidrasyonu
  useEffect(() => {
    let active = true;
    void (async () => {
      await ensureFreshLaunchSlateOnce();
      const [saved, todaySteps, meta] = await Promise.all([
        loadLocalState(),
        loadTodayStepRecord(),
        loadCoupleMeta(),
      ]);
      if (!active) return;
      if (meta?.coupleId && !coupleIdRef.current) {
        coupleIdRef.current = meta.coupleId;
        setCoupleIdState(meta.coupleId);
      }
      if (saved) {
        setState((prev) => {
          const startDate =
            saved.relationshipStartDate ?? prev.relationshipStartDate;
          const role = saved.myRole === 'partner_b' ? 'partner_b' : 'partner_a';
          const myGender: Gender = role === 'partner_b' ? 'female' : 'male';
          const partnerGender: Gender =
            role === 'partner_b' ? 'male' : 'female';
          return {
            ...prev,
            ...saved,
            onboardingCompleted: Boolean(saved.onboardingCompleted),
            relationshipStartDate: startDate,
            togetherDays: computeTogetherDays(startDate),
            me: {
              ...prev.me,
              ...(saved.me ?? {}),
              gender: myGender,
              steps: todaySteps ?? 0,
            },
            partner: {
              ...prev.partner,
              ...(saved.partner ?? {}),
              gender: partnerGender,
            },
            capsules: saved.capsules ?? prev.capsules,
            canvasStrokes: saved.canvasStrokes ?? prev.canvasStrokes,
            canvasTexts: saved.canvasTexts ?? prev.canvasTexts,
            canvasStamps: saved.canvasStamps ?? prev.canvasStamps,
            geofences: saved.geofences ?? prev.geofences,
            lastNotification: saved.lastNotification ?? prev.lastNotification,
          };
        });
      }
      setHydrated(true);
    })();
    return () => {
      active = false;
    };
  }, []);

  const syncMyPushToken = useCallback(async (requestIfMissing = false) => {
    const res = await setupNotificationsAndGetToken({ requestIfMissing });
    if (res.granted) {
      setPushReady(true);
    }
    if (res.token) {
      fcmTokenRef.current = res.token;
      setPushTokenRegistered(true);
      if (coupleIdRef.current) {
        void pushProfilePatchToDb(
          coupleIdRef.current,
          stateRef.current.myRole,
          { fcmToken: res.token }
        );
      }
    }
    return res;
  }, []);

  useEffect(() => {
    if (!hydrated || !state.onboardingCompleted) return;
    void saveLocalState(state);
  }, [state, hydrated]);

  const showToast = useCallback((icon: ToastIconName, text: string) => {
    setToast({ id: Date.now(), icon, text });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 3000);
  }, []);

  const triggerLoveSignal = useCallback(() => {
    setLoveSignalTick((t) => t + 1);
  }, []);

  const broadcastEvent = useCallback((event: CoupleBroadcastEvent) => {
    channelRef.current?.send(event);
  }, []);

  const handleIncomingNudge = useCallback(
    (message: string, options?: { skipSystemBanner?: boolean }) => {
      const now = Date.now();
      if (
        lastNudgeHandledRef.current.msg === message &&
        now - lastNudgeHandledRef.current.ts < 4500
      ) {
        return;
      }
      lastNudgeHandledRef.current = { msg: message, ts: now };
      triggerLoveSignal();
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setState((prev) => ({
        ...prev,
        lastNotification: {
          title: 'İkimiz',
          body: message,
          time: 'Şimdi',
        },
      }));
      if (!options?.skipSystemBanner) {
        void presentLocalNotification('İkimiz', message, {
          kind: 'nudge',
          local: true,
        });
      }
      showToast('heart', message);
    },
    [showToast, triggerLoveSignal]
  );

  const autoHealPendingCapsules = useCallback(async () => {
    const coupleId = coupleIdRef.current;
    if (!coupleId || healingCapsulesRef.current) return;
    const current = stateRef.current;
    const pending = current.capsules.filter((c) => {
      if (c.kind === 'photo') {
        return Boolean(
          c.imageUri && !isRemoteMediaUrl(c.imageUri) && localFileExists(c.imageUri)
        );
      }
      if (c.kind === 'audio') {
        return Boolean(
          c.audioUri && !isRemoteMediaUrl(c.audioUri) && localFileExists(c.audioUri)
        );
      }
      if (c.kind === 'text' && !isUuid(c.id)) {
        return true;
      }
      return false;
    });
    if (pending.length === 0) return;

    healingCapsulesRef.current = true;
    try {
      for (const item of pending) {
        const nextId = isUuid(item.id) ? item.id : generateUuidV4();
        if (item.kind === 'text') {
          const upgraded: CapsuleItem = { ...item, id: nextId };
          const pushRes = await pushCapsuleToDb(coupleId, stateRef.current.me.name, upgraded);
          if (pushRes.ok) {
            setState((prev) => ({
              ...prev,
              capsules: prev.capsules.map((c) => (c.id === item.id ? upgraded : c)),
            }));
          }
          continue;
        }
        const localUri = item.kind === 'photo' ? item.imageUri! : item.audioUri!;
        const uploadKind = item.kind === 'photo' ? 'photo' : 'audio';
        const res = await uploadCapsuleMedia(coupleId, localUri, uploadKind);
        if (!res.ok || !isRemoteMediaUrl(res.url)) continue;

        const syncedItem: CapsuleItem =
          item.kind === 'photo'
            ? { ...item, id: nextId, imageUri: res.url }
            : { ...item, id: nextId, audioUri: res.url };

        setState((prev) => ({
          ...prev,
          capsules: prev.capsules.map((c) =>
            c.id === item.id ? syncedItem : c
          ),
        }));
        broadcastEvent({
          type: 'capsule_add',
          senderRole: stateRef.current.myRole,
          item: syncedItem,
        });
        void pushCapsuleToDb(coupleId, stateRef.current.me.name, syncedItem);
      }
    } finally {
      healingCapsulesRef.current = false;
    }
  }, [broadcastEvent]);

  const syncStepsToRemote = useCallback(
    (steps: number) => {
      const current = stateRef.current;
      if (!current.onboardingCompleted) return;
      lastStepSyncRef.current = { steps, time: Date.now() };
      broadcastEvent({
        type: 'profile_patch',
        senderRole: current.myRole,
        profile: { steps },
      });
      void pushProfilePatchToDb(coupleIdRef.current, current.myRole, { steps });
    },
    [broadcastEvent]
  );

  // Canlı donanım adım sayacı (expo-sensors Pedometer)
  useEffect(() => {
    if (!hydrated || !state.onboardingCompleted) return;

    let active = true;
    let stopHandle: () => void = () => undefined;

    void startHardwareStepCounter((delta) => {
      if (!active || delta <= 0) {
        return;
      }
      const nextSteps = Math.max(0, stateRef.current.me.steps + delta);
      setState((prev) => ({
        ...prev,
        me: { ...prev.me, steps: prev.me.steps + delta },
      }));
      void saveTodayStepRecord(nextSteps);

      const now = Date.now();
      if (
        nextSteps - lastStepSyncRef.current.steps >= 10 ||
        now - lastStepSyncRef.current.time >= 6000
      ) {
        syncStepsToRemote(nextSteps);
      }

      if (stepFlushTimerRef.current) {
        clearTimeout(stepFlushTimerRef.current);
      }
      stepFlushTimerRef.current = setTimeout(() => {
        syncStepsToRemote(stateRef.current.me.steps);
      }, 1500);
    }).then((handle) => {
      if (!active) {
        handle.stop();
        return;
      }
      setStepSensorStatus(handle.status);
      if (handle.status === 'live' && stepSourceRef.current !== 'health_connect') {
        setStepSource('pedometer');
      }
      stopHandle = handle.stop;
    });

    return () => {
      active = false;
      stopHandle();
      if (stepFlushTimerRef.current) {
        clearTimeout(stepFlushTimerRef.current);
        stepFlushTimerRef.current = null;
      }
    };
  }, [hydrated, state.onboardingCompleted, syncStepsToRemote]);

  // Broadcast canlı kanalı
  useEffect(() => {
    if (!hydrated || !state.onboardingCompleted) return;

    const subscription = subscribeCoupleBroadcast(state.pairingCode, (event) => {
      const current = stateRef.current;

      if (event.type === 'touch_start') {
        setPartnerSyncHolding(true);
      } else if (event.type === 'touch_end') {
        setPartnerSyncHolding(false);
      } else if (event.type === 'nudge') {
        handleIncomingNudge(event.message);
      } else if (event.type === 'profile_patch') {
        if (event.senderRole !== current.myRole) {
          const partnerGender: Gender =
            current.myRole === 'partner_b' ? 'male' : 'female';
          setState((prev) => ({
            ...prev,
            partnerJoined: true,
            partner: {
              ...prev.partner,
              ...event.profile,
              gender: partnerGender,
            },
          }));
        }
      } else if (event.type === 'request_profile_patch') {
        if (event.targetRole === current.myRole) {
          const myGender: Gender =
            current.myRole === 'partner_b' ? 'female' : 'male';
          const safePatch: Partial<PersonProfile> = {
            name: event.profile.name,
            hairStyle: event.profile.hairStyle,
            hairColor: event.profile.hairColor,
            shirtColor: event.profile.shirtColor,
            glasses: event.profile.glasses,
            gender: myGender,
          };
          const cleanPatch = Object.fromEntries(
            Object.entries(safePatch).filter(([, v]) => v !== undefined)
          ) as Partial<PersonProfile>;
          const mergedMe: PersonProfile = { ...current.me, ...cleanPatch };
          setState((prev) => ({ ...prev, me: mergedMe }));
          void pushProfilePatchToDb(coupleIdRef.current, current.myRole, cleanPatch, {
            fullMe: mergedMe,
            partnerPreset: current.myRole === 'partner_a' ? current.partner : undefined,
          });
          broadcastEvent({
            type: 'profile_patch',
            senderRole: current.myRole,
            profile: cleanPatch,
          });
        }
      } else if (event.type === 'couple_patch') {
        if (event.senderRole !== current.myRole && event.relationshipStartDate) {
          const nextDate = event.relationshipStartDate;
          setState((prev) => ({
            ...prev,
            relationshipStartDate: nextDate,
            togetherDays: computeTogetherDays(nextDate),
            streakDays:
              typeof event.streakDays === 'number'
                ? Math.max(prev.streakDays, event.streakDays)
                : prev.streakDays,
          }));
        }
      } else if (event.type === 'heart_tap') {
        if (event.senderRole !== current.myRole) {
          const todayStr = getTodayIsoDate();
          const bothNow = current.mePressedToday;
          const canIncrement =
            bothNow && current.lastStreakDate !== todayStr;
          const nextStreak = canIncrement
            ? current.streakDays + 1
            : Math.max(current.streakDays, event.streakDays);
          setState((prev) => ({
            ...prev,
            partnerPressedToday: true,
            partnerPressedTime: event.timeStr,
            streakDays: canIncrement
              ? prev.streakDays + 1
              : Math.max(prev.streakDays, event.streakDays),
            lastStreakDate: canIncrement ? todayStr : prev.lastStreakDate,
          }));
          if (canIncrement && coupleIdRef.current) {
            void pushCoupleSettingsToDb(coupleIdRef.current, {
              streakDays: nextStreak,
            });
            void pushProfilePatchToDb(coupleIdRef.current, current.myRole, {}, {
              fullMe: current.me,
              lastStreakDate: todayStr,
            });
          }
          triggerLoveSignal();
          showToast(
            'heart',
            canIncrement
              ? `İkiniz de kalp bıraktınız · Seri ${nextStreak} gün oldu`
              : `${current.partner.name} günlük kalbini bıraktı (1/2)`
          );
        }
      } else if (event.type === 'capsule_add') {
        if (event.senderRole !== current.myRole) {
          const item = event.item;
          if (item.kind === 'photo' && !isRemoteMediaUrl(item.imageUri)) {
            return;
          }
          if (item.kind === 'audio' && !isRemoteMediaUrl(item.audioUri)) {
            return;
          }
          setState((prev) => {
            const exists = prev.capsules.some((c) => c.id === item.id);
            return {
              ...prev,
              capsules: exists
                ? prev.capsules.map((c) =>
                    c.id === item.id ? { ...c, ...item } : c
                  )
                : [item, ...prev.capsules],
            };
          });
          showToast('lock', `${current.partner.name} kapsüle yeni anı ekledi`);
        }
      } else if (event.type === 'stroke') {
        setState((prev) => ({
          ...prev,
          canvasShowInitialArt: false,
          canvasStrokes: [...prev.canvasStrokes, event.stroke],
          drawingAuthor: `${event.sender} yeni çizim ekledi`,
        }));
      } else if (event.type === 'undo_stroke') {
        setState((prev) => ({
          ...prev,
          canvasStrokes: prev.canvasStrokes.filter((s) => s.id !== event.strokeId),
        }));
      } else if (event.type === 'text') {
        setState((prev) => ({
          ...prev,
          canvasShowInitialArt: false,
          canvasTexts: [...prev.canvasTexts, event.item],
          drawingAuthor: `${event.sender}: "${event.item.text}"`,
        }));
      } else if (event.type === 'move_text') {
        setState((prev) => ({
          ...prev,
          canvasTexts: prev.canvasTexts.map((t) =>
            t.id === event.id ? { ...t, x: event.x, y: event.y } : t
          ),
        }));
      } else if (event.type === 'stamp') {
        setState((prev) => ({
          ...prev,
          canvasShowInitialArt: false,
          canvasStamps: [...prev.canvasStamps, event.item],
          drawingAuthor: `${event.sender} bir figür ekledi`,
        }));
      } else if (event.type === 'move_stamp') {
        setState((prev) => ({
          ...prev,
          canvasStamps: prev.canvasStamps.map((s) =>
            s.id === event.id ? { ...s, cx: event.cx, cy: event.cy } : s
          ),
        }));
      } else if (event.type === 'clear') {
        setState((prev) => ({
          ...prev,
          canvasShowInitialArt: false,
          canvasStrokes: [],
          canvasTexts: [],
          canvasStamps: [],
          drawingAuthor: 'Boş defter sayfası',
        }));
      } else if (event.type === 'safe_arrival') {
        setState((prev) => ({
          ...prev,
          lastNotification: {
            title: `Güvenli varış · ${event.zoneLabel} bölgesi`,
            body: `${event.sender} ${event.zoneLabel} alanına sağ salim ulaştı (${formatSteps(event.steps)} adım).`,
            time: 'Şimdi',
          },
        }));
        showToast('check', `${event.sender} · ${event.zoneLabel} güvenli varış`);
      } else if (event.type === 'travel_mode') {
        setState((prev) => ({
          ...prev,
          partner: {
            ...prev.partner,
            activity: event.active ? 'Sana doğru yolda' : prev.partner.activity,
          },
        }));
      }

      listenersRef.current.forEach((listener) => listener(event));
    });

    channelRef.current = subscription;
    return () => {
      subscription.unsubscribe();
      channelRef.current = null;
    };
  }, [
    hydrated,
    state.onboardingCompleted,
    state.pairingCode,
    broadcastEvent,
    handleIncomingNudge,
    showToast,
    triggerLoveSignal,
  ]);

  const updateMyCoords = useCallback(
    (lat: number, lng: number, isRealGps = true) => {
      const current = stateRef.current;
      const fixedLat = Number(lat.toFixed(5));
      const fixedLng = Number(lng.toFixed(5));
      const newDist = calculateDistanceKm(
        fixedLat,
        fixedLng,
        current.partner.lat,
        current.partner.lng
      );
      const pct = Math.max(
        0,
        Math.min(100, Math.round(100 - Math.min(100, (newDist / 12) * 100)))
      );

      const nextMe: PersonProfile = {
        ...current.me,
        lat: fixedLat,
        lng: fixedLng,
        hasRealGps: isRealGps ? true : current.me.hasRealGps,
      };

      setState((prev) => ({
        ...prev,
        reunionProximityPct: pct,
        me: {
          ...prev.me,
          lat: fixedLat,
          lng: fixedLng,
          hasRealGps: isRealGps ? true : prev.me.hasRealGps,
        },
      }));

      broadcastEvent({
        type: 'profile_patch',
        senderRole: current.myRole,
        profile: {
          lat: fixedLat,
          lng: fixedLng,
          hasRealGps: isRealGps ? true : current.me.hasRealGps,
        },
      });
      void pushProfilePatchToDb(
        coupleIdRef.current,
        current.myRole,
        {
          lat: fixedLat,
          lng: fixedLng,
          hasRealGps: isRealGps ? true : current.me.hasRealGps,
        },
        {
          fullMe: nextMe,
          partnerPreset:
            current.myRole === 'partner_a' ? current.partner : undefined,
        }
      );
    },
    [broadcastEvent]
  );

  const refreshMyGpsLocation = useCallback(
    async (options?: { requestPermission?: boolean; silent?: boolean }) => {
      const requestPermission = options?.requestPermission ?? true;
      const silent = options?.silent ?? false;

      if (!silent) {
        showToast('locate-fixed', 'Canlı konum alınıyor');
      }

      const res = await acquireLocationCoords(requestPermission);
      if (!res.granted) {
        if (!silent) {
          showToast(
            'map-pin',
            'Konum izni verilmedi; telefon ayarlarından konum iznini aç'
          );
        }
        return false;
      }

      if (typeof res.lat === 'number' && typeof res.lng === 'number') {
        updateMyCoords(res.lat, res.lng, true);
        if (!silent) {
          const acc =
            typeof res.accuracy === 'number' ? Math.round(res.accuracy) : null;
          showToast(
            'map-pin',
            acc !== null
              ? `Tam konum alındı (±${acc} m)`
              : 'Canlı konum güncellendi'
          );
        }
        return true;
      }

      if (!silent) {
        showToast('map-pin', 'GPS konumu alınamadı, tekrar dene');
      }
      return false;
    },
    [showToast, updateMyCoords]
  );

  const refreshHealthConnectSteps = useCallback(
    async (requestPermissions = false) => {
      const res = await syncTodayStepsFromHealthConnect(requestPermissions);
      if (res.steps === null) return null;

      const persistedToday = await loadTodayStepRecord();
      const syncedSteps =
        persistedToday !== null ? Math.max(res.steps, persistedToday) : res.steps;

      await saveTodayStepRecord(syncedSteps);
      setStepSource('health_connect');
      const current = stateRef.current;
      if (syncedSteps !== current.me.steps) {
        setState((prev) => ({
          ...prev,
          me: { ...prev.me, steps: syncedSteps },
        }));
        syncStepsToRemote(syncedSteps);
      }
      return syncedSteps;
    },
    [syncStepsToRemote]
  );

  // Kurulum tamamlandıktan sonra bildirim, GPS, Health Connect ve dönemsel senkronu başlat
  useEffect(() => {
    if (!hydrated || !state.onboardingCompleted) return;

    let active = true;
    let gpsWatchSub: Location.LocationSubscription | null = null;

    const bootTimer = setTimeout(() => {
      if (!active) return;

      void isHealthConnectOptedIn().then((optedIn) => {
        if (!active || !optedIn) return;
        void refreshHealthConnectSteps(false);
        void registerPeriodicStepSync();
      });

      void isCoupleGeofencingActive().then((enabled) => {
        if (active) setGeofencingActive(enabled);
      });

      void isCoupleBackgroundLocationActive().then((enabled) => {
        if (active) {
          setBgLiveLocationActive(enabled);
          if (!enabled) {
            void startCoupleBackgroundLocation({ requestPermissions: false }).then(
              (res) => {
                if (active && res.started) setBgLiveLocationActive(true);
              }
            );
          }
        }
      });

      void syncMyPushToken(true);

      void refreshMyGpsLocation({ requestPermission: true, silent: true }).then(
        async (ok) => {
          if (!active || !ok) return;
          try {
            gpsWatchSub = await Location.watchPositionAsync(
              {
                accuracy: Location.Accuracy.Balanced,
                distanceInterval: 12,
                timeInterval: 8000,
              },
              (loc) => {
                if (active) {
                  updateMyCoords(loc.coords.latitude, loc.coords.longitude, true);
                }
              }
            );
          } catch {
            // Arka planda GPS watcher başlatılamazsa sessizce geç
          }
        }
      );
    }, 300);

    const refreshAllRemote = () => {
      const current = stateRef.current;
      if (!current.onboardingCompleted || !coupleIdRef.current) return;
      void pollCoupleFastState(
        coupleIdRef.current,
        current.myRole,
        myUserIdRef.current,
        current.partner.lat,
        current.partner.lng
      ).then((snap) => {
        if (!active || !snap) return;

        if (snap.myDbUserId && !myUserIdRef.current) {
          myUserIdRef.current = snap.myDbUserId;
        }

        // Self-heal FCM token if missing or mismatched in DB (Redmi -> Samsung fix)
        if (
          fcmTokenRef.current &&
          snap.myDbFcmToken !== fcmTokenRef.current &&
          Date.now() - lastTokenHealAtRef.current > 30000
        ) {
          lastTokenHealAtRef.current = Date.now();
          void selfHealMyFcmTokenInDb(
            current.pairingCode,
            current.myRole,
            current.me,
            fcmTokenRef.current
          );
        }

        // Piggybacked nudge check (guarantees delivery even if Broadcast drops)
        const remoteNdAt = snap.partnerExtras?.nudgeAt;
        const remoteNdMsg = snap.partnerExtras?.nudgeMsg;
        if (typeof remoteNdAt === 'number') {
          if (lastSeenPartnerNudgeAtRef.current === null) {
            lastSeenPartnerNudgeAtRef.current = remoteNdAt;
          } else if (remoteNdAt > lastSeenPartnerNudgeAtRef.current) {
            lastSeenPartnerNudgeAtRef.current = remoteNdAt;
            if (Date.now() - remoteNdAt < 120000 && remoteNdMsg) {
              handleIncomingNudge(remoteNdMsg);
            }
          }
        }

        const todayStr = getTodayIsoDate();
        let shouldPersistCombinedStreak = false;
        let combinedNextStreak = current.streakDays;

        setState((prev) => {
          const partnerGender: Gender =
            prev.myRole === 'partner_b' ? 'male' : 'female';
          const nextStart =
            snap.relationshipStartDate ?? prev.relationshipStartDate;
          const nextMePressed = snap.mePressedToday ?? prev.mePressedToday;
          const nextPartnerPressed =
            snap.partnerPressedToday ?? prev.partnerPressedToday;
          let nextStreak =
            typeof snap.streakDays === 'number'
              ? Math.max(prev.streakDays, snap.streakDays)
              : prev.streakDays;
          let nextLastStreakDate = prev.lastStreakDate;

          if (
            nextMePressed &&
            nextPartnerPressed &&
            prev.lastStreakDate !== todayStr &&
            snap.partnerExtras?.lastStreakDate !== todayStr
          ) {
            nextStreak += 1;
            nextLastStreakDate = todayStr;
            shouldPersistCombinedStreak = true;
            combinedNextStreak = nextStreak;
          }

          const mergedCapsules = snap.capsules
            ? [
                ...snap.capsules.map((rc) => {
                  const localMatch = prev.capsules.find((lc) => lc.id === rc.id);
                  if (!localMatch) return rc;
                  const preferRemotePhoto =
                    rc.kind === 'photo' && isRemoteMediaUrl(rc.imageUri);
                  const preferRemoteAudio =
                    rc.kind === 'audio' && isRemoteMediaUrl(rc.audioUri);
                  return preferRemotePhoto || preferRemoteAudio
                    ? { ...localMatch, ...rc }
                    : { ...rc, ...localMatch };
                }),
                ...prev.capsules.filter(
                  (localCap) => !snap.capsules?.some((rc) => rc.id === localCap.id)
                ),
              ]
            : prev.capsules;

          const remoteCanvasHasItems =
            snap.canvas &&
            (snap.canvas.strokes.length > 0 ||
              snap.canvas.texts.length > 0 ||
              snap.canvas.stamps.length > 0);

          const canvasChanged =
            remoteCanvasHasItems &&
            snap.canvas &&
            (JSON.stringify(prev.canvasStrokes) !==
              JSON.stringify(snap.canvas.strokes) ||
              JSON.stringify(prev.canvasTexts) !==
                JSON.stringify(snap.canvas.texts) ||
              JSON.stringify(prev.canvasStamps) !==
                JSON.stringify(snap.canvas.stamps));

          return {
            ...prev,
            partnerJoined: snap.partnerJoined || prev.partnerJoined,
            relationshipStartDate: nextStart,
            togetherDays: computeTogetherDays(nextStart),
            streakDays: nextStreak,
            lastStreakDate: nextLastStreakDate,
            mePressedToday: nextMePressed,
            partnerPressedToday: nextPartnerPressed,
            partnerPressedTime:
              snap.partnerPressedTime ?? prev.partnerPressedTime,
            partner: snap.partnerProfile
              ? {
                  ...prev.partner,
                  ...snap.partnerProfile,
                  gender: partnerGender,
                }
              : prev.partner,
            capsules: mergedCapsules,
            ...(canvasChanged && snap.canvas
              ? {
                  canvasShowInitialArt: false,
                  canvasStrokes: snap.canvas.strokes,
                  canvasTexts: snap.canvas.texts,
                  canvasStamps: snap.canvas.stamps,
                  drawingAuthor: snap.canvas.author || prev.drawingAuthor,
                }
              : {}),
          };
        });

        if (shouldPersistCombinedStreak && coupleIdRef.current) {
          void pushCoupleSettingsToDb(coupleIdRef.current, {
            streakDays: combinedNextStreak,
          });
          void pushProfilePatchToDb(coupleIdRef.current, current.myRole, {}, {
            fullMe: current.me,
            lastStreakDate: todayStr,
          });
        }
      });
    };

    refreshAllRemote();
    const pollInterval = setInterval(() => {
      if (AppState.currentState === 'active') {
        refreshAllRemote();
      }
    }, 4500);

    const unsubscribeIncomingNotifs = subscribeIncomingNotifications((body) => {
      if (!active) return;
      handleIncomingNudge(body, { skipSystemBanner: true });
    });

    const unsubscribePushToken = subscribePushTokenChanges((newToken) => {
      if (!active) return;
      fcmTokenRef.current = newToken;
      setPushTokenRegistered(true);
      if (coupleIdRef.current) {
        void pushProfilePatchToDb(
          coupleIdRef.current,
          stateRef.current.myRole,
          { fcmToken: newToken }
        );
      }
    });

    const sub = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        void isHealthConnectOptedIn().then((optedIn) => {
          if (optedIn) {
            void refreshHealthConnectSteps(false);
          }
        });
        void isCoupleGeofencingActive().then(setGeofencingActive);
        void isCoupleBackgroundLocationActive().then(setBgLiveLocationActive);
        void syncMyPushToken(false);
        void refreshMyGpsLocation({ requestPermission: false, silent: true });
        syncStepsToRemote(stateRef.current.me.steps);
        refreshAllRemote();
        void autoHealPendingCapsules();
      }
    });

    return () => {
      active = false;
      clearTimeout(bootTimer);
      clearInterval(pollInterval);
      unsubscribeIncomingNotifs();
      unsubscribePushToken();
      gpsWatchSub?.remove();
      sub.remove();
    };
  }, [
    hydrated,
    state.onboardingCompleted,
    autoHealPendingCapsules,
    handleIncomingNudge,
    refreshHealthConnectSteps,
    refreshMyGpsLocation,
    syncMyPushToken,
    syncStepsToRemote,
    updateMyCoords,
  ]);

  // Supabase PostgreSQL + Realtime DB senkronizasyonu
  useEffect(() => {
    if (!hydrated || !state.onboardingCompleted || !isSupabaseConfigured) {
      return;
    }

    let active = true;
    let unsubscribeDb: () => void = () => undefined;

    void ensureAnonymousSession().then((uid) => {
      if (active) myUserIdRef.current = uid;
    });
    if (supabase) {
      void supabase.auth.getSession().then(({ data }) => {
        if (active && data.session?.access_token) {
          setAccessTokenState(data.session.access_token);
        }
      });
    }

    const bindRealtime = (cid: string) => {
      unsubscribeDb();
      unsubscribeDb = subscribeCouplePostgresChanges(
        cid,
        stateRef.current.myRole,
        myUserIdRef.current,
        {
          onPartnerProfile: (patch, partnerJoined, extras) => {
            const partnerGender: Gender =
              stateRef.current.myRole === 'partner_b' ? 'male' : 'female';
            if (typeof extras?.nudgeAt === 'number') {
              if (lastSeenPartnerNudgeAtRef.current === null) {
                lastSeenPartnerNudgeAtRef.current = extras.nudgeAt;
              } else if (extras.nudgeAt > lastSeenPartnerNudgeAtRef.current) {
                lastSeenPartnerNudgeAtRef.current = extras.nudgeAt;
                if (Date.now() - extras.nudgeAt < 120000 && extras.nudgeMsg) {
                  handleIncomingNudge(extras.nudgeMsg);
                }
              }
            }
            setState((prev) => ({
              ...prev,
              partnerJoined: partnerJoined || prev.partnerJoined,
              partner: {
                ...prev.partner,
                ...patch,
                gender: partnerGender,
              },
            }));
          },
          onCoupleUpdate: (couplePatch) => {
            setState((prev) => {
              const nextStart =
                couplePatch.relationshipStartDate ??
                prev.relationshipStartDate;
              return {
                ...prev,
                relationshipStartDate: nextStart,
                togetherDays: computeTogetherDays(nextStart),
                streakDays:
                  typeof couplePatch.streakDays === 'number'
                    ? Math.max(prev.streakDays, couplePatch.streakDays)
                    : prev.streakDays,
              };
            });
          },
          onCanvasUpdate: (canvas) => {
            setState((prev) => {
              const unchanged =
                JSON.stringify(prev.canvasStrokes) ===
                  JSON.stringify(canvas.strokes) &&
                JSON.stringify(prev.canvasTexts) ===
                  JSON.stringify(canvas.texts) &&
                JSON.stringify(prev.canvasStamps) ===
                  JSON.stringify(canvas.stamps);
              if (unchanged) return prev;
              return {
                ...prev,
                canvasShowInitialArt: false,
                canvasStrokes: canvas.strokes,
                canvasTexts: canvas.texts,
                canvasStamps: canvas.stamps,
                drawingAuthor: canvas.author || prev.drawingAuthor,
              };
            });
          },
          onCapsuleInsert: (item) => {
            if (item.kind === 'photo' && !isRemoteMediaUrl(item.imageUri)) {
              return;
            }
            if (item.kind === 'audio' && !isRemoteMediaUrl(item.audioUri)) {
              return;
            }
            setState((prev) => {
              const exists = prev.capsules.some((c) => c.id === item.id);
              return {
                ...prev,
                capsules: exists
                  ? prev.capsules.map((c) =>
                      c.id === item.id ? { ...c, ...item } : c
                    )
                  : [item, ...prev.capsules],
              };
            });
          },
          onPartnerHeartTap: (timeStr) => {
            const todayStr = getTodayIsoDate();
            const current = stateRef.current;
            const shouldBump =
              current.mePressedToday && current.lastStreakDate !== todayStr;
            const nextStreak = shouldBump
              ? current.streakDays + 1
              : current.streakDays;
            setState((prev) => ({
              ...prev,
              partnerPressedToday: true,
              partnerPressedTime: timeStr,
              streakDays: shouldBump ? prev.streakDays + 1 : prev.streakDays,
              lastStreakDate: shouldBump ? todayStr : prev.lastStreakDate,
            }));
            if (shouldBump && coupleIdRef.current) {
              void pushCoupleSettingsToDb(coupleIdRef.current, {
                streakDays: nextStreak,
              });
              void pushProfilePatchToDb(coupleIdRef.current, current.myRole, {}, {
                fullMe: current.me,
                lastStreakDate: todayStr,
              });
            }
          },
          onNudgeInsert: (message) => {
            handleIncomingNudge(message);
          },
        }
      );
    };

    // Immediate subscribe from cached coupleId (0ms startup delay)
    const initialCachedCoupleId = coupleIdRef.current;
    if (initialCachedCoupleId) {
      bindRealtime(initialCachedCoupleId);
    }

    void syncCoupleWithDatabase(stateRef.current, fcmTokenRef.current).then(
      (remote) => {
        if (!active || !remote) return;

        const cidChanged = initialCachedCoupleId !== remote.coupleId;
        coupleIdRef.current = remote.coupleId;
        setCoupleIdState(remote.coupleId);
        if (supabase) {
          void supabase.auth.getSession().then(({ data }) => {
            if (active && data.session?.access_token) {
              setAccessTokenState(data.session.access_token);
            }
          });
        }

        if (typeof remote.partnerExtras?.nudgeAt === 'number') {
          lastSeenPartnerNudgeAtRef.current = remote.partnerExtras.nudgeAt;
        }
        if (fcmTokenRef.current) {
          void pushProfilePatchToDb(
            remote.coupleId,
            stateRef.current.myRole,
            { fcmToken: fcmTokenRef.current }
          );
        }

        setState((prev) => {
          const nextStartDate =
            remote.relationshipStartDate ?? prev.relationshipStartDate;
          const partnerGender: Gender =
            prev.myRole === 'partner_b' ? 'male' : 'female';
          const remoteCanvasHasItems =
            remote.canvas &&
            (remote.canvas.strokes.length > 0 ||
              remote.canvas.texts.length > 0 ||
              remote.canvas.stamps.length > 0);
          const mergedCapsules = remote.capsules
            ? [
                ...remote.capsules.map((rc) => {
                  const localMatch = prev.capsules.find((lc) => lc.id === rc.id);
                  if (!localMatch) return rc;
                  const preferRemotePhoto =
                    rc.kind === 'photo' && isRemoteMediaUrl(rc.imageUri);
                  const preferRemoteAudio =
                    rc.kind === 'audio' && isRemoteMediaUrl(rc.audioUri);
                  return preferRemotePhoto || preferRemoteAudio
                    ? { ...localMatch, ...rc }
                    : { ...rc, ...localMatch };
                }),
                ...prev.capsules.filter(
                  (localCap) =>
                    !remote.capsules?.some((rc) => rc.id === localCap.id)
                ),
              ]
            : prev.capsules;

          return {
            ...prev,
            partnerJoined: remote.partnerJoined || prev.partnerJoined,
            relationshipStartDate: nextStartDate,
            togetherDays: computeTogetherDays(nextStartDate),
            streakDays:
              typeof remote.streakDays === 'number'
                ? Math.max(prev.streakDays, remote.streakDays)
                : prev.streakDays,
            partner: remote.partnerProfile
              ? {
                  ...prev.partner,
                  ...remote.partnerProfile,
                  gender: partnerGender,
                }
              : prev.partner,
            mePressedToday: remote.mePressedToday ?? prev.mePressedToday,
            partnerPressedToday:
              remote.partnerPressedToday ?? prev.partnerPressedToday,
            partnerPressedTime:
              remote.partnerPressedTime ?? prev.partnerPressedTime,
            ...(remoteCanvasHasItems && remote.canvas
              ? {
                  canvasShowInitialArt: false,
                  canvasStrokes: remote.canvas.strokes,
                  canvasTexts: remote.canvas.texts,
                  canvasStamps: remote.canvas.stamps,
                  drawingAuthor: remote.canvas.author || prev.drawingAuthor,
                }
              : {}),
            capsules: mergedCapsules,
          };
        });

        if (cidChanged) {
          bindRealtime(remote.coupleId);
        }

        void autoHealPendingCapsules();
      }
    );

    return () => {
      active = false;
      unsubscribeDb();
    };
  }, [
    hydrated,
    state.onboardingCompleted,
    state.pairingCode,
    state.myRole,
    autoHealPendingCapsules,
    handleIncomingNudge,
    triggerLoveSignal,
  ]);

  const subscribeRemoteEvents = useCallback(
    (listener: (event: CoupleBroadcastEvent) => void) => {
      listenersRef.current.add(listener);
      return () => {
        listenersRef.current.delete(listener);
      };
    },
    []
  );

  const openAvatarModal = useCallback((target: 'me' | 'partner') => {
    setAvatarEditTarget(target);
    setAvatarModalOpen(true);
  }, []);

  const closeAvatarModal = useCallback(() => {
    setAvatarModalOpen(false);
  }, []);

  const openWidgetModal = useCallback(() => {
    setWidgetModalOpen(true);
  }, []);

  const closeWidgetModal = useCallback(() => {
    setWidgetModalOpen(false);
  }, []);

  const completeCreatorOnboarding = useCallback(
    async ({
      pairingCode,
      relationshipStartDate,
      me,
      partnerPreset,
    }: {
      pairingCode: string;
      relationshipStartDate: string;
      me: PersonProfile;
      partnerPreset: PersonProfile;
    }): Promise<{ ok: boolean; error?: string }> => {
      const notifRes = await setupNotificationsAndGetToken({
        requestIfMissing: true,
      });
      if (notifRes.granted) setPushReady(true);
      if (notifRes.token) fcmTokenRef.current = notifRes.token;

      const cleanCode = pairingCode.trim().toUpperCase();
      const nextState: CoupleState = {
        ...getFreshInitialState(),
        onboardingCompleted: true,
        partnerJoined: false,
        myRole: 'partner_a',
        pairingCode: cleanCode,
        relationshipStartDate,
        togetherDays: computeTogetherDays(relationshipStartDate),
        me: { ...me, gender: 'male', steps: 0, hasRealGps: false },
        partner: { ...partnerPreset, gender: 'female', steps: 0, hasRealGps: false },
      };

      if (isSupabaseConfigured) {
        const res = await createCoupleRoomAsPartnerA(
          nextState,
          fcmTokenRef.current
        );
        if (!res.ok) {
          return {
            ok: false,
            error: 'Bulut odası oluşturulamadı, internet bağlantını kontrol et.',
          };
        }
        coupleIdRef.current = res.coupleId;
      }

      setState(nextState);
      await saveLocalState(nextState);
      showToast('check', `Oda hazır · Bağlantı kodu ${cleanCode}`);
      return { ok: true };
    },
    [showToast]
  );

  const lookupCoupleByCode = useCallback(async (code: string) => {
    const notifRes = await setupNotificationsAndGetToken({
      requestIfMissing: true,
    });
    if (notifRes.granted) setPushReady(true);
    if (notifRes.token) fcmTokenRef.current = notifRes.token;
    return joinExistingCoupleAsPartnerB(code, fcmTokenRef.current);
  }, []);

  const finalizePartnerBOnboarding = useCallback(
    async ({
      pairingCode,
      result,
      finalMe,
    }: {
      pairingCode: string;
      result: Extract<JoinAsPartnerBResult, { ok: true }>;
      finalMe: PersonProfile;
    }) => {
      const cleanCode = pairingCode.trim().toUpperCase();
      const startDate = result.relationshipStartDate ?? '2025-10-17';
      const syncedMe: PersonProfile = {
        ...finalMe,
        gender: 'female',
        steps: 0,
        hasRealGps: false,
      };
      const syncedPartner: PersonProfile = {
        ...getFreshInitialState().partner,
        ...result.creatorProfile,
        gender: 'male',
      };

      coupleIdRef.current = result.coupleId;

      const nextState: CoupleState = {
        ...getFreshInitialState(),
        onboardingCompleted: true,
        partnerJoined: true,
        myRole: 'partner_b',
        pairingCode: cleanCode,
        relationshipStartDate: startDate,
        togetherDays: computeTogetherDays(startDate),
        streakDays: result.streakDays ?? 0,
        mePressedToday: false,
        mePressedTime: null,
        partnerPressedToday: result.partnerPressedToday,
        partnerPressedTime: result.partnerPressedTime ?? '',
        me: syncedMe,
        partner: syncedPartner,
        capsules: result.capsules ?? [],
        canvasShowInitialArt: !(
          result.canvas &&
          (result.canvas.strokes.length > 0 ||
            result.canvas.texts.length > 0 ||
            result.canvas.stamps.length > 0)
        ),
        canvasStrokes: result.canvas?.strokes ?? [],
        canvasTexts: result.canvas?.texts ?? [],
        canvasStamps: result.canvas?.stamps ?? [],
        drawingAuthor: result.canvas?.author || 'Ortak defter sayfası',
      };

      await pushProfilePatchToDb(
        result.coupleId,
        'partner_b',
        {
          ...syncedMe,
          fcmToken: fcmTokenRef.current ?? undefined,
        },
        { fullMe: syncedMe }
      );

      setState(nextState);
      await saveLocalState(nextState);
      broadcastEvent({
        type: 'profile_patch',
        senderRole: 'partner_b',
        profile: syncedMe,
      });
      showToast('heart', `${syncedPartner.name} ile eşleştin`);
    },
    [broadcastEvent, showToast]
  );

  const resetCoupleSetup = useCallback(async () => {
    coupleIdRef.current = null;
    fcmTokenRef.current = null;
    setPushTokenRegistered(false);
    await clearLocalCoupleStorage();
    setState(getFreshInitialState());
    showToast('sliders-horizontal', 'Kurulum sıfırlandı · Yeni kod seçebilirsin');
  }, [showToast]);

  const setRelationshipStartDate = useCallback(
    (isoDate: string) => {
      const trimmed = isoDate.trim();
      const current = stateRef.current;
      setState((prev) => ({
        ...prev,
        relationshipStartDate: trimmed,
        togetherDays: computeTogetherDays(trimmed),
      }));
      broadcastEvent({
        type: 'couple_patch',
        senderRole: current.myRole,
        relationshipStartDate: trimmed,
      });
      void pushCoupleSettingsToDb(coupleIdRef.current, {
        relationshipStartDate: trimmed,
      });
    },
    [broadcastEvent]
  );

  const updateProfile = useCallback(
    (target: 'me' | 'partner', patch: Partial<PersonProfile>) => {
      const current = stateRef.current;
      const targetGender: Gender =
        target === 'me'
          ? current.myRole === 'partner_b'
            ? 'female'
            : 'male'
          : current.myRole === 'partner_b'
            ? 'male'
            : 'female';
      const enforcedPatch: Partial<PersonProfile> = {
        ...patch,
        gender: targetGender,
      };
      const nextTargetProfile: PersonProfile = {
        ...current[target],
        ...enforcedPatch,
      };

      setState((prev) => ({
        ...prev,
        [target]: { ...prev[target], ...enforcedPatch },
      }));

      if (target === 'me') {
        broadcastEvent({
          type: 'profile_patch',
          senderRole: current.myRole,
          profile: enforcedPatch,
        });
        void pushProfilePatchToDb(
          coupleIdRef.current,
          current.myRole,
          enforcedPatch,
          {
            fullMe: nextTargetProfile,
            partnerPreset:
              current.myRole === 'partner_a' ? current.partner : undefined,
          }
        );
      } else {
        const partnerRole =
          current.myRole === 'partner_a' ? 'partner_b' : 'partner_a';
        broadcastEvent({
          type: 'request_profile_patch',
          targetRole: partnerRole,
          profile: enforcedPatch,
        });
        if (current.myRole === 'partner_a') {
          void pushProfilePatchToDb(coupleIdRef.current, 'partner_a', {}, {
            fullMe: current.me,
            partnerPreset: nextTargetProfile,
          });
        }
      }
    },
    [broadcastEvent]
  );

  const setMyActivity = useCallback(
    (activity: string) => {
      const current = stateRef.current;
      const nextMe: PersonProfile = { ...current.me, activity };
      setState((prev) => ({
        ...prev,
        me: { ...prev.me, activity },
      }));
      broadcastEvent({
        type: 'profile_patch',
        senderRole: current.myRole,
        profile: { activity },
      });
      void pushProfilePatchToDb(
        coupleIdRef.current,
        current.myRole,
        { activity },
        { fullMe: nextMe }
      );
      if (activity.toLowerCase().includes('özle')) {
        triggerLoveSignal();
        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
      showToast('check', `Durum "${activity}" olarak güncellendi`);
    },
    [broadcastEvent, showToast, triggerLoveSignal]
  );

  const setMyMoodEmoji = useCallback(
    (emoji: MoodEmojiId) => {
      const current = stateRef.current;
      const meta = getMoodEmojiMeta(emoji);
      const nextMe: PersonProfile = {
        ...current.me,
        moodEmoji: emoji,
        feelingText: meta.hintFeeling,
      };
      setState((prev) => ({
        ...prev,
        me: {
          ...prev.me,
          moodEmoji: emoji,
          feelingText: meta.hintFeeling,
        },
      }));
      broadcastEvent({
        type: 'profile_patch',
        senderRole: current.myRole,
        profile: { moodEmoji: emoji, feelingText: meta.hintFeeling },
      });
      void pushProfilePatchToDb(
        coupleIdRef.current,
        current.myRole,
        { moodEmoji: emoji, feelingText: meta.hintFeeling },
        {
          fullMe: nextMe,
          partnerPreset:
            current.myRole === 'partner_a' ? current.partner : undefined,
        }
      );
      showToast('heart', `Ruh halin: ${meta.label}`);
    },
    [broadcastEvent, showToast]
  );

  const tapDailyHeart = useCallback(() => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    triggerLoveSignal();
    const current = stateRef.current;
    const now = new Date();
    const todayStr = getTodayIsoDate();
    const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now
      .getMinutes()
      .toString()
      .padStart(2, '0')}`;

    if (!current.mePressedToday) {
      const bothNowPressed = Boolean(current.partnerPressedToday);
      const shouldIncrement =
        bothNowPressed && current.lastStreakDate !== todayStr;
      const nextStreak = shouldIncrement
        ? current.streakDays + 1
        : current.streakDays;
      setState((prev) => ({
        ...prev,
        mePressedToday: true,
        mePressedTime: timeStr,
        streakDays: shouldIncrement ? prev.streakDays + 1 : prev.streakDays,
        lastStreakDate: shouldIncrement ? todayStr : prev.lastStreakDate,
      }));
      broadcastEvent({
        type: 'heart_tap',
        senderRole: current.myRole,
        timeStr,
        streakDays: nextStreak,
      });
      void pushDailyHeartToDb(coupleIdRef.current, nextStreak, shouldIncrement);
      if (shouldIncrement) {
        void pushProfilePatchToDb(coupleIdRef.current, current.myRole, {}, {
          fullMe: current.me,
          lastStreakDate: todayStr,
        });
      }
      void sendPartnerRemotePush({
        coupleId: coupleIdRef.current,
        senderRole: current.myRole,
        title: 'Günlük kalp serisi',
        body: shouldIncrement
          ? `${current.me.name} de kalbini bıraktı (2/2) · Seri ${nextStreak} gün oldu.`
          : `${current.me.name} bugünün kalbini bıraktı (1/2) · Sen de basınca seri artar.`,
        data: { kind: 'daily_heart' },
      });
      showToast(
        'heart',
        shouldIncrement
          ? `İkiniz de kalp bıraktınız (2/2) · Seri ${nextStreak} gün oldu`
          : `Kalbin bırakıldı (1/2) · ${current.partner.name} de basınca seri artacak`
      );
    } else {
      const msg = `${current.me.name} sana tekrar kalp bıraktı...`;
      const nowMs = Date.now();
      broadcastEvent({
        type: 'nudge',
        sender: current.me.name,
        message: msg,
      });
      void pushProfilePatchToDb(coupleIdRef.current, current.myRole, {}, {
        fullMe: current.me,
        nudgeMeta: { ndAt: nowMs, ndMsg: msg },
      });
      void pushNudgeToDb(coupleIdRef.current, msg);
      void sendPartnerRemotePush({
        coupleId: coupleIdRef.current,
        senderRole: current.myRole,
        title: `${current.me.name} kalp gönderdi`,
        body: msg,
        data: { kind: 'nudge' },
      }).then((res) => {
        showToast(
          'heart',
          res.sent
            ? `${current.partner.name}'in kilit ekranına kalp gönderildi`
            : `${current.partner.name}'e kalp gönderildi`
        );
      });
    }
  }, [broadcastEvent, showToast, triggerLoveSignal]);

  const sendNudge = useCallback(
    (_fromWidget = false) => {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      triggerLoveSignal();
      const current = stateRef.current;
      const body = `${current.me.name} seni dürttü ve özledi...`;
      const title = 'İkimiz';
      const nowMs = Date.now();

      setState((prev) => ({
        ...prev,
        lastNotification: { title, body, time: 'Şimdi' },
      }));
      broadcastEvent({
        type: 'nudge',
        sender: current.me.name,
        message: body,
      });
      void pushProfilePatchToDb(coupleIdRef.current, current.myRole, {}, {
        fullMe: current.me,
        nudgeMeta: { ndAt: nowMs, ndMsg: body },
      });
      void pushNudgeToDb(coupleIdRef.current, body);
      void sendPartnerRemotePush({
        coupleId: coupleIdRef.current,
        senderRole: current.myRole,
        title,
        body,
        data: { kind: 'nudge' },
      }).then((res) => {
        if (res.sent) {
          showToast(
            'heart',
            `${current.partner.name}'in kilit ekranına bildirim gönderildi`
          );
          return;
        }
        const reasonLower = (res.reason ?? '').toLowerCase();
        if (reasonLower.includes('token') || reasonLower.includes('registered')) {
          showToast(
            'heart',
            `Dürtüldü · ${current.partner.name} uygulamayı açıp bildirim iznini onaylamalı`
          );
          return;
        }
        showToast(
          'heart',
          `Dürtme gönderildi · Kilit ekranı için ${current.partner.name}'in bildirim izni ve interneti açık olmalı`
        );
      });
    },
    [broadcastEvent, showToast, triggerLoveSignal]
  );

  const toggleTravelMode = useCallback(
    (active?: boolean) => {
      const current = stateRef.current;
      const next = active !== undefined ? active : !current.isTravelingToPartner;
      setState((prev) => ({
        ...prev,
        isTravelingToPartner: next,
        me: {
          ...prev.me,
          activity: next ? 'Sana doğru yolda' : 'Ders çalışıyor',
        },
      }));
      broadcastEvent({
        type: 'travel_mode',
        sender: current.me.name,
        active: next,
      });
      showToast(
        'map-pin',
        next
          ? '"Yanına Geliyorum" kavuşma radarı açıldı'
          : 'Kavuşma radarı durduruldu'
      );
    },
    [broadcastEvent, showToast]
  );

  const saveGeofenceHere = useCallback(
    (label: GeofenceLabel) => {
      const current = stateRef.current;
      const nextGeofences = current.geofences.map((g) =>
        g.label === label
          ? { ...g, lat: current.me.lat, lng: current.me.lng }
          : g
      );
      setState((prev) => ({
        ...prev,
        geofences: nextGeofences,
      }));
      const savedZone = nextGeofences.find((g) => g.label === label);
      if (savedZone) {
        void pushGeofenceToDb(coupleIdRef.current, savedZone);
      }
      if (geofencingActive) {
        void startCoupleGeofencing(nextGeofences);
      }
      showToast('map-pin', `${label} konumu mevcut GPS noktana kaydedildi`);
    },
    [geofencingActive, showToast]
  );

  const addCapsuleNote = useCallback(
    (text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      const current = stateRef.current;
      const item: CapsuleItem = {
        id: generateUuidV4(),
        kind: 'text',
        title: `${current.me.name}'in notu`,
        body: `"${trimmed}"`,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        capsules: [item, ...prev.capsules],
      }));
      broadcastEvent({
        type: 'capsule_add',
        senderRole: current.myRole,
        item,
      });
      void pushCapsuleToDb(coupleIdRef.current, current.me.name, item);
      showToast('lock', 'Not 100 m mesafe kilidiyle kapsüle eklendi');
    },
    [broadcastEvent, showToast]
  );

  const addPhotoCapsule = useCallback(
    (imageUri: string, caption?: string) => {
      const current = stateRef.current;
      const tempId = generateUuidV4();
      const item: CapsuleItem = {
        id: tempId,
        kind: 'photo',
        title: `${current.me.name}'in fotoğraf anısı`,
        body: caption?.trim() || 'Kavuştuğumuz gün birlikte açılacak fotoğraf',
        imageUri,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        capsules: [item, ...prev.capsules],
      }));
      showToast('camera', 'Fotoğraf buluta yükleniyor...');
      void uploadCapsuleMedia(coupleIdRef.current, imageUri, 'photo').then(
        (res) => {
          if (!res.ok || !isRemoteMediaUrl(res.url)) {
            showToast(
              'camera',
              'Fotoğraf yüklenemedi; bağlantı gelince tekrar gönderilecek'
            );
            return;
          }
          const syncedItem: CapsuleItem = { ...item, imageUri: res.url };
          setState((prev) => ({
            ...prev,
            capsules: prev.capsules.map((c) =>
              c.id === tempId ? syncedItem : c
            ),
          }));
          broadcastEvent({
            type: 'capsule_add',
            senderRole: current.myRole,
            item: syncedItem,
          });
          void pushCapsuleToDb(coupleIdRef.current, current.me.name, syncedItem);
          showToast('camera', 'Fotoğraf 100 m kilidiyle kapsüle eklendi');
        }
      );
    },
    [broadcastEvent, showToast]
  );

  const addAudioCapsule = useCallback(
    (audioUri: string, durationSec: number) => {
      const current = stateRef.current;
      const mins = Math.floor(durationSec / 60)
        .toString()
        .padStart(2, '0');
      const secs = Math.max(1, Math.round(durationSec % 60))
        .toString()
        .padStart(2, '0');
      const tempId = generateUuidV4();
      const item: CapsuleItem = {
        id: tempId,
        kind: 'audio',
        title: `${current.me.name}'in ses kaydı`,
        body: 'Ses kaydını dinle',
        durationLabel: `${mins}:${secs}`,
        audioUri,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        capsules: [item, ...prev.capsules],
      }));
      showToast('mic', 'Ses kaydı buluta yükleniyor...');
      void uploadCapsuleMedia(coupleIdRef.current, audioUri, 'audio').then(
        (res) => {
          if (!res.ok || !isRemoteMediaUrl(res.url)) {
            showToast(
              'mic',
              'Ses kaydı yüklenemedi; bağlantı gelince tekrar gönderilecek'
            );
            return;
          }
          const syncedItem: CapsuleItem = { ...item, audioUri: res.url };
          setState((prev) => ({
            ...prev,
            capsules: prev.capsules.map((c) =>
              c.id === tempId ? syncedItem : c
            ),
          }));
          broadcastEvent({
            type: 'capsule_add',
            senderRole: current.myRole,
            item: syncedItem,
          });
          void pushCapsuleToDb(
            coupleIdRef.current,
            current.me.name,
            syncedItem,
            durationSec
          );
          showToast('mic', 'Ses kaydı 100 m kilidiyle kapsüle eklendi');
        }
      );
    },
    [broadcastEvent, showToast]
  );

  const scheduleCanvasDbSave = useCallback((immediate = false) => {
    if (canvasDbTimerRef.current) {
      clearTimeout(canvasDbTimerRef.current);
      canvasDbTimerRef.current = null;
    }
    const flush = () => {
      const snap = stateRef.current;
      void pushCanvasToDb(coupleIdRef.current, {
        authorName: snap.drawingAuthor,
        strokes: snap.canvasStrokes,
        texts: snap.canvasTexts,
        stamps: snap.canvasStamps,
      });
    };
    if (immediate) {
      flush();
    } else {
      canvasDbTimerRef.current = setTimeout(flush, 250);
    }
  }, []);

  const addCanvasStroke = useCallback(
    (stroke: CanvasStroke) => {
      const current = stateRef.current;
      const author = `${current.me.name} yeni çizim ekledi`;
      const nextStrokes = [...current.canvasStrokes, stroke];
      setState((prev) => ({
        ...prev,
        canvasShowInitialArt: false,
        canvasStrokes: [...prev.canvasStrokes, stroke],
        drawingAuthor: author,
      }));
      broadcastEvent({
        type: 'stroke',
        sender: current.me.name,
        stroke,
      });
      void pushCanvasToDb(coupleIdRef.current, {
        authorName: author,
        strokes: nextStrokes,
        texts: current.canvasTexts,
        stamps: current.canvasStamps,
      });
    },
    [broadcastEvent]
  );

  const undoCanvasStroke = useCallback(() => {
    const current = stateRef.current;
    const last = current.canvasStrokes[current.canvasStrokes.length - 1];
    if (!last) return;
    const nextStrokes = current.canvasStrokes.slice(0, -1);
    setState((prev) => ({
      ...prev,
      canvasStrokes: prev.canvasStrokes.slice(0, -1),
    }));
    broadcastEvent({
      type: 'undo_stroke',
      sender: current.me.name,
      strokeId: last.id,
    });
    void pushCanvasToDb(coupleIdRef.current, {
      authorName: current.drawingAuthor,
      strokes: nextStrokes,
      texts: current.canvasTexts,
      stamps: current.canvasStamps,
    });
    showToast('pen-tool', 'Son çizgi geri alındı');
  }, [broadcastEvent, showToast]);

  const addCanvasText = useCallback(
    (item: CanvasTextItem) => {
      const current = stateRef.current;
      const author = `${current.me.name}: "${item.text}"`;
      const nextTexts = [...current.canvasTexts, item];
      setState((prev) => ({
        ...prev,
        canvasShowInitialArt: false,
        canvasTexts: [...prev.canvasTexts, item],
        drawingAuthor: author,
      }));
      broadcastEvent({ type: 'text', sender: current.me.name, item });
      void pushCanvasToDb(coupleIdRef.current, {
        authorName: author,
        strokes: current.canvasStrokes,
        texts: nextTexts,
        stamps: current.canvasStamps,
      });
      showToast('pen-tool', 'Not eklendi · Parmağınla sürükleyip taşıyabilirsin');
    },
    [broadcastEvent, showToast]
  );

  const moveCanvasText = useCallback(
    (id: string, x: number, y: number, commit = true) => {
      const current = stateRef.current;
      const fx = Number(x.toFixed(1));
      const fy = Number(y.toFixed(1));
      setState((prev) => ({
        ...prev,
        canvasTexts: prev.canvasTexts.map((t) =>
          t.id === id ? { ...t, x: fx, y: fy } : t
        ),
      }));
      if (commit) {
        broadcastEvent({
          type: 'move_text',
          sender: current.me.name,
          id,
          x: fx,
          y: fy,
        });
        scheduleCanvasDbSave(true);
      }
    },
    [broadcastEvent, scheduleCanvasDbSave]
  );

  const addCanvasStamp = useCallback(
    (item: CanvasStampItem) => {
      const current = stateRef.current;
      const author = `${current.me.name} bir figür ekledi`;
      const nextStamps = [...current.canvasStamps, item];
      setState((prev) => ({
        ...prev,
        canvasShowInitialArt: false,
        canvasStamps: [...prev.canvasStamps, item],
        drawingAuthor: author,
      }));
      broadcastEvent({ type: 'stamp', sender: current.me.name, item });
      void pushCanvasToDb(coupleIdRef.current, {
        authorName: author,
        strokes: current.canvasStrokes,
        texts: current.canvasTexts,
        stamps: nextStamps,
      });
    },
    [broadcastEvent]
  );

  const moveCanvasStamp = useCallback(
    (id: string, cx: number, cy: number, commit = true) => {
      const current = stateRef.current;
      const fx = Number(cx.toFixed(1));
      const fy = Number(cy.toFixed(1));
      setState((prev) => ({
        ...prev,
        canvasStamps: prev.canvasStamps.map((s) =>
          s.id === id ? { ...s, cx: fx, cy: fy } : s
        ),
      }));
      if (commit) {
        broadcastEvent({
          type: 'move_stamp',
          sender: current.me.name,
          id,
          cx: fx,
          cy: fy,
        });
        scheduleCanvasDbSave(true);
      }
    },
    [broadcastEvent, scheduleCanvasDbSave]
  );

  const clearCanvas = useCallback(() => {
    const current = stateRef.current;
    setState((prev) => ({
      ...prev,
      canvasShowInitialArt: false,
      canvasStrokes: [],
      canvasTexts: [],
      canvasStamps: [],
      drawingAuthor: 'Boş defter sayfası',
    }));
    broadcastEvent({ type: 'clear', sender: current.me.name });
    void pushCanvasToDb(coupleIdRef.current, {
      authorName: 'Boş defter sayfası',
      strokes: [],
      texts: [],
      stamps: [],
    });
    showToast('trash-2', 'Tuval temizlendi');
  }, [broadcastEvent, showToast]);

  const setDrawingAuthor = useCallback((drawingAuthor: string) => {
    setState((prev) => ({ ...prev, drawingAuthor }));
  }, []);

  const connectHealthConnect = useCallback(async () => {
    if (!isNativeBuild) {
      showToast('activity', 'Health Connect yalnızca EAS APK derlemesinde açılır');
      return;
    }
    const res = await requestHealthConnectPermissions();
    if (res.availability === 'needs_install') {
      await openHealthConnectSetup();
      showToast('activity', 'Health Connect kurulumu için ayarlar açılıyor');
      return;
    }
    if (res.granted) {
      await markHealthConnectOptedIn(true);
      const synced = await refreshHealthConnectSteps(false);
      await registerPeriodicStepSync();
      if (synced !== null && synced > 0) {
        showToast(
          'check',
          `Health Connect bağlandı · Bugün ${formatSteps(synced)} adım okundu`
        );
      } else {
        showToast(
          'check',
          'Health Connect bağlı (henüz 0 kayıt) · Canlı adım sensörü aktif'
        );
      }
      return;
    }
    showToast('activity', 'Health Connect adım okuma izni verilmedi');
  }, [isNativeBuild, refreshHealthConnectSteps, showToast]);

  const toggleBackgroundGeofencing = useCallback(async () => {
    if (geofencingActive) {
      await stopCoupleGeofencing();
      setGeofencingActive(false);
      showToast('map-pin', 'Arka plan güvenli bölge algılaması kapatıldı');
      return;
    }
    const res = await startCoupleGeofencing(stateRef.current.geofences);
    if (res.started) {
      setGeofencingActive(true);
      showToast('check', 'Yurt, Okul ve Kütüphane arka plan algılaması açıldı');
    } else if (res.reason === 'expo_go_limited') {
      showToast('map-pin', 'Oto-algılama EAS Preview APK derlemesinde 7/24 çalışır');
    } else {
      showToast('map-pin', 'Arka plan konumu için Her Zaman izin vermelisin');
    }
  }, [geofencingActive, showToast]);

  const toggleBackgroundLiveLocation = useCallback(async () => {
    if (bgLiveLocationActive) {
      await stopCoupleBackgroundLocation();
      setBgLiveLocationActive(false);
      showToast('map-pin', 'Arka plan canlı konum kapatıldı');
      return;
    }
    const res = await startCoupleBackgroundLocation({ requestPermissions: true });
    if (res.started) {
      setBgLiveLocationActive(true);
      showToast('check', 'Pil dostu 7/24 canlı konum ve widget harita senkronu açıldı');
    } else if (res.reason === 'expo_go_limited') {
      showToast('map-pin', 'Arka plan canlı konum EAS Preview APK derlemesinde çalışır');
    } else {
      showToast('map-pin', 'Arka plan canlı konum için Her Zaman izin vermelisin');
    }
  }, [bgLiveLocationActive, showToast]);

  const enablePushNotifications = useCallback(async () => {
    if (!isNativeBuild) {
      showToast('heart', 'Kilit ekranı bildirimleri EAS APK derlemesinde aktif olur');
      return;
    }
    const res = await syncMyPushToken(true);
    if (res.granted && res.token) {
      showToast('check', 'Kilit ekranı bildirim kanalı ve cihaz anahtarı kaydedildi');
      return;
    }
    if (res.granted && !res.token) {
      showToast(
        'heart',
        'Bildirim izni açık ama anahtar alınamadı; interneti kontrol edip tekrar dene'
      );
      return;
    }
    showToast('heart', 'Bildirim izni verilmedi, telefon ayarlarından açabilirsin');
  }, [isNativeBuild, showToast, syncMyPushToken]);

  const distKm = useMemo(
    () =>
      calculateDistanceKm(
        state.me.lat,
        state.me.lng,
        state.partner.lat,
        state.partner.lng
      ),
    [state.me.lat, state.me.lng, state.partner.lat, state.partner.lng]
  );

  const bothHaveRealGps = Boolean(state.me.hasRealGps && state.partner.hasRealGps);
  const bothLocationsReady = bothHaveRealGps;
  const isUnder100m = bothLocationsReady && distKm <= 0.1;

  // Android ana ekran widget snapshot dosyası (4×2 & 2×2) senkronizasyonu
  useEffect(() => {
    if (!hydrated || !state.onboardingCompleted) return;
    const shortDist = bothLocationsReady ? formatDistance(distKm) : 'Bağlı';
    const distanceLabel = !bothLocationsReady
      ? 'İkimiz · Bağlı'
      : isUnder100m
        ? `${shortDist} · Yan yana`
        : `Aranızda ${shortDist}`;
    const badgeLabel = isUnder100m
      ? 'Yan yana'
      : `${state.togetherDays}. gün`;

    void syncWidgetSnapshot({
      partnerName: state.partner.name,
      myName: state.me.name,
      partnerActivity: state.partner.activity,
      partnerFeeling: state.partner.feelingText ?? 'Seni özledi',
      partnerMoodEmoji: state.partner.moodEmoji ?? 'kiss_lips',
      myMoodEmoji: state.me.moodEmoji ?? 'heart_eyes',
      distanceLabel,
      shortDistance: shortDist,
      badgeLabel,
      streakLabel: `${state.streakDays} gün seri`,
      streakDays: state.streakDays,
      drawingAuthor: state.drawingAuthor,
      isUnder100m,
      bothLocationsReady,
      meLat: state.me.lat,
      meLng: state.me.lng,
      partnerLat: state.partner.lat,
      partnerLng: state.partner.lng,
      togetherDays: state.togetherDays,
      partnerPressedToday: state.partnerPressedToday,
      mePressedToday: state.mePressedToday,
      lastNudgeBody: state.lastNotification?.body,
      partnerAvatar: {
        gender: state.partner.gender,
        hairStyle: state.partner.hairStyle,
        hairColor: state.partner.hairColor,
        shirtColor: state.partner.shirtColor,
        glasses: state.partner.glasses,
      },
      myAvatar: {
        gender: state.me.gender,
        hairStyle: state.me.hairStyle,
        hairColor: state.me.hairColor,
        shirtColor: state.me.shirtColor,
        glasses: state.me.glasses,
      },
      canvasShowInitialArt: state.canvasShowInitialArt,
      canvasStrokes: state.canvasStrokes.slice(-40).map((s) => ({
        color: s.isEraser ? '#FAF6EC' : s.color,
        width: s.width,
        d: strokePointsToSvgPath(s.points),
      })),
      canvasTexts: state.canvasTexts.slice(-6).map((t) => ({
        text: t.text,
        color: t.color,
        x: t.x,
        y: t.y,
      })),
      canvasStamps: state.canvasStamps.slice(-12).map((st) => ({
        kind: st.kind,
        cx: st.cx,
        cy: st.cy,
        color: st.color,
      })),
      supabaseUrl,
      supabaseAnonKey,
      accessToken: accessTokenState,
      coupleId: coupleIdState,
      myRole: state.myRole,
      myUserId: myUserIdRef.current,
      updatedAt: Date.now(),
    });
  }, [
    hydrated,
    state.onboardingCompleted,
    state.partner.name,
    state.partner.activity,
    state.partner.feelingText,
    state.partner.moodEmoji,
    state.partner.lat,
    state.partner.lng,
    state.partner.gender,
    state.partner.hairStyle,
    state.partner.hairColor,
    state.partner.shirtColor,
    state.partner.glasses,
    state.me.name,
    state.me.moodEmoji,
    state.me.lat,
    state.me.lng,
    state.me.gender,
    state.me.hairStyle,
    state.me.hairColor,
    state.me.shirtColor,
    state.me.glasses,
    state.myRole,
    state.streakDays,
    state.togetherDays,
    state.partnerPressedToday,
    state.mePressedToday,
    state.lastNotification?.body,
    state.drawingAuthor,
    state.canvasShowInitialArt,
    state.canvasStrokes,
    state.canvasTexts,
    state.canvasStamps,
    coupleIdState,
    accessTokenState,
    distKm,
    bothLocationsReady,
    isUnder100m,
  ]);

  // Android widget deep-link aksiyonları (ikimiz://nudge, ikimiz://open?tab=...)
  const handleWidgetDeepLink = useCallback(
    (rawUrl: string | null | undefined) => {
      if (!rawUrl || !rawUrl.startsWith('ikimiz://')) return;
      const now = Date.now();
      if (
        lastHandledDeepLinkRef.current.url === rawUrl &&
        now - lastHandledDeepLinkRef.current.ts < 1500
      ) {
        return;
      }
      lastHandledDeepLinkRef.current = { url: rawUrl, ts: now };

      setWidgetModalOpen(false);
      setAvatarModalOpen(false);

      if (rawUrl.startsWith('ikimiz://heart')) {
        setActiveTab('home');
        if (stateRef.current.onboardingCompleted) {
          tapDailyHeart();
        }
        return;
      }

      if (rawUrl.startsWith('ikimiz://nudge')) {
        setActiveTab('home');
        if (stateRef.current.onboardingCompleted) {
          if (coupleIdRef.current) {
            sendNudge(true);
          } else {
            setTimeout(() => {
              if (stateRef.current.onboardingCompleted) {
                sendNudge(true);
              }
            }, 900);
          }
        }
        return;
      }

      const tabMatch = /[?&]tab=([a-z]+)/i.exec(rawUrl);
      const tab = tabMatch?.[1]?.toLowerCase();
      if (
        tab === 'home' ||
        tab === 'map' ||
        tab === 'draw' ||
        tab === 'sync'
      ) {
        setActiveTab(tab);
      }
    },
    [sendNudge, tapDailyHeart]
  );

  useEffect(() => {
    if (!hydrated) return;
    void Linking.getInitialURL().then((initialUrl) => {
      handleWidgetDeepLink(initialUrl);
    });
    const sub = Linking.addEventListener('url', (event) => {
      handleWidgetDeepLink(event.url);
    });
    return () => {
      sub.remove();
    };
  }, [hydrated, handleWidgetDeepLink]);

  const value = useMemo<CoupleContextValue>(
    () => ({
      hydrated,
      state,
      activeTab,
      setActiveTab,
      avatarModalOpen,
      avatarEditTarget,
      openAvatarModal,
      closeAvatarModal,
      setAvatarEditTarget,
      widgetModalOpen,
      openWidgetModal,
      closeWidgetModal,
      completeCreatorOnboarding,
      lookupCoupleByCode,
      finalizePartnerBOnboarding,
      resetCoupleSetup,
      setRelationshipStartDate,
      updateProfile,
      setMyActivity,
      setMyMoodEmoji,
      stepSensorStatus,
      stepSource,
      geofencingActive,
      bgLiveLocationActive,
      pushReady,
      pushTokenRegistered,
      isNativeBuild,
      connectHealthConnect,
      toggleBackgroundGeofencing,
      toggleBackgroundLiveLocation,
      enablePushNotifications,
      refreshMyGpsLocation,
      tapDailyHeart,
      sendNudge,
      toggleTravelMode,
      updateMyCoords,
      saveGeofenceHere,
      addCapsuleNote,
      addPhotoCapsule,
      addAudioCapsule,
      addCanvasStroke,
      undoCanvasStroke,
      addCanvasText,
      moveCanvasText,
      addCanvasStamp,
      moveCanvasStamp,
      clearCanvas,
      setDrawingAuthor,
      toast,
      showToast,
      loveSignalTick,
      triggerLoveSignal,
      distKm,
      bothHaveRealGps,
      bothLocationsReady,
      isUnder100m,
      isSupabaseConnected: isSupabaseConfigured,
      partnerSyncHolding,
      broadcastEvent,
      subscribeRemoteEvents,
    }),
    [
      hydrated,
      state,
      activeTab,
      avatarModalOpen,
      avatarEditTarget,
      openAvatarModal,
      closeAvatarModal,
      widgetModalOpen,
      openWidgetModal,
      closeWidgetModal,
      completeCreatorOnboarding,
      lookupCoupleByCode,
      finalizePartnerBOnboarding,
      resetCoupleSetup,
      setRelationshipStartDate,
      updateProfile,
      setMyActivity,
      setMyMoodEmoji,
      stepSensorStatus,
      stepSource,
      geofencingActive,
      bgLiveLocationActive,
      pushReady,
      pushTokenRegistered,
      isNativeBuild,
      connectHealthConnect,
      toggleBackgroundGeofencing,
      toggleBackgroundLiveLocation,
      enablePushNotifications,
      refreshMyGpsLocation,
      tapDailyHeart,
      sendNudge,
      toggleTravelMode,
      updateMyCoords,
      saveGeofenceHere,
      addCapsuleNote,
      addPhotoCapsule,
      addAudioCapsule,
      addCanvasStroke,
      undoCanvasStroke,
      addCanvasText,
      moveCanvasText,
      addCanvasStamp,
      moveCanvasStamp,
      clearCanvas,
      setDrawingAuthor,
      toast,
      showToast,
      loveSignalTick,
      triggerLoveSignal,
      distKm,
      bothHaveRealGps,
      bothLocationsReady,
      isUnder100m,
      partnerSyncHolding,
      broadcastEvent,
      subscribeRemoteEvents,
    ]
  );

  return (
    <CoupleContext.Provider value={value}>{children}</CoupleContext.Provider>
  );
}

export function useCouple(): CoupleContextValue {
  const ctx = useContext(CoupleContext);
  if (!ctx) {
    throw new Error('useCouple must be used inside CoupleProvider');
  }
  return ctx;
}
