import AsyncStorage from '@react-native-async-storage/async-storage';
import * as BackgroundTask from 'expo-background-task';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import { Pedometer } from 'expo-sensors';
import * as TaskManager from 'expo-task-manager';
import { Platform } from 'react-native';
import type { StepSource } from '../types/app';
import { formatSteps } from '../utils/geo';
import {
  loadCoupleMeta,
  patchLocalProfileInStorage,
  pushProfilePatchToDb,
} from './coupleSync';
import { readTodayHealthConnectSteps } from './healthConnect';
import { patchWidgetMySteps } from './widgetBridge';

export const IKIMIZ_STEPS_SYNC_TASK = 'ikimiz-background-steps-sync';
const DAILY_STEPS_KEY = '@ikimiz/daily_steps_v1';

export type StepSensorStatus = 'live' | 'unavailable';

export interface StepSensorHandle {
  status: StepSensorStatus;
  stop: () => void;
}

function getLocalDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export async function loadTodayStepRecord(): Promise<number | null> {
  try {
    const raw = await AsyncStorage.getItem(DAILY_STEPS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { date?: string; steps?: number };
    if (parsed?.date !== getLocalDateKey()) return null;
    return typeof parsed.steps === 'number' && Number.isFinite(parsed.steps)
      ? Math.max(0, Math.round(parsed.steps))
      : null;
  } catch {
    return null;
  }
}

export async function saveTodayStepRecord(steps: number): Promise<void> {
  try {
    await AsyncStorage.setItem(
      DAILY_STEPS_KEY,
      JSON.stringify({
        date: getLocalDateKey(),
        steps: Math.max(0, Math.round(steps)),
      })
    );
  } catch {
    // Sessizce geç
  }
}

if (!TaskManager.isTaskDefined(IKIMIZ_STEPS_SYNC_TASK)) {
  TaskManager.defineTask(IKIMIZ_STEPS_SYNC_TASK, async () => {
    try {
      const steps = await readTodayHealthConnectSteps({ requestPermissions: false });
      if (steps === null) {
        return BackgroundTask.BackgroundTaskResult.Success;
      }

      await patchLocalProfileInStorage({ steps });
      await patchWidgetMySteps(formatSteps(steps));
      const meta = await loadCoupleMeta();
      if (meta?.coupleId) {
        await pushProfilePatchToDb(meta.coupleId, meta.myRole, { steps });
      }
      return BackgroundTask.BackgroundTaskResult.Success;
    } catch {
      return BackgroundTask.BackgroundTaskResult.Failed;
    }
  });
}

export async function registerPeriodicStepSync(): Promise<boolean> {
  if (
    Platform.OS !== 'android' ||
    Constants.executionEnvironment === ExecutionEnvironment.StoreClient
  ) {
    return false;
  }
  try {
    const status = await BackgroundTask.getStatusAsync();
    if (status !== BackgroundTask.BackgroundTaskStatus.Available) {
      return false;
    }
    const alreadyRegistered = await TaskManager.isTaskRegisteredAsync(IKIMIZ_STEPS_SYNC_TASK);
    if (!alreadyRegistered) {
      await BackgroundTask.registerTaskAsync(IKIMIZ_STEPS_SYNC_TASK, {
        minimumInterval: 15,
      });
    }
    return true;
  } catch {
    return false;
  }
}

export async function syncTodayStepsFromHealthConnect(
  requestPermissions = false
): Promise<{ steps: number | null; source: StepSource }> {
  const hcSteps = await readTodayHealthConnectSteps({ requestPermissions });
  if (hcSteps !== null) {
    return { steps: hcSteps, source: 'health_connect' };
  }
  return { steps: null, source: 'manual' };
}

export async function startHardwareStepCounter(
  onStepDelta: (deltaSteps: number) => void
): Promise<StepSensorHandle> {
  if (Platform.OS === 'web') {
    return { status: 'unavailable', stop: () => undefined };
  }

  try {
    const available = await Pedometer.isAvailableAsync();
    if (!available) {
      return { status: 'unavailable', stop: () => undefined };
    }

    let perms = await Pedometer.getPermissionsAsync();
    if (perms.status !== 'granted') {
      perms = await Pedometer.requestPermissionsAsync();
    }
    if (perms.status !== 'granted') {
      return { status: 'unavailable', stop: () => undefined };
    }

    let previousCount = 0;
    const subscription = Pedometer.watchStepCount((result) => {
      const nextCount = result?.steps ?? 0;
      const delta = nextCount - previousCount;
      previousCount = nextCount;
      if (delta > 0) {
        onStepDelta(delta);
      }
    });

    return {
      status: 'live',
      stop: () => subscription.remove(),
    };
  } catch {
    return { status: 'unavailable', stop: () => undefined };
  }
}
