import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ProgressBar, Surface, Text, useTheme } from 'react-native-paper';

import { DemoUsagePlaceholder, useDemoUsage } from '@/features/usage/demo-usage-provider';
import { formatBytes } from '@/features/usage/format-bytes';
import type { MD3Theme } from 'react-native-paper';
import { shape, spacing } from '@/theme';

export default function HomeScreen() {
  const theme = useTheme<MD3Theme>();
  const usage = useDemoUsage();

  if (usage.status !== 'ready') {
    return <DemoUsagePlaceholder kind={usage.status} />;
  }

  const snapshot = usage.snapshot;
  const remainingBytes = snapshot.allowanceBytes - snapshot.usedBytes;
  const progress = snapshot.usedBytes / snapshot.allowanceBytes;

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
            CURRENT PERIOD
          </Text>
          <Text variant="displaySmall" style={{ color: theme.colors.onPrimaryContainer }}>
            {formatBytes(snapshot.usedBytes)}
          </Text>
          <Text variant="bodyMedium" style={{ color: theme.colors.onPrimaryContainer }}>
            of {formatBytes(snapshot.allowanceBytes)} allowance
          </Text>
          <ProgressBar
            progress={progress}
            color={theme.colors.primary}
            style={styles.progress}
          />
          <View style={styles.metricsRow}>
            <View style={styles.metric}>
              <Text variant="labelLarge" style={{ color: theme.colors.onPrimaryContainer }}>
                REMAINING
              </Text>
              <Text variant="titleLarge" style={{ color: theme.colors.onPrimaryContainer }}>
                {formatBytes(remainingBytes)}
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
