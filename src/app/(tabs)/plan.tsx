import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Divider, Surface, Text, useTheme } from 'react-native-paper';

import { DemoUsagePlaceholder, useDemoUsage } from '@/features/usage/demo-usage-provider';
import { formatBytes } from '@/features/usage/format-bytes';
import { getCivilCycleBounds } from '@/features/usage/civil-cycle';
import type { CivilDate } from '@/features/usage/civil-cycle';
import type { MD3Theme } from 'react-native-paper';
import { shape, spacing } from '@/theme';

const monthNames = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

function formatCivilDate(date: CivilDate): string {
  return `${monthNames[date.month - 1]} ${date.day}, ${date.year}`;
}

export default function PlanScreen() {
  const theme = useTheme<MD3Theme>();
  const usage = useDemoUsage();

  if (usage.status !== 'ready') {
    return <DemoUsagePlaceholder kind={usage.status} />;
  }

  const snapshot = usage.snapshot;
  const cycle = getCivilCycleBounds(snapshot.sampleAsOfDate, snapshot.resetDay);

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
              PLAN PREVIEW
            </Text>
            <View style={[styles.demoBadge, { backgroundColor: theme.colors.tertiaryContainer }]}>
              <Text variant="labelLarge" style={{ color: theme.colors.onTertiaryContainer }}>
                Demo data
              </Text>
            </View>
          </View>
          <Text variant="headlineLarge" style={{ color: theme.colors.onBackground }}>
            Your sample plan
          </Text>
          <Text variant="bodyLarge" style={{ color: theme.colors.onSurfaceVariant }}>
            A read-only example of the limit and reset details a future plan could show.
          </Text>
        </View>

        <Surface
          elevation={1}
          style={[styles.planCard, { backgroundColor: theme.colors.primaryContainer }]}>
          <Text variant="labelLarge" style={{ color: theme.colors.onPrimaryContainer }}>
            EXAMPLE MONTHLY LIMIT
          </Text>
          <Text variant="displaySmall" style={{ color: theme.colors.onPrimaryContainer }}>
            {formatBytes(snapshot.allowanceBytes)}
          </Text>
          <Divider style={[styles.divider, { backgroundColor: theme.colors.onPrimaryContainer }]} />
          <Text variant="labelLarge" style={{ color: theme.colors.onPrimaryContainer }}>
            RESET DAY
          </Text>
          <Text variant="titleLarge" style={{ color: theme.colors.onPrimaryContainer }}>
            Day {snapshot.resetDay} of each month
          </Text>
        </Surface>

        <Surface
          elevation={0}
          style={[styles.noteCard, { backgroundColor: theme.colors.surfaceVariant }]}>
          <Text variant="titleLarge" style={{ color: theme.colors.onSurface }}>
            Example billing cycle
          </Text>
          <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
            Starts {formatCivilDate(cycle.start)}.
          </Text>
          <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
            Ends before {formatCivilDate(cycle.endExclusive)}.
          </Text>
          <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
            If a month is shorter than the reset day, this example uses its last day.
          </Text>
          <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
            Fictional sample only - not carrier or device settings.
          </Text>
        </Surface>

        <Surface
          elevation={0}
          style={[styles.noteCard, { backgroundColor: theme.colors.surfaceVariant }]}>
          <Text variant="titleLarge" style={{ color: theme.colors.onSurface }}>
            Plans are read-only
          </Text>
          <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
            Editable plans are forthcoming. This demo screen does not change your limit or reset
            day.
          </Text>
        </Surface>

        <Text variant="bodySmall" style={[styles.footerNote, { color: theme.colors.onSurfaceVariant }]}>
          Demo data - fictional plan values only; no settings are editable.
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
  planCard: {
    borderRadius: shape.extraLarge,
    gap: spacing.sm,
    padding: spacing.lg,
  },
  divider: {
    marginVertical: spacing.md,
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
