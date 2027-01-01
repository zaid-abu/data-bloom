import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';

import { androidUsageRepository, localPlanRepository } from './android-usage-repository';
import { getDeviceUsageWindows, hasCounterDiscontinuity, type NetworkReading, type UsageWindow } from './device-usage';
import type { LocalPlan } from './local-plan';
import { getUsageReadFreshness, type UsageReadResult } from './usage-read-result';

export type Reading = {
  status: 'available' | 'stale';
  mobile: NetworkReading;
  wifi: NetworkReading;
  days: DayReading[];
  staleReason?: string;
};
export type DayReading = UsageWindow & {
  mobileBytes: bigint | null;
  wifiBytes: bigint | null;
  mobileEmpty: boolean;
  wifiEmpty: boolean;
};
export type DeviceUsageState =
  | { status: 'checking' | 'ready' | 'reading' | 'denied' | 'unsupported' | 'error' }
  | { status: 'empty'; result: Extract<UsageReadResult, { kind: 'empty' }>; wifi: NetworkReading }
  | Reading;
type PlanState = { status: 'loading' | 'error'; plan: null } | { status: 'ready'; plan: LocalPlan | null };
type DeviceStatus = 'checking' | 'ready' | 'reading' | 'denied' | 'unsupported' | 'error';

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
const MAX_READ_AGE_MS = 15 * 60 * 1000;

function statusFromResult(result: UsageReadResult): DeviceStatus {
  return result.kind === 'denied' ? 'denied' : result.kind === 'unsupported' ? 'unsupported' : 'error';
}
function statusFromAccess(access: Awaited<ReturnType<typeof androidUsageRepository.getAccess>>): DeviceStatus {
  return access === 'granted' ? 'ready' : access;
}

export function DeviceUsageProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<UsageContextValue['mode']>('device');
  const [state, setState] = useState<DeviceUsageState>({ status: 'checking' });
  const [planState, setPlanState] = useState<PlanState>({ status: 'loading', plan: null });
  const [savingPlan, setSavingPlan] = useState(false);
  const operation = useRef(0);
  const reading = useRef(false);
  const previousMobile = useRef<NetworkReading | null>(null);

  const checkAccess = useCallback(async () => {
    const request = ++operation.current;
    setState({ status: 'checking' });
    const access = await androidUsageRepository.getAccess();
    if (request === operation.current) setState({ status: statusFromAccess(access) });
  }, []);

  useEffect(() => {
    let active = true;
    if (!localPlanRepository.supported) {
      queueMicrotask(() => active && setPlanState({ status: 'ready', plan: null }));
    } else {
      localPlanRepository.loadPlan().then(
        (plan) => active && setPlanState({ status: 'ready', plan }),
        () => active && setPlanState({ status: 'error', plan: null }),
      );
    }
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (mode !== 'device') return;
    const initial = setTimeout(() => void checkAccess(), 0);
    const subscription = AppState.addEventListener('change', (next) => {
      if (next === 'active') void checkAccess();
      else {
        operation.current++;
        setState({ status: 'checking' });
      }
    });
    return () => { clearTimeout(initial); subscription.remove(); };
  }, [checkAccess, mode]);

  async function savePlan(plan: LocalPlan | null) {
    setSavingPlan(true);
    try {
      await localPlanRepository.savePlan(plan);
      setPlanState({ status: 'ready', plan });
      setState((current) => current.status === 'available' || current.status === 'stale' || current.status === 'empty'
        ? { status: 'ready' } : current);
      return true;
    } catch {
      return false;
    } finally {
      setSavingPlan(false);
    }
  }

  function selectMode(next: UsageContextValue['mode']) {
    operation.current++;
    setState({ status: 'checking' });
    setMode(next);
  }

  async function refresh() {
    if (mode !== 'device' || planState.status !== 'ready' || reading.current) return;
    const request = ++operation.current;
    reading.current = true;
    setState({ status: 'reading' });
    try {
      const access = await androidUsageRepository.getAccess();
      if (request !== operation.current) return;
      if (access !== 'granted') {
        setState({ status: statusFromAccess(access) });
        return;
      }
      const windows = getDeviceUsageWindows(new Date(), planState.plan?.resetDay ?? 1);
      const read = async (window: UsageWindow, scope: 'mobile-combined' | 'wifi', apps: boolean) =>
        androidUsageRepository.read(window, apps, scope);
      const [mobile, wifi] = await Promise.all([
        read(windows.cycle, 'mobile-combined', true),
        read(windows.cycle, 'wifi', true),
      ]);
      if (request !== operation.current) return;
      if (mobile.kind !== 'available' && mobile.kind !== 'empty') {
        setState({ status: statusFromResult(mobile) }); return;
      }
      if (wifi.kind !== 'available' && wifi.kind !== 'empty') {
        setState({ status: statusFromResult(wifi) }); return;
      }
      const days: DayReading[] = [];
      for (const window of windows.days) {
        const [mobileDay, wifiDay] = await Promise.all([
          read(window, 'mobile-combined', false), read(window, 'wifi', false),
        ]);
        if (mobileDay.kind !== 'available' && mobileDay.kind !== 'empty' ||
            wifiDay.kind !== 'available' && wifiDay.kind !== 'empty') {
          setState({ status: 'error' }); return;
        }
        days.push({
          ...window,
          mobileBytes: mobileDay.kind === 'available' ? mobileDay.bytes : null,
          wifiBytes: wifiDay.kind === 'available' ? wifiDay.bytes : null,
          mobileEmpty: mobileDay.kind === 'empty',
          wifiEmpty: wifiDay.kind === 'empty',
        });
      }
      const confirmed = await androidUsageRepository.getAccess();
      if (confirmed !== 'granted') { setState({ status: statusFromAccess(confirmed) }); return; }
      const stale = [mobile, wifi].some((result) =>
        result.kind === 'available' && getUsageReadFreshness(result, Date.now(), MAX_READ_AGE_MS) === 'stale');
      const discontinuity = previousMobile.current !== null && hasCounterDiscontinuity(previousMobile.current, mobile);
      previousMobile.current = mobile;
      setState({
        status: stale || discontinuity ? 'stale' : 'available',
        mobile, wifi, days,
        staleReason: discontinuity ? 'counter-discontinuity' : stale ? 'age' : undefined,
      });
    } catch {
      if (request === operation.current) setState({ status: 'error' });
    } finally {
      if (request === operation.current) reading.current = false;
    }
  }

  return <DeviceUsageContext.Provider value={{ mode, setMode: selectMode, state, planState, savingPlan, savePlan, refresh }}>
    {children}
  </DeviceUsageContext.Provider>;
}

export function useDeviceUsage() {
  const value = useContext(DeviceUsageContext);
  if (!value) throw new Error('DeviceUsageProvider is missing');
  return value;
}
