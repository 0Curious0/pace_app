import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Spacing } from '@/constants/theme';
import { useAppContext } from '@/context/app-context';

/**
 * Independent button that switches between the `(money)` and `(progress)` router groups.
 */
export function ModuleSwitchButton() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { activeModule, toggleModule, theme } = useAppContext();

  const targetLabel = activeModule === 'money' ? 'Switch to Progress' : 'Switch to Money';

  const handlePress = () => {
    const nextModule = toggleModule();
    router.replace(nextModule === 'money' ? '/(money)' : '/(progress)');
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={targetLabel}
      onPress={handlePress}
      style={({ pressed }) => [
        styles.button,
        {
          top: insets.top + Spacing.sm,
          backgroundColor: theme.colors.surfaceElevated,
          borderColor: theme.colors.border,
          opacity: pressed ? 0.8 : 1,
        },
      ]}
    >
      <Text
        style={[
          styles.label,
          {
            color: theme.colors.accent,
            fontFamily: theme.fonts.bodyMedium,
          },
        ]}
      >
        {activeModule === 'money' ? 'Money -> Progress' : 'Progress -> Money'}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    position: 'absolute',
    right: Spacing.md,
    zIndex: 100,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: 999,
    borderWidth: 1,
  },
  label: {
    fontSize: 13,
  },
});
