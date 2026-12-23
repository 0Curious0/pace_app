import React from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { Spacing, type AppTheme } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type CardVariant = 'surface' | 'plum' | 'lightPlum';

export interface CardColors {
  background: string;
  /** Primary text and glyph color for content on this card. */
  text: string;
  /** Secondary text color for content on this card. */
  textSecondary: string;
}

/** Background and content colors for a card variant. Use it for text placed inside a card. */
export function getCardColors(theme: AppTheme, variant: CardVariant): CardColors {
  const { colors } = theme;
  switch (variant) {
    case 'surface':
      return { background: colors.surface, text: colors.text, textSecondary: colors.textSecondary };
    case 'plum':
      return { background: colors.plum, text: colors.onPlum, textSecondary: colors.onPlum };
    case 'lightPlum':
      return { background: colors.lightPlum, text: colors.onPlum, textSecondary: colors.onPlum };
  }
}

export interface CardProps {
  variant?: CardVariant;
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
}

/** Rounded container for grouped content: the plum, light-plum and surface cards in the designs. */
export function Card({ variant = 'surface', style, children }: CardProps) {
  const theme = useTheme();
  const { background } = getCardColors(theme, variant);

  return <View style={[styles.card, { backgroundColor: background }, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: Spacing.md,
  },
});
