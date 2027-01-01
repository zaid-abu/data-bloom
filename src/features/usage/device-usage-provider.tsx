import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';

import { androidUsageRepository } from './android-usage-repository';
import { getDeviceUsageWindows, type AvailableUsage, type LocalPlan, type UsageWindow } from './device-usage';
import { getUsageReadFreshness, type UsageReadResult } from './usage-read-result';

type NetworkResult = AvailableUsage | Extract<UsageReadResult, { kind: 'empty' }>;
export type DayReading = UsageWindow & {
  mobileBytes: bigint | null;
  wifiBytes: bigint | null;
  mobileEmpty: boolean;
  wifiEmpty: boolean;
};
type Reading = {
  status: 'available';
  mobile: NetworkResult;
  wifi: NetworkResult;
  days: DayReading[];
};

export type DeviceUsageState =
  | { status: 'checking' | 'ready' | 'reading' | 'denied' | 'unsupported' | 'error' }
  | { status: 'empty'; result: Extract<UsageReadResult, { kind: 'empty' }>; wifi: NetworkResult }
  | Reading
  | (Omit<Reading, 'status'> & { status: 'stale' });

type PlanState =
  | { status: 'loading' | 'error'; plan: null }
  | { status: 'ready'; plan: LocalPlan | null };

const MAX_READ_AGE_MS = 15 * 60 * 1000;

interface UsageContextValue {
  mode: 'device' | 'demo';
  setMode: (mode: 'device' | 'demo') => void;
  state: DeviceUsageState;
  planState: PlanState;
  savingPlan: boolean;
  savePlan: (plan: LocalPlan | null) => Promise<boolean>;
  refresh: () => Promise<void>;
}

const DeviceUsageContext = createContext<UsageContextValue | null>(null);

export function DeviceUsageProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<UsageContextValue['mode']>('device');
  const [state, setState] = useState<DeviceUsageState>({ status: 'checking' });
  const [planState, setPlanState] = useState<PlanState>({ status: 'loading', plan: null });
  const [savingPlan, setSavingPlan] = useState(false);
  const operation = useRef(0);
  const writingPlan = useRef(false);
  const reading = useRef(false);

  const invalidate = useCallback(() => {
    operation.current++;
    reading.current = false;
  }, []);

  const checkAccess = useCallback(async () => {
    invalidate();
    const request = operation.current;
    setState({ status: 'checking' });
    try {
      const access = await androidUsageRepository.getAccess();
      if (request === operation.current) setState({ status: access === 'granted' ? 'ready' : access });
    } catch {
      if (request === operation.current) setState({ status: 'error' });
    }
  }, [invalidate]);

  useEffect(() => {
    let active = true;
    androidUsageRepository.loadPlan().then(
      (plan) => { if (active) setPlanState({ status: 'ready', plan }); },
      () => { if (active) setPlanState({ status: 'error', plan: null }); },
    );
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (mode !== 'device') return;
    const initialCheck =
      AppState.currentState !== 'background' && AppState.currentState !== 'inactive'
        ? setTimeout(() => void checkAccess(), 0)
        : undefined;
    const subscription = AppState.addEventListener('change', (next) => {
      if (next === 'active') {
        void checkAccess();
      } else {
        invalidate();
        setState({ status: 'checking' });
      }
    });
    return () => {
      if (initialCheck !== undefined) clearTimeout(initialCheck);
      subscription.remove();
      invalidate();
    };
  }, [checkAccess, invalidate, mode]);

  useEffect(() => {
    if (state.status !== 'available') return;
    const readingState = state;
    const age = Date.now() - state.mobile.queriedAtEpochMs;
    const timeout = setTimeout(() => {
      setState((current) => current === readingState ? { ...readingState, status: 'stale' } : current);
    }, age < 0 ? 0 : Math.max(0, MAX_READ_AGE_MS - age + 1));
    return () => clearTimeout(timeout);
  }, [state]);

  function selectMode(next: UsageContextValue['mode']) {
    if (next === mode) return;
    invalidate();
    setState({ status: 'checking' });
    setMode(next);
  }

  async function savePlan(plan: LocalPlan | null) {
    if (writingPlan.current || planState.status === 'loading') return false;
    writingPlan.current = true;
    setSavingPlan(true);
    try {
      await androidUsageRepository.savePlan(plan);
      setPlanState({ status: 'ready', plan });
      if (reading.current) invalidate();
      setState((current) => (
        current.status === 'available' || current.status === 'stale' ||
        current.status === 'empty' || current.status === 'reading'
          ? { status: 'ready' }
          : current
      ));
      return true;
    } catch {
      return false;
    } finally {
      writingPlan.current = false;
      setSavingPlan(false);
    }
  }

  async function refresh() {
    if (
      mode !== 'device' || planState.status === 'loading' ||
      reading.current || writingPlan.current || AppState.currentState !== 'active'
    ) return;

    const request = ++operation.current;
    const isCurrent = () => request === operation.current;
    reading.current = true;
    setState({ status: 'reading' });
    try {
      const access = await androidUsageRepository.getAccess();
      if (!isCurrent()) return;
      if (access !== 'granted') {
        setState({ status: access });
        return;
      }
      const windows = getDeviceUsageWindows(new Date(), planState.plan?.resetDay ?? 1);
      const result = await androidUsageRepository.read(windows.cycle, true, 'mobile-combined');
      if (!isCurrent()) return;
      if (result.kind !== 'available' && result.kind !== 'empty') {
        setState({ status: result.kind });
        return;
      }
      const wifi = await androidUsageRepository.read(windows.cycle, true, 'wifi');
      if (!isCurrent()) return;
      if (wifi.kind !== 'available' && wifi.kind !== 'empty') {
        setState({ status: wifi.kind });
        return;
      }

      const days: DayReading[] = [];
      for (const window of windows.days) {
        const [mobileDay, wifiDay] = await Promise.all([
          androidUsageRepository.read(window, false, 'mobile-combined'),
          androidUsageRepository.read(window, false, 'wifi'),
        ]);
        if (!isCurrent()) return;
        if (
          (mobileDay.kind !== 'available' && mobileDay.kind !== 'empty') ||
          (wifiDay.kind !== 'available' && wifiDay.kind !== 'empty')
        ) {
          const failure = mobileDay.kind !== 'available' && mobileDay.kind !== 'empty' ? mobileDay : wifiDay;
          if (failure.kind === 'denied' || failure.kind === 'unsupported' || failure.kind === 'error') {
            setState({ status: failure.kind });
          }
          return;
        }
        days.push({
          ...window,
          mobileBytes: mobileDay.kind === 'available' ? mobileDay.bytes : null,
          wifiBytes: wifiDay.kind === 'available' ? wifiDay.bytes : null,
          mobileEmpty: mobileDay.kind === 'empty',
          wifiEmpty: wifiDay.kind === 'empty',
        });
      }
      const confirmedAccess = await androidUsageRepository.getAccess();
      if (!isCurrent()) return;
      if (confirmedAccess !== 'granted') {
        setState({ status: confirmedAccess });
        return;
      }
      const freshness = [result, wifi].every((network) =>
        network.kind === 'empty' || getUsageReadFreshness(network, Date.now(), MAX_READ_AGE_MS) === 'current',
      );
      setState({ status: freshness ? 'available' : 'stale', mobile: result, wifi, days });
    } catch {
      if (isCurrent()) setState({ status: 'error' });
    } finally {
      if (isCurrent()) reading.current = false;
    }
  }

  return (
    <DeviceUsageContext.Provider value={{
      mode, setMode: selectMode, state, planState, savingPlan, savePlan, refresh,
    }}>
      {children}
    </DeviceUsageContext.Provider>
  );
}

export function useDeviceUsage() {
  const usage = useContext(DeviceUsageContext);
  if (!usage) throw new Error('DeviceUsageProvider is missing');
  return usage;
}
