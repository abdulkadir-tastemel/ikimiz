import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import { Platform } from 'react-native';

export type HealthConnectAvailability =
  | 'available'
  | 'needs_install'
  | 'expo_go'
  | 'unavailable';

type HealthConnectModule = typeof import('react-native-health-connect');

const HC_ENABLED_KEY = '@ikimiz/hc_enabled_v1';

function isRunningInExpoGo(): boolean {
  return Constants.executionEnvironment === ExecutionEnvironment.StoreClient;
}

export async function isHealthConnectOptedIn(): Promise<boolean> {
  try {
    const val = await AsyncStorage.getItem(HC_ENABLED_KEY);
    return val === '1';
  } catch {
    return false;
  }
}

export async function markHealthConnectOptedIn(enabled = true): Promise<void> {
  try {
    if (enabled) {
      await AsyncStorage.setItem(HC_ENABLED_KEY, '1');
    } else {
      await AsyncStorage.removeItem(HC_ENABLED_KEY);
    }
  } catch {
    // Sessizce geç
  }
}

function getHealthConnectModule(): HealthConnectModule | null {
  if (Platform.OS !== 'android' || isRunningInExpoGo()) {
    return null;
  }
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    return require('react-native-health-connect') as HealthConnectModule;
  } catch {
    return null;
  }
}

export async function getHealthConnectAvailability(): Promise<HealthConnectAvailability> {
  if (isRunningInExpoGo()) {
    return 'expo_go';
  }
  if (Platform.OS !== 'android') {
    return 'unavailable';
  }
  const hc = getHealthConnectModule();
  if (!hc) {
    return 'unavailable';
  }
  try {
    const status = await hc.getSdkStatus();
    if (status === hc.SdkAvailabilityStatus.SDK_AVAILABLE) {
      return 'available';
    }
    if (status === hc.SdkAvailabilityStatus.SDK_UNAVAILABLE_PROVIDER_UPDATE_REQUIRED) {
      return 'needs_install';
    }
    return 'unavailable';
  } catch {
    return 'unavailable';
  }
}

async function ensureStepsPermission(
  hc: HealthConnectModule,
  requestIfMissing: boolean
): Promise<boolean> {
  const granted = await hc.getGrantedPermissions();
  const hasStepsRead = granted.some(
    (item) => item.accessType === 'read' && item.recordType === 'Steps'
  );
  if (hasStepsRead) {
    return true;
  }
  if (!requestIfMissing) {
    return false;
  }

  const nextGranted = await hc.requestPermission([
    { accessType: 'read', recordType: 'Steps' },
  ]);

  try {
    await hc.requestPermission([
      { accessType: 'read', recordType: 'BackgroundAccessPermission' },
    ]);
  } catch {
    // Arka plan izni Android 15 altı cihazlarda desteklenmeyebilir; adım okumayı engelleme
  }

  return nextGranted.some(
    (item) => item.accessType === 'read' && item.recordType === 'Steps'
  );
}

export async function requestHealthConnectPermissions(): Promise<{
  availability: HealthConnectAvailability;
  granted: boolean;
}> {
  const availability = await getHealthConnectAvailability();
  const hc = getHealthConnectModule();
  if (availability !== 'available' || !hc) {
    return { availability, granted: false };
  }

  try {
    const initialized = await hc.initialize();
    if (!initialized) {
      return { availability, granted: false };
    }
    const granted = await ensureStepsPermission(hc, true);
    if (granted) {
      await markHealthConnectOptedIn(true);
    }
    return { availability, granted };
  } catch {
    return { availability, granted: false };
  }
}

export async function openHealthConnectSetup(): Promise<void> {
  const hc = getHealthConnectModule();
  if (!hc) return;
  try {
    hc.openHealthConnectSettings();
  } catch {
    // Health Connect ayarları açılamazsa sessizce çık
  }
}

export async function readTodayHealthConnectSteps(options?: {
  requestPermissions?: boolean;
}): Promise<number | null> {
  if (!options?.requestPermissions && !(await isHealthConnectOptedIn())) {
    return null;
  }

  const availability = await getHealthConnectAvailability();
  const hc = getHealthConnectModule();
  if (availability !== 'available' || !hc) {
    return null;
  }

  try {
    const initialized = await hc.initialize();
    if (!initialized) return null;

    const permitted = await ensureStepsPermission(hc, Boolean(options?.requestPermissions));
    if (!permitted) return null;

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const now = new Date();
    const timeRangeFilter = {
      operator: 'between' as const,
      startTime: startOfToday.toISOString(),
      endTime: now.toISOString(),
    };

    let aggTotal = 0;
    try {
      const aggregated = await hc.aggregateRecord({
        recordType: 'Steps',
        timeRangeFilter,
      });
      if (
        typeof aggregated?.COUNT_TOTAL === 'number' &&
        Number.isFinite(aggregated.COUNT_TOTAL)
      ) {
        aggTotal = Math.max(0, Math.round(aggregated.COUNT_TOTAL));
      }
    } catch {
      aggTotal = 0;
    }

    if (aggTotal > 0) {
      return aggTotal;
    }

    try {
      const rawRes = await hc.readRecords('Steps', { timeRangeFilter });
      const byOrigin = new Map<string, number>();
      for (const rec of rawRes?.records ?? []) {
        const count =
          typeof rec.count === 'number' && Number.isFinite(rec.count)
            ? Math.max(0, Math.round(rec.count))
            : 0;
        if (count <= 0) continue;
        const origin = rec.metadata?.dataOrigin || 'unknown';
        byOrigin.set(origin, (byOrigin.get(origin) ?? 0) + count);
      }
      let maxOriginTotal = 0;
      for (const total of byOrigin.values()) {
        if (total > maxOriginTotal) {
          maxOriginTotal = total;
        }
      }
      return Math.max(aggTotal, maxOriginTotal);
    } catch {
      return aggTotal;
    }
  } catch {
    return null;
  }
}
