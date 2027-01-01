import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ProgressBar, Surface, Text, useTheme } from 'react-native-paper';

import { DemoUsagePlaceholder, useDemoUsage } from '@/features/usage/demo-usage-provider';
import { useDeviceUsage } from '@/features/usage/device-usage-provider';
import { DeviceUsageScreen } from '@/features/usage/device-usage-screen';
import { formatBytes } from '@/features/usage/format-bytes';
import { getByteShare, remainingBytes } from '@/features/usage/byte-math';
import type { MD3Theme } from 'react-native-paper';
import { shape, spacing } from '@/theme';

export default function HomeScreen() {
  const { mode } = useDeviceUsage();
  return mode === 'device' ? <DeviceUsageScreen section="home" /> : <DemoHomeScreen />;
}

function DemoHomeScreen() {
  const theme = useTheme<MD3Theme>();
  const usage = useDemoUsage();

  if (usage.status !== 'ready') {
    return <DemoUsagePlaceholder kind={usage.status} />;
  }

  const snapshot = usage.snapshot;
  const remaining = remainingBytes(snapshot.usedBytes, snapshot.allowanceBytes);
  const share = getByteShare(snapshot.usedBytes, snapshot.allowanceBytes);
  const peakBytes = snapshot.dailyUsage.reduce(
    (peak, day) => (day.bytes > peak ? day.bytes : peak),
    0n,
  );

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safeArea, { backgroundColor: theme.colors.background }]}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={styles.eyebrowRow}>
            <Text variant="labelLarge" style={{ color: theme.colors.primary }}>
              DATABLOOM
            </Text>
            <View style={[styles.demoBadge, { backgroundColor: theme.colors.tertiaryContainer }]}>
              <Text variant="labelLarge" style={{ color: theme.colors.onTertiaryContainer }}>
                Demo data
              </Text>
            </View>
          </View>
          <Text variant="headlineLarge" style={{ color: theme.colors.onBackground }}>
            Your sample usage
          </Text>
          <Text variant="bodyLarge" style={{ color: theme.colors.onSurfaceVariant }}>
            A calm overview built from a small, local fictional fixture.
          </Text>
        </View>

        <Surface
          elevation={1}
          style={[styles.summaryCard, { backgroundColor: theme.colors.primaryContainer }]}>
          <Text variant="labelLarge" style={{ color: theme.colors.onPrimaryContainer }}>
            SAMPLE PERIOD
          </Text>
          <Text variant="bodyMedium" style={{ color: theme.colors.onPrimaryContainer }}>
            {snapshot.periodLabel}
          </Text>
          <Text variant="displaySmall" style={{ color: theme.colors.onPrimaryContainer }}>
            {formatBytes(snapshot.usedBytes)}
          </Text>
          <Text variant="bodyMedium" style={{ color: theme.colors.onPrimaryContainer }}>
            {snapshot.usedBytes.toString()} bytes
          </Text>
          <Text variant="bodyMedium" style={{ color: theme.colors.onPrimaryContainer }}>
            of {formatBytes(snapshot.allowanceBytes)} allowance
          </Text>
          {share !== null && (
            <ProgressBar
              progress={share.progress}
              color={theme.colors.primary}
              style={styles.progress}
            />
          )}
          <View style={styles.metricsRow}>
            <View style={styles.metric}>
              <Text variant="labelLarge" style={{ color: theme.colors.onPrimaryContainer }}>
                REMAINING
              </Text>
              <Text variant="titleLarge" style={{ color: theme.colors.onPrimaryContainer }}>
                {formatBytes(remaining)}
              </Text>
            </View>
            <View style={styles.metric}>
              <Text variant="labelLarge" style={{ color: theme.colors.onPrimaryContainer }}>
                RESET
              </Text>
              <Text variant="titleLarge" style={{ color: theme.colors.onPrimaryContainer }}>
                Day {snapshot.resetDay}
              </Text>
            </View>
          </View>
        </Surface>

        <Surface
          elevation={1}
          style={[styles.trendCard, { backgroundColor: theme.colors.surface }]}>
          <Text variant="titleLarge" style={{ color: theme.colors.onSurface }}>
            Sample daily trend
          </Text>
          <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
            Daily values for {snapshot.periodLabel}; period total {formatBytes(snapshot.usedBytes)}.
          </Text>
          {snapshot.dailyUsage.map((day) => {
            const dayShare = getByteShare(day.bytes, peakBytes);
            return (
              <View key={day.id} style={styles.dayRow}>
                <View style={styles.dayText}>
                  <Text variant="bodyMedium" style={{ color: theme.colors.onSurface }}>
                    {day.label}
                  </Text>
                  <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
                    {formatBytes(day.bytes)}
                  </Text>
                </View>
                {dayShare !== null && (
                  <View
                    importantForAccessibility="no-hide-descendants"
                    style={[styles.dayBar, { backgroundColor: theme.colors.surfaceVariant }]}>
                    <View
                      style={[
                        styles.dayBarFill,
                        {
                          backgroundColor: theme.colors.tertiary,
                          width: `${dayShare.progress * 100}%`,
                        },
                      ]}
                    />
                  </View>
                )}
              </View>
            );
          })}
          <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
            Each bar compares one day with the highest-usage day in this sample period.
          </Text>
        </Surface>

        <Surface
          elevation={0}
          style={[styles.noteCard, { backgroundColor: theme.colors.surfaceVariant }]}>
          <Text variant="titleLarge" style={{ color: theme.colors.onSurface }}>
            A focused starting point
          </Text>
          <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
            This shell uses deterministic demo values only. It does not track device usage, save
            data, or connect to an account.
          </Text>
        </Surface>

        <Text variant="bodySmall" style={[styles.footerNote, { color: theme.colors.onSurfaceVariant }]}>
          Demo data - local fictional values only.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  content: {
    gap: spacing.lg,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  header: {
    gap: spacing.sm,
  },
  eyebrowRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
    justifyContent: 'space-between',
  },
  demoBadge: {
    borderRadius: shape.large,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  summaryCard: {
    borderRadius: shape.extraLarge,
    gap: spacing.sm,
    padding: spacing.lg,
  },
  progress: {
    borderRadius: shape.small,
    height: spacing.sm,
    marginTop: spacing.sm,
  },
  metricsRow: {
    flexDirection: 'row',
    gap: spacing.lg,
    marginTop: spacing.sm,
  },
  trendCard: {
    borderRadius: shape.large,
    gap: spacing.md,
    padding: spacing.lg,
  },
  dayRow: {
    alignSelf: 'stretch',
    flexDirection: 'column',
    gap: spacing.xs,
  },
  dayText: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    justifyContent: 'space-between',
  },
  dayBar: {
    borderRadius: shape.small,
    height: spacing.sm,
    overflow: 'hidden',
  },
  dayBarFill: {
    borderRadius: shape.small,
    height: '100%',
  },
  metric: {
    flex: 1,
    gap: spacing.xs,
  },
  noteCard: {
    borderRadius: shape.large,
    gap: spacing.sm,
    padding: spacing.lg,
  },
  footerNote: {
    paddingHorizontal: spacing.xs,
  },
});
