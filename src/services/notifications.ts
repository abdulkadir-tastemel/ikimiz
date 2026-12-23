import Constants, { ExecutionEnvironment } from 'expo-constants';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import type { PartnerRole } from '../types/app';
import { isSupabaseConfigured, supabase } from './supabase';

export const IKIMIZ_URGENT_CHANNEL_ID = 'ikimiz-urgent';

type NotificationsModule = typeof import('expo-notifications');

let handlerConfigured = false;

function isAndroidExpoGo(): boolean {
  return (
    Platform.OS === 'android' &&
    Constants.executionEnvironment === ExecutionEnvironment.StoreClient
  );
}

function getNotificationsModule(): NotificationsModule | null {
  if (isAndroidExpoGo()) {
    return null;
  }
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    return require('expo-notifications') as NotificationsModule;
  } catch {
    return null;
  }
}

async function ensureChannelAndHandler(
  Notifications: NotificationsModule
): Promise<void> {
  if (!handlerConfigured) {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
        priority: Notifications.AndroidNotificationPriority.MAX,
      }),
    });
    handlerConfigured = true;
  }

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(IKIMIZ_URGENT_CHANNEL_ID, {
      name: 'İkimiz Önemli Bildirimler',
      importance: Notifications.AndroidImportance.MAX,
      lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
      vibrationPattern: [0, 220, 120, 220],
      lightColor: '#2B548A',
      enableVibrate: true,
      showBadge: true,
      sound: 'default',
    });
  }
}

const FALLBACK_EAS_PROJECT_ID = 'f4bd7f2b-cbb2-4b5e-8bd4-27c9c542428e';

export async function setupNotificationsAndGetToken(options?: {
  requestIfMissing?: boolean;
}): Promise<{
  supported: boolean;
  granted: boolean;
  token: string | null;
  errorReason?: string;
}> {
  const Notifications = getNotificationsModule();
  if (!Notifications) {
    return { supported: false, granted: false, token: null, errorReason: 'unsupported_runtime' };
  }

  const requestIfMissing = options?.requestIfMissing ?? true;

  try {
    await ensureChannelAndHandler(Notifications);

    const existing = await Notifications.getPermissionsAsync();
    let finalStatus = existing.status;
    if (finalStatus !== 'granted' && requestIfMissing) {
      const requested = await Notifications.requestPermissionsAsync();
      finalStatus = requested.status;
    }

    if (finalStatus !== 'granted') {
      return { supported: true, granted: false, token: null, errorReason: 'permission_denied' };
    }

    if (!Device.isDevice) {
      return { supported: true, granted: true, token: null, errorReason: 'not_physical_device' };
    }

    const projectId =
      Constants.expoConfig?.extra?.eas?.projectId ??
      Constants.easConfig?.projectId ??
      FALLBACK_EAS_PROJECT_ID;

    let lastError = 'token_fetch_failed';
    for (let attempt = 0; attempt < 2; attempt += 1) {
      try {
        const tokenRes = await Notifications.getExpoPushTokenAsync({ projectId });
        if (tokenRes.data) {
          return { supported: true, granted: true, token: tokenRes.data };
        }
      } catch (err) {
        lastError = err instanceof Error ? err.message : String(err);
      }
      if (attempt === 0) {
        await new Promise((resolve) => setTimeout(resolve, 1200));
      }
    }

    return { supported: true, granted: true, token: null, errorReason: lastError };
  } catch (err) {
    return {
      supported: false,
      granted: false,
      token: null,
      errorReason: err instanceof Error ? err.message : 'setup_failed',
    };
  }
}

export function subscribePushTokenChanges(
  onToken: (expoToken: string) => void
): () => void {
  const Notifications = getNotificationsModule();
  if (!Notifications || typeof Notifications.addPushTokenListener !== 'function') {
    return () => {};
  }

  let active = true;
  const projectId =
    Constants.expoConfig?.extra?.eas?.projectId ??
    Constants.easConfig?.projectId ??
    FALLBACK_EAS_PROJECT_ID;

  const sub = Notifications.addPushTokenListener(async () => {
    try {
      const tokenRes = await Notifications.getExpoPushTokenAsync({ projectId });
      if (active && tokenRes.data) {
        onToken(tokenRes.data);
      }
    } catch {
      // Ignore transient rotation refresh failures
    }
  });

  return () => {
    active = false;
    sub.remove();
  };
}

export function subscribeIncomingNotifications(
  onNudge: (body: string) => void
): () => void {
  const Notifications = getNotificationsModule();
  if (!Notifications || typeof Notifications.addNotificationReceivedListener !== 'function') {
    return () => {};
  }

  const sub = Notifications.addNotificationReceivedListener((notification) => {
    const content = notification.request.content;
    const data = (content.data ?? {}) as Record<string, unknown>;
    if (data.local === true) return;
    if (data.kind === 'nudge' && typeof content.body === 'string' && content.body.trim()) {
      onNudge(content.body.trim());
    }
  });

  return () => {
    sub.remove();
  };
}

export async function presentLocalNotification(
  title: string,
  body: string,
  data?: Record<string, unknown>
): Promise<void> {
  const Notifications = getNotificationsModule();
  if (!Notifications) return;

  try {
    await ensureChannelAndHandler(Notifications);
    await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        data: data ?? {},
        sound: 'default',
        ...(Platform.OS === 'android'
          ? { priority: Notifications.AndroidNotificationPriority.MAX }
          : {}),
      },
      trigger:
        Platform.OS === 'android' ? { channelId: IKIMIZ_URGENT_CHANNEL_ID } : null,
    });
  } catch {
    // Yerel bildirim başarısız olursa uygulamayı durdurma
  }
}

type ExpoPushTicket = {
  status?: string;
  message?: string;
  details?: { error?: string };
};

export async function sendPartnerRemotePush(params: {
  coupleId: string | null;
  senderRole: PartnerRole;
  title: string;
  body: string;
  data?: Record<string, unknown>;
}): Promise<{ sent: boolean; reason?: string }> {
  if (!isSupabaseConfigured || !supabase || !params.coupleId) {
    return { sent: false, reason: 'not_connected' };
  }

  let primaryReason = 'edge_failed';
  try {
    const { data, error } = await supabase.functions.invoke('send-couple-push', {
      body: {
        coupleId: params.coupleId,
        senderRole: params.senderRole,
        title: params.title,
        body: params.body,
        data: params.data ?? {},
      },
    });
    if (!error) {
      const parsed = data as {
        sent?: boolean;
        reason?: string;
        expoResult?: {
          data?: ExpoPushTicket | ExpoPushTicket[];
          errors?: Array<{ message?: string; code?: string }>;
        };
      } | null;

      if (parsed?.sent) {
        const topError = parsed.expoResult?.errors?.[0];
        const rawTickets = parsed.expoResult?.data;
        const firstTicket = Array.isArray(rawTickets) ? rawTickets[0] : rawTickets;
        if (!topError && firstTicket?.status !== 'error') {
          return { sent: true };
        }
        primaryReason =
          topError?.message ??
          firstTicket?.details?.error ??
          firstTicket?.message ??
          'expo_push_error';
      } else if (parsed?.reason) {
        primaryReason = parsed.reason;
      }
    } else {
      primaryReason = error.message;
    }
  } catch {
    primaryReason = 'edge_network_error';
  }

  // Fallback: direct Expo Push API using partner's DB token
  try {
    const targetRole: PartnerRole =
      params.senderRole === 'partner_a' ? 'partner_b' : 'partner_a';
    const { data: partnerRow } = await supabase
      .from('profiles')
      .select('fcm_token')
      .eq('couple_id', params.coupleId)
      .eq('role', targetRole)
      .maybeSingle();

    const token =
      typeof partnerRow?.fcm_token === 'string' ? partnerRow.fcm_token.trim() : '';
    if (
      !token ||
      (!token.startsWith('ExponentPushToken[') &&
        !token.startsWith('ExpoPushToken['))
    ) {
      return { sent: false, reason: primaryReason };
    }

    const res = await fetch('https://exp.host/--/api/v2/push/send', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Accept-Encoding': 'gzip, deflate',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        to: token,
        title: params.title,
        body: params.body,
        sound: 'default',
        priority: 'high',
        ttl: 3600,
        channelId: IKIMIZ_URGENT_CHANNEL_ID,
        data: params.data ?? {},
      }),
    });
    if (!res.ok) {
      return { sent: false, reason: primaryReason };
    }
    const json = (await res.json()) as {
      data?: ExpoPushTicket | ExpoPushTicket[];
      errors?: Array<{ message?: string }>;
    };
    const first = Array.isArray(json.data) ? json.data[0] : json.data;
    if (json.errors?.length || first?.status === 'error') {
      return {
        sent: false,
        reason:
          json.errors?.[0]?.message ??
          first?.details?.error ??
          first?.message ??
          primaryReason,
      };
    }
    return { sent: true };
  } catch {
    return { sent: false, reason: primaryReason };
  }
}
