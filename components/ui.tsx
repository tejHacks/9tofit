import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import type { ComponentProps, ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { C, F, R } from '@/constants/theme';

export type IconName = ComponentProps<typeof Ionicons>['name'];

export function Screen({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[{ flex: 1, backgroundColor: C.bg }, style]}>{children}</View>;
}

export function Card({ children, style, tone }: { children: ReactNode; style?: StyleProp<ViewStyle>; tone?: 'army' | 'green' }) {
  const border = tone === 'army' ? 'rgba(183,163,106,0.35)' : tone === 'green' ? 'rgba(29,185,84,0.35)' : C.line;
  return <View style={[s.card, { borderColor: border }, style]}>{children}</View>;
}

export function Eyebrow({ children, color = C.green }: { children: ReactNode; color?: string }) {
  return <Text style={[s.eyebrow, { color }]}>{children}</Text>;
}

export function H1({ children }: { children: ReactNode }) {
  return <Text style={s.h1}>{children}</Text>;
}

export function H2({ children, style }: { children: ReactNode; style?: object }) {
  return <Text style={[s.h2, style]}>{children}</Text>;
}

export function Body({ children, muted, style }: { children: ReactNode; muted?: boolean; style?: object }) {
  return <Text style={[s.body, muted && { color: C.muted }, style]}>{children}</Text>;
}

export function Button({
  label,
  onPress,
  icon,
  tone = 'green',
  variant = 'solid',
  disabled,
  style,
}: {
  label: string;
  onPress: () => void;
  icon?: IconName;
  tone?: 'green' | 'army' | 'danger';
  variant?: 'solid' | 'outline';
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const bg = tone === 'army' ? C.army : tone === 'danger' ? C.danger : C.green;
  const fg = variant === 'outline' ? bg : tone === 'army' ? C.onArmy : C.onGreen;
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={() => {
        Haptics.selectionAsync().catch(() => {});
        onPress();
      }}
      style={({ pressed }) => [
        s.btn,
        variant === 'solid' ? { backgroundColor: bg } : { borderWidth: 1.5, borderColor: bg },
        { opacity: disabled ? 0.4 : pressed ? 0.85 : 1 },
        style,
      ]}
    >
      {icon && <Ionicons name={icon} size={18} color={fg} />}
      <Text style={[s.btnText, { color: fg }]}>{label}</Text>
    </Pressable>
  );
}

export function Chip({ label, active, onPress, tone = 'green' }: { label: string; active?: boolean; onPress?: () => void; tone?: 'green' | 'army' }) {
  const color = tone === 'army' ? C.army : C.green;
  return (
    <Pressable
      onPress={onPress}
      style={[s.chip, active ? { backgroundColor: color, borderColor: color } : { borderColor: C.line }]}
    >
      <Text style={[s.chipText, { color: active ? (tone === 'army' ? C.onArmy : C.onGreen) : C.muted }]}>{label}</Text>
    </Pressable>
  );
}

export function Stat({ value, label, color = C.text }: { value: string | number; label: string; color?: string }) {
  return (
    <View style={{ flex: 1 }}>
      <Text style={[s.statValue, { color }]}>{value}</Text>
      <Text style={s.statLabel}>{label}</Text>
    </View>
  );
}

export function Pill({ label, color = C.muted }: { label: string; color?: string }) {
  return (
    <View style={[s.pill, { borderColor: color + '55' }]}>
      <Text style={[s.pillText, { color }]}>{label}</Text>
    </View>
  );
}

export const s = StyleSheet.create({
  card: { backgroundColor: C.surface, borderRadius: R.lg, borderWidth: 1, padding: 18 },
  eyebrow: { fontSize: 11, fontWeight: F.bold, letterSpacing: 2, textTransform: 'uppercase' },
  h1: { color: C.text, fontSize: 32, fontWeight: F.heavy, letterSpacing: -0.8 },
  h2: { color: C.text, fontSize: 20, fontWeight: F.bold, letterSpacing: -0.3 },
  body: { color: C.text, fontSize: 15, lineHeight: 22 },
  btn: { flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', height: 52, borderRadius: 26, paddingHorizontal: 22 },
  btnText: { fontSize: 16, fontWeight: F.bold, letterSpacing: 0.2 },
  chip: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8 },
  chipText: { fontSize: 13, fontWeight: F.semi },
  statValue: { fontSize: 26, fontWeight: F.heavy, letterSpacing: -0.5 },
  statLabel: { color: C.muted, fontSize: 12, marginTop: 2 },
  pill: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4, alignSelf: 'flex-start' },
  pillText: { fontSize: 11, fontWeight: F.bold, letterSpacing: 0.5 },
});
