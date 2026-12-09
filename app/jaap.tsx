import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, AppState, Platform, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { haptic, play } from '../src/audio/sfx';
import { findMantra } from '../src/data/mantras';
import { clampTarget, MALA, pause as pauseJaap, restart, startJaap, tap, undo } from '../src/engines/jaap';
import { useStore } from '../src/store/useStore';
import { space, temple } from '../src/theme/tokens';
import type { ActiveJaap } from '../src/types';
import { Button, Txt, goBack } from '../src/ui/kit';
import { MalaStrand } from '../src/ui/MalaStrand';
import { SystemNotice, SystemStrip, type Notice } from '../src/ui/System';
import { useLayout } from '../src/theme/useTheme';
import { useReduceMotion } from '../src/ui/useReduceMotion';

/**
 * Jaap on a realistic mala: tap anywhere to pull the next bead. Or chant on your own mala and
 * tap "Done with my own mala". The meaning stays on screen while you chant.
 */
export default function Jaap() {
  const params = useLocalSearchParams<{ target?: string }>();
  const insets = useSafeAreaInsets();
  const { width, height } = useLayout();
  const still = useReduceMotion();
  const mantraId = useStore((s) => s.mantraId);
  const settings = useStore((s) => s.settings);
  const saveJaap = useStore((s) => s.saveJaap);
  const addSession = useStore((s) => s.addSession);
  const mantra = findMantra(mantraId);
  const target = clampTarget(Number(params.target) || MALA);

  const [state, setState] = useState<ActiveJaap>(() => {
    const a = useStore.getState().activeJaap;
    return a && a.mantraId === mantraId && a.count < target ? { ...pauseJaap(a), target } : startJaap(mantraId ?? 'om', target);
  });
  const [paused, setPaused] = useState(false);
  const [confirm, setConfirm] = useState<Notice | null>(null);
  const ref = useRef(state);
  ref.current = state;
  const pulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (!mantraId) router.replace({ pathname: '/mantras', params: { first: '1', target: String(target) } });
  }, [mantraId, target]);

  const persist = useCallback(() => {
    const s = ref.current;
    saveJaap(s.count > 0 && s.count < s.target ? pauseJaap(s) : null);
  }, [saveJaap]);

  useEffect(() => {
    if (!settings.keepAwake || Platform.OS === 'web') return;
    activateKeepAwakeAsync('jaap').catch(() => {});
    return () => deactivateKeepAwake('jaap');
  }, [settings.keepAwake]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (st) => st !== 'active' && persist());
    return () => {
      sub.remove();
      persist();
    };
  }, [persist]);

  const log = (count: number, s: ActiveJaap, completed: boolean) => {
    if (count > 0) addSession({ kind: 'jaap', title: mantra?.name ?? 'Jaap', mantraId: s.mantraId, count, target: s.target, seconds: Math.round(s.seconds), completed, endedAt: new Date().toISOString() });
  };

  const onTap = () => {
    if (paused) return;
    const r = tap(ref.current);
    if (r.feedback === 'none') return;
    ref.current = r.state;
    setState(r.state);
    if (!still) {
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1.04, duration: 70, useNativeDriver: Platform.OS !== 'web' }),
        Animated.timing(pulse, { toValue: 1, duration: 160, useNativeDriver: Platform.OS !== 'web' }),
      ]).start();
    }
    if (r.feedback === 'done') {
      if (settings.sound) play('chime');
      if (settings.haptics) haptic.done();
      log(r.state.count, r.state, true);
      ref.current = { ...r.state, count: 0 };
      saveJaap(null);
      goBack();
      return;
    }
    if (settings.sound) play(r.feedback === 'mala' ? 'mala' : 'bead', r.feedback === 'mala' ? 0.8 : 0.5);
    if (settings.haptics) (r.feedback === 'mala' ? haptic.heavy : haptic.tap)();
    if (r.state.count % 10 === 0) persist();
  };

  /** Chanted on your own mala: log the rest of today's jaap. */
  const ownMala = () => {
    const s = ref.current;
    log(s.target, { ...s, count: s.target }, true);
    ref.current = { ...s, count: 0 };
    saveJaap(null);
    if (settings.haptics) haptic.done();
    goBack();
  };

  const leave = () => {
    const s = ref.current;
    if (s.count > 0) log(s.count, s, false);
    ref.current = { ...s, count: 0 };
    saveJaap(null);
    goBack();
  };

  const askRestart = () => setConfirm({
    title: 'RESTART', body: `Start again from zero? Your ${state.count} beads so far will not be saved.`, cta: 'Restart',
    onCta: () => { const s = restart(ref.current); ref.current = s; setState(s); saveJaap(null); setConfirm(null); },
    secondary: { label: 'Keep counting', onPress: () => setConfirm(null) },
  });

  const malaH = Math.min(220, height * 0.28);
  const malaNo = Math.floor(state.count / MALA) + 1;
  const malas = Math.ceil(state.target / MALA);
  return (
    <View style={{ flex: 1, backgroundColor: temple.bg, paddingTop: insets.top + space(3), paddingBottom: Math.max(insets.bottom, space(4)) + space(2) }}>
      <Pressable onPress={onTap} style={{ flex: 1 }} accessibilityRole="button" accessibilityLabel={`Count bead. ${state.count} of ${state.target}`} accessibilityHint="Tap anywhere to pull the next bead">
        <View style={{ paddingHorizontal: space(5), gap: space(4) }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space(3) }}>
            <Pressable onPress={leave} accessibilityRole="button" accessibilityLabel="Close and save your count" hitSlop={8} style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: temple.surface, alignItems: 'center', justifyContent: 'center' }}>
              <Txt color={temple.text} style={{ fontSize: 18 }}>✕</Txt>
            </Pressable>
            <View style={{ flex: 1 }}><SystemStrip label={malas > 1 ? `JAAP · MALA ${Math.min(malaNo, malas)}/${malas}` : 'JAAP'} value={`${state.count}/${state.target}`} /></View>
          </View>
          <View style={{ alignItems: 'center', gap: space(1.5), marginTop: space(2) }}>
            <Txt center color={temple.text} style={{ fontSize: 28, lineHeight: 42, fontWeight: '600' }}>{mantra?.devanagari ?? ''}</Txt>
            <Txt center color={temple.muted} style={{ fontStyle: 'italic' }}>{mantra?.name}</Txt>
            <Txt v="small" center color={temple.muted} style={{ paddingHorizontal: space(4) }}>{mantra?.meaning}</Txt>
          </View>
        </View>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Animated.View style={{ transform: [{ scale: pulse }], alignItems: 'center' }}>
            <Txt v="number" color={temple.text} style={{ fontSize: 72, lineHeight: 80 }}>{state.count}</Txt>
            <Txt color={temple.muted}>of {state.target}</Txt>
          </Animated.View>
        </View>
        <MalaStrand count={state.count} width={width} height={malaH} still={still} />
        <Txt v="caption" center color={temple.muted} style={{ marginTop: space(2) }}>{paused ? 'Paused' : 'Tap anywhere to pull the next bead'}</Txt>
      </Pressable>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: space(4), marginTop: space(3) }}>
        <Pressable onPress={() => { const s = undo(ref.current); ref.current = s; setState(s); }} accessibilityRole="button" hitSlop={6} style={{ minWidth: 60, height: 44, justifyContent: 'center' }}>
          <Txt v="small" color={temple.muted}>↶ Undo</Txt>
        </Pressable>
        <Button label="Done with my own mala" kind="outline" small onPress={ownMala} style={{ borderColor: temple.gold }} />
        <Pressable onPress={() => { const s = pauseJaap(ref.current); ref.current = s; setState(s); setPaused((p) => !p); persist(); }} onLongPress={askRestart}
          accessibilityRole="button" accessibilityHint="Long press to restart" hitSlop={6} style={{ minWidth: 60, height: 44, justifyContent: 'center', alignItems: 'flex-end' }}>
          <Txt v="small" color={temple.muted}>{paused ? 'Resume' : 'Pause'}</Txt>
        </Pressable>
      </View>
      <SystemNotice notice={confirm} />
    </View>
  );
}
