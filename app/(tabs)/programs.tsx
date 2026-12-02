import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Camo, CAMO } from '@/components/Camo';
import { Body, Eyebrow, H1, Pill } from '@/components/ui';
import { C, F, R, themed } from '@/constants/theme';
import { programs, totalSessions } from '@/data/programs';
import { doneCount, useStore } from '@/lib/store';
import { useTheme } from '@/lib/theme';

export default function Programs() {
  useTheme();
  const active = useStore((s) => s.programId);
  const done = useStore((s) => s.done);

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={st.page}>
        <Eyebrow>No equipment. No gym fees.</Eyebrow>
        <H1>Programs</H1>
        <Body muted>Pick one and follow it day by day. 9tofit adds reps every week so you keep growing.</Body>

        {programs.map((p) => {
          const army = p.tone === 'army';
          const accent = army ? C.army : C.green;
          const count = doneCount(p.id, done);
          return (
            <Pressable key={p.id} onPress={() => router.push(`/program/${p.id}`)} style={({ pressed }) => ({ opacity: pressed ? 0.9 : 1 })}>
              {army ? (
                <Camo style={[st.card, { borderColor: CAMO.line }]}>
                  <Text style={st.stencil}>ARMY</Text>
                  <View style={st.row}>
                    <Pill label={p.level.toUpperCase()} color={CAMO.accent} />
                    {active === p.id && <Pill label="ACTIVE" color={CAMO.text} />}
                  </View>
                  <Text style={[st.name, { color: CAMO.text }]}>{p.name}</Text>
                  <Text style={[st.tagline, { color: CAMO.muted }]}>{p.tagline}</Text>
                  <View style={[st.row, { marginTop: 16 }]}>
                    <Meta icon="calendar-outline" text={`${p.weeks} weeks`} color={CAMO.muted} />
                    <Meta icon="repeat" text={`${p.days.length} days/week`} color={CAMO.muted} />
                    <Meta icon="flag-outline" text={`${count}/${totalSessions(p)}`} color={CAMO.muted} />
                  </View>
                </Camo>
              ) : (
                <View style={st.card}>
                  <View style={st.row}>
                    <Pill label={p.level.toUpperCase()} color={accent} />
                    {active === p.id && <Pill label="ACTIVE" color={C.text} />}
                  </View>
                  <Text style={st.name}>{p.name}</Text>
                  <Text style={st.tagline}>{p.tagline}</Text>
                  <View style={[st.row, { marginTop: 16 }]}>
                    <Meta icon="calendar-outline" text={`${p.weeks} weeks`} />
                    <Meta icon="repeat" text={`${p.days.length} days/week`} />
                    <Meta icon="flag-outline" text={`${count}/${totalSessions(p)}`} />
                  </View>
                </View>
              )}
            </Pressable>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

function Meta({ icon, text, color = C.muted }: { icon: 'calendar-outline' | 'repeat' | 'flag-outline'; text: string; color?: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
      <Ionicons name={icon} size={14} color={color} />
      <Text style={{ color, fontSize: 13 }}>{text}</Text>
    </View>
  );
}

const st = themed(() => ({
  page: { padding: 20, gap: 14, paddingBottom: 40 },
  card: { backgroundColor: C.surface, borderRadius: R.xl, padding: 22, borderWidth: 1, borderColor: C.line, overflow: 'hidden' },
  stencil: { position: 'absolute', right: -6, bottom: -18, fontSize: 92, fontWeight: F.heavy, color: 'rgba(241,231,198,0.10)', letterSpacing: -2 },
  row: { flexDirection: 'row', gap: 14, alignItems: 'center' },
  name: { color: C.text, fontSize: 28, fontWeight: F.heavy, letterSpacing: -0.7, marginTop: 12 },
  tagline: { color: C.muted, fontSize: 15, marginTop: 4 },
}));
