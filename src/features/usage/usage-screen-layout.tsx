import { RefreshCw, Search, Sparkles } from 'lucide-react-native';
import type { ComponentType, ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Surface, Text, useTheme, type MD3Theme } from 'react-native-paper';
import Svg, { Circle, Defs, LinearGradient, Line, Path, Stop } from 'react-native-svg';

import { shape, spacing } from '@/theme';

type Icon = ComponentType<{ size?: number; color?: string }>;
export type Transport = 'mobile' | 'wifi';

export function UsageScreenLayout({
  title,
  source,
  icon: _Icon,
  subtitle,
  transport,
  onTransportChange,
  onRefresh,
  refreshing = false,
  children,
}: {
  title: string;
  source: string;
  icon: Icon;
  subtitle?: string;
  transport?: Transport;
  onTransportChange?: (transport: Transport) => void;
  onRefresh?: () => void;
  refreshing?: boolean;
  children: ReactNode;
}) {
  const { colors } = useTheme<MD3Theme>();

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={[styles.screen, { backgroundColor: colors.background }]}>
      <View style={styles.topBar}>
        <View style={[styles.brandMark, { backgroundColor: colors.primary }]}>
          <Text variant="titleMedium" style={{ color: colors.onPrimary }}>↗</Text>
        </View>
        <View style={styles.identity}>
          <Text variant="titleMedium" style={styles.brandName}>DataBloom</Text>
          <Text variant="bodySmall" style={{ color: colors.onSurfaceVariant }}>{source}</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={onRefresh ? 'Refresh usage data' : 'Data source information'}
          accessibilityState={{ busy: refreshing }}
          disabled={!onRefresh || refreshing}
          onPress={onRefresh}
          style={[styles.iconButton, { backgroundColor: colors.surface, borderColor: colors.outlineVariant }]}>
          <RefreshCw size={spacing.lg} color={colors.onSurface} />
        </Pressable>
      </View>
      <View style={styles.header}>
        <Text accessibilityRole="header" variant="displaySmall" style={[styles.title, { color: colors.onSurface }]}>
          {title}
        </Text>
        {subtitle && <Text variant="bodyLarge" style={{ color: colors.onSurfaceVariant }}>{subtitle}</Text>}
      </View>
      {transport && onTransportChange && (
        <TransportSwitch value={transport} onChange={onTransportChange} />
      )}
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

export function TransportSwitch({
  value,
  onChange,
}: {
  value: Transport;
  onChange: (transport: Transport) => void;
}) {
  const { colors } = useTheme<MD3Theme>();
  return (
    <View
      accessibilityRole="tablist"
      accessibilityLabel="Usage source"
      style={[styles.transportSwitch, { backgroundColor: colors.surfaceVariant, borderColor: colors.outlineVariant }]}>
      {(['mobile', 'wifi'] as const).map((item) => {
        const selected = item === value;
        const label = item === 'mobile' ? 'Mobile data' : 'Wi‑Fi';
        const detail = item === 'mobile' ? 'Combined cellular' : 'Local networks';
        return (
          <Pressable
            key={item}
            accessibilityRole="tab"
            accessibilityLabel={`${label}, ${detail}`}
            accessibilityState={{ selected }}
            onPress={() => onChange(item)}
            style={[
              styles.transportOption,
              selected && { backgroundColor: colors.surface, borderColor: colors.outlineVariant },
            ]}>
            <View style={[styles.transportDot, { backgroundColor: item === 'mobile' ? colors.primary : colors.secondary }]} />
            <View style={styles.transportCopy}>
              <Text variant="labelLarge" numberOfLines={1}>{label}</Text>
              <Text variant="labelSmall" numberOfLines={1} style={{ color: colors.onSurfaceVariant }}>{detail}</Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

export function UsageChart({
  values,
  labels,
  valueLabels,
  color,
  accessibilityLabel,
}: {
  values: number[];
  labels: string[];
  valueLabels?: string[];
  color?: string;
  accessibilityLabel: string;
}) {
  const { colors } = useTheme<MD3Theme>();
  const stroke = color ?? colors.primary;
  const width = 360;
  const height = 126;
  const top = 12;
  const bottom = 106;
  const max = Math.max(...values, 1);
  const points = values.map((value, index) => {
    const x = values.length === 1 ? width : (index / (values.length - 1)) * width;
    const y = bottom - (value / max) * (bottom - top);
    return [x, y] as const;
  });
  const linePath = points.map(([x, y], index) => `${index === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
  const areaPath = `${linePath} L${width} ${height} L0 ${height} Z`;
  const summary = labels.map((label, index) => `${label}: ${valueLabels?.[index] ?? values[index]}`).join(', ');

  return (
    <View>
      <Svg
        accessible
        accessibilityLabel={`${accessibilityLabel}. ${summary}`}
        height={142}
        viewBox={`0 0 ${width} ${height}`}
        width="100%">
        <Defs>
          <LinearGradient id="usageArea" x1="0" x2="0" y1="0" y2="1">
            <Stop offset="0" stopColor={stroke} stopOpacity="0.28" />
            <Stop offset="1" stopColor={stroke} stopOpacity="0" />
          </LinearGradient>
        </Defs>
        {[22, 60, 98].map((y) => (
          <Line key={y} stroke={colors.outlineVariant} strokeDasharray="2 5" strokeWidth="1" x1="0" x2={width} y1={y} y2={y} />
        ))}
        <Path d={areaPath} fill="url(#usageArea)" />
        <Path d={linePath} fill="none" stroke={stroke} strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" />
        {points.length > 0 && <Circle cx={points[points.length - 1][0]} cy={points[points.length - 1][1]} fill={stroke} r="5" stroke={colors.surface} strokeWidth="3" />}
      </Svg>
      <View style={styles.chartAxis}>
        {labels.map((label) => <Text key={label} variant="labelSmall" style={{ color: colors.onSurfaceVariant }}>{label}</Text>)}
      </View>
      <Text variant="bodySmall" style={{ color: colors.onSurfaceVariant, marginTop: spacing.sm }}>{summary}</Text>
    </View>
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
    paddingBottom: spacing.sm,
  },
  brandMark: {
    alignItems: 'center',
    borderRadius: 12,
    height: 36,
    justifyContent: 'center',
    width: 36,
  },
  brandName: { fontWeight: '700', letterSpacing: -0.5 },
  identity: { flex: 1, gap: 1, paddingLeft: spacing.xs },
  iconButton: {
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    elevation: 0,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  header: {
    gap: spacing.xs,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  title: {
    fontSize: 38,
    fontWeight: '700',
    letterSpacing: -1.8,
    lineHeight: 42,
  },
  search: {
    alignItems: 'center',
    borderRadius: 28,
    flexDirection: 'row',
    gap: spacing.sm,
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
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
    paddingBottom: spacing.xxl + spacing.lg,
  },
  card: {
    borderRadius: shape.medium,
    borderWidth: StyleSheet.hairlineWidth,
    gap: spacing.md,
    padding: spacing.lg,
  },
  transportSwitch: {
    borderRadius: 17,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    gap: spacing.xs,
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
    padding: spacing.xs,
  },
  transportOption: {
    alignItems: 'center',
    borderRadius: 13,
    borderWidth: StyleSheet.hairlineWidth,
    flex: 1,
    flexDirection: 'row',
    gap: spacing.sm,
    minHeight: 52,
    paddingHorizontal: spacing.sm,
  },
  transportDot: { borderRadius: 8, height: 12, width: 12 },
  transportCopy: { flex: 1, gap: 1 },
  chartAxis: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: spacing.xs },
});
