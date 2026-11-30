import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Body, Button, Card, Chip, Eyebrow } from '@/components/ui';
import { C, F, R, themed } from '@/constants/theme';
import { dayTotals, getFood, getMealPlan, totals } from '@/data/meals';
import { setState, useStore } from '@/lib/store';
import { useTheme } from '@/lib/theme';

export default function MealPlanDetail() {
  useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const plan = getMealPlan(id);
  const current = useStore((s) => s.mealPlanId);
  const [dayIdx, setDayIdx] = useState(0);
  const day = plan.days[dayIdx];
  const t = dayTotals(day);
  const army = plan.goal === 'army';
  const accent = army ? C.army : C.green;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
      <View style={{ paddingHorizontal: 14, paddingVertical: 6 }}>
        <Pressable onPress={() => router.back()} hitSlop={12} accessibilityLabel="Back">
          <Ionicons name="chevron-back" size={26} color={C.text} />
        </Pressable>
      </View>
      <ScrollView contentContainerStyle={st.page}>
        <Eyebrow color={accent}>{plan.tagline}</Eyebrow>
        <Text style={[st.title, army && { color: C.army }]}>{plan.name}</Text>
        <Body muted>{plan.description}</Body>

        {current !== plan.id && <Button label="Make this my plan" tone={army ? 'army' : 'green'} onPress={() => setState({ mealPlanId: plan.id })} />}

        <View style={{ flexDirection: 'row', gap: 8, marginTop: 4 }}>
          {plan.days.map((d, i) => (
            <Chip key={d.name} label={d.name} active={i === dayIdx} onPress={() => setDayIdx(i)} tone={army ? 'army' : 'green'} />
          ))}
        </View>
        <Text style={st.rotate}>Rotate A → B → C through the week.</Text>

        <View style={st.totals}>
          <View style={{ flex: 1 }}>
            <Text style={[st.big, { color: accent }]}>≈ {t.kcal.toLocaleString()}</Text>
            <Text style={st.small}>kcal</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={st.big}>≈ {t.protein}g</Text>
            <Text style={st.small}>protein</Text>
          </View>
        </View>

        {day.meals.map((m) => {
          const mt = totals(m.foods);
          return (
            <Card key={m.slot}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Eyebrow color={accent}>{m.slot}</Eyebrow>
                <Text style={st.small}>
                  ≈ {mt.kcal} kcal · {mt.protein}g
                </Text>
              </View>
              {m.foods.map((fid) => {
                const f = getFood(fid);
                return (
                  <View key={fid} style={st.food}>
                    <View style={{ flex: 1 }}>
                      <Text style={st.foodName}>{f.name}</Text>
                      <Text style={st.small}>{f.portion}</Text>
                    </View>
                    <Text style={st.cost}>{f.cost}</Text>
                  </View>
                );
              })}
            </Card>
          );
        })}

        <Eyebrow color={C.warn}>Tips</Eyebrow>
        {plan.tips.map((tip) => (
          <View key={tip} style={{ flexDirection: 'row', gap: 10 }}>
            <Text style={{ color: accent, fontWeight: F.heavy }}>•</Text>
            <Body style={{ flex: 1 }}>{tip}</Body>
          </View>
        ))}
        <Text style={st.disclaimer}>Numbers are estimates for typical home portions. Adjust to your hunger and your scale.</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const st = themed(() => ({
  page: { padding: 20, paddingTop: 4, gap: 14, paddingBottom: 48 },
  title: { color: C.text, fontSize: 34, fontWeight: F.heavy, letterSpacing: -1 },
  rotate: { color: C.faint, fontSize: 12 },
  totals: { flexDirection: 'row', backgroundColor: C.surface, borderRadius: R.lg, padding: 18, borderWidth: 1, borderColor: C.line },
  big: { color: C.text, fontSize: 26, fontWeight: F.heavy },
  small: { color: C.muted, fontSize: 12 },
  food: { flexDirection: 'row', alignItems: 'center', paddingTop: 12, marginTop: 12, borderTopWidth: 1, borderTopColor: C.line },
  foodName: { color: C.text, fontSize: 15, fontWeight: F.semi },
  cost: { color: C.muted, fontSize: 13, fontWeight: F.bold },
  disclaimer: { color: C.faint, fontSize: 12, lineHeight: 17, marginTop: 8 },
}));
