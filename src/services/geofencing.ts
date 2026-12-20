import Constants, { ExecutionEnvironment } from 'expo-constants';
import * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';
import { Platform } from 'react-native';
import type { GeofenceLabel, GeofenceZone } from '../types/app';
import {
  loadCoupleMeta,
  loadLocalState,
  patchLocalProfileInStorage,
  pushProfilePatchToDb,
} from './coupleSync';
import { presentLocalNotification, sendPartnerRemotePush } from './notifications';

export const IKIMIZ_GEOFENCE_TASK = 'ikimiz-background-geofence';

interface GeofenceTaskPayload {
  eventType: Location.GeofencingEventType;
  region: Location.LocationRegion;
}

const REGION_LABEL_MAP: Record<string, GeofenceLabel> = {
  'geo-yurt': 'Yurt',
  'geo-okul': 'Okul',
  'geo-kutuphane': 'Kütüphane',
};

function resolveRegionLabel(identifier?: string): GeofenceLabel {
  if (!identifier) return 'Yurt';
  if (identifier in REGION_LABEL_MAP) {
    return REGION_LABEL_MAP[identifier];
  }
  const lower = identifier.toLowerCase();
  if (lower.includes('okul')) return 'Okul';
  if (lower.includes('kutuphane') || lower.includes('kütüphane')) return 'Kütüphane';
  return 'Yurt';
}

if (!TaskManager.isTaskDefined(IKIMIZ_GEOFENCE_TASK)) {
  TaskManager.defineTask<GeofenceTaskPayload>(
    IKIMIZ_GEOFENCE_TASK,
    async ({ data, error }) => {
      if (error || !data?.region) return;

      try {
        const isEnter = data.eventType === Location.GeofencingEventType.Enter;
        const zoneLabel = resolveRegionLabel(data.region.identifier);
        const nextActivity = isEnter ? `${zoneLabel} bölgesinde` : 'Yolda';

        const state = await loadLocalState();
        const zone = state?.geofences?.find(
          (g) => g.id === data.region.identifier || g.label === zoneLabel
        );

        const nextLat = zone?.lat ?? data.region.latitude;
        const nextLng = zone?.lng ?? data.region.longitude;

        const patched = await patchLocalProfileInStorage({
          activity: nextActivity,
          lat: nextLat,
          lng: nextLng,
        });

        const meta = await loadCoupleMeta();
        if (meta?.coupleId) {
          await pushProfilePatchToDb(meta.coupleId, meta.myRole, {
            activity: nextActivity,
            lat: nextLat,
            lng: nextLng,
          });
        }

        const myName = patched?.myName ?? meta?.myName ?? 'Partnerin';
        const steps = patched?.mergedProfile.steps ?? 0;

        if (isEnter) {
          const title = 'Güvenle vardım';
          const body = `${myName} ${zoneLabel} konumuna ulaştı (${steps.toLocaleString('tr-TR')} adım)`;
          await Promise.all([
            presentLocalNotification(title, body, { zoneLabel, kind: 'safe_arrival' }),
            sendPartnerRemotePush({
              coupleId: meta?.coupleId ?? null,
              senderRole: meta?.myRole ?? 'partner_a',
              title,
              body,
              data: { zoneLabel, kind: 'safe_arrival' },
            }),
          ]);
        }
      } catch {
        // Arka plan jeo-çit hatası süreci çökertmemeli
      }
    }
  );
}

export async function isCoupleGeofencingActive(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  try {
    return await Location.hasStartedGeofencingAsync(IKIMIZ_GEOFENCE_TASK);
  } catch {
    return false;
  }
}

export async function startCoupleGeofencing(
  geofences: GeofenceZone[]
): Promise<{
  started: boolean;
  reason?: 'expo_go_limited' | 'permission_denied' | 'error';
}> {
  if (
    Platform.OS !== 'android' ||
    Constants.executionEnvironment === ExecutionEnvironment.StoreClient
  ) {
    return { started: false, reason: 'expo_go_limited' };
  }

  try {
    const fg = await Location.requestForegroundPermissionsAsync();
    if (fg.status !== 'granted') {
      return { started: false, reason: 'permission_denied' };
    }

    const bg = await Location.requestBackgroundPermissionsAsync();
    if (bg.status !== 'granted') {
      return { started: false, reason: 'permission_denied' };
    }

    const regions: Location.LocationRegion[] = geofences.map((zone) => ({
      identifier: zone.id,
      latitude: zone.lat,
      longitude: zone.lng,
      radius: Math.max(100, zone.radiusM),
      notifyOnEnter: true,
      notifyOnExit: true,
    }));

    await Location.startGeofencingAsync(IKIMIZ_GEOFENCE_TASK, regions);
    return { started: true };
  } catch {
    return { started: false, reason: 'error' };
  }
}

export async function stopCoupleGeofencing(): Promise<void> {
  if (Platform.OS === 'web') return;
  try {
    const active = await Location.hasStartedGeofencingAsync(IKIMIZ_GEOFENCE_TASK);
    if (active) {
      await Location.stopGeofencingAsync(IKIMIZ_GEOFENCE_TASK);
    }
  } catch {
    // Sessizce çık
  }
}
