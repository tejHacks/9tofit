import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Body, Card, Eyebrow, Pill } from '@/components/ui';
import { C, F, themed } from '@/constants/theme';
import { getExercise } from '@/data/exercises';
import { useTheme } from '@/lib/theme';

export default function ExerciseSheet() {
  useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const ex = getExercise(id);
  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <View style={st.handle} />
      <ScrollView contentContainerStyle={st.page}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Text style={st.title}>{ex.name}</Text>
          <Pressable onPress={() => router.back()} hitSlop={12} accessibilityLabel="Close">
            <Ionicons name="close-circle" size={28} color={C.faint} />
          </Pressable>
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
          {ex.muscles.map((m) => (
            <Pill key={m} label={m.toUpperCase()} color={C.green} />
          ))}
        </View>
        {ex.prop && (
          <Text style={st.prop}>
            <Ionicons name="home-outline" size={13} color={C.muted} /> Uses: {ex.prop}
          </Text>
        )}

        <Eyebrow>How to</Eyebrow>
        {ex.steps.map((s, i) => (
          <View key={i} style={st.step}>
            <Text style={st.num}>{i + 1}</Text>
            <Body style={{ flex: 1 }}>{s}</Body>
          </View>
        ))}

        <Card style={{ backgroundColor: C.surface2 }}>
          <Eyebrow color={C.warn}>Coach says</Eyebrow>
          <Body style={{ marginTop: 6 }}>{ex.tip}</Body>
        </Card>

        {(ex.easier || ex.harder) && (
          <View style={{ gap: 10 }}>
            {ex.easier && (
              <Card>
                <Eyebrow color={C.muted}>Too hard?</Eyebrow>
                <Body style={{ marginTop: 6 }}>{ex.easier}</Body>
              </Card>
            )}
            {ex.harder && (
              <Card tone="green">
                <Eyebrow>Too easy?</Eyebrow>
                <Body style={{ marginTop: 6 }}>{ex.harder}</Body>
              </Card>
            )}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const st = themed(() => ({
  handle: { width: 40, height: 5, borderRadius: 3, backgroundColor: C.surface2, alignSelf: 'center', marginTop: 10 },
  page: { padding: 22, gap: 14, paddingBottom: 48 },
  title: { color: C.text, fontSize: 30, fontWeight: F.heavy, letterSpacing: -0.8, flex: 1 },
  prop: { color: C.muted, fontSize: 13 },
  step: { flexDirection: 'row', gap: 12 },
  num: { color: C.green, fontWeight: F.heavy, fontSize: 18, width: 18 },
}));
