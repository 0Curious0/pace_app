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
  /** Strong cards and category tiles. */
  plum: string;
  /** Secondary cards and avatars. */
  lightPlum: string;
  /** Text and glyphs on `plum` and `lightPlum` surfaces. */
  onPlum: string;
  green: string;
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
 * Palettes for the four app themes. The Money palettes come from the Figma designs
 * (`success`, `warning`, `danger` and `border` are still placeholders there).
 * The Progress palettes, and their `plum`/`lightPlum`/`onPlum`/`green` tokens, are placeholders
 * until the Progress designs are integrated.
 */
export const Themes: Record<ThemeName, AppTheme> = {
  moneyLight: {
    name: 'moneyLight',
    module: 'money',
    mode: 'light',
    colors: {
      background: '#F7F2F7',
      surface: '#FFFFFF',
      surfaceElevated: '#FFFFFF',
      text: '#17131C',
      textSecondary: '#77717C',
      border: '#E2E8F0',
      accent: '#F48668',
      accentText: '#17131C',
      plum: '#48204D',
      lightPlum: '#A16BA8',
      onPlum: '#FFFFFF',
      green: '#426D3D',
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
      background: '#151515',
      surface: '#1F1F1F',
      surfaceElevated: '#1F1F1F',
      text: '#F5EFF7',
      textSecondary: '#B8AEBB',
      border: '#263244',
      accent: '#F48668',
      accentText: '#F5EFF7',
      plum: '#201C20',
      lightPlum: '#3D2640',
      onPlum: '#FFFFFF',
      green: '#426D3D',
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
      plum: '#4F46E5',
      lightPlum: '#818CF8',
      onPlum: '#FFFFFF',
      green: '#16A34A',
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
      plum: '#818CF8',
      lightPlum: '#312E81',
      onPlum: '#FFFFFF',
      green: '#4ADE80',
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
