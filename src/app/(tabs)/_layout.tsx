import { Tabs } from 'expo-router';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { CalendarDays, Grid2X2, House } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';

import type { MD3Theme } from 'react-native-paper';
import { DemoUsageProvider } from '@/features/usage/demo-usage-provider';
import { DeviceUsageProvider } from '@/features/usage/device-usage-provider';
import { shape, spacing } from '@/theme';

function FloatingTabBar({ state, descriptors, emitter, navigateToTab, insets }: BottomTabBarProps) {
  const { colors } = useTheme<MD3Theme>();

  return (
    <View
      style={{
        backgroundColor: colors.background,
        paddingLeft: insets.left + spacing.md,
        paddingRight: insets.right + spacing.md,
        paddingBottom: insets.bottom + spacing.sm,
      }}>
      <View
        role="tablist"
        style={[
          styles.bar,
           { backgroundColor: '#17181A', borderColor: '#17181A' },
        ]}>
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const focused = state.index === index;
          const label = options.title ?? route.name;
           const color = focused ? '#17181A' : '#FFFFFF';

          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityLabel={options.tabBarAccessibilityLabel ?? label}
              accessibilityState={{ selected: focused }}
              android_ripple={{ color: colors.surfaceVariant }}
              onPress={() => {
                const event = emitter.emit({
                  type: 'tabPress',
                  target: route.key,
                  canPreventDefault: true,
                });
                if (!focused && !event.defaultPrevented) {
                  navigateToTab(route.key);
                }
              }}
              onLongPress={() => emitter.emit({ type: 'tabLongPress', target: route.key })}
              style={styles.tab}>
              <View
                accessible={false}
                importantForAccessibility="no-hide-descendants"
                style={[styles.indicator, focused && { backgroundColor: '#FFFFFF' }]}>
                {options.tabBarIcon?.({ color, focused, size: spacing.lg + 2 })}
                {focused && (
                  <Text variant="labelLarge" style={{ color: '#17181A' }}>
                    {label}
                  </Text>
                )}
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export default function TabLayout() {
  return (
    <DeviceUsageProvider>
      <DemoUsageProvider>
      <Tabs screenOptions={{ headerShown: false }} tabBar={(props) => <FloatingTabBar {...props} />}>
        <Tabs.Screen
          name="index"
          options={{
            title: 'Home',
            tabBarIcon: ({ color, size }) => <House color={color} size={size} />,
          }}
        />
        <Tabs.Screen
          name="apps"
          options={{
            title: 'Apps',
            tabBarIcon: ({ color, size }) => <Grid2X2 color={color} size={size} />,
          }}
        />
        <Tabs.Screen
          name="plan"
          options={{
            title: 'Plan',
            tabBarIcon: ({ color, size }) => <CalendarDays color={color} size={size} />,
          }}
        />
      </Tabs>
      </DemoUsageProvider>
    </DeviceUsageProvider>
  );
}

const styles = StyleSheet.create({
  bar: {
    alignSelf: 'center',
    width: '100%',
    maxWidth: 400,
    flexDirection: 'row',
    borderRadius: shape.extraLarge,
    borderWidth: StyleSheet.hairlineWidth,
    elevation: 0,
    padding: spacing.xs,
  },
  tab: {
    flex: 1,
    minWidth: spacing.xxl,
    minHeight: 56,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xs,
    borderRadius: shape.large,
    overflow: 'hidden',
  },
  indicator: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.xs,
    justifyContent: 'center',
    alignSelf: 'center',
    minWidth: 46,
    minHeight: 44,
    borderRadius: shape.extraLarge,
    paddingHorizontal: spacing.sm,
  },
});
