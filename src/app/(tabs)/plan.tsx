import { CalendarDays } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Button, Dialog, Portal, Text, TextInput, ToggleButton, useTheme, type MD3Theme } from 'react-native-paper';

import { decodeLocalPlan, getDeviceCycle, type LocalPlan } from '@/features/usage/device-usage';
import { useDeviceUsage } from '@/features/usage/device-usage-provider';
import { UsageAccessAction } from '@/features/usage/usage-access';
import { UsageCard, UsageScreenLayout, usageScreenStyles } from '@/features/usage/usage-screen-layout';
import type { AllowanceUnit } from '@/features/usage/local-plan';

export default function PlanScreen() {
  const { colors } = useTheme<MD3Theme>();
  const { mode, setMode, state, planState, savingPlan, savePlan } = useDeviceUsage();
  const [allowanceGb, setAllowanceGb] = useState('');
  const [unit, setUnit] = useState<AllowanceUnit>('GB');
  const [resetDay, setResetDay] = useState('1');
  const [message, setMessage] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const plan = planState.plan;
  const nativeUnavailable = mode === 'device' && state.status === 'unsupported';
  const canEdit = mode === 'device' && planState.status !== 'loading' && !savingPlan && !nativeUnavailable;
  const reset = /^\d{1,2}$/.test(resetDay) ? Number(resetDay) : NaN;
  const draft = decodeLocalPlan({ version: 1, allowance: allowanceGb, unit, resetDay: reset });
  const nextReset = Number.isInteger(reset) && reset >= 1 && reset <= 31
    ? getDeviceCycle(new Date(), reset).nextResetEpochMs
    : null;
  const onPlan = { color: colors.onPrimaryContainer };

  useEffect(() => {
    const syncDraft = setTimeout(() => {
      setAllowanceGb(plan?.allowance ?? '');
      setUnit(plan?.unit ?? 'GB');
      setResetDay(String(plan?.resetDay ?? 1));
    }, 0);
    return () => clearTimeout(syncDraft);
  }, [plan]);

  async function persist(next: LocalPlan | null) {
    const saved = await savePlan(next);
    if (saved && next === null) {
      setAllowanceGb('');
      setResetDay('1');
      setConfirmReset(false);
    }
    setMessage(saved
      ? next ? 'Plan saved on this device.' : 'Local plan cleared.'
      : 'Could not update the local plan. Try again from a native DataBloom build.');
  }

  return (
    <UsageScreenLayout
      title="Local plan"
      source={mode === 'demo' ? 'Demo mode' : 'Device mode · test build'}
      icon={CalendarDays}>
      <UsageCard featured>
        <Text accessibilityRole="header" variant="titleLarge" style={onPlan}>Your local plan</Text>
        <Text variant="bodyMedium" style={onPlan}>
          Set your own allowance and reset day. With no plan, device usage starts on the first of this month.
        </Text>
        {planState.status === 'error' && (
          <Text variant="bodyMedium" style={onPlan}>The saved plan could not be read. Save a new plan or clear it.</Text>
        )}
        <TextInput
          mode="outlined"
          label={`Allowance (${unit})`}
          value={allowanceGb}
          onChangeText={setAllowanceGb}
          keyboardType="decimal-pad"
          maxLength={19}
          editable={canEdit}
        />
        <ToggleButton.Row
          value={unit}
          onValueChange={(value) => {
            if (value === 'MB' || value === 'GB') setUnit(value);
          }}
          style={{ minHeight: 48 }}>
          <ToggleButton icon="database" value="MB" accessibilityLabel="Megabytes" />
          <ToggleButton icon="hard-drive" value="GB" accessibilityLabel="Gigabytes" />
        </ToggleButton.Row>
        <TextInput
          mode="outlined"
          label="Monthly reset day (1–31)"
          value={resetDay}
          onChangeText={setResetDay}
          keyboardType="number-pad"
          maxLength={2}
          editable={canEdit}
        />
        <Text variant="bodyMedium" style={onPlan}>
          {nextReset === null
            ? 'Choose a day from 1 to 31.'
            : `Next reset: ${new Date(nextReset).toLocaleDateString(undefined, { dateStyle: 'long' })}.`}{' '}
          Short months use their last day. Reads use your device’s current time zone.
        </Text>
        <Button
          mode="contained"
          style={usageScreenStyles.action}
          labelStyle={usageScreenStyles.actionLabel}
          disabled={!canEdit}
          onPress={() => {
            if (!draft) {
              setMessage(`Enter a positive ${unit} allowance and a reset day from 1 to 31.`);
              return;
            }
            void persist(draft);
          }}>
          Save plan
        </Button>
        {(plan || planState.status === 'error') && (
          <Button
            disabled={!canEdit}
            style={usageScreenStyles.action}
            labelStyle={usageScreenStyles.actionLabel}
            onPress={() => setConfirmReset(true)}>
            Clear local plan
          </Button>
        )}
        {message !== '' && (
          <Text variant="bodyMedium" accessibilityLiveRegion="polite" style={onPlan}>{message}</Text>
        )}
      </UsageCard>

      <UsageCard>
        <Text accessibilityRole="header" variant="titleLarge">Usage Access</Text>
        {mode === 'demo' ? (
          <Text variant="bodyMedium">Home and Apps show fictional values in demo mode.</Text>
        ) : state.status === 'unsupported' ? (
          <Text variant="bodyMedium">Device reads are unavailable in this configuration.</Text>
        ) : state.status === 'checking' ? (
          <Text accessibilityLiveRegion="polite" variant="bodyMedium">Checking Android Usage Access…</Text>
        ) : (
          <UsageAccessAction granted={state.status !== 'denied' && state.status !== 'error'} />
        )}
        <Button
          mode="outlined"
          style={usageScreenStyles.action}
          labelStyle={usageScreenStyles.actionLabel}
          onPress={() => setMode(mode === 'device' ? 'demo' : 'device')}>
          {mode === 'device' ? 'Explore demo data' : 'Switch to device data'}
        </Button>
      </UsageCard>

      <UsageCard>
        <Text accessibilityRole="header" variant="titleLarge">Privacy and notifications</Text>
        <Text variant="bodyMedium">
          Device readings are queried on demand and kept in memory. The local plan is the only saved
          setting; there is no account, upload, usage history cache, or backup of readings.
        </Text>
        <Text variant="bodyMedium">
          Threshold notifications and background collection are disabled in this build. DataBloom
          will not request notification access or promise delivery.
        </Text>
        <Button
          mode="outlined"
          style={usageScreenStyles.action}
          labelStyle={usageScreenStyles.actionLabel}
          onPress={() => setMessage('No usage history is stored. Clear local plan removes the saved allowance and reset day.')}>
          Explain local data reset
        </Button>
        {message !== '' && (
          <Text variant="bodyMedium" accessibilityLiveRegion="polite">{message}</Text>
        )}
      </UsageCard>

      <Portal>
        <Dialog visible={confirmReset} onDismiss={() => setConfirmReset(false)} dismissable={!savingPlan}>
          <Dialog.Title>Clear your plan?</Dialog.Title>
          <Dialog.Content>
            <Text variant="bodyMedium">
              This removes the saved allowance and reset day and clears the displayed reading.
              Android Usage Access stays as you set it in Settings.
            </Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button disabled={savingPlan} onPress={() => setConfirmReset(false)}>Cancel</Button>
            <Button disabled={savingPlan} onPress={() => void persist(null)}>Clear plan</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </UsageScreenLayout>
  );
}
