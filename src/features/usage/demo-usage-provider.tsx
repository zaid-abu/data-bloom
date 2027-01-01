import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text, useTheme } from 'react-native-paper';

import { demoUsageRepository } from './demo-repository';
import type { UsageSnapshot } from './types';
import type { MD3Theme } from 'react-native-paper';
import { spacing } from '@/theme';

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
  const theme = useTheme<MD3Theme>();
  const message =
    kind === 'loading' ? 'Loading fictional demo data...' : 'Demo data is currently unavailable.';

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safeArea, { backgroundColor: theme.colors.background }]}>
      <View style={styles.content}>
        <Text variant="labelLarge" style={{ color: theme.colors.primary }}>
          Demo data
        </Text>
        <Text
          accessibilityLiveRegion="polite"
          variant="bodyLarge"
          style={{ color: theme.colors.onSurfaceVariant }}>
          {message}
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  content: {
    gap: spacing.md,
    padding: spacing.lg,
  },
});
