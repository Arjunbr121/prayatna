import { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, Platform, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, Line, Path, RadialGradient, Stop } from 'react-native-svg';

const BEADS = 108;
const STEP = 360 / BEADS;

export type BeadMaterial = 'rudraksha' | 'sandalwood' | 'crystal';
const MATERIALS: Record<BeadMaterial, { light: string; mid: string; dark: string; done: [string, string, string]; groove: string; thread: string }> = {
  rudraksha: { light: '#B5743A', mid: '#6E3B19', dark: '#2A1408', done: ['#E0A85C', '#9A5E26', '#4A260E'], groove: '#1A0B04', thread: '#E2CF9E' },
  sandalwood: { light: '#E8C48E', mid: '#B8874D', dark: '#6E4A22', done: ['#F6DDB0', '#D2A262', '#8A5E2A'], groove: '#5A3A18', thread: '#F3E6C4' },
  crystal: { light: '#FFFFFF', mid: '#CFD8E6', dark: '#7D8BA3', done: ['#FFFFFF', '#E8D8B0', '#B49A62'], groove: '#9AA7BD', thread: '#E9E2CF' },
};

/**
 * A real-feeling mala on a thread, hanging in an arc. The bead under your thumb sits at the
 * bottom centre (marked by a saffron ring); each count slides the strand by one bead, like
 * pulling a bead toward you. You start at the guru bead (sumeru) with its tassel, right under
 * the ring, and the 108th count brings it back round. Only the strand rotates (a native transform), so it stays smooth.
 */
export function MalaStrand({ count, width, height, material = 'rudraksha', still }: { count: number; width: number; height: number; material?: BeadMaterial; still?: boolean }) {
  const m = MATERIALS[material];
  const R = Math.max(260, width * 0.95); // big circle: only the lower arc shows
  const beadR = Math.min(12.5, (R * (Math.PI * 2)) / BEADS / 2 - 1.2);
  const size = R * 2 + 80;
  const c = size / 2;
  const bottomY = height - 46; // where the thumb bead sits inside the window
  const rot = useRef(new Animated.Value(0)).current;
  const pos = count % BEADS;
  const lit = count > 0 && pos === 0 ? BEADS : pos;
  // slot 0 (the bottom, under the thumb at the start) is the guru bead with its tassel;
  // beads 1..107 follow round the circle, and the 108th count comes back to the guru.

  useEffect(() => {
    Animated.timing(rot, { toValue: -count * STEP, duration: still ? 1 : 260, easing: Easing.out(Easing.cubic), useNativeDriver: Platform.OS !== 'web' }).start();
  }, [count, rot, still]);

  const beads = useMemo(() => Array.from({ length: BEADS - 1 }, (_, k) => {
    const i = k + 1;
    const a = ((90 + i * STEP) * Math.PI) / 180;
    return { i, x: c + R * Math.cos(a), y: c + R * Math.sin(a), a };
  }), [R, c]);
  const guruA = (90 * Math.PI) / 180;
  const gx = c + R * Math.cos(guruA);
  const gy = c + R * Math.sin(guruA);
  const out = { x: Math.cos(guruA), y: Math.sin(guruA) }; // outward = hangs down at the bottom

  return (
    <View style={{ width, height, overflow: 'hidden' }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Animated.View style={{ position: 'absolute', width: size, height: size, left: width / 2 - c, top: bottomY - (c + R),
        transform: [{ rotate: rot.interpolate({ inputRange: [-100000, 100000], outputRange: ['-100000deg', '100000deg'] }) }] }}>
        <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <Defs>
            <RadialGradient id="bead" cx="40%" cy="35%" r="65%">
              <Stop offset="0" stopColor={m.light} />
              <Stop offset="0.55" stopColor={m.mid} />
              <Stop offset="1" stopColor={m.dark} />
            </RadialGradient>
            <RadialGradient id="beadDone" cx="40%" cy="35%" r="65%">
              <Stop offset="0" stopColor={m.done[0]} />
              <Stop offset="0.55" stopColor={m.done[1]} />
              <Stop offset="1" stopColor={m.done[2]} />
            </RadialGradient>
          </Defs>
          {/* the thread */}
          <Circle cx={c} cy={c} r={R} fill="none" stroke={m.thread} strokeOpacity={0.55} strokeWidth={1.6} />
          {/* tassel and guru bead */}
          <G>
            {[-6, -3, 0, 3, 6].map((d) => (
              <Line key={d} x1={gx + out.x * beadR * 1.4} y1={gy + out.y * beadR * 1.4} x2={gx + out.x * (beadR * 1.4 + 46) + (-out.y) * d} y2={gy + out.y * (beadR * 1.4 + 46) + out.x * d}
                stroke="#C9343A" strokeWidth={2} strokeLinecap="round" />
            ))}
            <Circle cx={gx + out.x * (beadR * 1.4 + 4)} cy={gy + out.y * (beadR * 1.4 + 4)} r={4} fill="#C9343A" />
            <Circle cx={gx} cy={gy} r={beadR * 1.45} fill="url(#beadDone)" stroke={m.groove} strokeWidth={1} />
            <Ellipse cx={gx - beadR * 0.45} cy={gy - beadR * 0.5} rx={beadR * 0.45} ry={beadR * 0.28} fill="#FFFFFF" fillOpacity={0.35} />
          </G>
          {beads.map((b) => {
            const done = b.i <= lit;
            return (
              <G key={b.i}>
                <Circle cx={b.x} cy={b.y} r={beadR} fill={done ? 'url(#beadDone)' : 'url(#bead)'} stroke={m.groove} strokeWidth={0.8} />
                {/* rudraksha grooves and a soft highlight */}
                {material === 'rudraksha' && (
                  <Path d={`M ${b.x - beadR * 0.6} ${b.y - beadR * 0.2} Q ${b.x} ${b.y - beadR * 0.75} ${b.x + beadR * 0.6} ${b.y - beadR * 0.2} M ${b.x - beadR * 0.65} ${b.y + beadR * 0.25} Q ${b.x} ${b.y + beadR * 0.8} ${b.x + beadR * 0.65} ${b.y + beadR * 0.25}`}
                    stroke={m.groove} strokeOpacity={0.45} strokeWidth={0.9} fill="none" />
                )}
                <Ellipse cx={b.x - beadR * 0.35} cy={b.y - beadR * 0.4} rx={beadR * 0.38} ry={beadR * 0.22} fill="#FFFFFF" fillOpacity={material === 'crystal' ? 0.7 : 0.28} />
              </G>
            );
          })}
        </Svg>
      </Animated.View>
      {/* the thumb: a fixed saffron glow where the next bead arrives */}
      <View pointerEvents="none" style={{ position: 'absolute', left: width / 2 - (beadR + 9), top: bottomY - (beadR + 9), width: (beadR + 9) * 2, height: (beadR + 9) * 2, borderRadius: beadR + 9,
        borderWidth: 2, borderColor: '#E8893A', shadowColor: '#E8893A', shadowOpacity: 0.8, shadowRadius: 12, shadowOffset: { width: 0, height: 0 }, elevation: 6 }} />
    </View>
  );
}
