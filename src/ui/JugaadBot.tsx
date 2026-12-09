// Copied from PlayNest (src/shared/ui/JugaadBot.tsx): the shared Jugaad Labs studio mascot.
import { useEffect, useRef } from 'react';
import { Animated, Easing, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { useReduceMotion } from './useReduceMotion';
import { useTheme } from '../theme/useTheme';

/**
 * Jugaad Bot (Tape Bot), the Jugaad Labs mascot. Drawn with plain Views, so
 * no SVG library is needed and it works offline everywhere. Fixed brand
 * colours (he looks the same in light and dark). Respects reduced motion.
 *
 * Design box is 200 x 200 units; `size` scales everything.
 */
export type BotMood = 'happy' | 'win' | 'lose' | 'faah' | 'loading' | 'sleep' | 'confused';
export const BOT_MOODS: BotMood[] = ['happy', 'win', 'lose', 'faah', 'loading', 'sleep', 'confused'];

const INK = '#1B1622';
const PURPLE = '#A855F7';
const PINK = '#FF4FA3';
const LIME = '#C6FF45';
const PLATE = '#F7F4FA';
const STEEL = '#6B6478';
const TAPE = '#E9D8A6';
const YELLOW = '#FACC15';
const BLUE = '#3B82F6';
const ORANGE = '#FF8A3D';
const GREEN = '#22A04B';
const SPOON = '#B8B8C2';

const ARMS: Record<BotMood, [number, number]> = {
  happy: [140, -40],
  win: [-145, -35],
  lose: [105, 75],
  faah: [-120, -60],
  loading: [130, 50],
  sleep: [110, 70],
  confused: [140, -95],
};

export function JugaadBot({ size = 120, mood = 'happy', style }: { size?: number; mood?: BotMood; style?: StyleProp<ViewStyle> }) {
  const reducedMotion = useReduceMotion();
  const u = size / 200;
  const bob = useRef(new Animated.Value(0)).current;
  const swing = useRef(new Animated.Value(0)).current;
  const blink = useRef(new Animated.Value(1)).current;
  const shake = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (reducedMotion) return;
    const jump = mood === 'win' || mood === 'faah';
    const bobLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(bob, { toValue: 1, duration: jump ? 260 : 900, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.timing(bob, { toValue: 0, duration: jump ? 260 : 900, easing: Easing.in(Easing.quad), useNativeDriver: true }),
      ])
    );
    const swingLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(swing, { toValue: 1, duration: 650, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(swing, { toValue: -1, duration: 650, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    );
    const blinkLoop = Animated.loop(
      Animated.sequence([
        Animated.delay(2600),
        Animated.timing(blink, { toValue: 0.1, duration: 80, useNativeDriver: true }),
        Animated.timing(blink, { toValue: 1, duration: 90, useNativeDriver: true }),
      ])
    );
    const shakeLoop =
      mood === 'lose' || mood === 'loading' || mood === 'confused'
        ? Animated.loop(
            Animated.sequence([
              Animated.timing(shake, { toValue: 1, duration: mood === 'lose' ? 90 : 700, useNativeDriver: true }),
              Animated.timing(shake, { toValue: -1, duration: mood === 'lose' ? 90 : 700, useNativeDriver: true }),
              Animated.timing(shake, { toValue: 0, duration: mood === 'lose' ? 90 : 700, useNativeDriver: true }),
              Animated.delay(mood === 'lose' ? 1400 : 0),
            ])
          )
        : null;
    if (mood !== 'sleep') bobLoop.start();
    swingLoop.start();
    if (mood !== 'sleep') blinkLoop.start();
    shakeLoop?.start();
    return () => {
      bobLoop.stop();
      swingLoop.stop();
      blinkLoop.stop();
      shakeLoop?.stop();
      bob.setValue(0);
      shake.setValue(0);
      blink.setValue(1);
    };
  }, [mood, reducedMotion, bob, swing, blink, shake]);

  const jumpH = mood === 'win' || mood === 'faah' ? 14 : 3;
  const bodyMove = {
    transform: [
      { translateY: bob.interpolate({ inputRange: [0, 1], outputRange: [0, -jumpH * u] }) },
      mood === 'lose' ? { translateX: shake.interpolate({ inputRange: [-1, 1], outputRange: [-3 * u, 3 * u] }) } : { translateX: 0 },
    ],
  };
  const headTilt = {
    transform: [
      {
        rotate: shake.interpolate({
          inputRange: [-1, 1],
          outputRange: mood === 'loading' || mood === 'confused' ? ['-7deg', '7deg'] : mood === 'lose' ? ['-3deg', '3deg'] : ['0deg', '0deg'],
        }),
      },
      { rotate: mood === 'sleep' ? '-8deg' : mood === 'lose' ? '4deg' : '0deg' },
    ],
  };

  const bw = Math.max(1.5, 2.5 * u);
  const box = (x: number, y: number, w: number, h: number, extra: ViewStyle = {}): ViewStyle => ({
    position: 'absolute',
    left: x * u,
    top: y * u,
    width: w * u,
    height: h * u,
    ...extra,
  });
  const outlined = (bg: string, r: number): ViewStyle => ({ backgroundColor: bg, borderRadius: r * u, borderWidth: bw, borderColor: INK });

  // A rotated bar from (x,y) of length len; angle 0 = pointing right.
  const limb = (x: number, y: number, len: number, thick: number, angle: number, color: string, hand?: string) => (
    <View pointerEvents="none" style={box(x - len - 8, y - len - 8, (len + 8) * 2, (len + 8) * 2, { transform: [{ rotate: `${angle}deg` }] })}>
      <View style={box(len + 8, len + 8 - thick / 2, len, thick, outlined(color, thick / 2))} />
      {hand ? <View style={box(len + 8 + len - 6, len + 8 - 6, 12, 12, outlined(hand, 6))} /> : null}
    </View>
  );

  const [la, ra] = ARMS[mood];

  // ---- face pieces (inside head group; coordinates relative to the head group at (36,0)) ----
  const eyeL =
    mood === 'sleep' ? (
      <View style={box(38, 64, 20, 3, { backgroundColor: INK, borderRadius: 2 })} />
    ) : (
      <Animated.View style={[box(38, 56, 20, 20, { backgroundColor: INK, borderRadius: 10 * u }), { transform: [{ scaleY: blink }] }]}>
        <View style={box(10, 3, 6, 6, { backgroundColor: PLATE, borderRadius: 3 * u })} />
      </Animated.View>
    );
  const eyeR =
    mood === 'sleep' ? (
      <View style={box(74, 64, 16, 3, { backgroundColor: INK, borderRadius: 2 })} />
    ) : (
      <View style={box(74.5, 59.5, 13, 13, outlined(LIME, 6.5))}>
        <View style={box(2, 4.5, 6.5, 1.6, { backgroundColor: INK })} />
        <View style={box(4.5, 2, 1.6, 6.5, { backgroundColor: INK })} />
      </View>
    );
  const mouth = (() => {
    switch (mood) {
      case 'win':
        return <View style={box(48, 76, 32, 15, { backgroundColor: INK, borderBottomLeftRadius: 16 * u, borderBottomRightRadius: 16 * u, borderTopLeftRadius: 3 * u, borderTopRightRadius: 3 * u })} />;
      case 'faah':
        return <View style={box(54, 74, 20, 17, { backgroundColor: INK, borderRadius: 10 * u })} />;
      case 'lose':
        return <View style={box(50, 80, 28, 12, { borderColor: INK, borderWidth: bw, borderBottomWidth: 0, borderTopLeftRadius: 14 * u, borderTopRightRadius: 14 * u })} />;
      case 'confused':
        return <View style={box(52, 82, 24, 3, { backgroundColor: INK, borderRadius: 2, transform: [{ rotate: '-12deg' }] })} />;
      case 'sleep':
        return <View style={box(58, 80, 12, 8, { backgroundColor: INK, borderRadius: 6 * u })} />;
      default:
        return <View style={box(47, 74, 34, 14, { borderColor: INK, borderWidth: bw, borderTopWidth: 0, borderBottomLeftRadius: 17 * u, borderBottomRightRadius: 17 * u })} />;
    }
  })();

  return (
    <View style={[{ width: size, height: size }, style]} accessible accessibilityRole="image" accessibilityLabel={`Jugaad Bot, ${mood}`}>
      <Animated.View style={[{ position: 'absolute', left: 0, top: 0, width: size, height: size }, bodyMove]}>
        {/* arms behind body */}
        {limb(60, 124, 30, 9, la, PURPLE, YELLOW)}
        {limb(140, 124, 30, 9, ra, BLUE, YELLOW)}
        {/* legs + chappals */}
        <View style={box(71, 166, 18, 20, outlined(STEEL, 3))} />
        <View style={box(111, 166, 18, 20, outlined(STEEL, 3))} />
        <View style={box(63, 183, 33, 10, { ...outlined(ORANGE, 3), borderTopLeftRadius: 10 * u, borderTopRightRadius: 10 * u })} />
        <View style={box(104, 183, 33, 10, { ...outlined(BLUE, 3), borderTopLeftRadius: 10 * u, borderTopRightRadius: 10 * u })} />
        {/* body */}
        <View style={box(58, 112, 84, 56, outlined(PINK, 9))} />
        <View style={box(58, 134, 84, 5, { backgroundColor: LIME, borderColor: INK, borderWidth: Math.max(1, bw / 2), transform: [{ rotate: '-4deg' }] })} />
        <View style={box(86, 147, 28, 15, outlined(PLATE, 3))}>
          <View style={box(3, 4, 5, 5, { backgroundColor: '#22C55E', borderRadius: 3 * u })} />
          <View style={box(11, 4, 5, 5, { backgroundColor: YELLOW, borderRadius: 3 * u })} />
          <View style={box(19, 4.5, 4, 4, { backgroundColor: '#F43F5E', borderRadius: 2 * u })} />
        </View>
        <View style={box(70, 102, 60, 12, outlined(STEEL, 2))} />

        {/* head group (tilts) */}
        <Animated.View style={[box(36, 0, 128, 110), headTilt]}>
          {/* spoon antenna */}
          <View style={box(55, 14, 4, 22, { backgroundColor: INK, borderRadius: 2, transform: [{ rotate: '-8deg' }] })} />
          <View style={box(50, 4, 16, 11, outlined(SPOON, 6))} />
          {/* head */}
          <View style={box(14, 33, 100, 70, outlined(PURPLE, 13))} />
          <View style={box(26, 45, 76, 47, outlined(PLATE, 9))} />
          {eyeL}
          {eyeR}
          {mouth}
          {/* tape patches */}
          <View style={box(94, 36, 26, 9, { ...outlined(TAPE, 1), transform: [{ rotate: '28deg' }] })} />
          <View style={box(6, 86, 22, 8, { ...outlined(TAPE, 1), transform: [{ rotate: '-24deg' }] })} />
          {/* string + charm drawn over the head */}
          <View style={box(59, 19, 69, 2, { backgroundColor: INK, transform: [{ rotate: '-2.5deg' }] })} />
          {/* nimbu-mirchi charm, swings from (128,18) */}
          <Animated.View
            style={[
              box(108, 18, 40, 40),
              { transform: [{ translateY: -20 * u }, { rotate: swing.interpolate({ inputRange: [-1, 1], outputRange: ['-14deg', '14deg'] }) }, { translateY: 20 * u }] },
            ]}
          >
            <View style={box(19, 0, 2, 8, { backgroundColor: INK })} />
            <View style={box(13, 7, 14, 15, outlined(YELLOW, 7))} />
            <View style={box(10, 20, 5, 14, { backgroundColor: GREEN, borderRadius: 3 * u, transform: [{ rotate: '12deg' }] })} />
            <View style={box(24, 20, 5, 13, { backgroundColor: GREEN, borderRadius: 3 * u, transform: [{ rotate: '-14deg' }] })} />
          </Animated.View>
          {mood === 'sleep' ? (
            <Text style={{ position: 'absolute', left: 112 * u, top: 16 * u, fontSize: 18 * u, fontWeight: '900', color: '#AAA5B1' }}>z Z</Text>
          ) : null}
          {mood === 'confused' ? (
            <Text style={{ position: 'absolute', left: 114 * u, top: 8 * u, fontSize: 26 * u, fontWeight: '900', color: YELLOW }}>?</Text>
          ) : null}
          {mood === 'faah' || mood === 'lose' ? (
            <View style={box(108, 54, 8, 12, { backgroundColor: '#7DD3FC', borderRadius: 5 * u, borderTopLeftRadius: 1 })} />
          ) : null}
        </Animated.View>
      </Animated.View>
    </View>
  );
}

/** Jugaad Bot with a speech bubble. The bubble follows the app theme. */
export function BotSays({ text, mood = 'happy', size = 96, style }: { text: string; mood?: BotMood; size?: number; style?: StyleProp<ViewStyle> }) {
  const { c } = useTheme();
  return (
    <View style={[{ flexDirection: 'row', alignItems: 'center', gap: 10 }, style]}>
      <JugaadBot size={size} mood={mood} />
      <View style={{ flex: 1, backgroundColor: c.surface, borderRadius: 18, borderTopLeftRadius: 4, padding: 12, borderWidth: 1, borderColor: c.line }}>
        <Text style={{ color: c.text, fontSize: 15, fontWeight: '600', lineHeight: 21 }}>{text}</Text>
      </View>
    </View>
  );
}
