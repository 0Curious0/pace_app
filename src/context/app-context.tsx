import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';

import {
  AppModule,
  AppTheme,
  ColorMode,
  getTheme,
  ThemePreference,
} from '@/constants/theme';

export interface AppContextValue {
  activeModule: AppModule;
  setActiveModule: (module: AppModule) => void;
  toggleModule: () => AppModule;
  themePreference: ThemePreference;
  setThemePreference: (preference: ThemePreference) => void;
  colorMode: ColorMode;
  theme: AppTheme;
}

const AppContext = createContext<AppContextValue | null>(null);

export interface AppProviderProps {
  children: React.ReactNode;
  initialModule?: AppModule;
  initialThemePreference?: ThemePreference;
}

/**
 * Holds active module (`money` | `progress`) and theme preference (`light` | `dark` | `system`).
 */
export function AppProvider({
  children,
  initialModule = 'money',
  initialThemePreference = 'system',
}: AppProviderProps) {
  const systemScheme = useColorScheme();
  const [activeModule, setActiveModule] = useState<AppModule>(initialModule);
  const [themePreference, setThemePreference] = useState<ThemePreference>(initialThemePreference);

  const colorMode: ColorMode =
    themePreference === 'system' ? (systemScheme === 'dark' ? 'dark' : 'light') : themePreference;

  const toggleModule = useCallback((): AppModule => {
    const nextModule: AppModule = activeModule === 'money' ? 'progress' : 'money';
    setActiveModule(nextModule);
    return nextModule;
  }, [activeModule]);

  const theme = useMemo(() => getTheme(activeModule, colorMode), [activeModule, colorMode]);

  const value = useMemo<AppContextValue>(
    () => ({
      activeModule,
      setActiveModule,
      toggleModule,
      themePreference,
      setThemePreference,
      colorMode,
      theme,
    }),
    [activeModule, toggleModule, themePreference, colorMode, theme]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

/** Access module & theme state; throws if used outside `AppProvider`. */
export function useAppContext(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return ctx;
}
