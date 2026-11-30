/**
 * 9tofit palettes: night black or daylight white, Naija green, and an
 * olive/khaki accent reserved for The Army Guy.
 *
 * `C` always reads the active palette. Styles built with `themed()` are
 * rebuilt the first time they are read after the theme changes, and the root
 * layout remounts the screens, so everything picks up the new colours.
 */
import { StyleSheet } from 'react-native';

const dark = {
  bg: '#0A0C0A',
  surface: '#131713',
  surface2: '#1B211B',
  line: 'rgba(255,255,255,0.08)',
  text: '#F4F7F2',
  muted: '#9AA59A',
  faint: '#5E685E',
  green: '#1DB954',
  greenDeep: '#0F7A38',
  onGreen: '#04150A',
  greenLine: 'rgba(29,185,84,0.35)',
  army: '#B7A36A',
  armyDeep: '#4A4A2A',
  onArmy: '#14140A',
  armySurface: '#17170F',
  armyLine: 'rgba(183,163,106,0.4)',
  armyStencil: 'rgba(183,163,106,0.08)',
  danger: '#FF5A4E',
  warn: '#F5B53D',
  warnSurface: 'rgba(245,181,61,0.08)',
  warnLine: 'rgba(245,181,61,0.3)',
};

export type Palette = typeof dark;

const light: Palette = {
  bg: '#F4F6F2',
  surface: '#FFFFFF',
  surface2: '#E9EEE7',
  line: 'rgba(12,20,13,0.09)',
  text: '#0C140D',
  muted: '#58635A',
  faint: '#949E95',
  green: '#0E8A3F',
  greenDeep: '#0A6B30',
  onGreen: '#FFFFFF',
  greenLine: 'rgba(14,138,63,0.35)',
  army: '#7A6528',
  armyDeep: '#D9CFAE',
  onArmy: '#FFFFFF',
  armySurface: '#F5F0DF',
  armyLine: 'rgba(122,101,40,0.35)',
  armyStencil: 'rgba(122,101,40,0.08)',
  danger: '#C8352B',
  warn: '#A8700B',
  warnSurface: 'rgba(168,112,11,0.08)',
  warnLine: 'rgba(168,112,11,0.3)',
};

export type Scheme = 'light' | 'dark';

let scheme: Scheme = 'dark';
let current: Palette = dark;
let version = 0;

export function setScheme(next: Scheme) {
  if (next === scheme) return;
  scheme = next;
  current = next === 'light' ? light : dark;
  version++;
}

export const getScheme = () => scheme;
export const palettes = { light, dark };

/** The active palette. Read colours at render time (C.green), never copy them into module constants. */
export const C = new Proxy({} as Palette, {
  get: (_t, key) => current[key as keyof Palette],
});

type Styles = Parameters<typeof StyleSheet.create>[0];

/** A StyleSheet that is rebuilt from the active palette whenever the theme changes. */
export function themed<S extends Styles>(make: () => S & Styles): Readonly<S> {
  let cache: Readonly<S> | null = null;
  let builtFor = -1;
  const get = () => {
    if (builtFor !== version || !cache) {
      cache = StyleSheet.create(make()) as Readonly<S>;
      builtFor = version;
    }
    return cache;
  };
  return new Proxy({} as Readonly<S>, { get: (_t, key) => get()[key as keyof S] });
}

export const R = { sm: 10, md: 16, lg: 22, xl: 28 } as const;

export const F = {
  /** Display numbers and titles */
  heavy: '900' as const,
  bold: '700' as const,
  semi: '600' as const,
};
