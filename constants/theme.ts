/**
 * 9tofit palette: night black, Naija green, white, and an olive/khaki accent
 * reserved for The Army Guy.
 */
export const C = {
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
  army: '#B7A36A',
  armyDeep: '#4A4A2A',
  onArmy: '#14140A',
  danger: '#FF5A4E',
  warn: '#F5B53D',
} as const;

export const R = { sm: 10, md: 16, lg: 22, xl: 28 } as const;

export const F = {
  /** Display numbers and titles */
  heavy: '900' as const,
  bold: '700' as const,
  semi: '600' as const,
};
