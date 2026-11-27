'use client';

import * as React from 'react';
import { APPEARANCE_KEY, DEFAULT_APPEARANCE, applyAppearance, resolveDark, sanitizeAppearance, type Appearance } from '@/lib/appearance';

interface ThemeContextValue {
  appearance: Appearance;
  setAppearance: (next: Appearance) => void;
  /** the theme actually shown right now */
  isDark: boolean;
}

const ThemeContext = React.createContext<ThemeContextValue>({
  appearance: DEFAULT_APPEARANCE,
  setAppearance: () => {},
  isDark: false,
});

export function useTheme() {
  return React.useContext(ThemeContext);
}

function readSaved(): Appearance {
  try {
    return sanitizeAppearance(JSON.parse(localStorage.getItem(APPEARANCE_KEY) || '{}'));
  } catch {
    return DEFAULT_APPEARANCE;
  }
}

/**
 * Light / dark / system theme, accent colour and density. The choice is kept
 * in this browser (read before first paint by the script in the root layout)
 * and mirrored to the account by <AppearanceSync/>.
 */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [appearance, setState] = React.useState<Appearance>(DEFAULT_APPEARANCE);
  const [systemDark, setSystemDark] = React.useState(false);

  React.useEffect(() => {
    setState(readSaved());
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    setSystemDark(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  React.useEffect(() => {
    applyAppearance(document.documentElement, appearance, systemDark);
  }, [appearance, systemDark]);

  const setAppearance = React.useCallback((next: Appearance) => {
    const clean = sanitizeAppearance(next);
    setState(clean);
    try {
      localStorage.setItem(APPEARANCE_KEY, JSON.stringify(clean));
    } catch {
      /* private mode */
    }
  }, []);

  const value = React.useMemo(
    () => ({ appearance, setAppearance, isDark: resolveDark(appearance.mode, systemDark) }),
    [appearance, setAppearance, systemDark]
  );
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
