import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ProgressBar, Surface, Text, useTheme } from 'react-native-paper';

import { DemoUsagePlaceholder, useDemoUsage } from '@/features/usage/demo-usage-provider';
import { useDeviceUsage } from '@/features/usage/device-usage-provider';
import { DeviceUsageScreen } from '@/features/usage/device-usage-screen';
import { formatBytes } from '@/features/usage/format-bytes';
import { compareBytesDescending, getByteShare } from '@/features/usage/byte-math';
import type { MD3Theme } from 'react-native-paper';
import { shape, spacing } from '@/theme';

export default function AppsScreen() {
  const { mode } = useDeviceUsage();
  return mode === 'device' ? <DeviceUsageScreen section="apps" /> : <DemoAppsScreen />;
}

function DemoAppsScreen() {
  const theme = useTheme<MD3Theme>();
  const usage = useDemoUsage();

  if (usage.status !== 'ready') {
    return <DemoUsagePlaceholder kind={usage.status} />;
  }

  const rankedApps = [...usage.snapshot.apps].sort(
    (left, right) => compareBytesDescending(left.bytes, right.bytes) || left.id.localeCompare(right.id),
  );
  const intervalTotal = usage.snapshot.usedBytes;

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
              APP BREAKDOWN
            </Text>
            <View style={[styles.demoBadge, { backgroundColor: theme.colors.tertiaryContainer }]}>
              <Text variant="labelLarge" style={{ color: theme.colors.onTertiaryContainer }}>
                Demo data
              </Text>
            </View>
          </View>
          <Text variant="headlineLarge" style={{ color: theme.colors.onBackground }}>
            Apps by sample bytes
          </Text>
          <Text variant="bodyLarge" style={{ color: theme.colors.onSurfaceVariant }}>
            Fictional apps ranked from largest to smallest in this local fixture.
          </Text>
        </View>

        <View>
          <Text variant="titleLarge" style={{ color: theme.colors.onSurface }}>
            Sample interval total: {formatBytes(intervalTotal)}
          </Text>
          <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
            {usage.snapshot.periodLabel}
          </Text>
          <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
            App shares are rounded.
          </Text>
        </View>

        <View style={styles.list}>
          {rankedApps.map((app, index) => {
            const share = getByteShare(app.bytes, intervalTotal);
            return (
              <Surface
                elevation={1}
                key={app.id}
                style={[styles.appCard, { backgroundColor: theme.colors.surface }]}>
                <View style={styles.appHeading}>
                  <View
                    style={[styles.rankBadge, { backgroundColor: theme.colors.secondaryContainer }]}>
                    <Text variant="titleMedium" style={{ color: theme.colors.onSecondaryContainer }}>
                      {index + 1}
                    </Text>
                  </View>
                  <View style={styles.appIdentity}>
                    <Text variant="titleLarge" style={{ color: theme.colors.onSurface }}>
                      {app.label}
                    </Text>
                    <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
                      {formatBytes(app.bytes)} {share === null ? '' : `- ${share.label} of interval`}
                    </Text>
                  </View>
                </View>
                {share !== null && (
                  <View importantForAccessibility="no-hide-descendants">
                    <ProgressBar
                      progress={share.progress}
                      color={theme.colors.tertiary}
                      style={styles.progress}
                    />
                  </View>
                )}
              </Surface>
            );
          })}
        </View>

        <Surface
          elevation={0}
          style={[styles.noteCard, { backgroundColor: theme.colors.surfaceVariant }]}>
          <Text variant="titleLarge" style={{ color: theme.colors.onSurface }}>
            Local sample, not tracking
          </Text>
          <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
            These labels and totals are fictional demo data. No device queries or background
            collection are part of this shell.
          </Text>
        </Surface>

        <Text variant="bodySmall" style={[styles.footerNote, { color: theme.colors.onSurfaceVariant }]}>
          Demo data - ranking is deterministic.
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
  list: {
    gap: spacing.md,
  },
  appCard: {
    borderRadius: shape.large,
    gap: spacing.md,
    padding: spacing.lg,
  },
  appHeading: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
  },
  rankBadge: {
    alignItems: 'center',
    borderRadius: shape.large,
    height: spacing.xxl,
    justifyContent: 'center',
    width: spacing.xxl,
  },
  appIdentity: {
    flex: 1,
    gap: spacing.xs,
  },
  progress: {
    borderRadius: shape.small,
    height: spacing.sm,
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
