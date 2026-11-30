import { Ionicons } from '@expo/vector-icons';
import Constants from 'expo-constants';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Body, Card, Eyebrow, type IconName } from '@/components/ui';
import { C, F, R, themed } from '@/constants/theme';
import { setState, useStore, type ThemePref } from '@/lib/store';
import { useTheme } from '@/lib/theme';

const THEMES: { id: ThemePref; label: string; icon: IconName }[] = [
  { id: 'system', label: 'Auto', icon: 'phone-portrait-outline' },
  { id: 'light', label: 'Light', icon: 'sunny-outline' },
  { id: 'dark', label: 'Dark', icon: 'moon-outline' },
];

export default function Settings() {
  useTheme();
  const name = useStore((s) => s.name);
  const themePref = useStore((s) => s.themePref);
  const goal = useStore((s) => s.goal);
  const [draft, setDraft] = useState(name);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
      <View style={st.topbar}>
        <Pressable onPress={() => router.back()} hitSlop={12} accessibilityLabel="Back">
          <Ionicons name="chevron-back" size={26} color={C.text} />
        </Pressable>
        <Text style={st.topTitle}>Settings</Text>
        <View style={{ width: 26 }} />
      </View>
      <ScrollView contentContainerStyle={st.page} keyboardShouldPersistTaps="handled">
        <Eyebrow>Your name</Eyebrow>
        <TextInput
          value={draft}
          onChangeText={setDraft}
          onEndEditing={() => setState({ name: draft.trim() })}
          placeholder="Your name"
          placeholderTextColor={C.faint}
          style={st.input}
          maxLength={30}
        />

        <Eyebrow>Appearance</Eyebrow>
        <View style={st.themes}>
          {THEMES.map((t) => {
            const on = themePref === t.id;
            return (
              <Pressable key={t.id} onPress={() => setState({ themePref: t.id })} style={[st.theme, on && { borderColor: C.green, backgroundColor: C.surface }]}>
                <Ionicons name={t.icon} size={22} color={on ? C.green : C.muted} />
                <Text style={[st.themeLabel, on && { color: C.text }]}>{t.label}</Text>
              </Pressable>
            );
          })}
        </View>
        <Body muted style={{ fontSize: 13 }}>Auto follows your phone&apos;s light or dark setting.</Body>

        <Eyebrow>Training</Eyebrow>
        <Row icon="barbell-outline" label="Change program" onPress={() => router.push('/programs')} />
        <Row icon="restaurant-outline" label="Change meal plan" onPress={() => router.push('/meals')} />
        <Row icon="refresh-outline" label="Replay the intro" onPress={() => { setState({ onboarded: false }); router.replace('/onboarding'); }} />
        <Row
          icon="trash-outline"
          label="Reset all data"
          danger
          onPress={() =>
            Alert.alert('Reset everything?', 'This deletes your sessions, weight log and test results on this phone. It cannot be undone.', [
              { text: 'Cancel', style: 'cancel' },
              {
                text: 'Reset',
                style: 'destructive',
                onPress: () => {
                  setState({ onboarded: false, name: '', goal: null, programId: null, mealPlanId: 'bulk-budget', done: {}, weights: [], tests: [] });
                  router.replace('/onboarding');
                },
              },
            ])
          }
        />

        <Card style={{ marginTop: 8 }}>
          <Body muted style={{ fontSize: 13 }}>
            9tofit {Constants.expoConfig?.version ?? ''}
            {goal ? ` · goal: ${goal === 'gain' ? 'gain weight' : goal === 'army' ? 'The Army Guy' : 'get fit'}` : ''}. Everything is stored on this phone; no
            account, no ads. Not affiliated with the US Navy.
          </Body>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

function Row({ icon, label, onPress, danger }: { icon: IconName; label: string; onPress: () => void; danger?: boolean }) {
  return (
    <Pressable onPress={onPress} style={st.row}>
      <Ionicons name={icon} size={20} color={danger ? C.danger : C.green} />
      <Text style={[st.rowText, danger && { color: C.danger }]}>{label}</Text>
      <Ionicons name="chevron-forward" size={18} color={C.faint} />
    </Pressable>
  );
}

const st = themed(() => ({
  topbar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 14, paddingVertical: 6 },
  topTitle: { color: C.text, fontSize: 17, fontWeight: F.bold },
  page: { padding: 20, gap: 12, paddingBottom: 48 },
  input: { backgroundColor: C.surface, borderRadius: R.md, borderWidth: 1, borderColor: C.line, height: 50, paddingHorizontal: 16, color: C.text, fontSize: 16 },
  themes: { flexDirection: 'row', gap: 10 },
  theme: { flex: 1, alignItems: 'center', gap: 6, paddingVertical: 14, borderRadius: R.md, borderWidth: 1.5, borderColor: C.line },
  themeLabel: { color: C.muted, fontWeight: F.semi },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.surface, borderRadius: R.md, padding: 15, borderWidth: 1, borderColor: C.line },
  rowText: { color: C.text, fontSize: 15, flex: 1 },
}));
