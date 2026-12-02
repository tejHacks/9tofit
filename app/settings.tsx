import { Ionicons } from '@expo/vector-icons';
import Constants from 'expo-constants';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Body, Card, Eyebrow, type IconName } from '@/components/ui';
import { C, F, R, themed } from '@/constants/theme';
import { firebaseReady } from '@/lib/firebase';
import { resetAll, setState, useStore, type ThemePref } from '@/lib/store';
import { signOut, useAccount } from '@/lib/sync';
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
  const email = useAccount((a) => a.email);
  const status = useAccount((a) => a.status);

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
        {firebaseReady && (
          <>
            <Eyebrow>Account</Eyebrow>
            {email ? (
              <View style={st.account}>
                <View style={st.avatar}>
                  <Text style={st.avatarText}>{(name || email)[0].toUpperCase()}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={st.rowText} numberOfLines={1}>{email}</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 3 }}>
                    <View style={[st.statusDot, { backgroundColor: status === 'offline' ? C.warn : C.green }]} />
                    <Text style={st.statusText}>{status === 'offline' ? 'Offline · will sync later' : status === 'syncing' ? 'Syncing…' : 'Progress synced'}</Text>
                  </View>
                </View>
              </View>
            ) : (
              <Pressable onPress={() => router.push('/auth?mode=signup&from=settings')} style={st.account}>
                <View style={[st.avatar, { backgroundColor: C.surface2 }]}>
                  <Ionicons name="cloud-upload-outline" size={20} color={C.green} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={st.rowText}>Save your progress</Text>
                  <Text style={st.statusText}>Log in or sign up with email</Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={C.faint} />
              </Pressable>
            )}
          </>
        )}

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
            Alert.alert('Reset everything?', 'This deletes your sessions, weight log and test results, on this phone and in your account. It cannot be undone.', [
              { text: 'Cancel', style: 'cancel' },
              {
                text: 'Reset',
                style: 'destructive',
                onPress: () => {
                  resetAll();
                  router.replace('/onboarding');
                },
              },
            ])
          }
        />

        {!!email && (
          <Row
            icon="log-out-outline"
            label="Log out"
            onPress={() =>
              Alert.alert('Log out?', 'Your progress is saved in your account. Log in again on any phone to get it back.', [
                { text: 'Cancel', style: 'cancel' },
                {
                  text: 'Log out',
                  onPress: async () => {
                    await signOut();
                    router.replace('/onboarding');
                  },
                },
              ])
            }
          />
        )}

        <Card style={{ marginTop: 8 }}>
          <Body muted style={{ fontSize: 13 }}>
            9tofit {Constants.expoConfig?.version ?? ''}
            {goal ? ` · goal: ${goal === 'gain' ? 'gain weight' : goal === 'army' ? 'The Army Guy' : 'get fit'}` : ''}. {email ? 'Synced to your account.' : 'Stored on this phone.'} No ads. Not affiliated with the
            US Navy.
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
  account: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: C.surface, borderRadius: R.md, padding: 14, borderWidth: 1, borderColor: C.line },
  avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.green, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: C.onGreen, fontSize: 18, fontWeight: F.heavy },
  statusDot: { width: 7, height: 7, borderRadius: 4 },
  statusText: { color: C.muted, fontSize: 13 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.surface, borderRadius: R.md, padding: 15, borderWidth: 1, borderColor: C.line },
  rowText: { color: C.text, fontSize: 15, flex: 1 },
}));
