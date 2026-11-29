/**
 * Nigerian home-cooked foods and meal plans.
 *
 * Calories and protein are rough estimates for a typical home portion as
 * described in `portion`. Recipes, oil and portion sizes vary a lot from
 * kitchen to kitchen, so treat the numbers as a guide, not a lab result.
 */

export interface Food {
  id: string;
  name: string;
  portion: string;
  kcal: number;
  protein: number;
  /** Rough cost band at a Nigerian market or buka */
  cost: '₦' | '₦₦' | '₦₦₦';
  tags: ('protein' | 'carb' | 'swallow' | 'soup' | 'snack' | 'drink' | 'fruit' | 'veg')[];
}

export const foods: Food[] = [
  // Breakfast staples
  { id: 'eggs2', name: 'Boiled eggs', portion: '2 large', kcal: 150, protein: 12, cost: '₦₦', tags: ['protein'] },
  { id: 'eggs3', name: 'Egg sauce (3 eggs, tomato, pepper)', portion: '3 eggs', kcal: 300, protein: 19, cost: '₦₦', tags: ['protein'] },
  { id: 'akara', name: 'Akara', portion: '5 balls', kcal: 300, protein: 12, cost: '₦', tags: ['protein', 'snack'] },
  { id: 'pap', name: 'Pap (ogi/akamu) with milk and sugar', portion: '1 bowl', kcal: 220, protein: 6, cost: '₦', tags: ['carb'] },
  { id: 'bread', name: 'Agege bread', portion: '4 slices', kcal: 320, protein: 10, cost: '₦', tags: ['carb'] },
  { id: 'oats', name: 'Oats with milk and banana', portion: '1 bowl', kcal: 380, protein: 13, cost: '₦₦', tags: ['carb'] },
  { id: 'yam-boiled', name: 'Boiled yam', portion: '3 medium slices', kcal: 350, protein: 4, cost: '₦₦', tags: ['carb'] },
  { id: 'plantain-boiled', name: 'Boiled unripe plantain', portion: '1 large', kcal: 250, protein: 2, cost: '₦', tags: ['carb'] },
  { id: 'dodo', name: 'Dodo (fried ripe plantain)', portion: '1 large plantain', kcal: 380, protein: 2, cost: '₦', tags: ['carb'] },
  { id: 'okpa', name: 'Okpa (Bambara nut pudding)', portion: '1 wrap', kcal: 400, protein: 18, cost: '₦', tags: ['protein', 'carb'] },
  { id: 'moimoi', name: 'Moi moi with egg', portion: '1 wrap', kcal: 280, protein: 15, cost: '₦', tags: ['protein'] },
  { id: 'noodles-egg', name: 'Noodles with 2 eggs', portion: '1 pack + 2 eggs', kcal: 480, protein: 19, cost: '₦', tags: ['carb', 'protein'] },
  { id: 'spaghetti', name: 'Jollof spaghetti with sardine', portion: '1 plate', kcal: 550, protein: 24, cost: '₦₦', tags: ['carb', 'protein'] },

  // Rice and beans
  { id: 'jollof', name: 'Jollof rice', portion: '1 plate (2 cooking spoons)', kcal: 480, protein: 8, cost: '₦₦', tags: ['carb'] },
  { id: 'fried-rice', name: 'Fried rice', portion: '1 plate', kcal: 520, protein: 10, cost: '₦₦', tags: ['carb'] },
  { id: 'white-rice-stew', name: 'White rice and stew', portion: '1 plate', kcal: 500, protein: 8, cost: '₦', tags: ['carb'] },
  { id: 'ofada', name: 'Ofada rice with ayamase', portion: '1 plate', kcal: 600, protein: 15, cost: '₦₦', tags: ['carb'] },
  { id: 'beans-porridge', name: 'Beans porridge (with palm oil)', portion: '1 plate', kcal: 420, protein: 20, cost: '₦', tags: ['protein', 'carb'] },
  { id: 'ewa-agoyin', name: 'Ewa agoyin and bread', portion: '1 plate + 3 slices', kcal: 650, protein: 25, cost: '₦', tags: ['protein', 'carb'] },
  { id: 'rice-beans', name: 'Rice and beans', portion: '1 plate', kcal: 500, protein: 16, cost: '₦', tags: ['carb', 'protein'] },

  // Swallow and soups
  { id: 'eba', name: 'Eba (garri)', portion: '1 medium wrap', kcal: 380, protein: 1, cost: '₦', tags: ['swallow'] },
  { id: 'pounded-yam', name: 'Pounded yam', portion: '1 medium wrap', kcal: 420, protein: 5, cost: '₦₦', tags: ['swallow'] },
  { id: 'amala', name: 'Amala', portion: '1 medium wrap', kcal: 350, protein: 3, cost: '₦', tags: ['swallow'] },
  { id: 'semo', name: 'Semo', portion: '1 medium wrap', kcal: 400, protein: 12, cost: '₦', tags: ['swallow'] },
  { id: 'tuwo', name: 'Tuwo shinkafa', portion: '1 medium wrap', kcal: 380, protein: 7, cost: '₦', tags: ['swallow'] },
  { id: 'egusi', name: 'Egusi soup with meat', portion: '1 bowl + 2 pieces meat', kcal: 450, protein: 28, cost: '₦₦', tags: ['soup', 'protein'] },
  { id: 'efo', name: 'Efo riro with fish', portion: '1 bowl + 1 piece fish', kcal: 330, protein: 25, cost: '₦₦', tags: ['soup', 'protein', 'veg'] },
  { id: 'okra', name: 'Okra soup with fish and ponmo', portion: '1 bowl', kcal: 280, protein: 22, cost: '₦₦', tags: ['soup', 'protein', 'veg'] },
  { id: 'ogbono', name: 'Ogbono soup with meat', portion: '1 bowl + 2 pieces meat', kcal: 420, protein: 26, cost: '₦₦', tags: ['soup', 'protein'] },
  { id: 'miyan-kuka', name: 'Miyan kuka with meat', portion: '1 bowl', kcal: 300, protein: 20, cost: '₦', tags: ['soup', 'protein'] },
  { id: 'banga', name: 'Banga soup with fish', portion: '1 bowl', kcal: 450, protein: 24, cost: '₦₦', tags: ['soup', 'protein'] },

  // Protein add-ons
  { id: 'chicken', name: 'Chicken (stewed or grilled)', portion: '1 quarter', kcal: 300, protein: 30, cost: '₦₦₦', tags: ['protein'] },
  { id: 'titus', name: 'Titus fish (mackerel)', portion: '1 medium piece', kcal: 260, protein: 24, cost: '₦₦', tags: ['protein'] },
  { id: 'beef', name: 'Beef (stew meat)', portion: '3 pieces', kcal: 250, protein: 26, cost: '₦₦', tags: ['protein'] },
  { id: 'suya', name: 'Suya', portion: '1 stick / 100 g', kcal: 270, protein: 26, cost: '₦₦', tags: ['protein', 'snack'] },
  { id: 'sardine', name: 'Sardines in oil', portion: '1 tin', kcal: 200, protein: 20, cost: '₦₦', tags: ['protein'] },
  { id: 'kilishi', name: 'Kilishi', portion: '50 g', kcal: 200, protein: 25, cost: '₦₦₦', tags: ['protein', 'snack'] },
  { id: 'milk', name: 'Powdered milk', portion: '3 tablespoons', kcal: 120, protein: 6, cost: '₦₦', tags: ['protein', 'drink'] },

  // Snacks and drinks
  { id: 'groundnut', name: 'Roasted groundnuts', portion: '1 big handful (50 g)', kcal: 290, protein: 13, cost: '₦', tags: ['snack', 'protein'] },
  { id: 'garri-soak', name: 'Garri soakings with groundnut, milk and sugar', portion: '1 big cup', kcal: 480, protein: 14, cost: '₦', tags: ['snack', 'carb'] },
  { id: 'kunu', name: 'Kunu aya (tiger nut drink)', portion: '1 bottle (500 ml)', kcal: 250, protein: 3, cost: '₦', tags: ['drink'] },
  { id: 'banana', name: 'Bananas', portion: '2 medium', kcal: 210, protein: 2, cost: '₦', tags: ['fruit'] },
  { id: 'avocado', name: 'Avocado (pear)', portion: '1 medium', kcal: 240, protein: 3, cost: '₦₦', tags: ['fruit'] },
  { id: 'watermelon', name: 'Watermelon', portion: '2 big slices', kcal: 90, protein: 2, cost: '₦', tags: ['fruit'] },
  { id: 'cucumber-carrot', name: 'Cucumber and carrots', portion: '1 each', kcal: 50, protein: 2, cost: '₦', tags: ['veg', 'snack'] },
  { id: 'pb-bread', name: 'Bread and peanut butter', portion: '2 slices + 2 tbsp', kcal: 360, protein: 13, cost: '₦₦', tags: ['snack'] },
];

const foodById = new Map(foods.map((f) => [f.id, f]));
export function getFood(id: string): Food {
  const f = foodById.get(id);
  if (!f) throw new Error(`Unknown food: ${id}`);
  return f;
}

export interface Meal {
  slot: 'Breakfast' | 'Lunch' | 'Snack' | 'Dinner' | 'Night';
  foods: string[];
}

export interface MealDay {
  name: string;
  meals: Meal[];
}

export interface MealPlan {
  id: string;
  name: string;
  tagline: string;
  goal: 'gain' | 'lean' | 'army';
  description: string;
  tips: string[];
  days: MealDay[];
}

export const mealPlans: MealPlan[] = [
  {
    id: 'bulk-budget',
    name: 'Bulk on a Budget',
    tagline: 'About 3,300 kcal a day from cheap staples',
    goal: 'gain',
    description:
      'For the skinny guy who "eats a lot" but never gains. Five meals a day, built on beans, eggs, garri and groundnuts: the cheapest protein and calories in the market.',
    tips: [
      'Weigh yourself every Monday morning. No gain in two weeks? Add one garri soakings or one more plate of rice a day.',
      'Eat even when you are not hungry. Gaining weight is a job.',
      'Drink about 3 litres of water a day, roughly six sachets of pure water.',
    ],
    days: [
      {
        name: 'Day A',
        meals: [
          { slot: 'Breakfast', foods: ['akara', 'pap', 'eggs2'] },
          { slot: 'Lunch', foods: ['beans-porridge', 'dodo', 'titus'] },
          { slot: 'Snack', foods: ['garri-soak'] },
          { slot: 'Dinner', foods: ['eba', 'egusi'] },
          { slot: 'Night', foods: ['groundnut', 'banana'] },
        ],
      },
      {
        name: 'Day B',
        meals: [
          { slot: 'Breakfast', foods: ['bread', 'eggs3'] },
          { slot: 'Lunch', foods: ['rice-beans', 'beef'] },
          { slot: 'Snack', foods: ['groundnut', 'banana'] },
          { slot: 'Dinner', foods: ['amala', 'efo'] },
          { slot: 'Night', foods: ['milk', 'pb-bread'] },
        ],
      },
      {
        name: 'Day C',
        meals: [
          { slot: 'Breakfast', foods: ['ewa-agoyin'] },
          { slot: 'Lunch', foods: ['jollof', 'chicken', 'moimoi'] },
          { slot: 'Snack', foods: ['garri-soak'] },
          { slot: 'Dinner', foods: ['noodles-egg', 'sardine'] },
          { slot: 'Night', foods: ['kunu', 'groundnut'] },
        ],
      },
    ],
  },
  {
    id: 'army-fuel',
    name: 'Army Guy Fuel',
    tagline: 'About 3,400 kcal and high protein for The Army Guy',
    goal: 'army',
    description:
      'Five days a week of SEAL-style training burns serious fuel. This plan loads protein at every meal and carbs around training, so you recover for tomorrow.',
    tips: [
      'Eat a carb meal 1–2 hours before training: bread, yam or pap.',
      'After a hard session, eat within an hour: rice or swallow with a big protein portion.',
      'Long runs in the heat: add a pinch of salt to your water or drink some coconut water.',
    ],
    days: [
      {
        name: 'Day A',
        meals: [
          { slot: 'Breakfast', foods: ['oats', 'eggs3'] },
          { slot: 'Lunch', foods: ['ofada', 'chicken'] },
          { slot: 'Snack', foods: ['suya', 'cucumber-carrot'] },
          { slot: 'Dinner', foods: ['pounded-yam', 'egusi'] },
          { slot: 'Night', foods: ['milk', 'groundnut'] },
        ],
      },
      {
        name: 'Day B',
        meals: [
          { slot: 'Breakfast', foods: ['okpa', 'pap', 'eggs2'] },
          { slot: 'Lunch', foods: ['fried-rice', 'titus', 'moimoi'] },
          { slot: 'Snack', foods: ['garri-soak'] },
          { slot: 'Dinner', foods: ['semo', 'ogbono'] },
          { slot: 'Night', foods: ['kilishi', 'banana'] },
        ],
      },
      {
        name: 'Day C',
        meals: [
          { slot: 'Breakfast', foods: ['yam-boiled', 'eggs3'] },
          { slot: 'Lunch', foods: ['spaghetti', 'chicken'] },
          { slot: 'Snack', foods: ['pb-bread', 'milk'] },
          { slot: 'Dinner', foods: ['tuwo', 'miyan-kuka', 'beef'] },
          { slot: 'Night', foods: ['avocado', 'groundnut'] },
        ],
      },
    ],
  },
  {
    id: 'lean',
    name: 'Lean & Strong',
    tagline: 'About 2,000 kcal: lose fat, keep muscle',
    goal: 'lean',
    description:
      'Still Nigerian food, just smarter: smaller swallow, more soup and protein, fewer fried things. Pair it with the Starter Pack or Agege Bulk to tighten up.',
    tips: [
      'Half a wrap of swallow, a full bowl of soup. Protein first, then the carbs.',
      'Swap soft drinks and malt for water or zobo without sugar.',
      'Lose about half a kilo a week. Faster than that and you are losing muscle too.',
    ],
    days: [
      {
        name: 'Day A',
        meals: [
          { slot: 'Breakfast', foods: ['moimoi', 'pap'] },
          { slot: 'Lunch', foods: ['beans-porridge', 'plantain-boiled'] },
          { slot: 'Snack', foods: ['watermelon', 'eggs2'] },
          { slot: 'Dinner', foods: ['okra', 'titus'] },
        ],
      },
      {
        name: 'Day B',
        meals: [
          { slot: 'Breakfast', foods: ['oats'] },
          { slot: 'Lunch', foods: ['white-rice-stew', 'chicken'] },
          { slot: 'Snack', foods: ['cucumber-carrot', 'groundnut'] },
          { slot: 'Dinner', foods: ['efo', 'eggs2'] },
        ],
      },
      {
        name: 'Day C',
        meals: [
          { slot: 'Breakfast', foods: ['yam-boiled', 'eggs2'] },
          { slot: 'Lunch', foods: ['amala', 'efo'] },
          { slot: 'Snack', foods: ['suya', 'cucumber-carrot'] },
          { slot: 'Dinner', foods: ['miyan-kuka', 'beef'] },
        ],
      },
    ],
  },
];

export function getMealPlan(id: string): MealPlan {
  const p = mealPlans.find((m) => m.id === id);
  if (!p) throw new Error(`Unknown meal plan: ${id}`);
  return p;
}

export function totals(foodIds: string[]) {
  return foodIds.reduce(
    (t, id) => {
      const f = getFood(id);
      return { kcal: t.kcal + f.kcal, protein: t.protein + f.protein };
    },
    { kcal: 0, protein: 0 },
  );
}

export function dayTotals(day: MealDay) {
  return totals(day.meals.flatMap((m) => m.foods));
}
