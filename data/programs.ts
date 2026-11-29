/**
 * Training programs. Each program repeats a weekly set of day templates; reps,
 * holds and distances climb a little every week (progressive overload), and a
 * few weeks swap in special days such as fitness tests.
 */

export interface ItemTemplate {
  ex: string;
  sets: number;
  reps?: number;
  secs?: number;
  km?: number;
  /** Added per week after week 1 */
  incReps?: number;
  incSecs?: number;
  incKm?: number;
  /** Rest after each set, in seconds */
  rest: number;
  note?: string;
}

export interface DayTemplate {
  title: string;
  focus: string;
  kind?: 'workout' | 'test' | 'run' | 'challenge';
  note?: string;
  items: ItemTemplate[];
}

export interface Program {
  id: string;
  name: string;
  tagline: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  goal: string;
  weeks: number;
  tone: 'green' | 'army';
  description: string;
  warning?: string;
  days: DayTemplate[];
  /** Replace a given week's day (1-based week, 0-based day) */
  special?: Record<string, DayTemplate>;
}

export interface SessionItem {
  ex: string;
  sets: number;
  reps?: number;
  secs?: number;
  km?: number;
  rest: number;
  note?: string;
}

export interface Session {
  id: string;
  programId: string;
  week: number;
  day: number;
  title: string;
  focus: string;
  kind: NonNullable<DayTemplate['kind']>;
  note?: string;
  items: SessionItem[];
}

const WARM_UP: ItemTemplate[] = [
  { ex: 'jumping-jack', sets: 1, secs: 60, rest: 15 },
  { ex: 'high-knees', sets: 1, secs: 30, rest: 30 },
];

// ── Starter Pack ──
const starter: Program = {
  id: 'starter',
  name: 'Starter Pack',
  tagline: 'Build the base. Three days a week.',
  level: 'Beginner',
  goal: 'Get strong enough to train hard',
  weeks: 4,
  tone: 'green',
  description:
    'Never trained before, or coming back after a long break? Start here. Three full-body sessions a week, about 30 minutes each, with every rep counted for you.',
  days: [
    {
      title: 'Full Body A',
      focus: 'Push, legs, core',
      items: [
        ...WARM_UP,
        { ex: 'pushup', sets: 3, reps: 6, incReps: 2, rest: 60, note: 'Knee push-ups are fine. Stop 2 reps before failure.' },
        { ex: 'squat', sets: 3, reps: 12, incReps: 3, rest: 60 },
        { ex: 'table-row', sets: 3, reps: 6, incReps: 2, rest: 60 },
        { ex: 'glute-bridge', sets: 2, reps: 10, incReps: 2, rest: 45 },
        { ex: 'plank', sets: 3, secs: 20, incSecs: 10, rest: 45 },
      ],
    },
    {
      title: 'Full Body B',
      focus: 'Legs, pull, conditioning',
      items: [
        ...WARM_UP,
        { ex: 'lunge', sets: 3, reps: 10, incReps: 2, rest: 60 },
        { ex: 'chair-dip', sets: 3, reps: 6, incReps: 2, rest: 60 },
        { ex: 'towel-row', sets: 3, reps: 8, incReps: 2, rest: 60 },
        { ex: 'wall-sit', sets: 2, secs: 30, incSecs: 10, rest: 45 },
        { ex: 'mountain-climber', sets: 3, secs: 20, incSecs: 5, rest: 40 },
      ],
    },
    {
      title: 'Full Body C',
      focus: 'Strength test drive',
      items: [
        ...WARM_UP,
        { ex: 'pushup', sets: 4, reps: 5, incReps: 2, rest: 60, note: 'Slow: 3 seconds down.' },
        { ex: 'split-squat', sets: 3, reps: 6, incReps: 2, rest: 60, note: 'Reps per leg.' },
        { ex: 'pike-pushup', sets: 3, reps: 5, incReps: 1, rest: 60 },
        { ex: 'superman', sets: 3, secs: 20, incSecs: 5, rest: 40 },
        { ex: 'burpee', sets: 3, reps: 5, incReps: 1, rest: 60 },
      ],
    },
  ],
};

// ── Agege Bulk ──
const bulk: Program = {
  id: 'bulk',
  name: 'Agege Bulk',
  tagline: 'Gain size and weight with no gym.',
  level: 'Intermediate',
  goal: 'Build muscle and put on weight',
  weeks: 8,
  tone: 'green',
  description:
    'Four days a week: push, legs, pull and arms, then a full-body pump. Slow reps, short rests and a calorie surplus from the Bulk on a Budget meal plan. Muscle comes from training plus eating. Do both.',
  days: [
    {
      title: 'Push Day',
      focus: 'Chest, shoulders, triceps',
      items: [
        ...WARM_UP,
        { ex: 'decline-pushup', sets: 4, reps: 8, incReps: 1, rest: 75, note: '3 seconds down, explode up.' },
        { ex: 'wide-pushup', sets: 3, reps: 12, incReps: 1, rest: 60 },
        { ex: 'pike-pushup', sets: 4, reps: 8, incReps: 1, rest: 75 },
        { ex: 'diamond-pushup', sets: 3, reps: 10, incReps: 1, rest: 60 },
        { ex: 'chair-dip', sets: 3, reps: 12, incReps: 2, rest: 60, note: 'Last set: as many as you can.' },
      ],
    },
    {
      title: 'Leg Day',
      focus: 'Quads, glutes, calves',
      items: [
        ...WARM_UP,
        { ex: 'split-squat', sets: 4, reps: 10, incReps: 1, rest: 75, note: 'Reps per leg. Hold a jerrycan when it gets easy.' },
        { ex: 'squat', sets: 4, reps: 20, incReps: 3, rest: 60, note: 'Pause 1 second at the bottom.' },
        { ex: 'glute-bridge', sets: 3, reps: 12, incReps: 2, rest: 45, note: 'Reps per leg.' },
        { ex: 'calf-raise', sets: 4, reps: 20, incReps: 2, rest: 45 },
        { ex: 'wall-sit', sets: 2, secs: 45, incSecs: 10, rest: 60 },
      ],
    },
    {
      title: 'Pull & Arms',
      focus: 'Back, biceps, grip',
      items: [
        ...WARM_UP,
        { ex: 'table-row', sets: 5, reps: 10, incReps: 1, rest: 75, note: 'Pause at the top. Use a pull-up bar if you have one.' },
        { ex: 'towel-row', sets: 4, reps: 12, incReps: 1, rest: 60, note: 'Palms up for biceps.' },
        { ex: 'superman', sets: 3, secs: 30, incSecs: 5, rest: 45 },
        { ex: 'diamond-pushup', sets: 3, reps: 12, incReps: 1, rest: 60 },
        { ex: 'plank', sets: 3, secs: 45, incSecs: 10, rest: 45 },
      ],
    },
    {
      title: 'Full Pump',
      focus: 'Everything, high volume',
      items: [
        ...WARM_UP,
        { ex: 'pushup', sets: 5, reps: 15, incReps: 2, rest: 45 },
        { ex: 'lunge', sets: 4, reps: 16, incReps: 2, rest: 45 },
        { ex: 'table-row', sets: 4, reps: 12, incReps: 1, rest: 45 },
        { ex: 'archer-pushup', sets: 3, reps: 6, incReps: 1, rest: 60 },
        { ex: 'leg-raise', sets: 3, reps: 12, incReps: 1, rest: 45 },
      ],
    },
  ],
};

// ── The Army Guy ──
const pstTest = (title: string, note: string): DayTemplate => ({
  title,
  focus: 'SEAL-style fitness test',
  kind: 'test',
  note,
  items: [
    ...WARM_UP,
    { ex: 'pushup', sets: 1, secs: 120, rest: 120, note: 'Max push-ups in 2 minutes. Only full reps count.' },
    { ex: 'situp', sets: 1, secs: 120, rest: 120, note: 'Max sit-ups in 2 minutes.' },
    { ex: 'pullup', sets: 1, rest: 180, note: 'Max pull-ups, no time limit, no kipping. No bar: max table rows.' },
    { ex: 'run', sets: 1, km: 2.4, rest: 0, note: '1.5 miles (2.4 km) for time. Log your time in Progress.' },
  ],
});

const army: Program = {
  id: 'army',
  name: 'The Army Guy',
  tagline: 'SEAL-style training. Five days a week. No excuses.',
  level: 'Advanced',
  goal: 'Military-grade fitness and mental toughness',
  weeks: 8,
  tone: 'army',
  description:
    'Modelled on the fitness test and training style of US Navy SEAL candidates: huge push-up and sit-up volume, pull strength, road runs, pyramids and grinders. Adapted for a Nigerian home with no gym: table rows when there is no bar, and the swim swapped for extra running. You test yourself in week 1, week 4 and week 8, and the last day is the home version of "Murph", the workout named after Navy SEAL Lt. Michael Murphy.',
  warning:
    'This is hard on purpose. Do the Starter Pack first if you cannot do 20 push-ups. Get a medical check if you have any heart, joint or blood pressure condition. Train early or late to avoid the midday heat, and drink water. 9tofit is not affiliated with the US Navy.',
  days: [
    {
      title: 'PT Volume',
      focus: 'Push-ups, sit-ups, pull',
      items: [
        ...WARM_UP,
        { ex: 'pushup', sets: 5, reps: 20, incReps: 3, rest: 60 },
        { ex: 'situp', sets: 5, reps: 25, incReps: 3, rest: 45 },
        { ex: 'pullup', sets: 4, reps: 6, incReps: 1, rest: 90, note: 'No bar: table rows, double the reps.' },
        { ex: 'flutter-kick', sets: 3, reps: 30, incReps: 5, rest: 45 },
        { ex: 'diamond-pushup', sets: 3, reps: 12, incReps: 2, rest: 60 },
      ],
    },
    {
      title: 'Road Work',
      focus: 'Steady run',
      kind: 'run',
      items: [
        { ex: 'run', sets: 1, km: 3, incKm: 0.5, rest: 0, note: 'Conversational pace. You should be able to talk in short sentences.' },
        { ex: 'plank', sets: 3, secs: 60, incSecs: 10, rest: 45 },
      ],
    },
    {
      title: 'The Pyramid',
      focus: 'Ladder up, ladder down',
      kind: 'challenge',
      note: 'Climb from step 1 to step 10, then back down to 1. At each step do: pull-ups = step, push-ups = 2 × step, sit-ups = 3 × step. Rest as little as you can. Full pyramid: 100 pull-ups, 200 push-ups, 300 sit-ups.',
      items: [
        ...WARM_UP,
        { ex: 'pullup', sets: 19, rest: 0, note: 'Reps = step number (1, 2, 3 … 10 … 1). No bar: table rows ×2.' },
        { ex: 'pushup', sets: 19, rest: 0, note: 'Reps = 2 × step number.' },
        { ex: 'situp', sets: 19, rest: 30, note: 'Reps = 3 × step number. Rest only here.' },
      ],
    },
    {
      title: 'Intervals & Ruck',
      focus: 'Speed and load',
      kind: 'run',
      items: [
        { ex: 'jumping-jack', sets: 1, secs: 60, rest: 30 },
        { ex: 'run', sets: 6, km: 0.4, rest: 90, note: '400 m hard (about 1 lap of a track), walk 90 s between. Add 1 rep every 2 weeks.' },
        { ex: 'ruck', sets: 1, km: 3, incKm: 0.5, rest: 0, note: 'Backpack at 10–15% of your body weight.' },
      ],
    },
    {
      title: 'The Grinder',
      focus: 'Full-body circuit, 4 rounds',
      kind: 'challenge',
      note: 'Do every exercise back to back, rest 2 minutes, repeat for 4 rounds.',
      items: [
        { ex: 'eight-count', sets: 4, reps: 10, incReps: 2, rest: 0 },
        { ex: 'bear-crawl', sets: 4, secs: 45, incSecs: 5, rest: 0 },
        { ex: 'jump-squat', sets: 4, reps: 15, incReps: 2, rest: 0 },
        { ex: 'flutter-kick', sets: 4, reps: 25, incReps: 5, rest: 0 },
        { ex: 'plank', sets: 4, secs: 45, incSecs: 5, rest: 120 },
      ],
    },
  ],
  special: {
    'w1d0': pstTest('Baseline Test', 'Find out where you stand. Log every number in Progress; you will beat them in week 4.'),
    'w4d0': pstTest('Mid-Point Test', 'Four weeks in. Compare with your baseline.'),
    'w8d0': pstTest('Final Test', 'The one that counts. Leave everything on the floor.'),
    'w8d4': {
      title: 'Home Murph',
      focus: 'The final boss',
      kind: 'challenge',
      note: 'In honour of Navy SEAL Lt. Michael P. Murphy. Run 1 mile, then 100 pull-ups, 200 push-ups and 300 squats, partitioned however you like (20 rounds of 5-10-15 is classic), then run another mile. No bar: 150 table rows. Wear a loaded backpack if you are a madman.',
      items: [
        { ex: 'run', sets: 1, km: 1.6, rest: 0, note: '1 mile.' },
        { ex: 'pullup', sets: 20, reps: 5, rest: 0, note: 'Or table rows: 20 × 8.' },
        { ex: 'pushup', sets: 20, reps: 10, rest: 0 },
        { ex: 'squat', sets: 20, reps: 15, rest: 0 },
        { ex: 'run', sets: 1, km: 1.6, rest: 0, note: '1 mile. Finish it.' },
      ],
    },
  },
};

export const programs: Program[] = [starter, bulk, army];

export function getProgram(id: string): Program {
  const p = programs.find((x) => x.id === id);
  if (!p) throw new Error(`Unknown program: ${id}`);
  return p;
}

/** Build the concrete session for a week (1-based) and day (0-based). */
export function buildSession(programId: string, week: number, day: number): Session {
  const p = getProgram(programId);
  const special = p.special?.[`w${week}d${day}`];
  const t = special ?? p.days[day];
  const n = special ? 0 : week - 1;
  return {
    id: `${programId}:w${week}d${day}`,
    programId,
    week,
    day,
    title: t.title,
    focus: t.focus,
    kind: t.kind ?? 'workout',
    note: t.note,
    items: t.items.map((i) => ({
      ex: i.ex,
      sets: i.sets,
      reps: i.reps !== undefined ? i.reps + (i.incReps ?? 0) * n : undefined,
      secs: i.secs !== undefined ? i.secs + (i.incSecs ?? 0) * n : undefined,
      km: i.km !== undefined ? Math.round((i.km + (i.incKm ?? 0) * n) * 10) / 10 : undefined,
      rest: i.rest,
      note: i.note,
    })),
  };
}

export function totalSessions(p: Program) {
  return p.weeks * p.days.length;
}

/** Commonly cited SEAL screening test standards (push-ups and sit-ups in 2 minutes). */
export const pstStandards = {
  pushups: { min: 50, competitive: 100 },
  situps: { min: 50, competitive: 100 },
  pullups: { min: 10, competitive: 20 },
  /** 1.5 mile run, seconds: lower is better */
  runSecs: { min: 630, competitive: 570 },
};
