/**
 * App state, saved on the phone with AsyncStorage. A tiny external store so
 * every screen reads the same data and re-renders when it changes.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';

import { getProgram } from '@/data/programs';

export interface TestResult {
  date: string;
  pushups?: number;
  situps?: number;
  pullups?: number;
  runSecs?: number;
}

export type ThemePref = 'system' | 'light' | 'dark';
export type Goal = 'gain' | 'fit' | 'army';

export interface State {
  loaded: boolean;
  onboarded: boolean;
  name: string;
  goal: Goal | null;
  themePref: ThemePref;
  programId: string | null;
  mealPlanId: string;
  /** sessionId → when it was finished and how long it took */
  done: Record<string, { at: string; secs: number }>;
  weights: { date: string; kg: number }[];
  tests: TestResult[];
}

const KEY = '@9tofit/state/v1';

const initial: State = {
  loaded: false,
  onboarded: false,
  name: '',
  goal: null,
  themePref: 'system',
  programId: null,
  mealPlanId: 'bulk-budget',
  done: {},
  weights: [],
  tests: [],
};

let state: State = initial;
const listeners = new Set<() => void>();
let markLoaded: () => void = () => {};
const loadedPromise = new Promise<void>((r) => (markLoaded = r));

/** Resolves once saved state has been read from the phone. */
export const whenLoaded = () => loadedPromise;

export function subscribe(l: () => void) {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}

function emit() {
  listeners.forEach((l) => l());
}

function persist() {
  const { loaded: _loaded, ...rest } = state;
  AsyncStorage.setItem(KEY, JSON.stringify(rest)).catch(() => {});
}

export function setState(update: Partial<State> | ((s: State) => Partial<State>)) {
  const patch = typeof update === 'function' ? update(state) : update;
  state = { ...state, ...patch };
  emit();
  persist();
}

export async function loadState() {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    const saved = raw ? (JSON.parse(raw) as Partial<State>) : {};
    state = { ...initial, ...saved, loaded: true };
  } catch {
    state = { ...initial, loaded: true };
  }
  emit();
  markLoaded();
}

export function useStore<T>(select: (s: State) => T): T {
  return useSyncExternalStore(subscribe, () => select(state));
}

export const getState = () => state;

// ── Sync helpers ──

/** The part of the state that follows your account to other phones (theme stays per phone). */
export type Synced = Pick<State, 'onboarded' | 'name' | 'goal' | 'programId' | 'mealPlanId' | 'done' | 'weights' | 'tests'>;

export function pickSynced(s: State): Synced {
  const { onboarded, name, goal, programId, mealPlanId, done, weights, tests } = s;
  return { onboarded, name, goal, programId, mealPlanId, done, weights, tests };
}

/**
 * Combine this phone's progress with the account's progress the first time
 * you sign in, so nothing done offline or on another phone is lost.
 */
export function mergeSynced(local: Synced, remote: Partial<Synced>): Synced {
  const profile = remote.onboarded ? remote : local;
  const weights = new Map<string, { date: string; kg: number }>();
  for (const w of [...(remote.weights ?? []), ...local.weights]) weights.set(w.date, w);
  const tests = new Map<string, TestResult>();
  for (const t of [...(remote.tests ?? []), ...local.tests]) tests.set(JSON.stringify(t), t);
  return {
    onboarded: local.onboarded || !!remote.onboarded,
    name: profile.name || local.name || remote.name || '',
    goal: profile.goal ?? local.goal ?? null,
    programId: profile.programId ?? local.programId ?? null,
    mealPlanId: profile.mealPlanId ?? local.mealPlanId,
    done: { ...(remote.done ?? {}), ...local.done },
    weights: [...weights.values()].sort((a, b) => a.date.localeCompare(b.date)),
    tests: [...tests.values()].sort((a, b) => a.date.localeCompare(b.date)),
  };
}

/** Wipe everything except the theme (used when you sign out or reset). */
export function resetAll() {
  const { themePref } = state;
  setState({ ...initial, loaded: true, themePref });
}

// ── Actions ──

export function startProgram(programId: string) {
  setState({ programId });
}

export function markDone(sessionId: string, secs: number) {
  setState((s) => ({ done: { ...s.done, [sessionId]: { at: new Date().toISOString(), secs } } }));
}

export function logWeight(kg: number) {
  const date = todayKey();
  setState((s) => ({ weights: [...s.weights.filter((w) => w.date !== date), { date, kg }].sort((a, b) => a.date.localeCompare(b.date)) }));
}

export function logTest(result: Omit<TestResult, 'date'>) {
  setState((s) => ({ tests: [...s.tests, { date: todayKey(), ...result }] }));
}

export function resetProgress(programId: string) {
  setState((s) => ({
    done: Object.fromEntries(Object.entries(s.done).filter(([id]) => !id.startsWith(programId + ':'))),
  }));
}

/** Finish onboarding: pick the program and meal plan that fit the goal. */
export function completeOnboarding(o: { name: string; goal: Goal; kg?: number }) {
  const program = o.goal === 'army' ? 'army' : o.goal === 'gain' ? 'bulk' : 'starter';
  const meal = o.goal === 'army' ? 'army-fuel' : o.goal === 'gain' ? 'bulk-budget' : 'lean';
  setState((s) => ({
    onboarded: true,
    name: o.name.trim(),
    goal: o.goal,
    // Keep a program the user has already made progress in; otherwise follow the goal.
    programId: s.programId && doneCount(s.programId, s.done) > 0 ? s.programId : program,
    mealPlanId: meal,
    weights: o.kg ? [...s.weights.filter((w) => w.date !== todayKey()), { date: todayKey(), kg: o.kg }] : s.weights,
  }));
}

// ── Derived ──

export function todayKey(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** The first session in program order that has not been done yet. */
export function nextSession(programId: string, done: State['done']): { week: number; day: number } | null {
  const p = getProgram(programId);
  for (let w = 1; w <= p.weeks; w++) {
    for (let d = 0; d < p.days.length; d++) {
      if (!done[`${programId}:w${w}d${d}`]) return { week: w, day: d };
    }
  }
  return null;
}

export function doneCount(programId: string, done: State['done']) {
  return Object.keys(done).filter((id) => id.startsWith(programId + ':')).length;
}

/** Consecutive days (ending today or yesterday) with at least one finished session. */
export function streak(done: State['done'], now = new Date()) {
  const days = new Set(Object.values(done).map((d) => todayKey(new Date(d.at))));
  const cursor = new Date(now);
  if (!days.has(todayKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  let n = 0;
  while (days.has(todayKey(cursor))) {
    n++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return n;
}
