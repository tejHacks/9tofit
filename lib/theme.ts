import { useColorScheme } from 'react-native';

import { setScheme, type Scheme } from '@/constants/theme';
import { useStore } from '@/lib/store';

/**
 * Resolve the theme (your choice, or the phone's setting) and apply it.
 * Every screen calls this so it re-renders with the new palette when the
 * theme changes.
 */
export function useTheme(): Scheme {
  const pref = useStore((s) => s.themePref);
  const system = useColorScheme();
  const scheme: Scheme = pref === 'system' ? (system === 'light' ? 'light' : 'dark') : pref;
  setScheme(scheme);
  return scheme;
}
