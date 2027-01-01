import { MD3DarkTheme, MD3LightTheme, type MD3Theme } from 'react-native-paper';

export const colors = {
  light: {
    primary: '#17181A',
    primaryContainer: '#E7E8ED',
    secondary: '#54565E',
    secondaryContainer: '#E3E4EA',
    tertiary: '#006874',
    tertiaryContainer: '#B8EEF4',
    surface: '#FFFFFF',
    surfaceVariant: '#ECECF1',
    surfaceDisabled: '#E3E3E7',
    background: '#F2F3F7',
    error: '#BA1A1A',
    errorContainer: '#FFDAD6',
    onPrimary: '#FFFFFF',
    onPrimaryContainer: '#17181A',
    onSecondary: '#FFFFFF',
    onSecondaryContainer: '#17181A',
    onTertiary: '#FFFFFF',
    onTertiaryContainer: '#002022',
    onSurface: '#17181A',
    onSurfaceVariant: '#5D5F67',
    onSurfaceDisabled: '#777A75',
    onError: '#FFFFFF',
    onErrorContainer: '#410002',
    onBackground: '#17181A',
    outline: '#777981',
    outlineVariant: '#D8D9E0',
    inverseSurface: '#2D2E33',
    inverseOnSurface: '#F1F1F6',
    inversePrimary: '#D9D9E2',
    shadow: '#000000',
    scrim: '#000000',
    backdrop: 'rgba(25, 29, 25, 0.32)',
    elevation: MD3LightTheme.colors.elevation,
  },
  dark: {
    primary: '#F4F3FA',
    primaryContainer: '#3B3B43',
    secondary: '#C5C5CF',
    secondaryContainer: '#404047',
    tertiary: '#83D4DF',
    tertiaryContainer: '#1E4D52',
    surface: '#1B1B20',
    surfaceVariant: '#303037',
    surfaceDisabled: '#2B2B30',
    background: '#111116',
    error: '#FFB4AB',
    errorContainer: '#93000A',
    onPrimary: '#1A1A1F',
    onPrimaryContainer: '#F4F3FA',
    onSecondary: '#202026',
    onSecondaryContainer: '#E8E7F0',
    onTertiary: '#00363A',
    onTertiaryContainer: '#BDEBF0',
    onSurface: '#E9E7EF',
    onSurfaceVariant: '#C7C5CE',
    onSurfaceDisabled: '#92958F',
    onError: '#690005',
    onErrorContainer: '#FFDAD6',
    onBackground: '#E9E7EF',
    outline: '#92909A',
    outlineVariant: '#47464E',
    inverseSurface: '#E9E7EF',
    inverseOnSurface: '#2D2E33',
    inversePrimary: '#5B5B65',
    shadow: '#000000',
    scrim: '#000000',
    backdrop: 'rgba(225, 228, 221, 0.32)',
    elevation: MD3DarkTheme.colors.elevation,
  },
} as const;

export const shape = {
  small: 8,
  medium: 16,
  large: 24,
  extraLarge: 32,
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const typography = {
  displayLarge: {
    fontSize: 40,
    lineHeight: 48,
    fontWeight: '700' as const,
    letterSpacing: -0.4,
  },
  headlineLarge: {
    fontSize: 32,
    lineHeight: 40,
    fontWeight: '700' as const,
    letterSpacing: -0.2,
  },
  titleLarge: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '700' as const,
    letterSpacing: 0,
  },
  bodyLarge: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '400' as const,
    letterSpacing: 0.2,
  },
  bodyMedium: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '400' as const,
    letterSpacing: 0.2,
  },
  labelLarge: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '700' as const,
    letterSpacing: 0.1,
  },
} as const;

function withSharedTypography(baseFonts: MD3Theme['fonts']): MD3Theme['fonts'] {
  return {
    ...baseFonts,
    displayLarge: { ...baseFonts.displayLarge, ...typography.displayLarge },
    headlineLarge: { ...baseFonts.headlineLarge, ...typography.headlineLarge },
    titleLarge: { ...baseFonts.titleLarge, ...typography.titleLarge },
    bodyLarge: { ...baseFonts.bodyLarge, ...typography.bodyLarge },
    bodyMedium: { ...baseFonts.bodyMedium, ...typography.bodyMedium },
    labelLarge: { ...baseFonts.labelLarge, ...typography.labelLarge },
  };
}

export const paperLightTheme: MD3Theme = {
  ...MD3LightTheme,
  colors: { ...MD3LightTheme.colors, ...colors.light },
  roundness: shape.medium,
  fonts: withSharedTypography(MD3LightTheme.fonts),
};

export const paperDarkTheme: MD3Theme = {
  ...MD3DarkTheme,
  colors: { ...MD3DarkTheme.colors, ...colors.dark },
  roundness: shape.medium,
  fonts: withSharedTypography(MD3DarkTheme.fonts),
};

const navigationFonts = {
  regular: { fontFamily: 'sans-serif', fontWeight: '400' as const },
  medium: { fontFamily: 'sans-serif-medium', fontWeight: '500' as const },
  bold: { fontFamily: 'sans-serif', fontWeight: '700' as const },
  heavy: { fontFamily: 'sans-serif', fontWeight: '900' as const },
};

export const navigationLightTheme = {
  dark: false as const,
  colors: {
    primary: colors.light.primary,
    background: colors.light.background,
    card: colors.light.surface,
    text: colors.light.onSurface,
    border: colors.light.outlineVariant,
    notification: colors.light.error,
  },
  fonts: navigationFonts,
};

export const navigationDarkTheme = {
  dark: true as const,
  colors: {
    primary: colors.dark.primary,
    background: colors.dark.background,
    card: colors.dark.surface,
    text: colors.dark.onSurface,
    border: colors.dark.outlineVariant,
    notification: colors.dark.error,
  },
  fonts: navigationFonts,
};
