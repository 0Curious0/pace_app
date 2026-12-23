import { getTheme } from '@/constants/theme';

import { getCardColors } from '../card';

describe('getCardColors', () => {
  it('uses the surface and normal text colors for a surface card', () => {
    const theme = getTheme('money', 'light');

    expect(getCardColors(theme, 'surface')).toEqual({
      background: theme.colors.surface,
      text: theme.colors.text,
      textSecondary: theme.colors.textSecondary,
    });
  });

  it.each([
    ['plum', 'plum'],
    ['lightPlum', 'lightPlum'],
  ] as const)('uses the %s color with on-plum text for a %s card', (variant, token) => {
    const theme = getTheme('money', 'dark');

    expect(getCardColors(theme, variant)).toEqual({
      background: theme.colors[token],
      text: theme.colors.onPlum,
      textSecondary: theme.colors.onPlum,
    });
  });

  it('changes the plum card between light and dark themes', () => {
    const light = getCardColors(getTheme('money', 'light'), 'plum').background;
    const dark = getCardColors(getTheme('money', 'dark'), 'plum').background;

    expect(light).toBe('#48204D');
    expect(dark).toBe('#201C20');
  });
});
