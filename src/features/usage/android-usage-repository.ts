import { requireOptionalNativeModule } from 'expo';
import { Platform } from 'react-native';

import { decodeLocalPlan, type LocalPlan, type UsageWindow } from './device-usage';
import { decodeUsageReadResult, type UsageReadResult, type UsageScope } from './usage-read-result';

export type UsageAccess = 'granted' | 'denied' | 'unsupported';

interface NativeUsage {
  getAccess(): Promise<UsageAccess>;
  openUsageSettings(): Promise<void>;
  readUsage(start: number, end: number, includeApps: boolean, scope: UsageScope): Promise<unknown>;
  loadPlan(): Promise<string | null>;
  savePlan(plan: string | null): Promise<void>;
}

const native = Platform.OS === 'android'
  ? requireOptionalNativeModule<NativeUsage>('DataBloomUsage')
  : null;

export const androidUsageRepository = {
  async getAccess(): Promise<UsageAccess> {
    return native ? native.getAccess() : 'unsupported';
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
    const decoded = decodeUsageReadResult(await native.readUsage(startEpochMs, endEpochMs, includeApps, scope));
    if (decoded.kind === 'valid') {
      const result = decoded.result;
      if (result.kind !== 'available' && result.kind !== 'empty') return result;
      if (
        result.startEpochMs === startEpochMs &&
        result.endEpochMs === endEpochMs &&
        result.scope === scope
      ) return result;
    }
    return { kind: 'error', code: 'invalid-native-result', retryable: true };
  },

  async loadPlan() {
    const stored = await native?.loadPlan();
    if (stored == null) return null;
    const plan = decodeLocalPlan(JSON.parse(stored));
    if (plan === null) throw new Error('Invalid saved plan');
    return plan;
  },

  async savePlan(plan: LocalPlan | null) {
    if (!native) throw new Error('Usage module unavailable');
    await native.savePlan(plan === null ? null : JSON.stringify(plan));
  },
};
