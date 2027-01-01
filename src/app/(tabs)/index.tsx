import { Activity } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import { ProgressBar, Text, useTheme, type MD3Theme } from 'react-native-paper';

import { spacing } from '@/theme';
import { DemoUsagePlaceholder, useDemoUsage } from '@/features/usage/demo-usage-provider';
import { useDeviceUsage } from '@/features/usage/device-usage-provider';
import { formatBytes } from '@/features/usage/format-bytes';
import { getByteShare, remainingBytes } from '@/features/usage/byte-math';
import { UsageCard, UsageScreenLayout } from '@/features/usage/usage-screen-layout';
import { DeviceUsageScreen } from '@/features/usage/device-usage-screen';

export default function HomeScreen() {
  const { mode } = useDeviceUsage();
  return mode === 'device' ? <DeviceUsageScreen section="home" /> : <DemoHomeScreen />;
}

function DemoHomeScreen() {
  const usage = useDemoUsage();
  const { colors } = useTheme<MD3Theme>();
  if (usage.status !== 'ready') return <DemoUsagePlaceholder kind={usage.status} />;

  const { snapshot } = usage;
  const share = getByteShare(snapshot.usedBytes, snapshot.allowanceBytes);
  const remaining = remainingBytes(snapshot.usedBytes, snapshot.allowanceBytes);
  const peak = snapshot.dailyUsage.reduce((max, day) => day.bytes > max ? day.bytes : max, 0n);
  const mobile = snapshot.usedBytes * 57n / 100n;
  const wifi = snapshot.usedBytes - mobile;

  return (
    <UsageScreenLayout
      title="See your network clearly"
      source="Demo data · fictional"
      subtitle="A sample of the device usage experience"
      icon={Activity}>
      <UsageCard featured>
        <View style={styles.heroRow}>
          <View>
            <Text variant="labelLarge" style={{ color: colors.onSurfaceVariant }}>SAMPLE CYCLE</Text>
            <Text variant="displaySmall">{formatBytes(snapshot.usedBytes)}</Text>
            <Text variant="bodyMedium" style={{ color: colors.onSurfaceVariant }}>
              {snapshot.periodLabel}
            </Text>
          </View>
          <View style={[styles.demoMark, { backgroundColor: colors.onSurface }]}>
            <Text variant="labelLarge" style={{ color: colors.surface }}>DEMO</Text>
          </View>
        </View>
        <Text variant="bodyMedium">
          {formatBytes(remaining)} remaining of {formatBytes(snapshot.allowanceBytes)}
        </Text>
        {share && <ProgressBar progress={share.progress} color={colors.primary} />}
      </UsageCard>
      <View style={styles.tiles}>
        <UsageCard>
          <Text variant="labelLarge">MOBILE</Text>
          <Text variant="titleLarge">{formatBytes(mobile)}</Text>
          <Text variant="bodySmall">fictional split</Text>
        </UsageCard>
        <UsageCard>
          <Text variant="labelLarge">WI‑FI</Text>
          <Text variant="titleLarge">{formatBytes(wifi)}</Text>
          <Text variant="bodySmall">fictional split</Text>
        </UsageCard>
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
  tiles: { flexDirection: 'row', gap: spacing.md },
  day: { gap: spacing.xs },
  dayHeading: { flexDirection: 'row', justifyContent: 'space-between' },
});
