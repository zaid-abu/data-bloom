import { Activity } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { ProgressBar, Text, useTheme, type MD3Theme } from 'react-native-paper';

import { spacing } from '@/theme';
import { DemoUsagePlaceholder, useDemoUsage } from '@/features/usage/demo-usage-provider';
import { useDeviceUsage } from '@/features/usage/device-usage-provider';
import { formatBytes } from '@/features/usage/format-bytes';
import { getByteShare, remainingBytes } from '@/features/usage/byte-math';
import { Transport, UsageCard, UsageChart, UsageScreenLayout } from '@/features/usage/usage-screen-layout';
import { DeviceUsageScreen } from '@/features/usage/device-usage-screen';

export default function HomeScreen() {
  const { mode } = useDeviceUsage();
  return mode === 'device' ? <DeviceUsageScreen section="home" /> : <DemoHomeScreen />;
}

function DemoHomeScreen() {
  const usage = useDemoUsage();
  const { colors } = useTheme<MD3Theme>();
  const [transport, setTransport] = useState<Transport>('mobile');
  const [range, setRange] = useState('7D');
  if (usage.status !== 'ready') return <DemoUsagePlaceholder kind={usage.status} />;

  const { snapshot } = usage;
  const mobile = snapshot.usedBytes * 57n / 100n;
  const wifi = snapshot.usedBytes - mobile;
  const selectedTotal = transport === 'mobile' ? mobile : wifi;
  const share = transport === 'mobile' ? getByteShare(mobile, snapshot.allowanceBytes) : null;
  const remaining = remainingBytes(mobile, snapshot.allowanceBytes);
  const peak = snapshot.dailyUsage.reduce((max, day) => day.bytes > max ? day.bytes : max, 0n);
  const selectedDaily = snapshot.dailyUsage.map((day) => {
    const bytes = transport === 'mobile' ? day.bytes * 57n / 100n : day.bytes - day.bytes * 57n / 100n;
    return { ...day, bytes };
  });
  const today = selectedDaily[selectedDaily.length - 1]?.bytes ?? 0n;

  return (
    <UsageScreenLayout
      title="See your network clearly"
      source="Demo data · fictional"
      subtitle="A sample of the device usage experience"
      icon={Activity}
      transport={transport}
      onTransportChange={setTransport}>
      <UsageCard featured>
        <View style={styles.heroRow}>
          <View>
            <Text variant="labelLarge" style={{ color: colors.onSurfaceVariant }}>
              {transport === 'mobile' ? 'CELLULAR DATA · SAMPLE' : 'WI‑FI DATA · SAMPLE'}
            </Text>
            <Text variant="displaySmall">{formatBytes(today)}</Text>
            <Text variant="bodyMedium" style={{ color: colors.onSurfaceVariant }}>
              {transport === 'mobile' ? 'Today’s fictional usage' : 'Today’s fictional usage'}
            </Text>
          </View>
          <View style={[styles.demoMark, { backgroundColor: colors.primaryContainer }]}>
            <Text variant="labelLarge" style={{ color: colors.primary }}>DEMO</Text>
          </View>
        </View>
        {share ? (
          <>
            <Text variant="bodyMedium">
              {formatBytes(remaining)} remaining of {formatBytes(snapshot.allowanceBytes)} allowance
            </Text>
            <ProgressBar progress={share.progress} color={colors.primary} />
          </>
        ) : (
          <Text variant="bodyMedium" style={{ color: colors.onSurfaceVariant }}>
            Wi‑Fi is shown separately and is not counted against the local mobile allowance.
          </Text>
        )}
      </UsageCard>
      <UsageCard>
        <View style={styles.sectionHeading}>
          <Text accessibilityRole="header" variant="titleLarge">Daily usage pattern</Text>
          <Text variant="labelLarge" style={{ color: colors.primary }}>{range}</Text>
        </View>
        <UsageChart
          accessibilityLabel="Fictional daily usage chart"
          color={transport === 'mobile' ? colors.primary : colors.secondary}
          labels={selectedDaily.map((day) => day.label)}
          valueLabels={selectedDaily.map((day) => formatBytes(day.bytes))}
          values={selectedDaily.map((day) => Number(day.bytes / 100_000_000n))}
        />
      </UsageCard>
      <View style={styles.range}>
        {['TODAY', '7D', '30D', '90D'].map((item) => (
          <Pressable
            key={item}
            accessibilityRole="button"
            accessibilityState={{ selected: range === item }}
            onPress={() => setRange(item)}
            style={[styles.rangeButton, range === item && { backgroundColor: colors.primary }]}>
            <Text variant="labelSmall" style={{ color: range === item ? colors.onPrimary : colors.onSurfaceVariant }}>{item}</Text>
          </Pressable>
        ))}
      </View>
      <View style={styles.sectionHeading}>
        <Text accessibilityRole="header" variant="titleLarge">At a glance</Text>
        <Text variant="labelSmall" style={{ color: colors.onSurfaceVariant }}>FICTIONAL SAMPLE</Text>
      </View>
      <View style={styles.tiles}>
        <UsageCard>
          <Text variant="labelSmall" style={{ color: colors.onSurfaceVariant }}>USED THIS CYCLE</Text>
          <Text variant="titleLarge">{formatBytes(selectedTotal)}</Text>
          <Text variant="bodySmall" style={{ color: colors.primary }}>Deterministic fixture</Text>
        </UsageCard>
        <UsageCard>
          <Text variant="labelSmall" style={{ color: colors.onSurfaceVariant }}>DAILY AVERAGE</Text>
          <Text variant="titleLarge">{formatBytes(selectedTotal / BigInt(snapshot.dailyUsage.length))}</Text>
          <Text variant="bodySmall" style={{ color: colors.secondary }}>No live measurement</Text>
        </UsageCard>
      </View>
      <View style={styles.sectionHeading}>
        <Text accessibilityRole="header" variant="titleLarge">Top sample apps</Text>
        <Text variant="labelSmall" style={{ color: colors.onSurfaceVariant }}>{snapshot.apps.length} APPS</Text>
      </View>
      <View style={styles.tiles}>
        {snapshot.apps.slice(0, 2).map((app) => {
          const appBytes = transport === 'mobile' ? app.bytes * 57n / 100n : app.bytes * 43n / 100n;
          return <UsageCard key={app.id}>
            <Text variant="labelLarge" numberOfLines={1}>{app.label}</Text>
            <Text variant="titleLarge">{formatBytes(appBytes)}</Text>
            <Text variant="bodySmall" style={{ color: colors.onSurfaceVariant }}>Fictional split</Text>
          </UsageCard>;
        })}
      </View>
      <UsageCard>
        <Text accessibilityRole="header" variant="titleLarge">Recent sample days</Text>
        <Text variant="bodyMedium" style={{ color: colors.onSurfaceVariant }}>
          These values are deterministic and are not readings from your device.
        </Text>
        {snapshot.dailyUsage.map((day) => {
          const ratio = getByteShare(day.bytes, peak);
          return (
            <View key={day.id} style={styles.day}>
              <View style={styles.dayHeading}>
                <Text variant="bodyMedium">{day.label}</Text>
                <Text variant="bodyMedium">{formatBytes(day.bytes)}</Text>
              </View>
              {ratio && <ProgressBar progress={ratio.progress} color={colors.tertiary} />}
            </View>
          );
        })}
      </UsageCard>
    </UsageScreenLayout>
  );
}

const styles = StyleSheet.create({
  heroRow: { alignItems: 'flex-start', flexDirection: 'row', justifyContent: 'space-between' },
  demoMark: { borderRadius: 14, paddingHorizontal: spacing.sm, paddingVertical: spacing.xs },
  tiles: { flexDirection: 'row', gap: spacing.sm },
  day: { gap: spacing.xs },
  dayHeading: { flexDirection: 'row', justifyContent: 'space-between' },
  sectionHeading: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' },
  range: { flexDirection: 'row', gap: spacing.xs, padding: spacing.xs, borderRadius: 14 },
  rangeButton: { alignItems: 'center', borderRadius: 10, flex: 1, minHeight: 40, justifyContent: 'center' },
});
