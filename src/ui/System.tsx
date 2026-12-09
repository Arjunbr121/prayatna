import { useEffect, useRef, type ReactNode } from 'react';
import { Animated, Easing, Modal, Platform, Pressable, View } from 'react-native';
import Svg, { Circle, Text as SvgText } from 'react-native-svg';
import { c, radius, space } from '../theme/tokens';
import { Txt } from './kit';
import { useReduceMotion } from './useReduceMotion';

/**
 * The System: the app's game voice. Framed windows with corner brackets in ice blue, inspired
 * by personal-progression games in general; no names, phrases or art from any series.
 */
export function SystemWindow({ title, right, children, glow, color = c.system, solid }: { title: string; right?: ReactNode; children: ReactNode; glow?: boolean; color?: string; solid?: boolean }) {
  const corner = (pos: object) => <View style={[{ position: 'absolute', width: 14, height: 14, borderColor: color }, pos]} />;
  return (
    <View style={{ borderWidth: 1, borderColor: color + '73', backgroundColor: solid ? '#0D1520' : c.windowBg, borderRadius: 2, padding: space(4.5), gap: space(3),
      shadowColor: color, shadowOpacity: glow ? 0.3 : 0.1, shadowRadius: glow ? 18 : 8, shadowOffset: { width: 0, height: 0 }, elevation: glow ? 5 : 1 }}>
      {corner({ top: -1, left: -1, borderTopWidth: 2, borderLeftWidth: 2 })}
      {corner({ top: -1, right: -1, borderTopWidth: 2, borderRightWidth: 2 })}
      {corner({ bottom: -1, left: -1, borderBottomWidth: 2, borderLeftWidth: 2 })}
      {corner({ bottom: -1, right: -1, borderBottomWidth: 2, borderRightWidth: 2 })}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space(2) }}>
        <Txt v="caption" color={color} style={{ letterSpacing: 3, flex: 1 }}>[ {title} ]</Txt>
        {right}
      </View>
      {children}
    </View>
  );
}

/** The thin System strip on temple screens: what this is and how far along. */
export function SystemStrip({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: space(2), paddingHorizontal: space(3), borderWidth: 1, borderColor: c.system + '4D', borderRadius: radius.sm }}>
      <Txt v="caption" color={c.system}>[ {label} ]</Txt>
      <Txt v="label" color={c.system} style={{ fontVariant: ['tabular-nums'] }}>{value}</Txt>
    </View>
  );
}

/** A small System line: a framed one-liner, e.g. a suggestion or a trial received. */
export function SystemLine({ children }: { children: ReactNode }) {
  return (
    <View style={{ paddingVertical: space(3), paddingHorizontal: space(3.5), borderWidth: 1, borderColor: c.system + '4D', borderRadius: radius.md }}>
      <Txt v="small" color={c.system}>{children}</Txt>
    </View>
  );
}

export type Notice = {
  title: string; body: string; detail?: string;
  lines?: { label: string; value: string; tone?: 'danger' | 'gold' }[];
  cta: string; onCta: () => void; secondary?: { label: string; onPress: () => void }; tone?: 'danger';
};

/** A full-screen System notice: dimmed backdrop, one framed message, one clear action. */
export function SystemNotice({ notice }: { notice: Notice | null }) {
  const still = useReduceMotion();
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!notice) return;
    v.setValue(0);
    Animated.timing(v, { toValue: 1, duration: still ? 1 : 380, easing: Easing.out(Easing.cubic), useNativeDriver: Platform.OS !== 'web' }).start();
  }, [notice, v, still]);
  if (!notice) return null;
  const danger = notice.tone === 'danger';
  return (
    <Modal transparent animationType="fade" visible onRequestClose={notice.secondary?.onPress ?? notice.onCta}>
      <View style={{ flex: 1, backgroundColor: 'rgba(5,3,8,0.85)', alignItems: 'center', justifyContent: 'center', padding: space(6) }}>
        <Animated.View style={{ width: '100%', maxWidth: 420, opacity: v, transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.96, 1] }) }] }}>
          <SystemWindow title={notice.title} glow solid color={danger ? c.danger : c.system}>
            <Txt style={{ fontSize: 18, lineHeight: 26, fontWeight: '700' }}>{notice.body}</Txt>
            {notice.lines?.length ? (
              <View style={{ gap: space(2) }}>
                {notice.lines.map((l) => (
                  <View key={l.label} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: space(3) }}>
                    <Txt style={{ flex: 1 }}>{l.label}</Txt>
                    <Txt v="label" color={l.tone === 'danger' ? c.danger : l.tone === 'gold' ? c.primary : c.system} style={{ fontVariant: ['tabular-nums'] }}>{l.value}</Txt>
                  </View>
                ))}
              </View>
            ) : null}
            {notice.detail ? <Txt v="small" color={c.muted} style={{ lineHeight: 20 }}>{notice.detail}</Txt> : null}
            <View style={{ gap: space(1), marginTop: space(1) }}>
              <Pressable onPress={notice.onCta} accessibilityRole="button"
                style={({ pressed }) => ({ height: 50, borderRadius: 25, backgroundColor: danger ? c.danger : c.primary, alignItems: 'center', justifyContent: 'center', transform: [{ scale: pressed ? 0.98 : 1 }] })}>
                <Txt v="label" color={danger ? c.onDanger : c.onPrimary} style={{ fontWeight: '800', fontSize: 15 }}>{notice.cta}</Txt>
              </Pressable>
              {notice.secondary ? (
                <Pressable onPress={notice.secondary.onPress} accessibilityRole="button" style={{ minHeight: 44, alignItems: 'center', justifyContent: 'center' }}>
                  <Txt v="small" color={c.muted} style={{ textDecorationLine: 'underline' }}>{notice.secondary.label}</Txt>
                </Pressable>
              ) : null}
            </View>
          </SystemWindow>
        </Animated.View>
      </View>
    </Modal>
  );
}

/** The Prayatna mark: प्र inside a double ring. */
export function PraMark({ size = 34, color = c.primary, progress }: { size?: number; color?: string; progress?: number }) {
  const r = 18;
  const circ = 2 * Math.PI * r;
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Circle cx={20} cy={20} r={r} fill="none" stroke={color} strokeOpacity={progress == null ? 1 : 0.3} strokeWidth={1.5} />
      {progress != null ? (
        <Circle cx={20} cy={20} r={r} fill="none" stroke={color} strokeWidth={2} strokeDasharray={`${circ * Math.max(0, Math.min(1, progress))} ${circ}`} strokeLinecap="round" transform="rotate(-90 20 20)" />
      ) : null}
      <Circle cx={20} cy={20} r={14.5} fill="none" stroke={color} strokeOpacity={0.35} strokeWidth={1} />
      <SvgText x={20} y={25.5} textAnchor="middle" fontSize={15} fontWeight="600" fill={color}>प्र</SvgText>
    </Svg>
  );
}

