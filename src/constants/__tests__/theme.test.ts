import { getTheme, resolveThemeName } from '@/constants/theme';

describe('theme resolution', () => {
  it('resolves all four module/mode theme names', () => {
    expect(resolveThemeName('money', 'light')).toBe('moneyLight');
    expect(resolveThemeName('money', 'dark')).toBe('moneyDark');
    expect(resolveThemeName('progress', 'light')).toBe('progressLight');
    expect(resolveThemeName('progress', 'dark')).toBe('progressDark');
  });

  it('assigns Poppins fonts to money themes', () => {
    const light = getTheme('money', 'light');
    const dark = getTheme('money', 'dark');

    expect(light.name).toBe('moneyLight');
    expect(dark.name).toBe('moneyDark');
    expect(light.fonts.display).toContain('Poppins');
    expect(light.fonts.body).toContain('Poppins');
  });

  it('assigns Bricolage Grotesque, Space Grotesk, and Space Mono to progress themes', () => {
    const light = getTheme('progress', 'light');
    const dark = getTheme('progress', 'dark');

    expect(light.name).toBe('progressLight');
    expect(dark.name).toBe('progressDark');
    expect(light.fonts.display).toContain('BricolageGrotesque');
    expect(light.fonts.body).toContain('SpaceGrotesk');
    expect(light.fonts.mono).toContain('SpaceMono');
  });
});
