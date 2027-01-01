import { requireOptionalNativeModule } from 'expo';
import { Platform } from 'react-native';

import type { UsageWindow } from './device-usage';
import { decodeLocalPlan, type LocalPlan } from './local-plan';
import { decodeUsageReadResult, type UsageReadResult, type UsageScope } from './usage-read-result';

export type UsageAccess = 'granted' | 'denied' | 'unsupported' | 'error';
export interface UsageRepository {
  getAccess(): Promise<UsageAccess>;
  openUsageSettings(): Promise<void>;
  read(window: UsageWindow, includeApps: boolean, scope: UsageScope): Promise<UsageReadResult>;
}

interface NativeUsage {
  getAccess(): Promise<unknown>;
  openUsageSettings(): Promise<void>;
  readUsage(start: number, end: number, includeApps: boolean, scope: UsageScope): Promise<unknown>;
  loadPlan(): Promise<string | null>;
  savePlan(plan: string | null): Promise<void>;
}

const native = Platform.OS === 'android'
  ? requireOptionalNativeModule<NativeUsage>('DataBloomUsage')
  : null;

export const androidUsageRepository: UsageRepository = {
  async getAccess(): Promise<UsageAccess> {
    if (!native) return 'unsupported';
    try {
      const result = await native.getAccess();
      return result === 'granted' || result === 'denied' || result === 'unsupported' ? result : 'error';
    } catch {
      return 'error';
    }
  },

  async openUsageSettings() {
    if (!native) throw new Error('Usage module unavailable');
    await native.openUsageSettings();
  },

  async read(window: UsageWindow, includeApps: boolean, scope: UsageScope): Promise<UsageReadResult> {
    if (!native) return { kind: 'unsupported', capability: 'native-module', apiLevel: 0 };
    const { startEpochMs, endEpochMs } = window;
    if (startEpochMs === endEpochMs) {
      return { kind: 'error', code: 'cycle-just-started', retryable: true };
    }
    let payload: unknown;
    try {
      payload = await native.readUsage(startEpochMs, endEpochMs, includeApps, scope);
    } catch {
      return { kind: 'error', code: 'bridge-read-failed', retryable: true };
    }
    const decoded = decodeUsageReadResult(payload);
    if (decoded.kind === 'valid') {
      const result = decoded.result;
      if (result.kind !== 'available' && result.kind !== 'empty') return result;
      if (
        result.startEpochMs === startEpochMs &&
        result.endEpochMs === endEpochMs &&
        result.scope === scope &&
        (includeApps || result.kind === 'empty' || result.attribution === 'aggregate')
      ) return result;
    }
    return { kind: 'error', code: 'invalid-native-result', retryable: true };
  },
};

export const localPlanRepository = {
  supported: native !== null,
  async loadPlan() {
    if (!native) throw new Error('Plan storage unavailable');
    const stored = await native.loadPlan();
    if (stored === null) return null;
    const plan = decodeLocalPlan(JSON.parse(stored));
    if (plan === null) throw new Error('Invalid saved plan');
    return plan;
  },

  async savePlan(plan: LocalPlan | null) {
    if (!native) throw new Error('Usage module unavailable');
    const validated = plan === null ? null : decodeLocalPlan(plan);
    if (plan !== null && validated === null) throw new Error('Invalid plan');
    await native.savePlan(validated === null ? null : JSON.stringify(validated));
  },
};
