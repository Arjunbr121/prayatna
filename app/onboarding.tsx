import { router } from 'expo-router';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, Easing, Platform, Pressable, TextInput, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { haptic } from '../src/audio/sfx';
import { AWAKENING, BECOME, RANGES, rangeLabel, VOW } from '../src/data/content';
import { XP_PER_QUEST, STAT_POINTS_PER_QUEST } from '../src/engines/levels';
import { syncReminders } from '../src/notifications/reminders';
import { useStore } from '../src/store/useStore';
import { c, radius, space } from '../src/theme/tokens';
import type { TestRange } from '../src/types';
import { Button, Chip, OptionRow, Screen, Txt } from '../src/ui/kit';
import { PraMark, SystemWindow } from '../src/ui/System';
import { useReduceMotion } from '../src/ui/useReduceMotion';

/** First launch, once: awakening → name → become → health check + quick test → rules → vow. */
const STEPS = 6;

export default function Onboarding() {
  const finishOnboarding = useStore((s) => s.finishOnboarding);
  const reminders = useStore((s) => s.settings.reminders);
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [become, setBecome] = useState<string[]>([]);
  const [injury, setInjury] = useState<boolean | null>(null);
  const [push, setPush] = useState<TestRange | null>(null);
  const [squat, setSquat] = useState<TestRange | null>(null);

  const finish = () => {
    finishOnboarding({ name: name.trim(), become, injury: !!injury, pushRange: push ?? '6-15', squatRange: squat ?? '6-15' });
    syncReminders(reminders).catch(() => {});
    router.replace('/');
  };

  const progress = step > 0 ? (
    <View style={{ flexDirection: 'row', gap: 6 }} accessibilityLabel={`Step ${step} of ${STEPS - 1}`}>
      {Array.from({ length: STEPS - 1 }, (_, i) => <View key={i} style={{ flex: 1, height: 3, borderRadius: 2, backgroundColor: i < step ? c.primary : c.line }} />)}
    </View>
  ) : undefined;

  const ranges = RANGES.map((r) => ({ value: r, label: rangeLabel(r) }));
  const canNext = [true, name.trim().length > 0, become.length > 0, injury !== null && !!push && !!squat, true, true][step];
  const next = () => setStep((s) => s + 1);

  if (step === 0) return <Awakening onBegin={next} />;
  if (step === 5) return <Vow name={name.trim()} onDone={finish} header={progress} />;

  return (
    <Screen header={progress} footer={<Button label={step === 4 ? 'I understand' : 'Continue'} disabled={!canNext} onPress={next} />}>
      {step === 1 && (
        <>
          <SystemWindow title="NOTICE"><Txt v="title">What should the System call you?</Txt></SystemWindow>
          <View style={{ gap: space(2) }}>
            <Txt v="small" color={c.muted}>Your name</Txt>
            <TextInput value={name} onChangeText={setName} placeholder="Your name" placeholderTextColor={c.muted} autoFocus returnKeyType="next" accessibilityLabel="Your name"
              onSubmitEditing={() => name.trim() && next()}
              style={{ height: 54, borderRadius: radius.md, borderWidth: 1, borderColor: c.line, backgroundColor: '#121A24', color: c.text, fontSize: 18, paddingHorizontal: space(4) }} />
          </View>
          <Txt v="small" color={c.muted}>No account. Everything stays on this phone and works offline.</Txt>
        </>
      )}
      {step === 2 && (
        <>
          <SystemWindow title="NOTICE" right={<Txt v="label" color={c.system}>{become.length}/3</Txt>}>
            <Txt v="title">Who do you want to become?</Txt>
            <Txt v="small" color={c.muted}>Pick up to 3. The System will train you toward them.</Txt>
          </SystemWindow>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space(2.5) }}>
            {BECOME.map((b) => {
              const on = become.includes(b);
              return <Chip key={b} label={b} on={on} onPress={() => setBecome((x) => (on ? x.filter((y) => y !== b) : x.length < 3 ? [...x, b] : x))} />;
            })}
          </View>
        </>
      )}
      {step === 3 && (
        <>
          <SystemWindow title="HEALTH CHECK">
            <Txt v="heading">Any injury, pain or health condition right now?</Txt>
            <OptionRow label="Injury or health condition" value={injury === null ? null : injury ? 'yes' : 'no'} onChange={(v) => setInjury(v === 'yes')}
              options={[{ value: 'no', label: 'No' }, { value: 'yes', label: 'Yes' }]} />
            <Txt v="small" color={c.muted}>If yes, easier versions become your default. Check with a doctor before hard exercise.</Txt>
          </SystemWindow>
          <SystemWindow title="QUICK TEST">
            <Txt v="label">How many push-ups can you do right now, in one go?</Txt>
            <OptionRow label="Push-ups in one go" options={ranges} value={push} onChange={setPush} />
            <Txt v="label">And squats?</Txt>
            <OptionRow label="Squats in one go" options={ranges} value={squat} onChange={setSquat} />
            <Txt v="small" color={c.muted}>This sets your starting goals and becomes your Day 1 numbers. Honest answers make a better quest.</Txt>
          </SystemWindow>
        </>
      )}
      {step === 4 && (
        <SystemWindow title="THE RULES" glow>
          <Txt v="title">One Daily Quest. Finish before midnight.</Txt>
          {[
            ['XP', `+${XP_PER_QUEST}`, c.primary],
            ['Stat points', `+${STAT_POINTS_PER_QUEST}`, c.primary],
            ['Reward box', '+1', c.primary],
            ['Miss a day', 'Penalty quest', c.danger],
            ['Rest day', '1 each week', c.system],
          ].map(([l, v, col]) => (
            <View key={l} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Txt>{l}</Txt>
              <Txt v="label" color={col}>{v}</Txt>
            </View>
          ))}
          <Txt v="small" color={c.muted}>Easier versions always count: knee push-ups, chair squats, a slow walk. Stop if anything hurts.</Txt>
        </SystemWindow>
      )}
    </Screen>
  );
}

/** The System awakens: the प्र ring lights up and a window types out the call to train. */
function Awakening({ onBegin }: { onBegin: () => void }) {
  const still = useReduceMotion();
  const [n, setN] = useState(still ? AWAKENING.length : 0);
  const glow = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(glow, { toValue: 1, duration: still ? 1 : 1200, easing: Easing.out(Easing.cubic), useNativeDriver: Platform.OS !== 'web' }).start();
    if (still) return;
    const t = setInterval(() => setN((x) => (x >= AWAKENING.length ? x : x + 2)), 28);
    return () => clearInterval(t);
  }, [glow, still]);
  const typed = n >= AWAKENING.length;
  return (
    <Screen footer={<Button label="Begin" onPress={onBegin} disabled={!typed} />} scroll={false}>
      <View style={{ flex: 1, justifyContent: 'center', gap: space(7) }}>
        <Animated.View style={{ alignItems: 'center', opacity: glow, transform: [{ scale: glow.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] }) }] }}>
          <PraMark size={96} />
        </Animated.View>
        <Pressable onPress={() => setN(AWAKENING.length)} accessibilityRole="text" accessibilityLabel={AWAKENING}>
          <SystemWindow title="SYSTEM" glow>
            <Txt style={{ fontSize: 18, lineHeight: 28, fontWeight: '700', minHeight: 112 }}>{AWAKENING.slice(0, n)}{typed ? '' : '▍'}</Txt>
          </SystemWindow>
        </Pressable>
        <Txt v="caption" color={c.primary} center>One quest a day. Become strong.</Txt>
      </View>
    </Screen>
  );
}

/** The sankalpa: hold for 2 seconds to take the vow. */
function Vow({ name, onDone, header }: { name: string; onDone: () => void; header?: ReactNode }) {
  const haptics = useStore((s) => s.settings.haptics);
  const p = useRef(new Animated.Value(0)).current;
  const [pct, setPct] = useState(0);
  const anim = useRef<{ stop: () => void } | null>(null);
  useEffect(() => {
    const id = p.addListener(({ value }) => setPct(value));
    return () => p.removeListener(id);
  }, [p]);
  const start = () => {
    if (haptics) haptic.tap();
    const a = Animated.timing(p, { toValue: 1, duration: 2000 * (1 - pct), easing: Easing.linear, useNativeDriver: false });
    anim.current = a;
    a.start(({ finished }) => {
      if (!finished) return;
      if (haptics) haptic.done();
      onDone();
    });
  };
  const stop = () => {
    anim.current?.stop();
    Animated.timing(p, { toValue: 0, duration: 250, useNativeDriver: false }).start();
  };
  const r = 60;
  const circ = 2 * Math.PI * r;
  return (
    <Screen header={header} scroll={false}>
      <View style={{ flex: 1, justifyContent: 'center', gap: space(8) }}>
        <SystemWindow title="SANKALPA" glow>
          <Txt style={{ fontSize: 22, lineHeight: 32, fontWeight: '800' }}>“{VOW(name)}”</Txt>
          <Txt v="small" color={c.muted}>Bhagavad Gita 2.47: your right is to the effort, never to its results.</Txt>
        </SystemWindow>
        <View style={{ alignItems: 'center', gap: space(3) }}>
          <Pressable onPressIn={start} onPressOut={stop} accessibilityRole="button" accessibilityLabel="Press and hold for 2 seconds to take the vow"
            style={{ width: 144, height: 144, alignItems: 'center', justifyContent: 'center' }}>
            <Svg width={144} height={144} style={{ position: 'absolute' }}>
              <Circle cx={72} cy={72} r={r} stroke={c.line} strokeWidth={6} fill="none" />
              <Circle cx={72} cy={72} r={r} stroke={c.primary} strokeWidth={6} fill="none" strokeLinecap="round" strokeDasharray={`${circ * pct} ${circ}`} transform="rotate(-90 72 72)" />
            </Svg>
            <Txt v="label" color={c.primary} center>Hold to{'\n'}accept</Txt>
          </Pressable>
          <Txt v="small" color={c.muted}>Press and hold for 2 seconds</Txt>
        </View>
      </View>
    </Screen>
  );
}
