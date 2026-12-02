import { useColorScheme } from 'react-native';

import { setScheme, type Scheme } from '@/constants/theme';
import { useStore } from '@/lib/store';

/**
 * Resolve the theme (your choice, or the phone's setting) and apply it.
 * Every screen calls this so it re-renders with the new palette when the
 * theme changes. The intro and sign-up are always light.
 */
export function useTheme(): Scheme {
  const pref = useStore((s) => s.themePref);
  const onboarded = useStore((s) => s.onboarded);
  const system = useColorScheme();
  const scheme: Scheme = !onboarded ? 'light' : pref === 'system' ? (system === 'light' ? 'light' : 'dark') : pref;
  setScheme(scheme);
  return scheme;
}
