import { Activity, Grid2X2, RefreshCw } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, ProgressBar, Text, useTheme, type MD3Theme } from 'react-native-paper';

import { spacing } from '@/theme';
import { getByteShare, remainingBytes } from './byte-math';
import { buildAppRows, parseAllowanceGb, type AvailableUsage, type UsageWindow } from './device-usage';
import { useDeviceUsage, type DeviceUsageState } from './device-usage-provider';
import { formatBytes } from './format-bytes';
import { UsageAccessAction } from './usage-access';
import { UsageCard, UsageScreenLayout, usageScreenStyles } from './usage-screen-layout';

const messages = {
  checking: 'Checking Android Usage Access…',
  ready: 'Refresh to read combined mobile data and app usage from Android. Readings stay on this device and may differ from your carrier.',
  reading: 'Reading mobile data from Android…',
  denied: 'Usage Access is off. You can enable it in Android Settings or keep using Plan without it.',
  unsupported: 'This build or device does not support the mobile-data reader. It needs a native DataBloom build on an Android 10 or later phone with mobile networking.',
  empty: 'Android returned no accounted mobile data for this period.',
  error: 'Could not read mobile data from Android. Try refreshing.',
};

function periodLabel(window: UsageWindow) {
  return `${new Date(window.startEpochMs).toLocaleString()} – ${new Date(window.endEpochMs).toLocaleString()}`;
}

type Reading = Extract<DeviceUsageState, { status: 'available' }> | Extract<DeviceUsageState, { status: 'stale' }>;

function UsageOverview({ reading, statusCard }: { reading: Reading; statusCard: ReactNode }) {
  const { colors } = useTheme<MD3Theme>();
  const { planState } = useDeviceUsage();
  const { result, days } = reading;
  const plan = planState.plan;
  const allowance = plan && parseAllowanceGb(plan.allowanceGb);
  const share = allowance === null ? null : getByteShare(result.bytes, allowance);
  const peak = days.reduce((largest, day) => day.bytes !== null && day.bytes > largest ? day.bytes : largest, 0n);

  return (
    <>
      <UsageCard featured>
        <Text variant="labelLarge" style={{ color: colors.onPrimaryContainer }}>
          {plan ? 'CURRENT PLAN CYCLE' : 'THIS CALENDAR MONTH'}
        </Text>
        <Text variant="displaySmall" style={{ color: colors.onPrimaryContainer }}>
          {formatBytes(result.bytes)}
        </Text>
        <Text variant="bodyMedium" style={{ color: colors.onPrimaryContainer }}>
          {result.bytes.toString()} bytes of combined mobile data
        </Text>
        {allowance !== null && share !== null && (
          <>
            <Text variant="bodyMedium" style={{ color: colors.onPrimaryContainer }}>
              {share.label} of your {formatBytes(allowance)} allowance.{' '}
              {result.bytes > allowance
                ? `${formatBytes(result.bytes - allowance)} over the allowance.`
                : `${formatBytes(remainingBytes(result.bytes, allowance))} remaining.`}
            </Text>
            <View importantForAccessibility="no-hide-descendants">
              <ProgressBar progress={share.progress} color={colors.primary} />
            </View>
          </>
        )}
      </UsageCard>
      {statusCard}
      <UsageCard>
        <Text accessibilityRole="header" variant="titleLarge">Recent daily usage</Text>
        <Text variant="bodyMedium">
          Up to seven local days in this period. Today is partial. Android’s accounting windows can
          make daily figures differ from the cycle total.
        </Text>
        {days.map((day) => {
          const ratio = day.bytes === null ? null : getByteShare(day.bytes, peak);
          return (
            <View key={day.startEpochMs} style={styles.dailyRow}>
              <Text variant="bodyMedium">
                {new Date(day.startEpochMs).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
                {' · '}
                {day.bytes === null ? (day.empty ? 'No data reported' : 'Unavailable') : formatBytes(day.bytes)}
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
    </>
  );
}

function AppsBreakdown({ result }: { result: AvailableUsage }) {
  const { colors } = useTheme<MD3Theme>();
  const rows = buildAppRows(result);
  const unidentified = rows.reduce((sum, row) => row.id.startsWith('app-') ? sum : sum + row.bytes, 0n);

  return (
    <>
      <UsageCard>
        <Text accessibilityRole="header" variant="titleLarge">Interval total: {formatBytes(result.bytes)}</Text>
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
      {result.attribution === 'uid' && rows.map((row, index) => {
        const share = getByteShare(row.bytes, result.bytes);
        return (
          <UsageCard key={row.id}>
            <Text variant="titleMedium">{index + 1}. {row.label}</Text>
            <Text variant="bodyMedium">
              {formatBytes(row.bytes)}{share === null ? '' : ` · ${share.label} of interval`}
            </Text>
            {share !== null && (
              <View importantForAccessibility="no-hide-descendants">
                <ProgressBar progress={share.progress} color={colors.tertiary} />
              </View>
            )}
          </UsageCard>
        );
      })}
    </>
  );
}

export function DeviceUsageScreen({ section }: { section: 'home' | 'apps' }) {
  const { state, refresh, planState, savingPlan } = useDeviceUsage();
  const busy = state.status === 'checking' || state.status === 'reading';
  const reading = state.status === 'available' || state.status === 'stale' ? state : null;
  const result = reading?.result ?? (state.status === 'empty' ? state.result : null);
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
      title={section === 'home' ? 'Your mobile usage' : 'Apps by mobile usage'}
      source={result ? 'Device data · test build' : 'Device mode · test build'}
      icon={section === 'home' ? Activity : Grid2X2}>
      {reading && section === 'home' ? <UsageOverview reading={reading} statusCard={statusCard} /> : statusCard}
      {reading && section === 'apps' && <AppsBreakdown result={reading.result} />}
    </UsageScreenLayout>
  );
}

const styles = StyleSheet.create({
  dailyRow: { gap: spacing.xs },
});
