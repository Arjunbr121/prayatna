import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, Pressable, StyleSheet, View } from 'react-native';
import { STUDIO } from '../config';
import { useStore } from '../store/useStore';
import { c } from '../theme/tokens';
import { JugaadBot } from './JugaadBot';
import { PraMark } from './System';
import { Txt } from './kit';
import { useReduceMotion } from './useReduceMotion';

/**
 * Cold start. The very first launch: "Jugaad Labs presents" with Tape Bot (2.2 s), then the
 * Prayatna mark (1.4 s); the System awakening follows in onboarding. Every later launch: the
 * mark alone for about a second. Tap to skip.
 */
const native = Platform.OS !== 'web';
let shown = false;

export function BootIntro() {
  const hydrated = useStore((s) => s.hydrated);
  const introSeen = useStore((s) => s.introSeen);
  const finishIntro = useStore((s) => s.finishIntro);
  const still = useReduceMotion();
  const [stage, setStage] = useState<0 | 1 | 2 | -1>(shown ? 2 : -1); // -1 = waiting for storage
  const fade = useRef(new Animated.Value(1)).current;
  const rise = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (shown || !hydrated) return;
    shown = true;
    const full = !introSeen;
    setStage(full ? 0 : 1);
    const toMark = full ? (still ? 1000 : 2200) : 0;
    const total = toMark + (full ? 1400 : still ? 600 : 1000);
    const a = setTimeout(() => setStage(1), toMark);
    const b = setTimeout(() => {
      Animated.timing(fade, { toValue: 0, duration: 350, easing: Easing.inOut(Easing.quad), useNativeDriver: native }).start(() => setStage(2));
      if (full) finishIntro();
    }, total);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, [hydrated, introSeen, still, fade, finishIntro]);

  useEffect(() => {
    rise.setValue(0);
    Animated.timing(rise, { toValue: 1, duration: still ? 1 : 500, easing: Easing.out(Easing.cubic), useNativeDriver: native }).start();
  }, [stage, rise, still]);

  if (stage === 2) return null;
  const inStyle = { opacity: rise, transform: [{ translateY: rise.interpolate({ inputRange: [0, 1], outputRange: [10, 0] }) }] };
  const skip = () => {
    if (!introSeen) finishIntro();
    setStage(2);
  };
  return (
    <Animated.View style={[StyleSheet.absoluteFill, { opacity: fade, zIndex: 100, backgroundColor: c.bg }]}>
      <Pressable onPress={skip} accessibilityRole="button" accessibilityLabel="Skip intro" style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        {stage === 0 ? (
          <Animated.View style={[{ alignItems: 'center', gap: 16 }, inStyle]}>
            <JugaadBot size={150} mood="happy" />
            <Txt v="caption" color={c.muted}>{STUDIO.studio} presents</Txt>
          </Animated.View>
        ) : stage === 1 ? (
          <Animated.View style={[{ alignItems: 'center', gap: 12 }, inStyle]}>
            <PraMark size={110} />
            <Txt v="display" style={{ letterSpacing: 8, marginTop: 12 }}>PRAYATNA</Txt>
            <Txt v="caption" color={c.primary}>{STUDIO.tagline}</Txt>
          </Animated.View>
        ) : null}
        {stage === 0 ? (
          <View style={{ position: 'absolute', bottom: 48 }}>
            <Txt v="small" color={c.muted}>{STUDIO.credit}</Txt>
          </View>
        ) : null}
      </Pressable>
    </Animated.View>
  );
}
