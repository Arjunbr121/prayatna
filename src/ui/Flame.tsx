import { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, RadialGradient, Stop } from 'react-native-svg';
import { useReduceMotion } from './useReduceMotion';

/** A diya with a softly flickering flame, for trataka (steady gazing) in dhyan. */
export function Flame({ size = 150 }: { size?: number }) {
  const still = useReduceMotion();
  const f = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (still) return;
    const native = Platform.OS !== 'web';
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(f, { toValue: 1, duration: 900, easing: Easing.inOut(Easing.sin), useNativeDriver: native }),
      Animated.timing(f, { toValue: 0.3, duration: 700, easing: Easing.inOut(Easing.sin), useNativeDriver: native }),
      Animated.timing(f, { toValue: 0.8, duration: 1100, easing: Easing.inOut(Easing.sin), useNativeDriver: native }),
      Animated.timing(f, { toValue: 0, duration: 800, easing: Easing.inOut(Easing.sin), useNativeDriver: native }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [f, still]);
  const w = size;
  const h = size * 1.35;
  return (
    <View style={{ width: w, height: h }} accessibilityRole="image" accessibilityLabel="A diya flame">
      <Svg width={w} height={h} viewBox="0 0 120 162" style={{ position: 'absolute' }}>
        <Defs>
          <RadialGradient id="glow" cx="50%" cy="40%" r="50%">
            <Stop offset="0" stopColor="#FFD58A" stopOpacity="0.5" />
            <Stop offset="1" stopColor="#FFD58A" stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Circle cx={60} cy={64} r={58} fill="url(#glow)" />
        <Path d="M14 112 Q60 150 106 112 L100 121 Q60 154 20 121 Z" fill="#8A5A2B" />
        <Path d="M14 112 Q60 132 106 112" fill="none" stroke="#C3A469" strokeWidth={2} />
        <Path d="M58 112 L62 112 L61 98 L59 98 Z" fill="#3A2A1A" />
      </Svg>
      <Animated.View style={{ position: 'absolute', left: 0, right: 0, top: 0, height: h, alignItems: 'center',
        transform: [{ scaleY: f.interpolate({ inputRange: [0, 1], outputRange: [0.94, 1.06] }) }, { scaleX: f.interpolate({ inputRange: [0, 1], outputRange: [1.03, 0.96] }) }] }}>
        <Svg width={w} height={h} viewBox="0 0 120 162">
          <Defs>
            <LinearGradient id="fl" x1="0" y1="1" x2="0" y2="0">
              <Stop offset="0" stopColor="#E8893A" />
              <Stop offset="0.6" stopColor="#FFC56B" />
              <Stop offset="1" stopColor="#FFF1C9" />
            </LinearGradient>
          </Defs>
          <Path d="M60 30 C72 55 74 80 60 99 C46 80 48 55 60 30 Z" fill="url(#fl)" />
          <Path d="M60 62 C65 72 65 84 60 92 C55 84 55 72 60 62 Z" fill="#FFF7E2" fillOpacity={0.8} />
        </Svg>
      </Animated.View>
    </View>
  );
}
