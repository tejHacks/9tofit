import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/ui';
import { C, F, R, themed } from '@/constants/theme';
import { getState } from '@/lib/store';
import { logIn, resetPassword, signUp } from '@/lib/sync';
import { useTheme } from '@/lib/theme';

export default function Auth() {
  useTheme();
  const params = useLocalSearchParams<{ mode?: string; from?: string }>();
  const [mode, setMode] = useState<'login' | 'signup'>(params.mode === 'signup' ? 'signup' : 'login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const login = mode === 'login';

  const submit = async () => {
    setError('');
    if (!email.includes('@')) return setError('Enter your email address.');
    if (password.length < 6) return setError('Your password needs at least 6 characters.');
    setBusy(true);
    try {
      await (login ? logIn(email, password) : signUp(email, password));
      // From the intro: a returning user with progress goes straight in.
      if (params.from === 'intro' && getState().onboarded) router.replace('/');
      else router.back();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const forgot = async () => {
    if (!email.includes('@')) return setError('Type your email above, then tap “Forgot password”.');
    try {
      await resetPassword(email);
      Alert.alert('Check your email', `We sent a reset link to ${email.trim()}.`);
    } catch (e) {
      setError((e as Error).message);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <View style={st.top}>
          <Pressable onPress={() => router.back()} hitSlop={12} accessibilityLabel="Close" style={st.close}>
            <Ionicons name="close" size={22} color={C.text} />
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={st.page} keyboardShouldPersistTaps="handled">
          <Text style={st.title}>{login ? 'Welcome\nback.' : 'Save your\nprogress.'}</Text>
          <Text style={st.sub}>{login ? 'Log in to pick up where you stopped.' : 'Your training follows you to any phone.'}</Text>

          <View style={{ gap: 12, marginTop: 36 }}>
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
            <View>
              <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder="Password"
                placeholderTextColor={C.faint}
                style={[st.input, { paddingRight: 52 }]}
                secureTextEntry={!show}
                autoCapitalize="none"
                autoComplete={login ? 'current-password' : 'new-password'}
                textContentType={login ? 'password' : 'newPassword'}
                onSubmitEditing={submit}
              />
              <Pressable onPress={() => setShow(!show)} style={st.eye} hitSlop={8} accessibilityLabel={show ? 'Hide password' : 'Show password'}>
                <Ionicons name={show ? 'eye-off-outline' : 'eye-outline'} size={20} color={C.muted} />
              </Pressable>
            </View>
            {!!error && <Text style={st.error}>{error}</Text>}
          </View>

          {busy ? (
            <ActivityIndicator color={C.green} style={{ marginTop: 28, height: 56 }} />
          ) : (
            <Button label={login ? 'Log in' : 'Create account'} onPress={submit} style={{ marginTop: 28, height: 56, borderRadius: 28 }} />
          )}

          {login && (
            <Pressable onPress={forgot} hitSlop={8} style={{ alignSelf: 'center', marginTop: 18 }}>
              <Text style={st.link}>Forgot password?</Text>
            </Pressable>
          )}
        </ScrollView>

        <Pressable onPress={() => { setMode(login ? 'signup' : 'login'); setError(''); }} style={st.switch} hitSlop={8}>
          <Text style={st.switchText}>
            {login ? 'New here? ' : 'Have an account? '}
            <Text style={{ color: C.green, fontWeight: F.bold }}>{login ? 'Create an account' : 'Log in'}</Text>
          </Text>
        </Pressable>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const st = themed(() => ({
  top: { paddingHorizontal: 20, paddingTop: 8, alignItems: 'flex-start' },
  close: { width: 40, height: 40, borderRadius: 20, backgroundColor: C.surface2, alignItems: 'center', justifyContent: 'center' },
  page: { paddingHorizontal: 28, paddingTop: 36, paddingBottom: 24 },
  title: { color: C.text, fontSize: 48, fontWeight: F.heavy, letterSpacing: -2, lineHeight: 52 },
  sub: { color: C.muted, fontSize: 17, marginTop: 14 },
  input: { backgroundColor: C.surface, borderRadius: R.md, borderWidth: 1, borderColor: C.line, height: 58, paddingHorizontal: 18, color: C.text, fontSize: 17 },
  eye: { position: 'absolute', right: 16, top: 19 },
  error: { color: C.danger, fontSize: 14, marginTop: 2 },
  link: { color: C.muted, fontSize: 15, fontWeight: F.semi },
  switch: { alignItems: 'center', paddingVertical: 18 },
  switchText: { color: C.muted, fontSize: 15 },
}));
