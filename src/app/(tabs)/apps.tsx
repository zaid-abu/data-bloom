import { Grid2X2 } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { ProgressBar, Text, TextInput, useTheme, type MD3Theme } from 'react-native-paper';

import { spacing } from '@/theme';
import { compareBytesDescending, getByteShare } from '@/features/usage/byte-math';
import { DemoUsagePlaceholder, useDemoUsage } from '@/features/usage/demo-usage-provider';
import { useDeviceUsage } from '@/features/usage/device-usage-provider';
import { formatBytes } from '@/features/usage/format-bytes';
import { DeviceUsageScreen } from '@/features/usage/device-usage-screen';
import { Transport, UsageCard, UsageScreenLayout } from '@/features/usage/usage-screen-layout';

export default function AppsScreen() {
  const { mode } = useDeviceUsage();
  return mode === 'device' ? <DeviceUsageScreen section="apps" /> : <DemoAppsScreen />;
}

function DemoAppsScreen() {
  const usage = useDemoUsage();
  const { colors } = useTheme<MD3Theme>();
  const [transport, setTransport] = useState<Transport>('mobile');
  const [query, setQuery] = useState('');
  if (usage.status !== 'ready') return <DemoUsagePlaceholder kind={usage.status} />;

  const { snapshot } = usage;
  const apps = [...snapshot.apps].sort(
    (left, right) => compareBytesDescending(left.bytes, right.bytes) || left.id.localeCompare(right.id),
  );
  const sourceTotal = transport === 'mobile' ? snapshot.usedBytes * 57n / 100n : snapshot.usedBytes * 43n / 100n;
  const filteredApps = apps.filter((app) => app.label.toLowerCase().includes(query.toLowerCase()));

  return (
    <UsageScreenLayout
      title="Your sample apps"
      source="Demo data · fictional"
      subtitle="A ranked view of the sample interval"
      icon={Grid2X2}
      transport={transport}
      onTransportChange={setTransport}>
      <UsageCard featured>
        <Text variant="labelLarge">SAMPLE APP USAGE</Text>
        <Text variant="displaySmall">{formatBytes(sourceTotal)}</Text>
        <Text variant="bodyMedium" style={{ color: colors.onSurfaceVariant }}>
          {transport === 'mobile' ? 'Fictional mobile split' : 'Fictional Wi‑Fi split'} · never device data.
        </Text>
      </UsageCard>
      <TextInput
        accessibilityLabel="Search sample apps"
        mode="outlined"
        dense
        placeholder="Search sample apps…"
        value={query}
        onChangeText={setQuery}
        right={query === '' ? undefined : <TextInput.Icon icon="close" onPress={() => setQuery('')} />}
      />
      <UsageCard>
        <View style={styles.heading}>
          <Text accessibilityRole="header" variant="titleLarge">Top sample usage</Text>
          <Text variant="labelSmall" style={{ color: colors.onSurfaceVariant }}>{filteredApps.length} APPS</Text>
        </View>
        {filteredApps.map((app, index) => {
          const bytes = transport === 'mobile' ? app.bytes * 57n / 100n : app.bytes * 43n / 100n;
          const share = getByteShare(bytes, sourceTotal);
          return (
            <View key={app.id} style={styles.app}>
              <View style={[styles.rank, { backgroundColor: colors.surfaceVariant }]}>
                <Text variant="titleMedium">{index + 1}</Text>
              </View>
              <View style={styles.identity}>
                <Text variant="titleMedium">{app.label}</Text>
                <Text variant="bodySmall" style={{ color: colors.onSurfaceVariant }}>
                  {formatBytes(bytes)} · {share?.label ?? '—'} of interval
                </Text>
                {share && <ProgressBar progress={share.progress} color={colors.tertiary} />}
              </View>
            </View>
          );
        })}
      </UsageCard>
    </UsageScreenLayout>
  );
}

const styles = StyleSheet.create({
  app: { alignItems: 'center', flexDirection: 'row', gap: spacing.md },
  rank: { alignItems: 'center', borderRadius: 14, height: 40, justifyContent: 'center', width: 40 },
  identity: { flex: 1, gap: spacing.xs },
  heading: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' },
});
