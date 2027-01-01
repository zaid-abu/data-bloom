import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { Activity } from 'lucide-react-native';
import { Text } from 'react-native-paper';

import { demoUsageRepository } from './demo-repository';
import type { UsageSnapshot } from './types';
import { UsageCard, UsageScreenLayout } from './usage-screen-layout';

type DemoUsageState =
  | { status: 'loading' }
  | { status: 'ready'; snapshot: UsageSnapshot }
  | { status: 'unavailable' };

const DemoUsageContext = createContext<DemoUsageState | null>(null);

export function DemoUsageProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DemoUsageState>({ status: 'loading' });

  useEffect(() => {
    let active = true;

    demoUsageRepository
      .getSnapshot()
      .then((snapshot) => {
        if (!active) {
          return;
        }
        setState(snapshot.source === 'demo' ? { status: 'ready', snapshot } : { status: 'unavailable' });
      })
      .catch(() => {
        if (active) {
          setState({ status: 'unavailable' });
        }
      });

    return () => {
      active = false;
    };
  }, []);

  return <DemoUsageContext.Provider value={state}>{children}</DemoUsageContext.Provider>;
}

export function useDemoUsage(): DemoUsageState {
  const state = useContext(DemoUsageContext);
  if (state === null) {
    throw new Error('useDemoUsage must be used within DemoUsageProvider');
  }
  return state;
}

export function DemoUsagePlaceholder({ kind }: { kind: 'loading' | 'unavailable' }) {
  const message =
    kind === 'loading' ? 'Loading the fictional preview…' : 'The fictional preview is unavailable.';

  return (
    <UsageScreenLayout
      title="Demo preview"
      source="Demo data · fictional"
      subtitle="This mode never represents device measurements."
      icon={Activity}>
      <UsageCard featured>
        <Text accessibilityLiveRegion="polite" variant="bodyLarge">{message}</Text>
        <Text variant="bodyMedium">
          Device mode is the default. Switch modes from Plan & settings when the native reader is available.
        </Text>
      </UsageCard>
    </UsageScreenLayout>
  );
}
