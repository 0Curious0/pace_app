import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export default function ProgressHomeScreen() {
  const theme = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Text
        style={[
          styles.title,
          { color: theme.colors.text, fontFamily: theme.fonts.display },
        ]}
      >
        Progress
      </Text>
      <Text
        style={[
          styles.subtitle,
          { color: theme.colors.textSecondary, fontFamily: theme.fonts.body },
        ]}
      >
        Theme: {theme.name}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.lg,
  },
  title: {
    fontSize: 32,
    marginBottom: Spacing.xs,
  },
  subtitle: {
    fontSize: 15,
  },
});
