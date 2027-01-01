import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react-native';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Surface, Text, useTheme, type MD3Theme } from 'react-native-paper';

import { shape, spacing } from '@/theme';

export function UsageScreenLayout({ title, source, icon: Icon, children }: {
  title: string;
  source: string;
  icon: LucideIcon;
  children: ReactNode;
}) {
  const { colors } = useTheme<MD3Theme>();
  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <View
              importantForAccessibility="no-hide-descendants"
              style={[styles.headerIcon, { backgroundColor: colors.primaryContainer }]}>
              <Icon size={spacing.lg} color={colors.onPrimaryContainer} />
            </View>
            <Text
              variant="labelLarge"
              style={[styles.source, { color: colors.onSecondaryContainer, backgroundColor: colors.secondaryContainer }]}>
              {source}
            </Text>
          </View>
          <Text accessibilityRole="header" variant="headlineLarge">{title}</Text>
        </View>
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

export function UsageCard({ children, featured = false }: { children: ReactNode; featured?: boolean }) {
  const { colors } = useTheme<MD3Theme>();
  return (
    <Surface
      elevation={featured ? 0 : 1}
      style={[styles.card, { backgroundColor: featured ? colors.primaryContainer : colors.surface }]}>
      {children}
    </Surface>
  );
}

export const usageScreenStyles = StyleSheet.create({
  action: { minHeight: spacing.xxl, justifyContent: 'center' },
  actionLabel: { flexShrink: 1, textAlign: 'center' },
});

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { gap: spacing.lg, padding: spacing.lg, paddingBottom: spacing.xl },
  header: { gap: spacing.sm },
  headerTop: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.md },
  headerIcon: {
    width: spacing.xxl,
    height: spacing.xxl,
    borderRadius: shape.medium,
    alignItems: 'center',
    justifyContent: 'center',
  },
  source: {
    flexShrink: 1,
    borderRadius: shape.medium,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  card: { gap: spacing.md, padding: spacing.lg, borderRadius: shape.large },
});
