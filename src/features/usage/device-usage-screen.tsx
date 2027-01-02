import { Activity, Grid2X2, RefreshCw } from 'lucide-react-native';
import { useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, ProgressBar, Text, useTheme, type MD3Theme } from 'react-native-paper';

import { spacing } from '@/theme';
import { getByteShare, remainingBytes } from './byte-math';
import { buildAppRows, type AvailableUsage, type UsageWindow } from './device-usage';
import { parseAllowance } from './local-plan';
import { useDeviceUsage, type DeviceUsageState, type Reading } from './device-usage-provider';
import { formatBytes } from './format-bytes';
import { UsageAccessAction } from './usage-access';
import { Transport, UsageCard, UsageChart, UsageScreenLayout, usageScreenStyles } from './usage-screen-layout';

const messages = {
  checking: 'Checking Android Usage Access…',
  ready: 'Refresh to read mobile and Wi‑Fi usage from Android. Readings stay on this device and are accounting estimates.',
  reading: 'Reading mobile and Wi‑Fi usage from Android…',
  denied: 'Usage Access is off. Enable it in Android Settings to read mobile and Wi‑Fi totals.',
  unsupported: 'This build or device does not support the network reader. Use a native DataBloom build on Android 10 or later.',
  empty: 'Android returned no accounted mobile data for this period. Wi‑Fi may still have a separate result.',
  error: 'Could not read network usage from Android. Try refreshing.',
};

function periodLabel(window: UsageWindow) {
  return `${new Date(window.startEpochMs).toLocaleString()} – ${new Date(window.endEpochMs).toLocaleString()}`;
}

function UsageOverview({ reading, statusCard, transport }: { reading: Reading; statusCard: ReactNode; transport: Transport }) {
  const { colors } = useTheme<MD3Theme>();
  const { planState } = useDeviceUsage();
  const { mobile, wifi, days } = reading;
  const result = transport === 'mobile' ? mobile : wifi;
  const plan = planState.plan;
  const allowance = plan ? parseAllowance(plan.allowance, plan.unit) : null;
  const mobileBytes = mobile.kind === 'available' ? mobile.bytes : 0n;
  const wifiBytes = wifi.kind === 'available' ? wifi.bytes : 0n;
  const selectedBytes = result.kind === 'available' ? result.bytes : 0n;
  const share = transport === 'mobile' && allowance !== null ? getByteShare(mobileBytes, allowance) : null;
  const peak = days.reduce((largest, day) => {
    const total = transport === 'mobile' ? (day.mobileBytes ?? 0n) : (day.wifiBytes ?? 0n);
    return total > largest ? total : largest;
  }, 0n);

  return (
    <>
      <UsageCard featured>
        <View style={styles.heroTop}>
          <View>
            <Text variant="labelLarge" style={{ color: colors.onSurfaceVariant }}>
              {plan ? 'CURRENT PLAN CYCLE' : 'THIS CALENDAR MONTH'}
            </Text>
            <Text variant="displaySmall" style={{ color: colors.onSurface }}>
              {formatBytes(selectedBytes)}
            </Text>
            <Text variant="bodyMedium" style={{ color: colors.onSurfaceVariant }}>
              {transport === 'mobile' ? 'Mobile data usage' : 'Wi‑Fi usage'}
            </Text>
          </View>
          <View style={[styles.ring, { borderColor: colors.onSurface }]}>
            <Text variant="titleMedium" style={{ color: colors.onSurface }}>
              {share?.label ?? '—'}
            </Text>
          </View>
        </View>
        {allowance !== null && share !== null && (
          <>
            <Text variant="bodyMedium" style={{ color: colors.onSurface }}>
              {share.label} of your {formatBytes(allowance)} allowance.{' '}
              {mobileBytes > allowance
                ? `${formatBytes(mobileBytes - allowance)} over the allowance.`
                : `${formatBytes(remainingBytes(mobileBytes, allowance))} remaining.`}
            </Text>
            <View importantForAccessibility="no-hide-descendants">
              <ProgressBar progress={share.progress} color={colors.primary} />
            </View>
          </>
        )}
      </UsageCard>
      {statusCard}
      <UsageCard>
        <Text accessibilityRole="header" variant="titleLarge">Recent usage</Text>
        <Text variant="bodyMedium">
          Up to seven local days. Today is partial. Mobile and Wi‑Fi are shown separately because
          Android’s accounting windows can differ from the cycle total.
        </Text>
        {days.map((day) => {
          const total = transport === 'mobile' ? day.mobileBytes : day.wifiBytes;
          const ratio = total === null || total === 0n ? null : getByteShare(total, peak);
          return (
            <View key={day.startEpochMs} style={styles.dailyRow}>
              <Text variant="bodyMedium">
                {new Date(day.startEpochMs).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
                {' · '}
                 {total === null ? 'No data' : formatBytes(total)}
              </Text>
              <Text variant="bodySmall">
                 {total === null
                   ? 'No data reported'
                   : `${formatBytes(day.mobileBytes ?? 0n)} mobile · ${formatBytes(day.wifiBytes ?? 0n)} Wi‑Fi`}
              </Text>
              {ratio !== null && (
                <View importantForAccessibility="no-hide-descendants">
                  <ProgressBar progress={ratio.progress} color={colors.tertiary} />
                </View>
              )}
            </View>
          );
        })}
      </UsageCard>
      <UsageCard>
        <View style={styles.chartHeading}>
          <Text accessibilityRole="header" variant="titleLarge">Daily usage pattern</Text>
          <Text variant="labelLarge" style={{ color: colors.primary }}>7D</Text>
        </View>
        <UsageChart
          accessibilityLabel={`${transport === 'mobile' ? 'Mobile' : 'Wi‑Fi'} daily usage`}
          color={transport === 'mobile' ? colors.primary : colors.secondary}
          labels={days.map((day) => new Date(day.startEpochMs).toLocaleDateString(undefined, { weekday: 'short' }))}
          valueLabels={days.map((day) => {
            const bytes = (transport === 'mobile' ? day.mobileBytes : day.wifiBytes) ?? 0n;
            return formatBytes(bytes);
          })}
          values={days.map((day) => Number(((transport === 'mobile' ? day.mobileBytes : day.wifiBytes) ?? 0n) / 100_000_000n))}
        />
      </UsageCard>
      <View style={styles.transportGrid}>
        <View style={[styles.transportTile, { backgroundColor: colors.surface }]}>
          <Text variant="labelLarge">MOBILE</Text>
          <Text variant="titleLarge">{formatBytes(mobileBytes)}</Text>
          <Text variant="bodySmall">Cellular data</Text>
        </View>
        <View style={[styles.transportTile, { backgroundColor: colors.surface }]}>
          <Text variant="labelLarge">WI‑FI</Text>
          <Text variant="titleLarge">{formatBytes(wifiBytes)}</Text>
          <Text variant="bodySmall">Local networks</Text>
        </View>
      </View>
    </>
  );
}

type NetworkResult = AvailableUsage | Extract<DeviceUsageState, { status: 'empty' }>['wifi'];

function AppsBreakdown({ result, wifi, transport }: { result: AvailableUsage; wifi: NetworkResult; transport: Transport }) {
  const { colors } = useTheme<MD3Theme>();
  const rows = buildAppRows(result);
  const unidentified = rows.reduce((sum, row) => row.id.startsWith('app-') ? sum : sum + row.bytes, 0n);

  return (
    <>
      <UsageCard>
        <Text accessibilityRole="header" variant="titleLarge">
          {transport === 'mobile' ? 'Mobile' : 'Wi‑Fi'} interval: {formatBytes(result.bytes)}
        </Text>
        {result.attribution === 'aggregate' ? (
          <Text variant="bodyMedium">Android reported a total, but a reconcilable app breakdown is unavailable.</Text>
        ) : (
          <>
            <Text variant="bodyMedium">
              {formatBytes(result.bytes - unidentified)} identified · {formatBytes(unidentified)} shared or unattributed
            </Text>
            <Text variant="bodyMedium">
              Ranked by bytes. Each share uses the full interval total. Android may group apps or hide app names.
            </Text>
          </>
        )}
      </UsageCard>
      <UsageCard>
        <Text accessibilityRole="header" variant="titleLarge">
          {transport === 'mobile' ? 'Wi‑Fi' : 'Mobile'} interval: {wifi.kind === 'available' ? formatBytes(wifi.bytes) : 'No data reported'}
        </Text>
        <Text variant="bodyMedium">
          Wi‑Fi is kept separate from mobile so app shares are not mixed. Android may return only an
          aggregate Wi‑Fi total on some devices.
        </Text>
      </UsageCard>
      {result.attribution === 'uid' && rows.map((row, index) => {
        const share = getByteShare(row.bytes, result.bytes);
        return (
          <UsageCard key={row.id}>
            <View
              accessible
              accessibilityLabel={`${index + 1}. ${row.label}, ${formatBytes(row.bytes)}${share ? `, ${share.label} of interval` : ''}`}>
            <Text variant="titleMedium">{index + 1}. {row.label}</Text>
            <Text variant="bodyMedium">
              {formatBytes(row.bytes)}{share === null ? '' : ` · ${share.label} of interval`}
            </Text>
            {share !== null && (
              <View importantForAccessibility="no-hide-descendants">
                <ProgressBar progress={share.progress} color={colors.tertiary} />
              </View>
            )}
            </View>
          </UsageCard>
        );
      })}
    </>
  );
}

export function DeviceUsageScreen({ section }: { section: 'home' | 'apps' }) {
  const { state, refresh, planState, savingPlan } = useDeviceUsage();
  const [transport, setTransport] = useState<Transport>('mobile');
  const busy = state.status === 'checking' || state.status === 'reading';
  const reading = state.status === 'available' || state.status === 'stale' ? state : null;
  const result = reading
    ? transport === 'mobile' ? reading.mobile : reading.wifi
    : state.status === 'empty' ? state.result : null;
  const message = state.status === 'available'
    ? 'Approximate Android accounting. Recent traffic may take time to appear.'
    : state.status === 'stale'
      ? 'Stale reading. Refresh for a newer measurement.'
      : messages[state.status];

  const statusCard = (
    <UsageCard>
        <Text variant="bodyLarge" accessibilityLiveRegion="polite">{message}</Text>
        {result && (
          <>
            <Text variant="bodyMedium">{periodLabel(result)}</Text>
            <Text variant="bodyMedium">Last read: {new Date(result.queriedAtEpochMs).toLocaleString()}</Text>
          </>
        )}
        {state.status === 'denied' ? <UsageAccessAction /> : state.status !== 'unsupported' && (
          <Button
            mode="contained"
            icon={({ color, size }) => <RefreshCw size={size} color={color} />}
            style={usageScreenStyles.action}
            labelStyle={usageScreenStyles.actionLabel}
            disabled={busy || planState.status === 'loading' || savingPlan}
            onPress={() => void refresh()}>
            Refresh from device
          </Button>
        )}
    </UsageCard>
  );

  return (
    <UsageScreenLayout
      title={section === 'home' ? 'Overview' : 'Mobile usage'}
      source={result ? 'Device data · test build' : 'Device mode · test build'}
      icon={section === 'home' ? Activity : Grid2X2}
      transport={transport}
      onTransportChange={setTransport}
      onRefresh={() => void refresh()}
      refreshing={busy}>
       {reading && section === 'home' ? <UsageOverview reading={reading} statusCard={statusCard} transport={transport} /> : statusCard}
       {reading && section === 'apps' && result?.kind === 'available' && (
         <AppsBreakdown result={result} wifi={transport === 'mobile' ? reading.wifi : reading.mobile} transport={transport} />
       )}
       {reading && section === 'apps' && result?.kind === 'empty' && (
        <UsageCard>
          <Text variant="bodyMedium">
            No mobile app attribution was returned for this interval. Wi‑Fi is shown separately above
            when Android reports it.
          </Text>
        </UsageCard>
      )}
     </UsageScreenLayout>
  );
}

const styles = StyleSheet.create({
  heroTop: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' },
  ring: {
    alignItems: 'center',
    borderRadius: 48,
    borderWidth: 8,
    height: 88,
    justifyContent: 'center',
    width: 88,
  },
  transportGrid: { flexDirection: 'row', gap: spacing.md },
  transportTile: {
    borderRadius: spacing.md,
    flex: 1,
    gap: spacing.xs,
    padding: spacing.md,
  },
  dailyRow: { gap: spacing.xs },
  chartHeading: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' },
});
