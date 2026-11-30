import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Body, Button, Card, Eyebrow, H2, Pill } from '@/components/ui';
import { C, F, R, themed } from '@/constants/theme';
import { buildSession, getProgram, pstStandards } from '@/data/programs';
import { clock } from '@/lib/format';
import { nextSession, resetProgress, startProgram, useStore } from '@/lib/store';
import { useTheme } from '@/lib/theme';

export default function ProgramDetail() {
  useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const p = getProgram(id);
  const active = useStore((s) => s.programId);
  const done = useStore((s) => s.done);
  const next = nextSession(p.id, done);
  const [openWeek, setOpenWeek] = useState(next?.week ?? 1);
  const army = p.tone === 'army';
  const accent = army ? C.army : C.green;
  const tone = army ? 'army' : 'green';

  const begin = () => {
    if (active && active !== p.id) {
      Alert.alert('Switch program?', 'Your progress in the other program is kept. You can switch back any time.', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Switch', onPress: () => startProgram(p.id) },
      ]);
    } else startProgram(p.id);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
      <View style={st.topbar}>
        <Pressable onPress={() => router.back()} hitSlop={12} accessibilityLabel="Back">
          <Ionicons name="chevron-back" size={26} color={C.text} />
        </Pressable>
      </View>
      <ScrollView contentContainerStyle={st.page}>
        <Pill label={`${p.level.toUpperCase()} · ${p.weeks} WEEKS`} color={accent} />
        <Text style={[st.title, army && { color: C.army }]}>{p.name}</Text>
        <Body muted>{p.tagline}</Body>
        <Body style={{ marginTop: 6 }}>{p.description}</Body>

        {p.warning && (
          <View style={st.warning}>
            <Ionicons name="warning-outline" size={18} color={C.warn} />
            <Text style={st.warningText}>{p.warning}</Text>
          </View>
        )}

        {army && (
          <Card tone="army">
            <Eyebrow color={C.army}>The standard</Eyebrow>
            <Body muted style={{ marginTop: 6 }}>
              Commonly cited SEAL screening targets. The minimum gets you in the door; competitive gets you noticed.
            </Body>
            <View style={st.table}>
              <Row label="" a="Minimum" b="Competitive" head />
              <Row label="Push-ups (2 min)" a={pstStandards.pushups.min} b={pstStandards.pushups.competitive} />
              <Row label="Sit-ups (2 min)" a={pstStandards.situps.min} b={pstStandards.situps.competitive} />
              <Row label="Pull-ups" a={pstStandards.pullups.min} b={pstStandards.pullups.competitive} />
              <Row label="1.5 mile run" a={clock(pstStandards.runSecs.min)} b={clock(pstStandards.runSecs.competitive)} />
            </View>
          </Card>
        )}

        {active === p.id ? (
          <Button
            label={next ? `Continue: week ${next.week}, day ${next.day + 1}` : 'Completed'}
            icon="play"
            tone={tone}
            disabled={!next}
            onPress={() => next && router.push(`/workout/${buildSession(p.id, next.week, next.day).id}`)}
          />
        ) : (
          <Button label="Start this program" icon="flash" tone={tone} onPress={begin} />
        )}

        <H2 style={{ marginTop: 8 }}>The plan</H2>
        {Array.from({ length: p.weeks }, (_, w) => w + 1).map((week) => {
          const weekDone = p.days.every((_, d) => done[`${p.id}:w${week}d${d}`]);
          const open = openWeek === week;
          return (
            <View key={week} style={st.week}>
              <Pressable onPress={() => setOpenWeek(open ? 0 : week)} style={st.weekHead}>
                <Text style={st.weekTitle}>Week {week}</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  {weekDone && <Ionicons name="checkmark-circle" size={18} color={accent} />}
                  <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={18} color={C.muted} />
                </View>
              </Pressable>
              {open &&
                p.days.map((_, day) => {
                  const s = buildSession(p.id, week, day);
                  const isDone = !!done[s.id];
                  return (
                    <Pressable key={day} onPress={() => router.push(`/workout/${s.id}`)} style={st.day}>
                      <View style={[st.dot, { borderColor: accent }, isDone && { backgroundColor: accent }]}>
                        {isDone && <Ionicons name="checkmark" size={12} color={C.bg} />}
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={st.dayTitle}>
                          Day {day + 1}: {s.title}
                        </Text>
                        <Text style={st.dayFocus}>{s.focus}</Text>
                      </View>
                      {s.kind !== 'workout' && <Pill label={s.kind.toUpperCase()} color={s.kind === 'test' ? C.warn : accent} />}
                    </Pressable>
                  );
                })}
            </View>
          );
        })}

        {active === p.id && (
          <Pressable
            onPress={() =>
              Alert.alert('Restart this program?', 'This clears your ticks for this program. Your weight and test logs stay.', [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Restart', style: 'destructive', onPress: () => resetProgress(p.id) },
              ])
            }
          >
            <Text style={st.reset}>Restart program</Text>
          </Pressable>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function Row({ label, a, b, head }: { label: string; a: string | number; b: string | number; head?: boolean }) {
  const t = head ? st.th : st.td;
  return (
    <View style={st.tr}>
      <Text style={[st.td, { flex: 1.6, color: C.muted }]}>{label}</Text>
      <Text style={[t, { flex: 1 }]}>{a}</Text>
      <Text style={[t, { flex: 1, color: head ? C.army : C.text }]}>{b}</Text>
    </View>
  );
}

const st = themed(() => ({
  topbar: { paddingHorizontal: 14, paddingVertical: 6 },
  page: { padding: 20, paddingTop: 4, gap: 14, paddingBottom: 48 },
  title: { color: C.text, fontSize: 36, fontWeight: F.heavy, letterSpacing: -1 },
  warning: { flexDirection: 'row', gap: 10, backgroundColor: C.warnSurface, borderColor: C.warnLine, borderWidth: 1, borderRadius: R.md, padding: 14 },
  warningText: { color: C.text, fontSize: 13, lineHeight: 19, flex: 1 },
  table: { marginTop: 12 },
  tr: { flexDirection: 'row', paddingVertical: 7, borderBottomWidth: 1, borderBottomColor: C.line },
  th: { color: C.muted, fontSize: 12, fontWeight: F.bold },
  td: { color: C.text, fontSize: 14, fontWeight: F.semi },
  week: { backgroundColor: C.surface, borderRadius: R.md, borderWidth: 1, borderColor: C.line, overflow: 'hidden' },
  weekHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16 },
  weekTitle: { color: C.text, fontSize: 16, fontWeight: F.bold },
  day: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 12, borderTopWidth: 1, borderTopColor: C.line },
  dot: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  dayTitle: { color: C.text, fontSize: 15, fontWeight: F.semi },
  dayFocus: { color: C.muted, fontSize: 12, marginTop: 2 },
  reset: { color: C.danger, textAlign: 'center', marginTop: 12, fontWeight: F.semi },
}));
