import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Body, Eyebrow, H1, H2, Pill } from '@/components/ui';
import { C, F, R, themed } from '@/constants/theme';
import { dayTotals, foods, mealPlans } from '@/data/meals';
import { setState, useStore } from '@/lib/store';
import { useTheme } from '@/lib/theme';

const goalLabel = { gain: 'GAIN WEIGHT', lean: 'LOSE FAT', army: 'TRAIN HARD' } as const;

export default function Meals() {
  useTheme();
  const current = useStore((s) => s.mealPlanId);
  const proteins = foods
    .filter((f) => f.tags.includes('protein'))
    .sort((a, b) => b.protein / b.kcal - a.protein / a.kcal)
    .slice(0, 8);

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={st.page}>
        <Eyebrow>Home-cooked. Naija-made.</Eyebrow>
        <H1>Chop</H1>
        <Body muted>Real food from your mama&apos;s kitchen and the buka down the road, planned to build you up.</Body>

        {mealPlans.map((p) => {
          const avg = Math.round(p.days.reduce((t, d) => t + dayTotals(d).kcal, 0) / p.days.length / 50) * 50;
          const prot = Math.round(p.days.reduce((t, d) => t + dayTotals(d).protein, 0) / p.days.length);
          const active = current === p.id;
          const accent = p.goal === 'army' ? C.army : C.green;
          return (
            <Pressable key={p.id} onPress={() => router.push(`/meals/${p.id}`)} style={[st.card, active && { borderColor: accent }]}>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <Pill label={goalLabel[p.goal]} color={accent} />
                {active && <Pill label="YOUR PLAN" color={C.text} />}
              </View>
              <Text style={[st.name, p.goal === 'army' && { color: C.army }]}>{p.name}</Text>
              <Text style={st.tagline}>{p.description}</Text>
              <View style={st.row}>
                <Text style={st.num}>≈ {avg.toLocaleString()}</Text>
                <Text style={st.unit}>kcal/day</Text>
                <Text style={[st.num, { marginLeft: 18 }]}>≈ {prot}g</Text>
                <Text style={st.unit}>protein</Text>
              </View>
              {!active && (
                <Pressable onPress={() => setState({ mealPlanId: p.id })} hitSlop={8}>
                  <Text style={[st.use, { color: accent }]}>Use this plan</Text>
                </Pressable>
              )}
            </Pressable>
          );
        })}

        <H2 style={{ marginTop: 10 }}>Best protein for your money</H2>
        <Body muted>Protein builds the muscle. These give you the most of it per calorie.</Body>
        <View style={st.grid}>
          {proteins.map((f) => (
            <View key={f.id} style={st.food}>
              <Text style={st.foodName} numberOfLines={2}>{f.name}</Text>
              <Text style={st.foodMeta}>{f.portion}</Text>
              <Text style={st.foodProt}>{f.protein}g protein</Text>
              <Text style={st.foodMeta}>{f.cost}</Text>
            </View>
          ))}
        </View>
        <Text style={st.disclaimer}>
          Calories and protein are estimates for typical home portions. Every pot is different, so use them as a guide.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const st = themed(() => ({
  page: { padding: 20, gap: 14, paddingBottom: 40 },
  card: { backgroundColor: C.surface, borderRadius: R.xl, padding: 20, borderWidth: 1, borderColor: C.line },
  name: { color: C.text, fontSize: 24, fontWeight: F.heavy, letterSpacing: -0.5, marginTop: 10 },
  tagline: { color: C.muted, fontSize: 14, lineHeight: 20, marginTop: 4 },
  row: { flexDirection: 'row', alignItems: 'baseline', gap: 4, marginTop: 14 },
  num: { color: C.text, fontSize: 20, fontWeight: F.heavy },
  unit: { color: C.muted, fontSize: 12 },
  use: { fontWeight: F.bold, marginTop: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  food: { width: '48%', flexGrow: 1, backgroundColor: C.surface, borderRadius: R.md, padding: 14, borderWidth: 1, borderColor: C.line, gap: 3 },
  foodName: { color: C.text, fontWeight: F.bold, fontSize: 14 },
  foodProt: { color: C.green, fontWeight: F.bold, fontSize: 15, marginTop: 4 },
  foodMeta: { color: C.muted, fontSize: 12 },
  disclaimer: { color: C.faint, fontSize: 12, lineHeight: 17, marginTop: 6 },
}));
