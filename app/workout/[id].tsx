import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useKeepAwake } from 'expo-keep-awake';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useEffectEvent, useMemo, useRef, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Body, Button, Card, Eyebrow, H2, Pill } from '@/components/ui';
import { C, F, R, themed } from '@/constants/theme';
import { getExercise } from '@/data/exercises';
import { buildSession, getProgram, type Session, type SessionItem } from '@/data/programs';
import { clock, itemLabel, km, parseClock } from '@/lib/format';
import { logTest, markDone, useStore } from '@/lib/store';
import { useTheme } from '@/lib/theme';

type Step = { item: number; set: number };
type Phase = 'overview' | 'work' | 'rest' | 'finish';

function parseId(id: string) {
  const m = id.match(/^([a-z-]+):w(\d+)d(\d+)$/);
  if (!m) throw new Error(`Bad session id: ${id}`);
  return buildSession(m[1], Number(m[2]), Number(m[3]));
}

/** Seconds since a start time, ticking 4× a second. */
function useElapsed(running: boolean) {
  const [secs, setSecs] = useState(0);
  const base = useRef(0);
  const startedAt = useRef<number | null>(null);
  useEffect(() => {
    if (!running) {
      if (startedAt.current !== null) base.current += (Date.now() - startedAt.current) / 1000;
      startedAt.current = null;
      return;
    }
    startedAt.current = Date.now();
    const t = setInterval(() => setSecs(base.current + (Date.now() - (startedAt.current ?? Date.now())) / 1000), 250);
    return () => clearInterval(t);
  }, [running]);
  return secs;
}

export default function Workout() {
  useTheme();
  useKeepAwake();
  const { id } = useLocalSearchParams<{ id: string }>();
  const session = useMemo(() => parseId(id), [id]);
  const program = getProgram(session.programId);
  const army = program.tone === 'army';
  const accent = army ? C.army : C.green;
  const tone = army ? 'army' : 'green';
  const alreadyDone = useStore((s) => !!s.done[session.id]);

  const [phase, setPhase] = useState<Phase>('overview');
  const elapsed = useElapsed(phase === 'work' || phase === 'rest');

  const quit = () => {
    if (phase === 'overview' || phase === 'finish') return router.back();
    Alert.alert('Leave this session?', 'It will not be marked as done.', [
      { text: 'Keep going', style: 'cancel' },
      { text: 'Leave', style: 'destructive', onPress: () => router.back() },
    ]);
  };

  const finish = () => {
    markDone(session.id, Math.round(elapsed));
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    setPhase('finish');
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
      <View style={st.topbar}>
        <Pressable onPress={quit} hitSlop={12} accessibilityLabel="Close">
          <Ionicons name="close" size={26} color={C.text} />
        </Pressable>
        <Text style={st.topTitle} numberOfLines={1}>
          W{session.week} · D{session.day + 1} · {session.title}
        </Text>
        <Text style={[st.timer, { color: phase === 'work' || phase === 'rest' ? accent : C.faint }]}>{clock(elapsed)}</Text>
      </View>

      {phase === 'overview' && (
        <Overview session={session} accent={accent} tone={tone} alreadyDone={alreadyDone} onStart={() => setPhase('work')} />
      )}
      {(phase === 'work' || phase === 'rest') &&
        (session.kind === 'challenge' ? (
          <Challenge session={session} accent={accent} tone={tone} onFinish={finish} />
        ) : (
          <Guided session={session} accent={accent} tone={tone} phase={phase} setPhase={setPhase} onFinish={finish} />
        ))}
      {phase === 'finish' && <Finish session={session} secs={elapsed} accent={accent} tone={tone} />}
    </SafeAreaView>
  );
}

function Overview({ session, accent, tone, alreadyDone, onStart }: { session: Session; accent: string; tone: 'army' | 'green'; alreadyDone: boolean; onStart: () => void }) {
  return (
    <ScrollView contentContainerStyle={st.page}>
      <Eyebrow color={accent}>{session.focus}</Eyebrow>
      <Text style={st.bigTitle}>{session.title}</Text>
      {alreadyDone && <Pill label="ALREADY DONE · GO AGAIN?" color={accent} />}
      {session.note && (
        <Card tone={tone}>
          <Body>{session.note}</Body>
        </Card>
      )}
      <View style={{ gap: 2 }}>
        {session.items.map((i, idx) => (
          <Pressable key={idx} onPress={() => router.push(`/exercise/${i.ex}`)} style={st.listRow}>
            <View style={{ flex: 1 }}>
              <Text style={st.listName}>{getExercise(i.ex).name}</Text>
              {i.note && <Text style={st.listNote}>{i.note}</Text>}
            </View>
            <Text style={[st.listReps, { color: accent }]}>{itemLabel(i)}</Text>
            <Ionicons name="information-circle-outline" size={18} color={C.faint} />
          </Pressable>
        ))}
      </View>
      <Button label={session.kind === 'test' ? 'Begin the test' : "Let's go"} icon="play" tone={tone} onPress={onStart} style={{ marginTop: 8 }} />
    </ScrollView>
  );
}

function target(i: SessionItem) {
  if (i.km !== undefined) return { big: km(i.km), unit: i.ex === 'ruck' ? 'ruck' : 'run' };
  if (i.secs !== undefined) return { big: clock(i.secs), unit: 'hold / work' };
  if (i.reps !== undefined) return { big: String(i.reps), unit: 'reps' };
  return { big: 'MAX', unit: 'as many as you can' };
}

function Guided({
  session,
  accent,
  tone,
  phase,
  setPhase,
  onFinish,
}: {
  session: Session;
  accent: string;
  tone: 'army' | 'green';
  phase: Phase;
  setPhase: (p: Phase) => void;
  onFinish: () => void;
}) {
  const steps: Step[] = useMemo(() => session.items.flatMap((it, item) => Array.from({ length: it.sets }, (_, set) => ({ item, set }))), [session]);
  const [idx, setIdx] = useState(0);
  const [restEnd, setRestEnd] = useState<number | null>(null);
  const [workEnd, setWorkEnd] = useState<number | null>(null);
  const [now, setNow] = useState(Date.now());
  const step = steps[idx];
  const item = session.items[step.item];
  const ex = getExercise(item.ex);
  const t = target(item);
  const upNext = steps[idx + 1] ? session.items[steps[idx + 1].item] : null;
  const restLeft = restEnd ? Math.max(0, Math.ceil((restEnd - now) / 1000)) : 0;
  const workLeft = workEnd ? Math.max(0, Math.ceil((workEnd - now) / 1000)) : null;

  // One ticker drives both countdowns. Each tick reads the latest state, so the
  // finished rest or timed hold is handled right there instead of in an effect on `now`.
  const onTick = useEffectEvent((t: number) => {
    setNow(t);
    if (restEnd && t >= restEnd) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
      endRest();
    }
    if (workEnd && t >= workEnd) {
      setWorkEnd(null);
      completeSet();
    }
  });
  useEffect(() => {
    if (!restEnd && !workEnd) return;
    const tick = setInterval(() => onTick(Date.now()), 250);
    return () => clearInterval(tick);
  }, [restEnd, workEnd]);

  function endRest() {
    setRestEnd(null);
    setPhase('work');
  }

  function completeSet() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    if (idx >= steps.length - 1) return onFinish();
    setIdx(idx + 1);
    if (item.rest > 0) {
      setNow(Date.now());
      setRestEnd(Date.now() + item.rest * 1000);
      setPhase('rest');
    }
  }

  const overall = (idx / steps.length) * 100;

  if (phase === 'rest') {
    const next = session.items[steps[idx].item];
    return (
      <View style={[st.page, { flex: 1, justifyContent: 'center', alignItems: 'center' }]}>
        <Eyebrow color={C.muted}>Rest</Eyebrow>
        <Text style={[st.huge, { color: accent }]}>{clock(restLeft)}</Text>
        <Body muted>Breathe. Shake it out. Sip water.</Body>
        <Card style={{ alignSelf: 'stretch', marginTop: 24 }}>
          <Eyebrow color={C.muted}>Up next</Eyebrow>
          <Text style={st.nextName}>{getExercise(next.ex).name}</Text>
          <Text style={{ color: accent, fontWeight: F.bold }}>
            Set {steps[idx].set + 1} of {next.sets} · {target(next).big} {target(next).unit}
          </Text>
        </Card>
        <View style={{ flexDirection: 'row', gap: 12, marginTop: 20, alignSelf: 'stretch' }}>
          <Button label="+15 s" variant="outline" tone={tone} onPress={() => setRestEnd((e) => (e ?? Date.now()) + 15_000)} style={{ flex: 1 }} />
          <Button label="Skip rest" tone={tone} onPress={endRest} style={{ flex: 1 }} />
        </View>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={[st.page, { flexGrow: 1 }]}>
      <View style={st.track}>
        <View style={[st.fill, { width: `${overall}%`, backgroundColor: accent }]} />
      </View>
      <Text style={st.counter}>
        Exercise {step.item + 1} of {session.items.length} · Set {step.set + 1} of {item.sets}
      </Text>

      <Pressable onPress={() => router.push(`/exercise/${ex.id}`)} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 10 }}>
        <Text style={st.exName}>{ex.name}</Text>
        <Ionicons name="information-circle-outline" size={22} color={C.muted} />
      </Pressable>

      <View style={st.targetBox}>
        <Text style={[st.huge, { color: accent }]}>{workLeft !== null ? clock(workLeft) : t.big}</Text>
        <Text style={st.unit}>{t.unit}</Text>
      </View>

      {item.note && (
        <Card>
          <Body>{item.note}</Body>
        </Card>
      )}
      <Card style={{ backgroundColor: C.surface2 }}>
        <Body muted>{ex.tip}</Body>
      </Card>

      <View style={{ flex: 1 }} />
      {upNext && idx < steps.length - 1 && (
        <Text style={st.upNext}>
          Next: {getExercise(upNext.ex).name}
        </Text>
      )}
      {item.secs !== undefined && workLeft === null ? (
        <Button label={`Start ${clock(item.secs)}`} icon="timer-outline" tone={tone} onPress={() => { setNow(Date.now()); setWorkEnd(Date.now() + item.secs! * 1000); }} />
      ) : workLeft !== null ? (
        <Button label="Done early" variant="outline" tone={tone} onPress={() => { setWorkEnd(null); completeSet(); }} />
      ) : (
        <Button label={idx === steps.length - 1 ? 'Finish session' : 'Set done'} icon="checkmark" tone={tone} onPress={completeSet} />
      )}
    </ScrollView>
  );
}

function Challenge({ session, accent, tone, onFinish }: { session: Session; accent: string; tone: 'army' | 'green'; onFinish: () => void }) {
  const [ticked, setTicked] = useState<Record<number, boolean>>({});
  const all = session.items.every((_, i) => ticked[i]);
  return (
    <ScrollView contentContainerStyle={st.page}>
      <Eyebrow color={accent}>Challenge · the clock is running</Eyebrow>
      <Text style={st.bigTitle}>{session.title}</Text>
      {session.note && (
        <Card tone={tone}>
          <Body>{session.note}</Body>
        </Card>
      )}
      <H2>Tick off as you go</H2>
      {session.items.map((i, idx) => (
        <Pressable
          key={idx}
          onPress={() => {
            Haptics.selectionAsync().catch(() => {});
            setTicked((t) => ({ ...t, [idx]: !t[idx] }));
          }}
          style={[st.check, ticked[idx] && { borderColor: accent }]}
        >
          <Ionicons name={ticked[idx] ? 'checkbox' : 'square-outline'} size={24} color={ticked[idx] ? accent : C.muted} />
          <View style={{ flex: 1 }}>
            <Text style={[st.listName, ticked[idx] && { color: C.muted, textDecorationLine: 'line-through' }]}>{getExercise(i.ex).name}</Text>
            {i.note && <Text style={st.listNote}>{i.note}</Text>}
          </View>
          <Text style={[st.listReps, { color: accent }]}>{itemLabel(i)}</Text>
        </Pressable>
      ))}
      <Button label={all ? 'Finish challenge' : 'Finish anyway'} icon="flag" tone={tone} variant={all ? 'solid' : 'outline'} onPress={onFinish} style={{ marginTop: 8 }} />
    </ScrollView>
  );
}

function Finish({ session, secs, accent, tone }: { session: Session; secs: number; accent: string; tone: 'army' | 'green' }) {
  const [vals, setVals] = useState({ pushups: '', situps: '', pullups: '', run: '' });
  const [saved, setSaved] = useState(false);

  const save = () => {
    const n = (v: string) => (v.trim() ? Math.max(0, Math.round(Number(v))) || undefined : undefined);
    const runSecs = parseClock(vals.run);
    if (vals.run.trim() && runSecs === undefined) return Alert.alert('Run time', 'Enter the time like 10:45.');
    logTest({ pushups: n(vals.pushups), situps: n(vals.situps), pullups: n(vals.pullups), runSecs });
    setSaved(true);
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={[st.page, { alignItems: 'stretch' }]} keyboardShouldPersistTaps="handled">
        <Text style={{ fontSize: 56, textAlign: 'center', marginTop: 12 }}>{tone === 'army' ? '🫡' : '💪🏾'}</Text>
        <Text style={[st.bigTitle, { textAlign: 'center' }]}>Session done</Text>
        <Body muted style={{ textAlign: 'center' }}>
          {session.title} in {clock(secs)}. {tone === 'army' ? 'Hooyah.' : 'Correct!'}
        </Body>

        {session.kind === 'test' && !saved && (
          <Card tone={tone} style={{ gap: 12, marginTop: 12 }}>
            <H2>Log your numbers</H2>
            <Field label="Push-ups in 2 min" value={vals.pushups} onChange={(v) => setVals({ ...vals, pushups: v })} />
            <Field label="Sit-ups in 2 min" value={vals.situps} onChange={(v) => setVals({ ...vals, situps: v })} />
            <Field label="Pull-ups (or table rows)" value={vals.pullups} onChange={(v) => setVals({ ...vals, pullups: v })} />
            <Field label="1.5 mile run (mm:ss)" value={vals.run} placeholder="10:45" keyboard="numbers-and-punctuation" onChange={(v) => setVals({ ...vals, run: v })} />
            <Button label="Save results" tone={tone} onPress={save} />
          </Card>
        )}
        {saved && <Pill label="RESULTS SAVED TO PROGRESS" color={accent} />}

        <Button label="Back to today" tone={tone} variant={session.kind === 'test' && !saved ? 'outline' : 'solid'} onPress={() => router.dismissTo('/')} style={{ marginTop: 16 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Field({ label, value, onChange, placeholder = '0', keyboard = 'number-pad' }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; keyboard?: 'number-pad' | 'numbers-and-punctuation' }) {
  return (
    <View style={st.field}>
      <Text style={st.fieldLabel}>{label}</Text>
      <TextInput value={value} onChangeText={onChange} placeholder={placeholder} placeholderTextColor={C.faint} keyboardType={keyboard} style={st.input} maxLength={5} />
    </View>
  );
}

const st = themed(() => ({
  topbar: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 8 },
  topTitle: { flex: 1, color: C.muted, fontSize: 13, fontWeight: F.semi },
  timer: { fontSize: 16, fontWeight: F.bold, fontVariant: ['tabular-nums'] },
  page: { padding: 20, gap: 14, paddingBottom: 32 },
  bigTitle: { color: C.text, fontSize: 34, fontWeight: F.heavy, letterSpacing: -1 },
  listRow: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: C.surface, borderRadius: R.md, padding: 14 },
  listName: { color: C.text, fontSize: 15, fontWeight: F.semi },
  listNote: { color: C.muted, fontSize: 12, marginTop: 3, lineHeight: 17 },
  listReps: { fontSize: 15, fontWeight: F.bold },
  track: { height: 6, backgroundColor: C.surface2, borderRadius: 3, overflow: 'hidden' },
  fill: { height: 6 },
  counter: { color: C.muted, fontSize: 13, fontWeight: F.semi },
  exName: { color: C.text, fontSize: 30, fontWeight: F.heavy, letterSpacing: -0.8, flexShrink: 1 },
  targetBox: { alignItems: 'center', paddingVertical: 18 },
  huge: { fontSize: 96, fontWeight: F.heavy, letterSpacing: -4, fontVariant: ['tabular-nums'] },
  unit: { color: C.muted, fontSize: 16, fontWeight: F.semi, marginTop: -6, textTransform: 'uppercase', letterSpacing: 2 },
  upNext: { color: C.muted, textAlign: 'center', fontSize: 13 },
  nextName: { color: C.text, fontSize: 22, fontWeight: F.bold, marginVertical: 4 },
  check: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.surface, borderRadius: R.md, padding: 14, borderWidth: 1, borderColor: C.line },
  field: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  fieldLabel: { color: C.text, fontSize: 14, flex: 1 },
  input: { width: 96, height: 44, borderRadius: R.sm, backgroundColor: C.surface2, color: C.text, fontSize: 18, fontWeight: F.bold, textAlign: 'center' },
}));
