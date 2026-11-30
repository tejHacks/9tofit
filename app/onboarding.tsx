import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, useWindowDimensions, View, type ScrollViewInstance } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, type IconName } from '@/components/ui';
import { C, F, getScheme, R, themed } from '@/constants/theme';
import { completeOnboarding, setState, useStore, type Goal, type ThemePref } from '@/lib/store';
import { useTheme } from '@/lib/theme';

const GOALS: { id: Goal; icon: IconName; title: string; text: string }[] = [
  { id: 'gain', icon: 'barbell', title: 'Gain weight and size', text: 'Agege Bulk + Bulk on a Budget meals' },
  { id: 'fit', icon: 'body', title: 'Get fit and lean', text: 'Starter Pack + Lean & Strong meals' },
  { id: 'army', icon: 'shield', title: 'Train like The Army Guy', text: 'SEAL-style program + Army Guy Fuel' },
];

const THEMES: { id: ThemePref; label: string; icon: IconName }[] = [
  { id: 'system', label: 'Auto', icon: 'phone-portrait-outline' },
  { id: 'light', label: 'Light', icon: 'sunny-outline' },
  { id: 'dark', label: 'Dark', icon: 'moon-outline' },
];

export default function Onboarding() {
  useTheme();
  const { width } = useWindowDimensions();
  const scroller = useRef<ScrollViewInstance>(null);
  const [page, setPage] = useState(0);
  const [name, setName] = useState('');
  const [goal, setGoal] = useState<Goal>('gain');
  const [kg, setKg] = useState('');
  const themePref = useStore((s) => s.themePref);
  const PAGES = 4;

  const go = (p: number) => {
    scroller.current?.scrollTo({ x: p * width, animated: true });
    setPage(p);
  };

  const finish = () => {
    const n = Number(kg.replace(',', '.'));
    completeOnboarding({ name, goal, kg: n >= 25 && n <= 300 ? Math.round(n * 10) / 10 : undefined });
    router.replace('/');
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <View style={st.top}>
          <Text style={st.brand}>
            9to<Text style={{ color: C.green }}>fit</Text>
          </Text>
          {page < PAGES - 1 && (
            <Pressable onPress={() => go(PAGES - 1)} hitSlop={12}>
              <Text style={st.skip}>Skip</Text>
            </Pressable>
          )}
        </View>

        <ScrollView
          ref={scroller}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          onMomentumScrollEnd={(e) => setPage(Math.round(e.nativeEvent.contentOffset.x / width))}
          style={{ flex: 1 }}
        >
          {/* 1 */}
          <View style={[st.page, { width }]}>
            <View style={st.heroBadge}>
              <Text style={st.heroNine}>9</Text>
              <View style={st.flag}>
                <View style={[st.flagBar, { backgroundColor: C.green }]} />
                <View style={[st.flagBar, { backgroundColor: getScheme() === 'light' ? '#DDE3DB' : '#F4F7F2' }]} />
                <View style={[st.flagBar, { backgroundColor: C.green }]} />
              </View>
            </View>
            <Text style={st.title}>No gym?{'\n'}No wahala.</Text>
            <Text style={st.body}>Get strong and put on size at home. Your floor, a chair, a table and a towel are all the equipment you need.</Text>
            <View style={st.tiles}>
              <Tile icon="home" label="Train at home" />
              <Tile icon="trending-up" label="Reps go up weekly" />
              <Tile icon="cash-outline" label="₦0 gym fees" />
            </View>
          </View>

          {/* 2 */}
          <View style={[st.page, { width }]}>
            <Text style={st.eyebrow}>THREE WAYS TO TRAIN</Text>
            <Text style={st.title}>Pick your fight.</Text>
            <View style={{ gap: 12, marginTop: 8 }}>
              <Program name="Starter Pack" meta="Beginner · 4 weeks · 3 days" text="Build the base, every rep counted for you." />
              <Program name="Agege Bulk" meta="Intermediate · 8 weeks · 4 days" text="Push, legs, pull and pump to pack on size." />
              <Program name="The Army Guy" meta="Advanced · 8 weeks · 5 days" text="SEAL-style tests, the Pyramid, home Murph." army />
            </View>
          </View>

          {/* 3 */}
          <View style={[st.page, { width }]}>
            <Text style={st.eyebrow}>CHOP TO GROW</Text>
            <Text style={st.title}>Muscle is built in the kitchen too.</Text>
            <Text style={st.body}>Meal plans from food you already know, with calories, protein and a ₦ guide for every portion.</Text>
            <View style={st.foods}>
              {['Akara & pap', 'Ewa agoyin', 'Okpa', 'Egusi & eba', 'Garri soakings', 'Suya', 'Miyan kuka', 'Moi moi'].map((f) => (
                <View key={f} style={st.food}>
                  <Text style={st.foodText}>{f}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* 4: setup */}
          <ScrollView style={{ width }} contentContainerStyle={st.page} keyboardShouldPersistTaps="handled">
            <Text style={st.eyebrow}>LET&apos;S SET YOU UP</Text>
            <Text style={[st.title, { fontSize: 32 }]}>What should we call you?</Text>
            <TextInput value={name} onChangeText={setName} placeholder="Your name" placeholderTextColor={C.faint} style={st.input} maxLength={30} autoCapitalize="words" />

            <Text style={st.label}>Your goal</Text>
            <View style={{ gap: 10 }}>
              {GOALS.map((g) => {
                const on = goal === g.id;
                const accent = g.id === 'army' ? C.army : C.green;
                return (
                  <Pressable key={g.id} onPress={() => setGoal(g.id)} style={[st.goal, on && { borderColor: accent, backgroundColor: g.id === 'army' ? C.armySurface : C.surface }]}>
                    <View style={[st.goalIcon, { backgroundColor: on ? accent : C.surface2 }]}>
                      <Ionicons name={g.icon} size={20} color={on ? (g.id === 'army' ? C.onArmy : C.onGreen) : C.muted} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={st.goalTitle}>{g.title}</Text>
                      <Text style={st.goalText}>{g.text}</Text>
                    </View>
                    <Ionicons name={on ? 'radio-button-on' : 'radio-button-off'} size={22} color={on ? accent : C.faint} />
                  </Pressable>
                );
              })}
            </View>

            <Text style={st.label}>Current weight (optional)</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <TextInput value={kg} onChangeText={setKg} placeholder="e.g. 62" placeholderTextColor={C.faint} keyboardType="decimal-pad" style={[st.input, { width: 120 }]} maxLength={5} />
              <Text style={{ color: C.muted }}>kg</Text>
            </View>

            <Text style={st.label}>Look</Text>
            <View style={st.themes}>
              {THEMES.map((t) => {
                const on = themePref === t.id;
                return (
                  <Pressable key={t.id} onPress={() => setState({ themePref: t.id })} style={[st.theme, on && { borderColor: C.green, backgroundColor: C.surface }]}>
                    <Ionicons name={t.icon} size={20} color={on ? C.green : C.muted} />
                    <Text style={[st.themeLabel, on && { color: C.text }]}>{t.label}</Text>
                  </Pressable>
                );
              })}
            </View>
          </ScrollView>
        </ScrollView>

        <View style={st.footer}>
          <View style={st.dots}>
            {Array.from({ length: PAGES }, (_, i) => (
              <View key={i} style={[st.dot, i === page && { width: 22, backgroundColor: C.green }]} />
            ))}
          </View>
          {page < PAGES - 1 ? (
            <Button label="Next" icon="arrow-forward" onPress={() => go(page + 1)} style={{ minWidth: 140 }} />
          ) : (
            <Button label="Let's go" icon="flash" onPress={finish} style={{ minWidth: 140 }} />
          )}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function Tile({ icon, label }: { icon: IconName; label: string }) {
  return (
    <View style={st.tile}>
      <Ionicons name={icon} size={22} color={C.green} />
      <Text style={st.tileText}>{label}</Text>
    </View>
  );
}

function Program({ name, meta, text, army }: { name: string; meta: string; text: string; army?: boolean }) {
  return (
    <View style={[st.program, army && { backgroundColor: C.armySurface, borderColor: C.armyLine }]}>
      <Text style={[st.programName, army && { color: C.army }]}>{name}</Text>
      <Text style={[st.programMeta, { color: army ? C.army : C.green }]}>{meta}</Text>
      <Text style={st.goalText}>{text}</Text>
    </View>
  );
}

const st = themed(() => ({
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 22, paddingTop: 8 },
  brand: { color: C.text, fontSize: 24, fontWeight: F.heavy, letterSpacing: -0.8 },
  skip: { color: C.muted, fontWeight: F.semi, fontSize: 15 },
  page: { padding: 22, paddingTop: 28, gap: 14 },
  heroBadge: { width: 120, height: 120, borderRadius: 32, backgroundColor: C.surface, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  heroNine: { color: C.green, fontSize: 76, fontWeight: F.heavy, lineHeight: 84 },
  flag: { flexDirection: 'row', borderRadius: 3, overflow: 'hidden', marginTop: -4 },
  flagBar: { width: 16, height: 6 },
  eyebrow: { color: C.green, fontSize: 12, fontWeight: F.bold, letterSpacing: 2 },
  title: { color: C.text, fontSize: 44, fontWeight: F.heavy, letterSpacing: -1.5, lineHeight: 48 },
  body: { color: C.muted, fontSize: 17, lineHeight: 25 },
  tiles: { flexDirection: 'row', gap: 10, marginTop: 14 },
  tile: { flex: 1, backgroundColor: C.surface, borderRadius: R.md, borderWidth: 1, borderColor: C.line, padding: 14, gap: 8 },
  tileText: { color: C.text, fontSize: 13, fontWeight: F.semi },
  program: { backgroundColor: C.surface, borderRadius: R.lg, borderWidth: 1, borderColor: C.line, padding: 16, gap: 4 },
  programName: { color: C.text, fontSize: 20, fontWeight: F.heavy },
  programMeta: { fontSize: 12, fontWeight: F.bold, letterSpacing: 0.3 },
  foods: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 10 },
  food: { backgroundColor: C.surface, borderRadius: 999, borderWidth: 1, borderColor: C.line, paddingHorizontal: 16, paddingVertical: 10 },
  foodText: { color: C.text, fontWeight: F.semi },
  label: { color: C.muted, fontSize: 13, fontWeight: F.bold, letterSpacing: 0.5, marginTop: 8 },
  input: { backgroundColor: C.surface, borderRadius: R.md, borderWidth: 1, borderColor: C.line, height: 52, paddingHorizontal: 16, color: C.text, fontSize: 17 },
  goal: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.bg, borderRadius: R.md, borderWidth: 1.5, borderColor: C.line, padding: 12 },
  goalIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  goalTitle: { color: C.text, fontSize: 15, fontWeight: F.bold },
  goalText: { color: C.muted, fontSize: 13, marginTop: 2 },
  themes: { flexDirection: 'row', gap: 10 },
  theme: { flex: 1, alignItems: 'center', gap: 6, paddingVertical: 12, borderRadius: R.md, borderWidth: 1.5, borderColor: C.line },
  themeLabel: { color: C.muted, fontWeight: F.semi, fontSize: 13 },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 22, paddingVertical: 12 },
  dots: { flexDirection: 'row', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: C.surface2 },
}));
