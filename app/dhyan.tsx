import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, View } from 'react-native';
import { haptic, play } from '../src/audio/sfx';
import { ANCHORS, type AnchorId } from '../src/data/content';
import { findMantra } from '../src/data/mantras';
import { fmtClock } from '../src/engines/dates';
import { useStore } from '../src/store/useStore';
import { space, temple } from '../src/theme/tokens';
import { Button, Chip, Screen, StackHeader, Txt, goBack } from '../src/ui/kit';
import { Flame } from '../src/ui/Flame';
import { SystemStrip } from '../src/ui/System';

/**
 * Dhyan: real meditation. Settle with one minute of slow breathing, then hold the mind on one
 * anchor. Each time you notice it wandered and bring it back, tap anywhere: a "return", a rep
 * for the mind (Gita 6.26). A bell closes the session. Runs on the clock, screen off or on.
 */
const SETTLE_MS = 60_000;

export default function Dhyan() {
  const params = useLocalSearchParams<{ min?: string }>();
  const minutes = Math.max(1, Number(params.min) || 5);
  const settings = useStore((s) => s.settings);
  const mantra = findMantra(useStore((s) => s.mantraId));
  const addSession = useStore((s) => s.addSession);
  const [anchor, setAnchor] = useState<AnchorId>('breath');
  const [startAt, setStartAt] = useState<number | null>(null);
  const [now, setNow] = useState(Date.now());
  const [returns, setReturns] = useState(0);
  const [ended, setEnded] = useState<null | number>(null); // seconds sat, once finished
  const total = minutes * 60_000;
  const elapsed = startAt ? Math.min(total, now - startAt) : 0;
  const settling = startAt !== null && elapsed < SETTLE_MS && total > SETTLE_MS;
  const done = useRef(false);

  useEffect(() => {
    if (!startAt || ended != null) return;
    const t = setInterval(() => setNow(Date.now()), 500);
    if (settings.keepAwake && Platform.OS !== 'web') activateKeepAwakeAsync('dhyan').catch(() => {});
    return () => {
      clearInterval(t);
      if (Platform.OS !== 'web') deactivateKeepAwake('dhyan');
    };
  }, [startAt, ended, settings.keepAwake]);

  const finish = (ms: number) => {
    if (done.current) return;
    done.current = true;
    const seconds = Math.round(ms / 1000);
    if (seconds >= 30) {
      addSession({ kind: 'dhyan', title: 'Dhyan', count: returns, target: minutes * 60, seconds, completed: ms >= total, endedAt: new Date().toISOString(), anchor });
    }
    if (settings.sound) play('bowl');
    if (settings.haptics) haptic.done();
    setEnded(seconds);
  };

  useEffect(() => {
    if (startAt && elapsed >= total && ended == null) finish(elapsed);
  });

  const begin = () => {
    if (settings.sound) play('bell', 0.7);
    setNow(Date.now());
    setStartAt(Date.now());
  };
  const onReturn = () => {
    if (!startAt || settling || ended != null) return;
    setReturns((r) => r + 1);
    if (settings.haptics) haptic.tap();
  };

  const line = ANCHORS.find((a) => a.id === anchor)!.line;
  const breathIn = Math.floor(elapsed / 1000) % 10 < 4;

  if (ended != null) {
    return (
      <Screen tone="temple" scroll={false} footer={<Button label="Back to quest" onPress={goBack} />}>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', gap: space(4) }}>
          <Txt v="caption" color={temple.gold}>Dhyan complete</Txt>
          <Txt v="number" color={temple.text} style={{ fontSize: 56, lineHeight: 64 }}>{returns}</Txt>
          <Txt center color={temple.text} style={{ fontSize: 18, lineHeight: 27 }}>You returned {returns} {returns === 1 ? 'time' : 'times'}.{'\n'}Each return is a rep for the mind.</Txt>
          <Txt v="small" color={temple.muted}>{Math.round(ended / 60)} min · Gita 6.26</Txt>
        </View>
      </Screen>
    );
  }

  if (!startAt) {
    return (
      <Screen tone="temple" header={<StackHeader title="Dhyan" color={temple.text} />} footer={<Button label={`Begin · ${minutes} min`} icon="play" onPress={begin} />}>
        <SystemStrip label="DHYAN · FOCUS" value={`${minutes} min`} />
        <View style={{ gap: space(2) }}>
          <Txt v="title" color={temple.text}>Choose your anchor</Txt>
          <Txt v="small" color={temple.muted}>Where your mind rests. When it wanders, notice, and bring it back.</Txt>
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space(2) }}>
          {ANCHORS.map((a) => <Chip key={a.id} tone="temple" label={a.id === 'mantra' && mantra ? mantra.name : a.label} on={anchor === a.id} onPress={() => setAnchor(a.id)} />)}
        </View>
        <View style={{ gap: space(2) }}>
          <Txt v="caption" color={temple.gold}>How it goes</Txt>
          <Txt v="small" color={temple.text}>1.  Sit tall and still. One minute of slow breathing to settle: in for 4, out for 6.</Txt>
          <Txt v="small" color={temple.text}>2.  {line}{anchor === 'flame' ? ' Blink when you need to.' : ' Close your eyes.'}</Txt>
          <Txt v="small" color={temple.text}>3.  Each time you notice your mind has wandered, tap anywhere on the screen and come back. That return is the practice.</Txt>
          <Txt v="small" color={temple.text}>4.  A bowl sounds when the time is up.</Txt>
        </View>
      </Screen>
    );
  }

  return (
    <Screen tone="temple" scroll={false}
      footer={<View style={{ flexDirection: 'row', gap: space(3) }}><Button label="End" kind="outline" style={{ flex: 1 }} onPress={() => finish(elapsed)} /></View>}>
      <SystemStrip label={settling ? 'DHYAN · SETTLE' : 'DHYAN · FOCUS'} value={`${fmtClock(Math.ceil((total - elapsed) / 1000))} left`} />
      <Pressable onPress={onReturn} style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: space(5) }}
        accessibilityRole="button" accessibilityLabel={settling ? 'Settling. Breathe slowly.' : `Tap when you bring your mind back. ${returns} returns`}>
        {anchor === 'flame' && !settling ? <Flame size={140} /> : null}
        {settling ? (
          <>
            <Txt v="title" color={temple.text}>{breathIn ? 'Breathe in' : 'Breathe out'}</Txt>
            <Txt v="small" color={temple.muted}>in for 4 · out for 6</Txt>
          </>
        ) : (
          <>
            <Txt center color={temple.text} style={{ fontSize: 17, lineHeight: 26, paddingHorizontal: space(4) }}>{line}</Txt>
            <Txt center v="small" color={temple.muted}>When the mind wanders, tap anywhere and come back.</Txt>
            <Txt v="heading" color="#8FD3FF" style={{ fontVariant: ['tabular-nums'] }}>{returns} {returns === 1 ? 'return' : 'returns'}</Txt>
          </>
        )}
      </Pressable>
    </Screen>
  );
}
