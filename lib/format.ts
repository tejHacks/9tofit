import type { SessionItem } from '@/data/programs';

export function clock(totalSecs: number) {
  const s = Math.max(0, Math.round(totalSecs));
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, '0')}`;
}

/** "5 × 20", "3 × 45 s", "2.4 km", "19 rounds" */
export function itemLabel(i: SessionItem) {
  if (i.km !== undefined) return i.sets > 1 ? `${i.sets} × ${km(i.km)}` : km(i.km);
  if (i.secs !== undefined) return i.sets > 1 ? `${i.sets} × ${i.secs} s` : clock(i.secs);
  if (i.reps !== undefined) return `${i.sets} × ${i.reps}`;
  return `${i.sets} rounds`;
}

export function km(n: number) {
  return n < 1 ? `${Math.round(n * 1000)} m` : `${n} km`;
}

export function greeting(d = new Date()) {
  const h = d.getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

/** Parse "9:45" or "9.45" into seconds. */
export function parseClock(text: string): number | undefined {
  const m = text.trim().match(/^(\d{1,2})[:.](\d{2})$/);
  if (!m) return undefined;
  const secs = Number(m[1]) * 60 + Number(m[2]);
  return Number(m[2]) < 60 ? secs : undefined;
}
