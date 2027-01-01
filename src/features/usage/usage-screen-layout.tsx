import { Bell, Search, Sparkles } from 'lucide-react-native';
import type { ComponentType, ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Surface, Text, useTheme, type MD3Theme } from 'react-native-paper';

import { shape, spacing } from '@/theme';

type Icon = ComponentType<{ size?: number; color?: string }>;

export function UsageScreenLayout({
  title,
  source,
  icon: _Icon,
  subtitle,
  children,
}: {
  title: string;
  source: string;
  icon: Icon;
  subtitle?: string;
  children: ReactNode;
}) {
  const { colors } = useTheme<MD3Theme>();

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={[styles.screen, { backgroundColor: colors.background }]}>
      <View pointerEvents="none" style={styles.art}>
        <View style={[styles.artRing, { borderColor: colors.tertiary }]} />
        <View style={[styles.artDot, { backgroundColor: colors.primaryContainer }]} />
      </View>
      <View style={styles.topBar}>
        <View style={[styles.avatar, { backgroundColor: colors.onSurface }]}>
          <Text variant="titleMedium" style={{ color: colors.surface }}>D</Text>
        </View>
        <View style={styles.identity}>
          <Text variant="titleMedium" style={{ color: colors.onSurface }}>DataBloom</Text>
          <Text variant="bodySmall" style={{ color: colors.onSurfaceVariant }}>{source}</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Notifications"
          style={[styles.iconButton, { backgroundColor: colors.surface }]}>
          <Bell size={spacing.lg} color={colors.onSurface} />
        </Pressable>
      </View>
      <View style={styles.header}>
        <Text accessibilityRole="header" variant="displaySmall" style={styles.title}>
          {title}
        </Text>
        {subtitle && <Text variant="bodyLarge" style={{ color: colors.onSurfaceVariant }}>{subtitle}</Text>}
      </View>
      <View style={[styles.search, { backgroundColor: colors.surface }]}>
        <Search size={20} color={colors.onSurfaceVariant} />
        <Text variant="bodyLarge" style={{ color: colors.onSurfaceVariant, flex: 1 }}>
          Search usage by app or network…
        </Text>
        <View style={[styles.spark, { backgroundColor: colors.onSurface }]}>
          <Sparkles size={16} color={colors.surface} />
        </View>
      </View>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

export function UsageCard({ children, featured = false }: { children: ReactNode; featured?: boolean }) {
  const { colors } = useTheme<MD3Theme>();
  return (
    <Surface
      elevation={0}
      style={[
        styles.card,
        {
          backgroundColor: featured ? colors.surfaceVariant : colors.surface,
          borderColor: colors.outlineVariant,
        },
      ]}>
      {children}
    </Surface>
  );
}

export const usageScreenStyles = StyleSheet.create({
  action: { minHeight: 48, justifyContent: 'center', borderRadius: 24 },
  actionLabel: { flexShrink: 1, textAlign: 'center' },
});

const styles = StyleSheet.create({
  screen: { flex: 1 },
  topBar: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
  },
  avatar: {
    alignItems: 'center',
    borderRadius: 22,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  identity: { flex: 1, gap: 1 },
  iconButton: {
    alignItems: 'center',
    borderRadius: 24,
    elevation: 0,
    height: 46,
    justifyContent: 'center',
    width: 46,
  },
  header: {
    gap: spacing.xs,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
  },
  title: {
    fontSize: 42,
    fontWeight: '700',
    letterSpacing: -1.7,
    lineHeight: 46,
  },
  search: {
    alignItems: 'center',
    borderRadius: 28,
    flexDirection: 'row',
    gap: spacing.sm,
    marginHorizontal: spacing.lg,
    marginTop: spacing.lg,
    minHeight: 54,
    paddingLeft: spacing.md,
    paddingRight: spacing.xs,
  },
  spark: {
    alignItems: 'center',
    borderRadius: 22,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  content: {
    gap: spacing.md,
    padding: spacing.lg,
    paddingBottom: spacing.xl,
  },
  card: {
    borderRadius: shape.medium,
    borderWidth: StyleSheet.hairlineWidth,
    gap: spacing.md,
    padding: spacing.lg,
  },
  art: {
    height: 0,
    position: 'absolute',
    right: 0,
    top: 108,
    width: 130,
  },
  artRing: {
    borderRadius: 42,
    borderWidth: 8,
    height: 78,
    opacity: 0.22,
    position: 'absolute',
    right: -24,
    transform: [{ rotate: '25deg' }],
    width: 120,
  },
  artDot: {
    borderRadius: 24,
    height: 42,
    opacity: 0.6,
    position: 'absolute',
    right: 26,
    top: 36,
    transform: [{ rotate: '-18deg' }],
    width: 42,
  },
});
