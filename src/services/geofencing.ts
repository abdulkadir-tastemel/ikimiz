import Constants, { ExecutionEnvironment } from 'expo-constants';
import * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';
import { Platform } from 'react-native';
import type { GeofenceLabel, GeofenceZone } from '../types/app';
import { calculateDistanceKm, formatDistance } from '../utils/geo';
import {
  loadCoupleMeta,
  loadLocalState,
  patchLocalProfileInStorage,
  pushProfilePatchToDb,
} from './coupleSync';
import { presentLocalNotification, sendPartnerRemotePush } from './notifications';
import { patchWidgetLocation } from './widgetBridge';

export const IKIMIZ_GEOFENCE_TASK = 'ikimiz-background-geofence';
export const IKIMIZ_BG_LOCATION_TASK = 'ikimiz-background-location';

interface GeofenceTaskPayload {
  eventType: Location.GeofencingEventType;
  region: Location.LocationRegion;
}

interface BgLocationTaskPayload {
  locations?: Location.LocationObject[];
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
          hasRealGps: true,
        });

        const meta = await loadCoupleMeta();
        if (meta?.coupleId) {
          await pushProfilePatchToDb(
            meta.coupleId,
            meta.myRole,
            {
              activity: nextActivity,
              lat: nextLat,
              lng: nextLng,
              hasRealGps: true,
            },
            {
              fullMe: patched?.mergedProfile,
              partnerPreset:
                meta.myRole === 'partner_a' ? state?.partner : undefined,
            }
          );
        }

        const myName = patched?.myName ?? meta?.myName ?? 'Partnerin';
        if (isEnter) {
          const title = 'Güvenle vardım';
          const body = `${myName} ${zoneLabel} konumuna ulaştı.`;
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

if (!TaskManager.isTaskDefined(IKIMIZ_BG_LOCATION_TASK)) {
  TaskManager.defineTask<BgLocationTaskPayload>(
    IKIMIZ_BG_LOCATION_TASK,
    async ({ data, error }) => {
      if (error || !data?.locations?.length) return;

      try {
        const latest = data.locations[data.locations.length - 1];
        if (!latest?.coords) return;

        const nextLat = Number(latest.coords.latitude.toFixed(5));
        const nextLng = Number(latest.coords.longitude.toFixed(5));

        const state = await loadLocalState();
        const patched = await patchLocalProfileInStorage({
          lat: nextLat,
          lng: nextLng,
          hasRealGps: true,
        });

        const meta = await loadCoupleMeta();
        if (meta?.coupleId) {
          await pushProfilePatchToDb(
            meta.coupleId,
            meta.myRole,
            {
              lat: nextLat,
              lng: nextLng,
              hasRealGps: true,
            },
            {
              fullMe: patched?.mergedProfile,
              partnerPreset:
                meta.myRole === 'partner_a' ? state?.partner : undefined,
            }
          );
        }

        const partnerLat = state?.partner?.lat ?? nextLat;
        const partnerLng = state?.partner?.lng ?? nextLng;
        const bothReady = Boolean(state?.partner?.hasRealGps);
        const distKm = calculateDistanceKm(nextLat, nextLng, partnerLat, partnerLng);
        const isUnder100m = bothReady && distKm <= 0.1;
        const shortDist = bothReady ? formatDistance(distKm) : 'Bağlı';
        const distanceLabel = !bothReady
          ? 'İkimiz · Bağlı'
          : isUnder100m
            ? `${shortDist} · Yan yana`
            : `Aranızda ${shortDist}`;

        await patchWidgetLocation({
          meLat: nextLat,
          meLng: nextLng,
          partnerLat,
          partnerLng,
          bothLocationsReady: bothReady,
          isUnder100m,
          shortDistance: shortDist,
          distanceLabel,
        });
      } catch {
        // Arka plan konum güncellemesi süreci çökertmemeli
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

export async function isCoupleBackgroundLocationActive(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  try {
    return await Location.hasStartedLocationUpdatesAsync(IKIMIZ_BG_LOCATION_TASK);
  } catch {
    return false;
  }
}

export async function startCoupleBackgroundLocation(
  options?: { requestPermissions?: boolean }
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
    const requestPermissions = options?.requestPermissions ?? true;
    let fg = await Location.getForegroundPermissionsAsync();
    if (fg.status !== 'granted' && requestPermissions) {
      fg = await Location.requestForegroundPermissionsAsync();
    }
    if (fg.status !== 'granted') {
      return { started: false, reason: 'permission_denied' };
    }

    let bg = await Location.getBackgroundPermissionsAsync();
    if (bg.status !== 'granted' && requestPermissions) {
      bg = await Location.requestBackgroundPermissionsAsync();
    }
    if (bg.status !== 'granted') {
      return { started: false, reason: 'permission_denied' };
    }

    const alreadyStarted = await Location.hasStartedLocationUpdatesAsync(
      IKIMIZ_BG_LOCATION_TASK
    );
    if (alreadyStarted) {
      return { started: true };
    }

    await Location.startLocationUpdatesAsync(IKIMIZ_BG_LOCATION_TASK, {
      accuracy: Location.Accuracy.Balanced,
      distanceInterval: 35,
      timeInterval: 60000,
      deferredUpdatesInterval: 60000,
      deferredUpdatesDistance: 35,
      pausesUpdatesAutomatically: true,
      showsBackgroundLocationIndicator: false,
      foregroundService: {
        notificationTitle: 'İkimiz canlı konum aktif',
        notificationBody: 'Hareket ettikçe mesafe ve harita pil dostu güncellenir',
        notificationColor: '#2B548A',
      },
    });
    return { started: true };
  } catch {
    return { started: false, reason: 'error' };
  }
}

export async function stopCoupleBackgroundLocation(): Promise<void> {
  if (Platform.OS === 'web') return;
  try {
    const active = await Location.hasStartedLocationUpdatesAsync(
      IKIMIZ_BG_LOCATION_TASK
    );
    if (active) {
      await Location.stopLocationUpdatesAsync(IKIMIZ_BG_LOCATION_TASK);
    }
  } catch {
    // Sessizce çık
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
