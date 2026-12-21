import { MoneyFontFamily, ProgressFontFamily } from '@/constants/fonts';

export type AppModule = 'money' | 'progress';
export type ColorMode = 'light' | 'dark';
export type ThemePreference = ColorMode | 'system';
export type ThemeName = 'moneyLight' | 'moneyDark' | 'progressLight' | 'progressDark';

export interface ThemeColors {
  background: string;
  surface: string;
  surfaceElevated: string;
  text: string;
  textSecondary: string;
  border: string;
  accent: string;
  accentText: string;
  success: string;
  warning: string;
  danger: string;
}

export interface ThemeFonts {
  display: string;
  body: string;
  bodyMedium: string;
  mono: string;
}

export interface AppTheme {
  name: ThemeName;
  module: AppModule;
  mode: ColorMode;
  colors: ThemeColors;
  fonts: ThemeFonts;
}

const moneyFonts: ThemeFonts = {
  display: MoneyFontFamily.bold,
  body: MoneyFontFamily.regular,
  bodyMedium: MoneyFontFamily.medium,
  mono: MoneyFontFamily.semibold,
};

const progressFonts: ThemeFonts = {
  display: ProgressFontFamily.displayBold,
  body: ProgressFontFamily.regular,
  bodyMedium: ProgressFontFamily.medium,
  mono: ProgressFontFamily.mono,
};

/**
 * Placeholder palettes for the four app themes.
 * Replace with finalized Figma tokens when UI designs are integrated.
 */
export const Themes: Record<ThemeName, AppTheme> = {
  moneyLight: {
    name: 'moneyLight',
    module: 'money',
    mode: 'light',
    colors: {
      background: '#F7F8FA',
      surface: '#FFFFFF',
      surfaceElevated: '#EEF2F6',
      text: '#0F172A',
      textSecondary: '#475569',
      border: '#E2E8F0',
      accent: '#0F766E',
      accentText: '#FFFFFF',
      success: '#15803D',
      warning: '#B45309',
      danger: '#B91C1C',
    },
    fonts: moneyFonts,
  },
  moneyDark: {
    name: 'moneyDark',
    module: 'money',
    mode: 'dark',
    colors: {
      background: '#0B0F14',
      surface: '#141B24',
      surfaceElevated: '#1E293B',
      text: '#F8FAFC',
      textSecondary: '#94A3B8',
      border: '#263244',
      accent: '#2DD4BF',
      accentText: '#042F2E',
      success: '#4ADE80',
      warning: '#FBBF24',
      danger: '#F87171',
    },
    fonts: moneyFonts,
  },
  progressLight: {
    name: 'progressLight',
    module: 'progress',
    mode: 'light',
    colors: {
      background: '#FAF9F6',
      surface: '#FFFFFF',
      surfaceElevated: '#F1EFEA',
      text: '#18181B',
      textSecondary: '#52525B',
      border: '#E4E4E7',
      accent: '#4F46E5',
      accentText: '#FFFFFF',
      success: '#16A34A',
      warning: '#D97706',
      danger: '#DC2626',
    },
    fonts: progressFonts,
  },
  progressDark: {
    name: 'progressDark',
    module: 'progress',
    mode: 'dark',
    colors: {
      background: '#09090B',
      surface: '#141418',
      surfaceElevated: '#1F1F26',
      text: '#FAFAFA',
      textSecondary: '#A1A1AA',
      border: '#27272A',
      accent: '#818CF8',
      accentText: '#1E1B4B',
      success: '#4ADE80',
      warning: '#FBBF24',
      danger: '#F87171',
    },
    fonts: progressFonts,
  },
};

const THEME_NAME_MAP: Record<AppModule, Record<ColorMode, ThemeName>> = {
  money: {
    light: 'moneyLight',
    dark: 'moneyDark',
  },
  progress: {
    light: 'progressLight',
    dark: 'progressDark',
  },
};

/** Resolve the concrete `ThemeName` for a module and color mode. */
export function resolveThemeName(module: AppModule, mode: ColorMode): ThemeName {
  return THEME_NAME_MAP[module][mode];
}

/** Return the full `AppTheme` object for a module and color mode. */
export function getTheme(module: AppModule, mode: ColorMode): AppTheme {
  return Themes[resolveThemeName(module, mode)];
}

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
} as const;
