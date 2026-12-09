import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useEffect, useRef, useState } from 'react';
import { Platform, View } from 'react-native';
import { haptic, play } from '../src/audio/sfx';
import { fmtClock } from '../src/engines/dates';
import { watchSteps } from '../src/sensors/steps';
import { useStore } from '../src/store/useStore';
import { c, space } from '../src/theme/tokens';
import { Button, OptionRow, Screen, StackHeader, Txt, goBack } from '../src/ui/kit';
import { SystemWindow } from '../src/ui/System';
import { useDaily } from '../src/ui/useDaily';

/**
 * Walk or run. The timer runs on the clock (start time + time already walked), so it keeps
 * going with the screen off or the phone in a pocket. Run minutes count double.
 */
export default function Walk() {
  const settings = useStore((s) => s.settings);
  const addSession = useStore((s) => s.addSession);
  const d = useDaily(false);
  const task = d.tasks.find((t) => t.id === 'walk')!;
  const leftMin = Math.max(1, task.goal - task.now);
  const [mode, setMode] = useState<'walk' | 'run'>('walk');
  const [startAt, setStartAt] = useState<number | null>(null); // running since
  const [banked, setBanked] = useState(0); // ms walked before the last pause
  const [now, setNow] = useState(Date.now());
  const [steps, setSteps] = useState<number | null>(null);
  const stepsBase = useRef(0);
  const finished = useRef(false);

  const running = startAt !== null;
  const elapsed = banked + (running ? now - startAt : 0);
  const needMs = (mode === 'run' ? leftMin / 2 : leftMin) * 60_000;
  const remaining = Math.max(0, needMs - elapsed);

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [running]);

  useEffect(() => {
    if (!running) return;
    const stop = watchSteps((n) => setSteps(n == null ? null : stepsBase.current + n));
    if (settings.keepAwake && Platform.OS !== 'web') activateKeepAwakeAsync('walk').catch(() => {});
    return () => {
      stop();
      if (Platform.OS !== 'web') deactivateKeepAwake('walk');
    };
  }, [running, settings.keepAwake]);

  const save = (ms: number) => {
    const seconds = Math.round(ms / 1000);
    if (seconds >= 30) {
      addSession({ kind: 'move', title: mode === 'run' ? 'Run' : 'Walk', count: 0, target: leftMin * 60, seconds, completed: ms >= needMs, endedAt: new Date().toISOString(), mode, steps: steps ?? undefined });
    }
    goBack();
  };

  // reaching the goal ends the session with a bell
  useEffect(() => {
    if (running && remaining === 0 && !finished.current) {
      finished.current = true;
      if (settings.sound) play('bell');
      if (settings.haptics) haptic.done();
      save(elapsed);
    }
  });

  const toggle = () => {
    if (running) {
      setBanked(elapsed);
      setStartAt(null);
      if (steps != null) stepsBase.current = steps;
    } else {
      setNow(Date.now());
      setStartAt(Date.now());
    }
    if (settings.haptics) haptic.select();
  };

  const doneMin = Math.floor(elapsed / 60000) * (mode === 'run' ? 2 : 1);
  return (
    <Screen header={<StackHeader title="Walk or run" onBack={() => save(elapsed)} />}
      footer={
        <View style={{ flexDirection: 'row', gap: space(3) }}>
          <Button label="Done" kind="outline" style={{ flex: 1 }} onPress={() => save(elapsed)} />
          <Button label={running ? 'Pause' : elapsed > 0 ? 'Resume' : 'Start'} icon={running ? 'pause' : 'play'} style={{ flex: 2 }} onPress={toggle} />
        </View>
      }>
      <SystemWindow title="TASK" right={<Txt v="label" color={c.primary} style={{ fontVariant: ['tabular-nums'] }}>[{Math.min(task.goal, task.now + doneMin)}/{task.goal} min]</Txt>}>
        <Txt v="title">{mode === 'run' ? `Run ${Math.ceil(leftMin / 2)} min` : `Walk ${leftMin} min`}</Txt>
        <OptionRow label="Walk or run" value={mode} onChange={(m) => !elapsed && setMode(m)} options={[{ value: 'walk', label: 'Walk' }, { value: 'run', label: 'Run · counts ×2' }]} />
      </SystemWindow>
      <View style={{ alignItems: 'center', gap: space(2), paddingVertical: space(6) }}>
        <Txt v="number" style={{ fontSize: 72, lineHeight: 80 }}>{fmtClock(Math.ceil(remaining / 1000))}</Txt>
        <Txt v="small" color={c.muted}>{running ? 'left · keeps counting with the screen off' : elapsed ? 'paused' : 'tap Start when you head out'}</Txt>
        {steps != null ? (
          <View style={{ alignItems: 'center', marginTop: space(4) }}>
            <Txt v="heading" color={c.system} style={{ fontVariant: ['tabular-nums'] }}>{steps.toLocaleString('en-IN')} steps</Txt>
            <Txt v="small" color={c.muted}>from your phone's step sensor</Txt>
          </View>
        ) : null}
      </View>
      <Txt v="small" color={c.muted} center>Go at your own pace. A slow walk counts. Stop if anything hurts.</Txt>
    </Screen>
  );
}
