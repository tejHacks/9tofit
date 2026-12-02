jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));

import { mergeSynced, type Synced } from '@/lib/store';

const base: Synced = { onboarded: false, name: '', goal: null, programId: null, mealPlanId: 'bulk-budget', done: {}, weights: [], tests: [] };

describe('mergeSynced', () => {
  it('keeps sessions, weights and tests from both phone and cloud', () => {
    const local: Synced = { ...base, onboarded: true, name: 'Tunde', done: { 'bulk:w1d0': { at: 'a', secs: 1 } }, weights: [{ date: '2026-12-01', kg: 70 }] };
    const remote: Partial<Synced> = { ...base, onboarded: true, name: 'Tunde', done: { 'bulk:w1d1': { at: 'b', secs: 2 } }, weights: [{ date: '2026-11-20', kg: 68 }] };
    const m = mergeSynced(local, remote);
    expect(Object.keys(m.done).sort()).toEqual(['bulk:w1d0', 'bulk:w1d1']);
    expect(m.weights.map((w) => w.kg)).toEqual([68, 70]);
  });

  it('uses the account profile when the account has already been set up', () => {
    const local: Synced = { ...base };
    const remote: Partial<Synced> = { ...base, onboarded: true, name: 'Ada', goal: 'army', programId: 'army', mealPlanId: 'army-fuel' };
    const m = mergeSynced(local, remote);
    expect(m).toMatchObject({ onboarded: true, name: 'Ada', goal: 'army', programId: 'army', mealPlanId: 'army-fuel' });
  });

  it('keeps the phone profile for a brand new account', () => {
    const local: Synced = { ...base, onboarded: true, name: 'Kola', goal: 'gain', programId: 'bulk' };
    const m = mergeSynced(local, {});
    expect(m).toMatchObject({ onboarded: true, name: 'Kola', programId: 'bulk' });
  });

  it('does not duplicate the same weigh-in day', () => {
    const w = { date: '2026-12-01', kg: 70 };
    const m = mergeSynced({ ...base, weights: [w] }, { weights: [{ ...w, kg: 69 }] });
    expect(m.weights).toEqual([w]);
  });
});
