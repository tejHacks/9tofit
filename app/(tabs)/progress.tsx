import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Body, Button, Card, Eyebrow, H1, H2 } from '@/components/ui';
import { C, F, R, themed } from '@/constants/theme';
import { buildSession, getProgram, pstStandards } from '@/data/programs';
import { clock } from '@/lib/format';
import { logWeight, useStore, type TestResult } from '@/lib/store';
import { useTheme } from '@/lib/theme';

export default function Progress() {
  useTheme();
  const weights = useStore((s) => s.weights);
  const tests = useStore((s) => s.tests);
  const done = useStore((s) => s.done);
  const [kg, setKg] = useState('');

  const save = () => {
    const n = Number(kg.replace(',', '.'));
    if (!n || n < 25 || n > 300) return Alert.alert('Weight', 'Enter your weight in kilograms, like 68.5.');
    logWeight(Math.round(n * 10) / 10);
    setKg('');
  };

  const recent = weights.slice(-12);
  const min = Math.min(...recent.map((w) => w.kg));
  const max = Math.max(...recent.map((w) => w.kg));
  const change = weights.length > 1 ? Math.round((weights[weights.length - 1].kg - weights[0].kg) * 10) / 10 : 0;

  const history = Object.entries(done)
    .sort((a, b) => b[1].at.localeCompare(a[1].at))
    .slice(0, 8);

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: C.bg }}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={st.page} keyboardShouldPersistTaps="handled">
          <Eyebrow>What gets measured gets built</Eyebrow>
          <H1>Progress</H1>

          {/* Weight */}
          <Card>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <H2>Weight</H2>
              {weights.length > 1 && (
                <Text style={{ color: change >= 0 ? C.green : C.warn, fontWeight: F.bold }}>
                  {change >= 0 ? '+' : ''}
                  {change} kg since start
                </Text>
              )}
            </View>
            {recent.length > 0 ? (
              <View style={st.chart}>
                {recent.map((w) => {
                  const h = max === min ? 0.6 : 0.2 + ((w.kg - min) / (max - min)) * 0.8;
                  return (
                    <View key={w.date} style={st.barCol}>
                      <Text style={st.barLabel}>{w.kg}</Text>
                      <View style={[st.bar, { height: `${h * 100}%` }]} />
                      <Text style={st.barDate}>{w.date.slice(8)}/{w.date.slice(5, 7)}</Text>
                    </View>
                  );
                })}
              </View>
            ) : (
              <Body muted style={{ marginTop: 8 }}>
                Log your weight every Monday morning, before you eat.
              </Body>
            )}
            <View style={st.inputRow}>
              <TextInput
                value={kg}
                onChangeText={setKg}
                placeholder="e.g. 68.5"
                placeholderTextColor={C.faint}
                keyboardType="decimal-pad"
                style={st.input}
                maxLength={5}
                onSubmitEditing={save}
              />
              <Text style={{ color: C.muted }}>kg</Text>
              <Button label="Log" onPress={save} style={{ height: 46, flex: 1 }} />
            </View>
          </Card>

          {/* SEAL tests */}
          <Card tone="army" style={{ backgroundColor: C.armySurface }}>
            <Eyebrow color={C.army}>The Army Guy</Eyebrow>
            <H2 style={{ marginTop: 4 }}>Fitness tests</H2>
            {tests.length === 0 ? (
              <Body muted style={{ marginTop: 8 }}>
                Your test results appear here. The first test is day 1 of The Army Guy.
              </Body>
            ) : (
              <View style={{ marginTop: 10 }}>
                <View style={st.tr}>
                  {['Date', 'Push', 'Sit', 'Pull', 'Run'].map((h) => (
                    <Text key={h} style={[st.th, h === 'Date' && { flex: 1.3 }]}>
                      {h}
                    </Text>
                  ))}
                </View>
                {tests.slice(-6).map((t, i) => (
                  <TestRow key={i} t={t} />
                ))}
                <Text style={st.legend}>
                  Gold = SEAL competitive · White = minimum ({pstStandards.pushups.min}/{pstStandards.situps.min}/{pstStandards.pullups.min}/{clock(pstStandards.runSecs.min)})
                </Text>
              </View>
            )}
          </Card>

          {/* History */}
          <H2>Recent sessions</H2>
          {history.length === 0 && <Body muted>Nothing yet. Your first session is waiting on the Today tab.</Body>}
          {history.map(([id, d]) => {
            const m = id.match(/^([a-z-]+):w(\d+)d(\d+)$/);
            if (!m) return null;
            const s = buildSession(m[1], Number(m[2]), Number(m[3]));
            const p = getProgram(m[1]);
            return (
              <View key={id} style={st.hist}>
                <View style={{ flex: 1 }}>
                  <Text style={st.histTitle}>{s.title}</Text>
                  <Text style={st.histMeta}>
                    {p.name} · W{s.week} D{s.day + 1} · {new Date(d.at).toLocaleDateString()}
                  </Text>
                </View>
                <Text style={[st.histTime, p.tone === 'army' && { color: C.army }]}>{clock(d.secs)}</Text>
              </View>
            );
          })}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function grade(v: number | undefined, std: { min: number; competitive: number }, lowerIsBetter = false) {
  if (v === undefined) return C.faint;
  const beats = (a: number, b: number) => (lowerIsBetter ? a <= b : a >= b);
  if (beats(v, std.competitive)) return C.army;
  if (beats(v, std.min)) return C.text;
  return C.muted;
}

function TestRow({ t }: { t: TestResult }) {
  return (
    <View style={st.tr}>
      <Text style={[st.td, { flex: 1.3, color: C.muted, fontWeight: '400' }]}>{t.date.slice(5)}</Text>
      <Text style={[st.td, { color: grade(t.pushups, pstStandards.pushups) }]}>{t.pushups ?? '–'}</Text>
      <Text style={[st.td, { color: grade(t.situps, pstStandards.situps) }]}>{t.situps ?? '–'}</Text>
      <Text style={[st.td, { color: grade(t.pullups, pstStandards.pullups) }]}>{t.pullups ?? '–'}</Text>
      <Text style={[st.td, { color: grade(t.runSecs, pstStandards.runSecs, true) }]}>{t.runSecs ? clock(t.runSecs) : '–'}</Text>
    </View>
  );
}

const st = themed(() => ({
  page: { padding: 20, gap: 14, paddingBottom: 48 },
  chart: { flexDirection: 'row', alignItems: 'flex-end', height: 150, gap: 6, marginTop: 14 },
  barCol: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', height: '100%' },
  bar: { width: '70%', backgroundColor: C.green, borderRadius: 6, minHeight: 6 },
  barLabel: { color: C.muted, fontSize: 9, marginBottom: 3 },
  barDate: { color: C.faint, fontSize: 9, marginTop: 4 },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 16 },
  input: { width: 110, height: 46, borderRadius: R.sm, backgroundColor: C.surface2, color: C.text, fontSize: 18, fontWeight: F.bold, textAlign: 'center' },
  tr: { flexDirection: 'row', paddingVertical: 7, borderBottomWidth: 1, borderBottomColor: C.line },
  th: { flex: 1, color: C.muted, fontSize: 12, fontWeight: F.bold },
  td: { flex: 1, color: C.text, fontSize: 15, fontWeight: F.bold },
  legend: { color: C.faint, fontSize: 11, marginTop: 8 },
  hist: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.surface, borderRadius: R.md, padding: 14, borderWidth: 1, borderColor: C.line },
  histTitle: { color: C.text, fontWeight: F.semi, fontSize: 15 },
  histMeta: { color: C.muted, fontSize: 12, marginTop: 2 },
  histTime: { color: C.green, fontWeight: F.bold, fontVariant: ['tabular-nums'] },
}));
