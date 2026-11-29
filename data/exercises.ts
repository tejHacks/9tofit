/**
 * Every exercise in 9tofit needs nothing but your body and what is already in
 * the house: the floor, a wall, a sturdy chair or table, a towel. Optional
 * "home weights" (a bag of rice, a filled jerrycan, a backpack of books) are
 * listed as progressions, never required.
 */

export type Muscle = 'chest' | 'back' | 'shoulders' | 'arms' | 'legs' | 'glutes' | 'core' | 'full' | 'cardio';

export interface Exercise {
  id: string;
  name: string;
  muscles: Muscle[];
  /** Reps-based or held/worked for time */
  kind: 'reps' | 'time' | 'distance';
  steps: string[];
  tip: string;
  easier?: string;
  harder?: string;
  /** What from the house it uses, if anything */
  prop?: string;
}

export const exercises: Exercise[] = [
  // ── Push ──
  {
    id: 'pushup',
    name: 'Push-up',
    muscles: ['chest', 'arms', 'shoulders', 'core'],
    kind: 'reps',
    steps: [
      'Hands a little wider than your shoulders, body straight from head to heel.',
      'Lower until your chest is a fist from the floor, elbows at about 45°.',
      'Push the floor away and lock out at the top.',
    ],
    tip: 'Squeeze your bum and brace your belly. No sagging hips.',
    easier: 'Knee push-ups, or hands on a chair.',
    harder: 'Feet on a chair (decline), or a backpack of books on your back.',
  },
  {
    id: 'diamond-pushup',
    name: 'Diamond push-up',
    muscles: ['arms', 'chest'],
    kind: 'reps',
    steps: ['Thumbs and index fingers touch under your chest in a diamond.', 'Lower slowly, elbows close to your sides.', 'Press up hard.'],
    tip: 'This one builds your triceps, the back of your arm. That is two-thirds of a big arm.',
    easier: 'Close-grip push-ups with hands under your shoulders.',
  },
  {
    id: 'wide-pushup',
    name: 'Wide push-up',
    muscles: ['chest', 'shoulders'],
    kind: 'reps',
    steps: ['Hands well outside your shoulders.', 'Lower with control and feel the stretch across your chest.', 'Press up.'],
    tip: 'Go slow on the way down, 3 seconds. That is where chest grows.',
  },
  {
    id: 'decline-pushup',
    name: 'Decline push-up',
    muscles: ['chest', 'shoulders', 'arms'],
    kind: 'reps',
    prop: 'Chair, bed or step',
    steps: ['Feet up on a chair or bed, hands on the floor.', 'Lower your chest to the floor.', 'Press back up, body straight.'],
    tip: 'Hits the upper chest, the part that fills out a shirt.',
    easier: 'Regular push-ups.',
    harder: 'Higher surface, or pause 2 seconds at the bottom.',
  },
  {
    id: 'pike-pushup',
    name: 'Pike push-up',
    muscles: ['shoulders', 'arms'],
    kind: 'reps',
    steps: ['Hips high, body in an upside-down V.', 'Bend your elbows and lower the top of your head toward the floor.', 'Press back up.'],
    tip: 'Your home shoulder press. Put feet on a chair to make it harder.',
    harder: 'Feet on a chair (elevated pike).',
  },
  {
    id: 'chair-dip',
    name: 'Chair dip',
    muscles: ['arms', 'chest'],
    kind: 'reps',
    prop: 'Sturdy chair or bed edge',
    steps: ['Hands on the edge of a sturdy chair behind you, legs out in front.', 'Bend your elbows to 90°, keeping your back close to the chair.', 'Press up to straight arms.'],
    tip: 'Make sure the chair cannot slide. Put it against a wall.',
    easier: 'Bend your knees and keep your feet close.',
    harder: 'Feet on another chair.',
  },
  {
    id: 'archer-pushup',
    name: 'Archer push-up',
    muscles: ['chest', 'arms'],
    kind: 'reps',
    steps: ['Very wide hands.', 'Lower toward one hand while the other arm stays straight.', 'Press up and alternate sides.'],
    tip: 'A step toward one-arm push-ups. Count each side as one rep.',
    easier: 'Wide push-ups.',
  },
  // ── Pull ──
  {
    id: 'table-row',
    name: 'Table row',
    muscles: ['back', 'arms'],
    kind: 'reps',
    prop: 'Sturdy table',
    steps: [
      'Lie under a solid table and grip the edge with both hands.',
      'Body straight, heels on the floor, pull your chest to the table.',
      'Lower slowly to straight arms.',
    ],
    tip: 'Test the table first. A heavy dining table works; a plastic one does not.',
    easier: 'Bend your knees with your feet flat.',
    harder: 'Feet up on a chair, or pause 2 seconds at the top.',
  },
  {
    id: 'towel-row',
    name: 'Door towel row',
    muscles: ['back', 'arms'],
    kind: 'reps',
    prop: 'Towel and a solid door',
    steps: [
      'Loop a strong towel around both handles of a closed, solid door.',
      'Hold both ends, lean back with straight arms, feet close to the door.',
      'Row yourself in until your hands reach your ribs.',
    ],
    tip: 'Only on a door that opens away from you, so pulling shuts it tighter.',
  },
  {
    id: 'pullup',
    name: 'Pull-up',
    muscles: ['back', 'arms'],
    kind: 'reps',
    prop: 'Any bar: playground, school field, sturdy branch',
    steps: ['Hang with palms facing away, hands shoulder-width.', 'Pull until your chin clears the bar.', 'Lower all the way down.'],
    tip: 'No bar? Do table rows instead. Same reps plus 50%.',
    easier: 'Jump up and lower yourself slowly over 5 seconds (negatives).',
  },
  {
    id: 'superman',
    name: 'Superman hold',
    muscles: ['back', 'glutes'],
    kind: 'time',
    steps: ['Lie face down, arms stretched forward.', 'Lift your arms, chest and legs off the floor.', 'Hold, breathing slowly.'],
    tip: 'Builds the lower back that protects you on heavy days.',
  },
  // ── Legs ──
  {
    id: 'squat',
    name: 'Squat',
    muscles: ['legs', 'glutes'],
    kind: 'reps',
    steps: ['Feet shoulder-width, toes slightly out.', 'Sit back and down until your thighs are at least parallel.', 'Drive up through your heels.'],
    tip: 'Chest up, knees follow your toes.',
    harder: 'Hold a bag of rice or a filled jerrycan at your chest.',
  },
  {
    id: 'jump-squat',
    name: 'Jump squat',
    muscles: ['legs', 'glutes', 'cardio'],
    kind: 'reps',
    steps: ['Squat down.', 'Explode up as high as you can.', 'Land softly and go straight into the next one.'],
    tip: 'Land quietly. If the neighbours hear you, you are landing too hard.',
  },
  {
    id: 'split-squat',
    name: 'Bulgarian split squat',
    muscles: ['legs', 'glutes'],
    kind: 'reps',
    prop: 'Chair or bed',
    steps: ['Back foot on a chair behind you, front foot about two steps forward.', 'Lower until your back knee nearly touches the floor.', 'Drive up through the front heel. Reps are per leg.'],
    tip: 'The best leg builder with no weights. It will humble you.',
    harder: 'Hold a filled jerrycan or bucket of water.',
  },
  {
    id: 'lunge',
    name: 'Walking lunge',
    muscles: ['legs', 'glutes'],
    kind: 'reps',
    steps: ['Step forward and lower your back knee toward the floor.', 'Push through the front foot into the next step.', 'Count each leg as one rep.'],
    tip: 'Short on space? Do reverse lunges on the spot.',
  },
  {
    id: 'glute-bridge',
    name: 'Single-leg glute bridge',
    muscles: ['glutes', 'legs'],
    kind: 'reps',
    steps: ['Lie on your back, one foot flat, the other leg in the air.', 'Push your hips up through the heel.', 'Squeeze at the top, lower slowly. Reps per leg.'],
    tip: 'Easier: both feet down.',
  },
  {
    id: 'calf-raise',
    name: 'Step calf raise',
    muscles: ['legs'],
    kind: 'reps',
    prop: 'A step or thick book',
    steps: ['Balls of your feet on a step, heels hanging off.', 'Rise as high as you can.', 'Lower your heels below the step.'],
    tip: 'Pause at the top. Do them on one leg when two gets easy.',
  },
  {
    id: 'wall-sit',
    name: 'Wall sit',
    muscles: ['legs'],
    kind: 'time',
    steps: ['Back flat against a wall.', 'Slide down until your thighs are parallel to the floor.', 'Hold.'],
    tip: 'Burn is normal. Breathe through it.',
  },
  // ── Core ──
  {
    id: 'plank',
    name: 'Plank',
    muscles: ['core'],
    kind: 'time',
    steps: ['Forearms down, elbows under shoulders.', 'Body in one straight line.', 'Hold, squeezing your belly and bum.'],
    tip: 'Quality over time. Stop when your hips drop.',
  },
  {
    id: 'situp',
    name: 'Sit-up',
    muscles: ['core'],
    kind: 'reps',
    steps: ['Knees bent, feet flat (hook them under a bed or chair).', 'Arms crossed on your chest.', 'Sit all the way up, then lower under control.'],
    tip: 'This is the Navy test style: elbows touch your thighs at the top.',
  },
  {
    id: 'flutter-kick',
    name: 'Flutter kicks',
    muscles: ['core'],
    kind: 'reps',
    steps: ['Lie on your back, hands under your hips.', 'Lift your legs a few inches and kick them up and down in small, fast moves.', 'One rep = left, right, left, right (a four-count).'],
    tip: 'A classic at military training. Keep your lower back pressed down.',
  },
  {
    id: 'leg-raise',
    name: 'Lying leg raise',
    muscles: ['core'],
    kind: 'reps',
    steps: ['Lie flat, hands under your hips.', 'Raise straight legs to vertical.', 'Lower slowly without touching the floor.'],
    tip: 'Slow down, no swinging.',
  },
  {
    id: 'mountain-climber',
    name: 'Mountain climbers',
    muscles: ['core', 'cardio'],
    kind: 'time',
    steps: ['Start in a push-up position.', 'Drive your knees to your chest one after the other, fast.', 'Keep your hips low.'],
    tip: 'Think sprinting on your hands.',
  },
  // ── Full body / conditioning ──
  {
    id: 'burpee',
    name: 'Burpee',
    muscles: ['full', 'cardio'],
    kind: 'reps',
    steps: ['Squat down and put your hands on the floor.', 'Jump your feet back, do a push-up.', 'Jump your feet in and leap up with hands overhead.'],
    tip: 'Find a rhythm you can hold. Steady beats fast and broken.',
  },
  {
    id: 'eight-count',
    name: '8-count bodybuilder',
    muscles: ['full', 'cardio'],
    kind: 'reps',
    steps: [
      '1 squat, hands down. 2 kick feet back. 3 down, 4 up (a push-up).',
      '5 feet apart, 6 feet together. 7 jump feet in, 8 stand up.',
      'Count it out loud.',
    ],
    tip: 'A staple of military PT for decades.',
  },
  {
    id: 'bear-crawl',
    name: 'Bear crawl',
    muscles: ['full', 'shoulders', 'core'],
    kind: 'time',
    steps: ['Hands and feet on the floor, knees an inch off the ground.', 'Crawl forward and back across the room.', 'Keep your back flat like a table.'],
    tip: 'Small room? Crawl 4 steps forward, 4 steps back.',
  },
  {
    id: 'jumping-jack',
    name: 'Jumping jacks',
    muscles: ['cardio'],
    kind: 'time',
    steps: ['Jump your feet wide and clap overhead.', 'Jump back together.', 'Keep a steady pace.'],
    tip: 'Warm-up king.',
  },
  {
    id: 'high-knees',
    name: 'High knees',
    muscles: ['cardio', 'legs'],
    kind: 'time',
    steps: ['Run on the spot.', 'Drive your knees to hip height.', 'Pump your arms.'],
    tip: 'Good for a hot room: you can stop and start fast.',
  },
  {
    id: 'run',
    name: 'Run',
    muscles: ['cardio', 'legs'],
    kind: 'distance',
    steps: ['Find a safe, flat route: an estate road, a school field or a stadium track.', 'Run at the pace given for the session.', 'Cool down by walking for 5 minutes.'],
    tip: 'Go early morning before the heat and traffic. Carry water.',
  },
  {
    id: 'ruck',
    name: 'Ruck walk',
    muscles: ['cardio', 'legs', 'back'],
    kind: 'distance',
    prop: 'Backpack with books, sand or water bottles',
    steps: ['Load a backpack to about 10–15% of your body weight.', 'Walk fast, chest up, straps tight.', 'Build distance week by week.'],
    tip: 'Rucking is how soldiers build legs and lungs. Start light.',
  },
];

const byId = new Map(exercises.map((e) => [e.id, e]));

export function getExercise(id: string): Exercise {
  const e = byId.get(id);
  if (!e) throw new Error(`Unknown exercise: ${id}`);
  return e;
}
