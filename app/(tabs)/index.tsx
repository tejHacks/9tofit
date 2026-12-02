import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { ScrollView, StyleSheet, Text, View, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Camo, CAMO } from '@/components/Camo';
import { Body, Button, Card, Eyebrow, H2, Pill, Stat } from '@/components/ui';
import { C, F, R, themed } from '@/constants/theme';
import { getExercise } from '@/data/exercises';
import { dayTotals, getFood, getMealPlan } from '@/data/meals';
import { buildSession, getProgram, programs, totalSessions } from '@/data/programs';
import { greeting, itemLabel } from '@/lib/format';
import { doneCount, nextSession, streak, useStore } from '@/lib/store';
import { useTheme } from '@/lib/theme';

function dayOfYear(d = new Date()) {
  return Math.floor((d.getTime() - new Date(d.getFullYear(), 0, 0).getTime()) / 86_400_000);
}

export default function Today() {
  useTheme();
  const programId = useStore((s) => s.programId);
  const done = useStore((s) => s.done);
  const mealPlanId = useStore((s) => s.mealPlanId);
  const weights = useStore((s) => s.weights);
  const name = useStore((s) => s.name);

  const streakDays = streak(done);
  const plan = getMealPlan(mealPlanId);
  const mealDay = plan.days[dayOfYear() % plan.days.length];
  const mealTotal = dayTotals(mealDay);
  const lastWeight = weights[weights.length - 1];

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={st.page}>
        <View style={st.header}>
          <View>
            <Text style={st.hello}>{greeting()}</Text>
            <Text style={st.brand}>{name.split(' ')[0] || 'Champ'}</Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
            <View style={st.streak}>
              <Ionicons name="flame" size={16} color={streakDays ? C.warn : C.faint} />
              <Text style={[st.streakText, { color: streakDays ? C.text : C.faint }]}>{streakDays}</Text>
            </View>
            <Pressable onPress={() => router.push('/settings')} hitSlop={8} style={st.gear} accessibilityLabel="Settings">
              <Ionicons name="settings-outline" size={20} color={C.text} />
            </Pressable>
          </View>
        </View>

        {programId ? <NextUp programId={programId} /> : <PickProgram />}

        <View style={st.stats}>
          <Stat value={Object.keys(done).length} label="Sessions done" />
          <Stat value={streakDays ? `${streakDays}d` : '–'} label="Streak" color={streakDays ? C.warn : C.text} />
          <Stat value={lastWeight ? `${lastWeight.kg}kg` : '–'} label="Weight" />
        </View>

        <Pressable onPress={() => router.push(`/meals/${plan.id}`)}>
          <Card>
            <View style={st.rowBetween}>
              <Eyebrow>Today&apos;s chop · {mealDay.name}</Eyebrow>
              <Text style={st.kcal}>≈ {mealTotal.kcal.toLocaleString()} kcal</Text>
            </View>
            <H2 style={{ marginTop: 6 }}>{plan.name}</H2>
            <View style={{ marginTop: 12, gap: 8 }}>
              {mealDay.meals.map((m) => (
                <View key={m.slot} style={st.mealRow}>
                  <Text style={st.slot}>{m.slot}</Text>
                  <Text style={st.mealText} numberOfLines={1}>
                    {m.foods.map((f) => getFood(f).name).join(' + ')}
                  </Text>
                </View>
              ))}
            </View>
            <Text style={st.link}>See the full plan →</Text>
          </Card>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

function NextUp({ programId }: { programId: string }) {
  const done = useStore((s) => s.done);
  const p = getProgram(programId);
  const next = nextSession(programId, done);
  const count = doneCount(programId, done);
  const total = totalSessions(p);
  const army = p.tone === 'army';
  const accent = army ? C.army : C.green;

  if (!next) {
    return (
      <Card tone={army ? 'army' : 'green'}>
        <Eyebrow color={accent}>{p.name}</Eyebrow>
        <H2 style={{ marginTop: 8 }}>Program complete. Respect. 🫡</H2>
        <Body muted style={{ marginTop: 6 }}>
          {total} sessions done. Log your weight and pick your next challenge.
        </Body>
        <Button label="Choose next program" onPress={() => router.push('/programs')} tone={army ? 'army' : 'green'} style={{ marginTop: 16 }} />
      </Card>
    );
  }

  const session = buildSession(programId, next.week, next.day);
  const body = (
    <>
      <View style={st.rowBetween}>
        <Eyebrow color={army ? CAMO.accent : accent}>{p.name}</Eyebrow>
        <Pill label={`WEEK ${next.week} · DAY ${next.day + 1}`} color={army ? CAMO.accent : accent} />
      </View>
      <Text style={[st.sessionTitle, army && { color: CAMO.text }]}>{session.title}</Text>
      <Body muted style={army ? { color: CAMO.muted } : undefined}>{session.focus}</Body>

      <View style={{ marginTop: 14, gap: 8 }}>
        {session.items
          .filter((i) => i.ex !== 'jumping-jack' && i.ex !== 'high-knees')
          .slice(0, 4)
          .map((i, idx) => (
            <View key={idx} style={st.rowBetween}>
              <Text style={[st.itemName, army && { color: CAMO.text }]}>{getExercise(i.ex).name}</Text>
              <Text style={[st.itemReps, { color: army ? CAMO.accent : accent }]}>{itemLabel(i)}</Text>
            </View>
          ))}
      </View>

      <View style={[st.progressTrack, army && { backgroundColor: 'rgba(241,231,198,0.15)' }]}>
        <View style={[st.progressFill, { width: `${(count / total) * 100}%`, backgroundColor: army ? CAMO.accent : accent }]} />
      </View>
      <Text style={[st.progressText, army && { color: CAMO.muted }]}>
        {count} of {total} sessions
      </Text>

      {army ? (
        <Pressable onPress={() => router.push(`/workout/${session.id}`)} style={({ pressed }) => [st.armyBtn, pressed && { opacity: 0.85 }]}>
          <Ionicons name="play" size={18} color={CAMO.base} />
          <Text style={st.armyBtnText}>{session.kind === 'test' ? 'START THE TEST' : 'MOVE OUT'}</Text>
        </Pressable>
      ) : (
        <Button label={session.kind === 'test' ? 'Start the test' : 'Start session'} icon="play" onPress={() => router.push(`/workout/${session.id}`)} style={{ marginTop: 16 }} />
      )}
    </>
  );

  return army ? <Camo style={[st.camoCard]}>{body}</Camo> : <Card tone="green">{body}</Card>;
}

function PickProgram() {
  return (
    <Card tone="green">
      <Eyebrow>Get started</Eyebrow>
      <H2 style={{ marginTop: 8 }}>Pick your program</H2>
      <Body muted style={{ marginTop: 4 }}>
        Everything is bodyweight. Train in your room, your compound or your estate road.
      </Body>
      <View style={{ marginTop: 14, gap: 10 }}>
        {programs.map((p) => (
          <Pressable key={p.id} onPress={() => router.push(`/program/${p.id}`)} style={st.pick}>
            <View style={{ flex: 1 }}>
              <Text style={[st.pickName, p.tone === 'army' && { color: C.army }]}>{p.name}</Text>
              <Text style={st.pickMeta}>
                {p.level} · {p.weeks} weeks · {p.days.length} days/week
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={C.muted} />
          </Pressable>
        ))}
      </View>
    </Card>
  );
}

const st = themed(() => ({
  page: { paddingHorizontal: 22, paddingTop: 16, gap: 20, paddingBottom: 48 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  hello: { color: C.muted, fontSize: 15, fontWeight: F.semi },
  brand: { color: C.text, fontSize: 36, fontWeight: F.heavy, letterSpacing: -1.4, marginTop: 2 },
  streak: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: C.surface, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 8, borderWidth: 1, borderColor: C.line },
  gear: { width: 40, height: 40, borderRadius: 20, backgroundColor: C.surface, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  streakText: { fontWeight: F.bold, fontSize: 15 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sessionTitle: { color: C.text, fontSize: 30, fontWeight: F.heavy, letterSpacing: -0.8, marginTop: 14, marginBottom: 4 },
  itemName: { color: C.text, fontSize: 15, flex: 1 },
  itemReps: { fontSize: 15, fontWeight: F.bold },
  camoCard: { borderRadius: R.lg, padding: 20, borderWidth: 1, borderColor: CAMO.line },
  armyBtn: { marginTop: 16, height: 54, borderRadius: 27, backgroundColor: CAMO.accent, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  armyBtnText: { color: CAMO.base, fontWeight: F.heavy, fontSize: 15, letterSpacing: 2 },
  progressTrack: { height: 6, backgroundColor: C.surface2, borderRadius: 3, marginTop: 18, overflow: 'hidden' },
  progressFill: { height: 6, borderRadius: 3 },
  progressText: { color: C.muted, fontSize: 12, marginTop: 6 },
  stats: { flexDirection: 'row', backgroundColor: C.surface, borderRadius: R.lg, padding: 18, borderWidth: 1, borderColor: C.line },
  kcal: { color: C.muted, fontSize: 12, fontWeight: F.semi },
  mealRow: { flexDirection: 'row', gap: 12 },
  slot: { color: C.muted, width: 72, fontSize: 13 },
  mealText: { color: C.text, fontSize: 14, flex: 1 },
  link: { color: C.green, fontWeight: F.semi, marginTop: 14 },
  pick: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.surface2, borderRadius: R.md, padding: 14 },
  pickName: { color: C.text, fontSize: 16, fontWeight: F.bold },
  pickMeta: { color: C.muted, fontSize: 12, marginTop: 2 },
}));
