// Light and dark appearance. Handoff follows the phone's setting (app.json sets userInterfaceStyle to automatic)
// and has no setting of its own, as Apple's guidelines advise. Screens read colours through useTheme() and build
// their styles with makeStyles(), which keeps one StyleSheet per appearance.
import { createContext, useContext, useEffect, type ReactNode } from 'react';
import { Platform, StyleSheet, useColorScheme } from 'react-native';
import * as SystemUI from 'expo-system-ui';
import { elevation, palettes, type Palette, type Scheme } from './tokens';

type Theme = { scheme: Scheme; color: Palette; shadow: (typeof elevation)[Scheme] };

const themes: Record<Scheme, Theme> = {
  light: { scheme: 'light', color: palettes.light, shadow: elevation.light },
  dark: { scheme: 'dark', color: palettes.dark, shadow: elevation.dark },
};

const ThemeContext = createContext<Theme>(themes.light);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const scheme: Scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const theme = themes[scheme];
  useEffect(() => {
    // The window behind the app (seen while it loads and behind the keyboard on Android) matches the ground.
    void SystemUI.setBackgroundColorAsync(theme.color.ground).catch(() => undefined);
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      document.documentElement.style.colorScheme = scheme;
      document.body.style.backgroundColor = theme.color.ground;
    }
  }, [scheme, theme]);
  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext);
}

/** A hook that returns `factory`'s styles for the current appearance, built once per appearance. */
// Styles is the same contextual type StyleSheet.create gives its argument, so literal values keep their types.
type Styles = Parameters<typeof StyleSheet.create>[0];
export function makeStyles<T extends Styles>(factory: (color: Palette, theme: Theme) => T & Styles) {
  const cache: Partial<Record<Scheme, Readonly<T>>> = {};
  return function useStyles(): Readonly<T> {
    const theme = useTheme();
    return (cache[theme.scheme] ??= StyleSheet.create(factory(theme.color, theme)));
  };
}
