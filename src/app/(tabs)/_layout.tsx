import { Tabs } from 'expo-router';
import { useTheme } from 'react-native-paper';

import type { MD3Theme } from 'react-native-paper';

export default function TabLayout() {
  const theme = useTheme<MD3Theme>();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.onSurfaceVariant,
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.outlineVariant,
        },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarLabel: 'Home',
          tabBarAccessibilityLabel: 'Home',
        }}
      />
      <Tabs.Screen
        name="apps"
        options={{
          title: 'Apps',
          tabBarLabel: 'Apps',
          tabBarAccessibilityLabel: 'Apps',
        }}
      />
      <Tabs.Screen
        name="plan"
        options={{
          title: 'Plan',
          tabBarLabel: 'Plan',
          tabBarAccessibilityLabel: 'Plan',
        }}
      />
    </Tabs>
  );
}
