/**
 * Woodland camo drawn with plain Views (no image files): olive drab base with
 * brown, coyote tan, light olive and black shapes, plus a dark wash so text
 * on top stays readable. Same look in light and dark mode.
 */
import { useState, type ReactNode } from 'react';
import { StyleSheet, View, type DimensionValue, type StyleProp, type ViewStyle } from 'react-native';

/** Colours for text and accents on top of camo. */
export const CAMO = {
  base: '#3D4325',
  text: '#F1E7C6',
  muted: '#CFC39B',
  accent: '#E0C98A',
  line: 'rgba(224,201,138,0.35)',
  wash: 'rgba(18,17,9,0.48)',
};

const OLIVE = '#5B6436';
const BROWN = '#5E4527';
const TAN = '#7A6545';
const BLACK = '#1F1D12';

type Blob = [left: number, top: number, w: number, h: number, color: string, rotate: number, shape: number];

// Positions and sizes are % of the card, so the pattern scales to any size.
const BLOBS: Blob[] = [
  [-8, -12, 42, 38, BROWN, -18, 0],
  [26, -6, 30, 26, BLACK, 24, 1],
  [52, -16, 46, 40, OLIVE, 12, 2],
  [84, 4, 30, 34, BROWN, -30, 3],
  [-12, 30, 34, 30, TAN, 20, 1],
  [14, 22, 30, 24, OLIVE, -10, 3],
  [36, 26, 34, 30, BROWN, 34, 0],
  [66, 30, 30, 22, BLACK, -22, 2],
  [86, 44, 30, 32, OLIVE, 8, 1],
  [-6, 62, 36, 34, BLACK, -26, 2],
  [22, 56, 30, 32, OLIVE, 16, 0],
  [46, 60, 34, 30, TAN, -14, 3],
  [70, 70, 36, 36, BROWN, 28, 1],
  [8, 86, 34, 26, BROWN, 10, 3],
  [38, 84, 28, 26, BLACK, -6, 1],
  [60, 92, 30, 24, OLIVE, 22, 0],
];

// Four irregular "leaf" outlines made from uneven corner radii.
const SHAPES: ViewStyle[] = [
  { borderTopLeftRadius: 999, borderTopRightRadius: 220, borderBottomRightRadius: 999, borderBottomLeftRadius: 120 },
  { borderTopLeftRadius: 140, borderTopRightRadius: 999, borderBottomRightRadius: 160, borderBottomLeftRadius: 999 },
  { borderTopLeftRadius: 999, borderTopRightRadius: 999, borderBottomRightRadius: 90, borderBottomLeftRadius: 260 },
  { borderTopLeftRadius: 200, borderTopRightRadius: 80, borderBottomRightRadius: 999, borderBottomLeftRadius: 999 },
];

const pct = (n: number) => `${n}%` as DimensionValue;

export function Camo({ children, style, wash = true }: { children?: ReactNode; style?: StyleProp<ViewStyle>; wash?: boolean }) {
  // Blobs are placed by % but sized from the card's longest side, so they keep
  // their shape on wide, short cards as well as tall ones.
  const [unit, setUnit] = useState(360);
  return (
    <View
      style={[style, { backgroundColor: CAMO.base, overflow: 'hidden' }]}
      onLayout={(e) => {
        const { width, height } = e.nativeEvent.layout;
        const u = Math.max(width, height);
        if (Math.abs(u - unit) > 1) setUnit(u);
      }}
    >
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        {BLOBS.map(([left, top, w, h, color, rotate, shape], i) => (
          <View
            key={i}
            style={[
              SHAPES[shape],
              {
                position: 'absolute',
                left: pct(left),
                top: pct(top - 6),
                width: (w / 100) * unit * 0.85,
                height: (h / 100) * unit * 0.7,
                backgroundColor: color,
                transform: [{ rotate: `${rotate}deg` }],
              },
            ]}
          />
        ))}
        {wash && <View style={[StyleSheet.absoluteFill, { backgroundColor: CAMO.wash }]} />}
      </View>
      {children}
    </View>
  );
}
