import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  useWindowDimensions,
  View,
  type ScrollViewInstance,
  useAnimatedValue,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Camo, CAMO } from '@/components/Camo';
import { Button, type IconName } from '@/components/ui';
import { C, F, R, themed } from '@/constants/theme';
import { getProgram } from '@/data/programs';
import { firebaseReady } from '@/lib/firebase';
import { completeOnboarding, type Goal } from '@/lib/store';
import { signUp, useAccount } from '@/lib/sync';
import { useTheme } from '@/lib/theme';


const FIGHTS: { program: string; goal: Goal; intensity: number }[] = [
  { program: 'starter', goal: 'fit', intensity: 1 },
  { program: 'bulk', goal: 'gain', intensity: 2 },
  { program: 'army', goal: 'army', intensity: 3 },
];

const FOODS = ['Akara & pap', 'Ewa agoyin', 'Egusi & eba', 'Moi moi', 'Suya', 'Okpa', 'Garri soakings', 'Miyan kuka'];

const SETUP = 4; // index of the name page

export default function Onboarding() {
  useTheme();
  const { width } = useWindowDimensions();
  const scroller = useRef<ScrollViewInstance>(null);
  const [page, setPage] = useState(0);
  const [goal, setGoal] = useState<Goal>('gain');
  const [name, setName] = useState('');
  const [kg, setKg] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const signedIn = useAccount((a) => !!a.uid);
  const askAccount = firebaseReady && !signedIn;
  const PAGES = askAccount ? 6 : 5;
  const last = page === PAGES - 1;

  const go = (p: number) => {
    scroller.current?.scrollTo({ x: p * width, animated: true });
    setPage(p);
  };

  // Dev only: open /onboarding?page=2 to land on a given slide.
  const { page: startPage } = useLocalSearchParams<{ page?: string }>();
  useEffect(() => {
    const p = Number(startPage);
    if (__DEV__ && p > 0) setTimeout(() => go(p), 300);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startPage]);

  const finish = () => {
    const n = Number(kg.replace(',', '.'));
    completeOnboarding({ name, goal, kg: n >= 25 && n <= 300 ? Math.round(n * 10) / 10 : undefined });
    router.replace('/');
  };

  const createAccount = async () => {
    setError('');
    if (!email.includes('@')) return setError('Enter your email address.');
    if (password.length < 6) return setError('Use a password of at least 6 characters.');
    setBusy(true);
    try {
      await signUp(email, password);
      finish();
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <View style={st.top}>
          <Text style={st.brand}>
            9to<Text style={{ color: C.green }}>fit</Text>
          </Text>
          {page > 0 && page < SETUP && (
            <Pressable onPress={() => go(SETUP)} hitSlop={12}>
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
          {/* 1 · Hero */}
          <View style={[st.page, st.center, { width }]}>
            <View style={st.mark}>
              <Text style={st.markNine}>9</Text>
              <View style={st.flag}>
                <View style={[st.flagBar, { backgroundColor: C.onGreen }]} />
                <View style={[st.flagBar, { backgroundColor: 'rgba(255,255,255,0.45)' }]} />
                <View style={[st.flagBar, { backgroundColor: C.onGreen }]} />
              </View>
            </View>
            <Text style={st.hero}>
              No gym.{'\n'}
              <Text style={{ color: C.green }}>No wahala.</Text>
            </Text>
          </View>

          {/* 2 · Home training */}
          <View style={[st.page, { width }]}>
            <Text style={st.title}>Your floor{'\n'}is the gym.</Text>
            <Text style={st.sub}>A chair, a table, a towel. That&apos;s the kit.</Text>
            <View style={st.points}>
              <Point icon="home-outline" label="Train anywhere" />
              <Point icon="trending-up" label="Reps go up every week" />
              <Point icon="cash-outline" label="₦0 gym fees" />
            </View>
          </View>

          {/* 3 · Pick your fight */}
          <View style={[st.page, { width }]}>
            <Text style={st.title}>Pick your{'\n'}fight.</Text>
            <Text style={st.sub}>You can switch any time.</Text>
            <View style={{ gap: 12, marginTop: 32 }}>
              {FIGHTS.map((f) => (
                <Fight key={f.program} {...f} on={goal === f.goal} onPress={() => setGoal(f.goal)} />
              ))}
            </View>
          </View>

          {/* 4 · Food */}
          <View style={[st.page, { width }]}>
            <Text style={st.title}>Eat to{'\n'}grow.</Text>
            <Text style={st.sub}>Naija food. Calories counted for you.</Text>
            <View style={st.foods}>
              {FOODS.map((f) => (
                <View key={f} style={st.food}>
                  <Text style={st.foodText}>{f}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* 5 · Name */}
          <ScrollView style={{ width }} contentContainerStyle={st.page} keyboardShouldPersistTaps="handled">
            <Text style={st.title}>What should{'\n'}we call you?</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Your name"
              placeholderTextColor={C.faint}
              style={st.bigInput}
              maxLength={30}
              autoCapitalize="words"
              returnKeyType="next"
            />
            <Text style={st.label}>Weight · optional</Text>
            <View style={st.kgRow}>
              <TextInput value={kg} onChangeText={setKg} placeholder="62" placeholderTextColor={C.faint} keyboardType="decimal-pad" style={st.kgInput} maxLength={5} />
              <Text style={st.kgUnit}>kg</Text>
            </View>
          </ScrollView>

          {/* 6 · Account */}
          {askAccount && (
            <ScrollView style={{ width }} contentContainerStyle={st.page} keyboardShouldPersistTaps="handled">
              <Text style={st.title}>Save your{'\n'}progress.</Text>
              <Text style={st.sub}>Sign up and your training follows you to any phone.</Text>
              <View style={{ gap: 12, marginTop: 32 }}>
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  placeholder="Email"
                  placeholderTextColor={C.faint}
                  style={st.input}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoComplete="email"
                  textContentType="emailAddress"
                />
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Password (6+ characters)"
                  placeholderTextColor={C.faint}
                  style={st.input}
                  secureTextEntry
                  autoCapitalize="none"
                  autoComplete="new-password"
                  textContentType="newPassword"
                  onSubmitEditing={createAccount}
                />
                {!!error && <Text style={st.error}>{error}</Text>}
              </View>
            </ScrollView>
          )}
        </ScrollView>

        {/* Footer */}
        {page === 0 ? (
          <View style={st.footerCol}>
            <Button label="Get started" onPress={() => go(1)} style={st.cta} />
            <Pressable onPress={() => router.push('/auth?mode=login&from=intro')} hitSlop={8} style={st.textBtn}>
              <Text style={st.textBtnLabel}>
                I have an account · <Text style={{ color: C.green, fontWeight: F.bold }}>Log in</Text>
              </Text>
            </Pressable>
          </View>
        ) : last && askAccount ? (
          <View style={st.footerCol}>
            {busy ? (
              <ActivityIndicator color={C.green} style={{ height: 58 }} />
            ) : (
              <Button label="Create account" onPress={createAccount} style={st.cta} />
            )}
            <Pressable onPress={finish} hitSlop={8} style={st.textBtn} disabled={busy}>
              <Text style={st.textBtnLabel}>Not now</Text>
            </Pressable>
          </View>
        ) : (
          <View style={st.footer}>
            <View style={st.dots}>
              {Array.from({ length: PAGES - 1 }, (_, i) => (
                <View key={i} style={[st.dot, i + 1 === page && st.dotOn, i + 1 === page && goal === 'army' && { backgroundColor: CAMO.base }]} />
              ))}
            </View>
            {last ? (
              <Button label="Let's go" onPress={finish} style={st.next} />
            ) : (
              <Pressable
                onPress={() => {
                  Haptics.selectionAsync().catch(() => {});
                  go(page + 1);
                }}
                style={({ pressed }) => [st.nextRound, goal === 'army' && { backgroundColor: CAMO.base }, pressed && { opacity: 0.85 }]}
                accessibilityLabel="Next"
              >
                <Ionicons name="arrow-forward" size={24} color={goal === 'army' ? CAMO.accent : C.onGreen} />
              </Pressable>
            )}
          </View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function Point({ icon, label }: { icon: IconName; label: string }) {
  return (
    <View style={st.point}>
      <View style={st.pointIcon}>
        <Ionicons name={icon} size={22} color={C.green} />
      </View>
      <Text style={st.pointText}>{label}</Text>
    </View>
  );
}

function Fight({ program, intensity, on, onPress }: { program: string; intensity: number; on: boolean; onPress: () => void }) {
  const p = getProgram(program);
  const army = p.tone === 'army';
  const scale = useAnimatedValue(1);

  const press = () => {
    if (army && !on) {
      // Joining The Army Guy should feel different: a heavy thud and a quick "lock in".
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => {});
      setTimeout(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}), 140);
      Animated.sequence([
        Animated.timing(scale, { toValue: 0.95, duration: 90, useNativeDriver: true }),
        Animated.spring(scale, { toValue: 1, friction: 3, tension: 160, useNativeDriver: true }),
      ]).start();
    } else Haptics.selectionAsync().catch(() => {});
    onPress();
  };

  if (army) {
    return (
      <Animated.View style={{ transform: [{ scale }] }}>
        <Pressable onPress={press}>
          <Camo style={[st.fight, st.armyFight, on && st.armyOn]}>
            <View style={{ flex: 1 }}>
              <Text style={[st.tag, on && { color: CAMO.accent }]}>{on ? '★ MISSION ACCEPTED' : 'SEAL-STYLE'}</Text>
              <Text style={[st.fightName, { color: CAMO.text }]}>{p.name}</Text>
              <Text style={[st.fightMeta, { color: CAMO.muted }]}>
                {p.weeks} weeks · {p.days.length} days a week
              </Text>
            </View>
            <View style={st.bars}>
              {[1, 2, 3].map((b) => (
                <View key={b} style={[st.bar, { height: 8 + b * 7, backgroundColor: CAMO.accent }]} />
              ))}
            </View>
            <Ionicons name={on ? 'shield-checkmark' : 'shield-outline'} size={26} color={on ? CAMO.accent : CAMO.muted} style={{ marginLeft: 16 }} />
          </Camo>
        </Pressable>
      </Animated.View>
    );
  }

  return (
    <Pressable onPress={press} style={[st.fight, on && { borderColor: C.green }]}>
      <View style={{ flex: 1 }}>
        <Text style={st.fightName}>{p.name}</Text>
        <Text style={st.fightMeta}>
          {p.weeks} weeks · {p.days.length} days a week
        </Text>
      </View>
      <View style={st.bars}>
        {[1, 2, 3].map((b) => (
          <View key={b} style={[st.bar, { height: 8 + b * 7, backgroundColor: b <= intensity ? C.green : C.surface2 }]} />
        ))}
      </View>
      <Ionicons name={on ? 'checkmark-circle' : 'ellipse-outline'} size={26} color={on ? C.green : C.faint} style={{ marginLeft: 16 }} />
    </Pressable>
  );
}

const st = themed(() => ({
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 28, paddingTop: 10, height: 48 },
  brand: { color: C.text, fontSize: 22, fontWeight: F.heavy, letterSpacing: -0.8 },
  skip: { color: C.muted, fontWeight: F.semi, fontSize: 15 },

  page: { paddingHorizontal: 28, paddingTop: 48, paddingBottom: 24 },
  center: { flex: 1, justifyContent: 'center', paddingTop: 0 },

  mark: { width: 88, height: 88, borderRadius: 26, backgroundColor: C.green, alignItems: 'center', justifyContent: 'center', marginBottom: 40 },
  markNine: { color: C.onGreen, fontSize: 56, fontWeight: F.heavy, lineHeight: 62 },
  flag: { flexDirection: 'row', borderRadius: 2, overflow: 'hidden', marginTop: -4 },
  flagBar: { width: 10, height: 4 },
  hero: { color: C.text, fontSize: 64, fontWeight: F.heavy, letterSpacing: -2.8, lineHeight: 66 },

  title: { color: C.text, fontSize: 48, fontWeight: F.heavy, letterSpacing: -2, lineHeight: 52 },
  sub: { color: C.muted, fontSize: 17, lineHeight: 24, marginTop: 16 },

  points: { gap: 22, marginTop: 44 },
  point: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  pointIcon: { width: 48, height: 48, borderRadius: 16, backgroundColor: C.surface, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  pointText: { color: C.text, fontSize: 18, fontWeight: F.semi },

  fight: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.surface, borderRadius: R.lg, borderWidth: 2, borderColor: C.line, paddingHorizontal: 20, paddingVertical: 20 },
  armyFight: { borderColor: CAMO.line, paddingVertical: 22 },
  armyOn: { borderColor: CAMO.accent, borderWidth: 2.5 },
  tag: { color: CAMO.muted, fontSize: 10, fontWeight: F.heavy, letterSpacing: 2, marginBottom: 4 },
  fightName: { color: C.text, fontSize: 21, fontWeight: F.heavy, letterSpacing: -0.5 },
  fightMeta: { color: C.muted, fontSize: 13, marginTop: 4 },
  bars: { flexDirection: 'row', alignItems: 'flex-end', gap: 4 },
  bar: { width: 6, borderRadius: 3 },

  foods: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 36 },
  food: { backgroundColor: C.surface, borderRadius: 999, borderWidth: 1, borderColor: C.line, paddingHorizontal: 18, paddingVertical: 12 },
  foodText: { color: C.text, fontWeight: F.semi, fontSize: 15 },

  bigInput: { color: C.text, fontSize: 30, fontWeight: F.bold, borderBottomWidth: 2, borderBottomColor: C.green, paddingVertical: 12, marginTop: 36 },
  label: { color: C.muted, fontSize: 13, fontWeight: F.semi, marginTop: 40 },
  kgRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 10 },
  kgInput: { backgroundColor: C.surface, borderRadius: R.md, borderWidth: 1, borderColor: C.line, height: 56, width: 110, paddingHorizontal: 18, color: C.text, fontSize: 20, fontWeight: F.bold },
  kgUnit: { color: C.muted, fontSize: 17 },

  input: { backgroundColor: C.surface, borderRadius: R.md, borderWidth: 1, borderColor: C.line, height: 58, paddingHorizontal: 18, color: C.text, fontSize: 17 },
  error: { color: C.danger, fontSize: 14 },

  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 28, paddingVertical: 16 },
  footerCol: { paddingHorizontal: 28, paddingTop: 8, paddingBottom: 12, gap: 6 },
  cta: { height: 58, borderRadius: 29 },
  textBtn: { alignItems: 'center', paddingVertical: 14 },
  textBtnLabel: { color: C.muted, fontSize: 15, fontWeight: F.semi },
  dots: { flexDirection: 'row', gap: 6 },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: C.faint, opacity: 0.45 },
  dotOn: { width: 24, backgroundColor: C.green, opacity: 1 },
  next: { minWidth: 140, height: 56, borderRadius: 28 },
  nextRound: { width: 60, height: 60, borderRadius: 30, backgroundColor: C.green, alignItems: 'center', justifyContent: 'center' },
}));
