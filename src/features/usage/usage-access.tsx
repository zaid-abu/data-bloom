import { useState } from 'react';
import { Button, Text } from 'react-native-paper';

import { androidUsageRepository } from './android-usage-repository';
import { usageScreenStyles } from './usage-screen-layout';

export function UsageAccessAction({ granted = false }: { granted?: boolean }) {
  const [failed, setFailed] = useState(false);
  const [opening, setOpening] = useState(false);
  return (
    <>
      <Text variant="bodyMedium">
        DataBloom uses Android Usage Access to read combined mobile data and app-level totals for the
        displayed period. It does not read per-SIM or VPN totals. Readings stay in memory on this
        device. Nothing is uploaded or collected in the background.
      </Text>
      <Button
        mode={granted ? 'outlined' : 'contained'}
        disabled={opening}
        style={usageScreenStyles.action}
        labelStyle={usageScreenStyles.actionLabel}
        onPress={async () => {
          setFailed(false);
          setOpening(true);
          try {
            await androidUsageRepository.openUsageSettings();
          } catch {
            setFailed(true);
          } finally {
            setOpening(false);
          }
        }}>
        {granted ? 'Manage Usage Access' : 'Open Usage Access settings'}
      </Button>
      {failed && (
        <Text accessibilityLiveRegion="polite" variant="bodyMedium">
          Could not open Settings. Search Android Settings for “Usage access” and select DataBloom.
        </Text>
      )}
    </>
  );
}
