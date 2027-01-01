import { MD3DarkTheme, MD3LightTheme, type MD3Theme } from 'react-native-paper';

export const colors = {
  light: {
    primary: '#496A4B',
    primaryContainer: '#CBEAC8',
    secondary: '#536052',
    secondaryContainer: '#D6E8D2',
    tertiary: '#38656A',
    tertiaryContainer: '#BDEBF0',
    surface: '#F8FAF5',
    surfaceVariant: '#DEE5D9',
    surfaceDisabled: '#E2E4DF',
    background: '#F8FAF5',
    error: '#BA1A1A',
    errorContainer: '#FFDAD6',
    onPrimary: '#FFFFFF',
    onPrimaryContainer: '#0A1F0D',
    onSecondary: '#FFFFFF',
    onSecondaryContainer: '#101F10',
    onTertiary: '#FFFFFF',
    onTertiaryContainer: '#002022',
    onSurface: '#191D19',
    onSurfaceVariant: '#424940',
    onSurfaceDisabled: '#777A75',
    onError: '#FFFFFF',
    onErrorContainer: '#410002',
    onBackground: '#191D19',
    outline: '#72796F',
    outlineVariant: '#C2C9BE',
    inverseSurface: '#2E322D',
    inverseOnSurface: '#EFF1EB',
    inversePrimary: '#AFD2A9',
    shadow: '#000000',
    scrim: '#000000',
    backdrop: 'rgba(25, 29, 25, 0.32)',
    elevation: MD3LightTheme.colors.elevation,
  },
  dark: {
    primary: '#AFD2A9',
    primaryContainer: '#315034',
    secondary: '#BACBB4',
    secondaryContainer: '#3B4B38',
    tertiary: '#A1CFD4',
    tertiaryContainer: '#1E4D52',
    surface: '#101410',
    surfaceVariant: '#424940',
    surfaceDisabled: '#2B2F2A',
    background: '#101410',
    error: '#FFB4AB',
    errorContainer: '#93000A',
    onPrimary: '#19371E',
    onPrimaryContainer: '#CBEAC8',
    onSecondary: '#243424',
    onSecondaryContainer: '#D6E8D2',
    onTertiary: '#00363A',
    onTertiaryContainer: '#BDEBF0',
    onSurface: '#E1E4DD',
    onSurfaceVariant: '#C2C9BE',
    onSurfaceDisabled: '#92958F',
    onError: '#690005',
    onErrorContainer: '#FFDAD6',
    onBackground: '#E1E4DD',
    outline: '#8C9388',
    outlineVariant: '#424940',
    inverseSurface: '#E1E4DD',
    inverseOnSurface: '#2E322D',
    inversePrimary: '#496A4B',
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
