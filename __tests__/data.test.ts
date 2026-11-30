import { exercises, getExercise } from '@/data/exercises';
import { dayTotals, foods, getFood, mealPlans } from '@/data/meals';
import { buildSession, programs, totalSessions } from '@/data/programs';
import { clock, itemLabel, parseClock } from '@/lib/format';
import { nextSession, streak, todayKey } from '@/lib/store';

jest.mock('@react-native-async-storage/async-storage', () => ({ getItem: jest.fn(), setItem: jest.fn(() => Promise.resolve()) }));

describe('exercises', () => {
  it('have unique ids and how-to steps', () => {
    expect(new Set(exercises.map((e) => e.id)).size).toBe(exercises.length);
    for (const e of exercises) expect(e.steps.length).toBeGreaterThan(0);
  });
});

describe('programs', () => {
  it('only use exercises that exist, in every week and special day', () => {
    for (const p of programs)
      for (let w = 1; w <= p.weeks; w++)
        for (let d = 0; d < p.days.length; d++)
          for (const i of buildSession(p.id, w, d).items) expect(() => getExercise(i.ex)).not.toThrow();
  });

  it('special days point at real weeks and days', () => {
    for (const p of programs)
      for (const key of Object.keys(p.special ?? {})) {
        const [, w, d] = key.match(/^w(\d+)d(\d+)$/)!;
        expect(Number(w)).toBeLessThanOrEqual(p.weeks);
        expect(Number(d)).toBeLessThan(p.days.length);
      }
  });

  it('add reps every week', () => {
    const w1 = buildSession('army', 2, 0).items.find((i) => i.ex === 'pushup')!;
    const w3 = buildSession('army', 3, 0).items.find((i) => i.ex === 'pushup')!;
    expect(w3.reps! - w1.reps!).toBe(3);
  });

  it('The Army Guy tests in weeks 1, 4 and 8 and ends with Murph', () => {
    expect(buildSession('army', 1, 0).kind).toBe('test');
    expect(buildSession('army', 4, 0).kind).toBe('test');
    expect(buildSession('army', 8, 0).kind).toBe('test');
    const murph = buildSession('army', 8, 4);
    expect(murph.title).toBe('Home Murph');
    const total = (ex: string) => murph.items.filter((i) => i.ex === ex).reduce((t, i) => t + i.sets * (i.reps ?? 0), 0);
    expect([total('pullup'), total('pushup'), total('squat')]).toEqual([100, 200, 300]);
  });
});

describe('meals', () => {
  it('only reference foods that exist', () => {
    for (const p of mealPlans) for (const d of p.days) for (const m of d.meals) for (const f of m.foods) expect(() => getFood(f)).not.toThrow();
    expect(new Set(foods.map((f) => f.id)).size).toBe(foods.length);
  });

  it('daily totals roughly match each plan’s promise', () => {
    const target = { 'bulk-budget': 3300, 'army-fuel': 3400, lean: 2000 } as Record<string, number>;
    for (const p of mealPlans)
      for (const d of p.days) {
        const { kcal } = dayTotals(d);
        expect(Math.abs(kcal - target[p.id]) / target[p.id]).toBeLessThan(0.15);
      }
  });

  it('give the Army plan the most protein', () => {
    const avg = (id: string) => {
      const p = mealPlans.find((m) => m.id === id)!;
      return p.days.reduce((t, d) => t + dayTotals(d).protein, 0) / p.days.length;
    };
    expect(avg('army-fuel')).toBeGreaterThan(avg('lean'));
  });
});

describe('progress helpers', () => {
  it('finds the next session in order', () => {
    expect(nextSession('starter', {})).toEqual({ week: 1, day: 0 });
    const done = { 'starter:w1d0': { at: '', secs: 0 }, 'starter:w1d1': { at: '', secs: 0 } };
    expect(nextSession('starter', done)).toEqual({ week: 1, day: 2 });
    const all = Object.fromEntries(
      Array.from({ length: totalSessions(programs[0]) }, (_, i) => [`starter:w${Math.floor(i / 3) + 1}d${i % 3}`, { at: '', secs: 0 }]),
    );
    expect(nextSession('starter', all)).toBeNull();
  });

  it('counts a streak of consecutive days', () => {
    const now = new Date(2026, 10, 29, 9);
    const day = (n: number) => new Date(2026, 10, 29 - n, 8).toISOString();
    expect(streak({ a: { at: day(0), secs: 1 }, b: { at: day(1), secs: 1 }, c: { at: day(3), secs: 1 } }, now)).toBe(2);
    expect(streak({ a: { at: day(1), secs: 1 } }, now)).toBe(1);
    expect(streak({}, now)).toBe(0);
    expect(todayKey(now)).toBe('2026-11-29');
  });

  it('formats and parses times', () => {
    expect(clock(630)).toBe('10:30');
    expect(parseClock('9:45')).toBe(585);
    expect(parseClock('9:75')).toBeUndefined();
    expect(itemLabel({ ex: 'run', sets: 1, km: 0.4, rest: 0 })).toBe('400 m');
    expect(itemLabel({ ex: 'pushup', sets: 5, reps: 20, rest: 60 })).toBe('5 × 20');
  });
});

describe('onboarding and theme', () => {
  it('picks the program and meal plan that fit the goal', () => {
    const { completeOnboarding, getState, setState } = require('@/lib/store');
    setState({ programId: null, onboarded: false });
    completeOnboarding({ name: ' Tunde ', goal: 'army', kg: 70 });
    const s = getState();
    expect([s.onboarded, s.name, s.programId, s.mealPlanId]).toEqual([true, 'Tunde', 'army', 'army-fuel']);
    expect(s.weights.at(-1).kg).toBe(70);
  });

  it('switches palettes and rebuilds themed styles', () => {
    const { C, setScheme, themed, palettes } = require('@/constants/theme');
    const st = themed(() => ({ box: { backgroundColor: C.bg } }));
    setScheme('dark');
    expect(st.box.backgroundColor).toBe(palettes.dark.bg);
    setScheme('light');
    expect(C.bg).toBe(palettes.light.bg);
    expect(st.box.backgroundColor).toBe(palettes.light.bg);
    setScheme('dark');
  });
});
