import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { haptic } from '../src/audio/sfx';
import { FORM } from '../src/data/content';
import { readyToMoveUp } from '../src/engines/daily';
import { useStore } from '../src/store/useStore';
import { c, radius, space } from '../src/theme/tokens';
import { Bar, Button, LinkBtn, OptionRow, Screen, StackHeader, Txt, goBack } from '../src/ui/kit';
import { SystemLine, SystemWindow } from '../src/ui/System';
import { useDaily } from '../src/ui/useDaily';

/**
 * Push-ups or squats. No counting rep by rep (your hands are on the floor): do them at your
 * own pace and tap Done. "I did fewer" logs a partial set; partial sets add up through the day.
 */
export default function Strength() {
  const params = useLocalSearchParams<{ kind?: string }>();
  const kind = params.kind === 'squat' ? 'squat' : 'pushup';
  const form = FORM[kind];
  const profile = useStore((s) => s.profile);
  const sessions = useStore((s) => s.sessions);
  const haptics = useStore((s) => s.settings.haptics);
  const addSession = useStore((s) => s.addSession);
  const d = useDaily(false);
  const task = d.tasks.find((t) => t.id === kind)!;
  const left = Math.max(0, task.goal - task.now);
  const [variant, setVariant] = useState<'full' | 'easier'>(profile?.injury ? 'easier' : 'full');
  const [howTo, setHowTo] = useState(false);
  const [fewer, setFewer] = useState(false);
  const [n, setN] = useState('');
  const moveUp = variant === 'easier' && readyToMoveUp(sessions, kind, d.today, task.goal);

  const log = (count: number) => {
    if (count <= 0) return;
    addSession({ kind, title: variant === 'full' ? form.full : form.easier, count, target: task.goal, seconds: 0, completed: count >= left, endedAt: new Date().toISOString(), variant });
    if (haptics) haptic.done();
    goBack();
  };

  return (
    <Screen header={<StackHeader title={form.full} />}
      footer={
        <View style={{ gap: space(1) }}>
          {fewer ? (
            <View style={{ flexDirection: 'row', gap: space(2) }}>
              <TextInput value={n} onChangeText={(t) => setN(t.replace(/[^0-9]/g, ''))} keyboardType="number-pad" placeholder="How many?" placeholderTextColor={c.muted} autoFocus accessibilityLabel="How many did you do?"
                style={{ flex: 1, height: 54, borderRadius: 27, borderWidth: 1, borderColor: c.line, color: c.text, fontSize: 17, paddingHorizontal: space(5) }} />
              <Button label="Save" onPress={() => log(Number(n) || 0)} disabled={!Number(n)} />
            </View>
          ) : (
            <>
              <Button label={left > 0 ? `Done · ${left} ${variant === 'easier' ? form.easier.toLowerCase() : form.full.toLowerCase()}` : 'Already done today'} icon="check" disabled={left === 0} onPress={() => log(left)} />
              {left > 0 ? <LinkBtn label="I did fewer" onPress={() => setFewer(true)} /> : null}
            </>
          )}
        </View>
      }>
      <SystemWindow title="TASK" right={<Txt v="label" color={c.primary} style={{ fontVariant: ['tabular-nums'] }}>[{task.now}/{task.goal}]</Txt>}>
        <Txt v="title">{task.goal} {form.full.toLowerCase()}</Txt>
        <Bar value={task.now / task.goal} height={6} />
        <Txt v="small" color={c.muted}>Do them at your own pace, in sets if you need to. Tap Done when you are finished.</Txt>
      </SystemWindow>

      <View style={{ gap: space(2) }}>
        <Txt v="small" color={c.muted}>Version</Txt>
        <OptionRow label="Version" value={variant} onChange={setVariant} options={[{ value: 'full', label: 'Full' }, { value: 'easier', label: kind === 'pushup' ? 'Easier (knee)' : 'Easier (chair)' }]} />
      </View>

      {moveUp ? <SystemLine>[ SYSTEM ] 3 days of full {form.easier.toLowerCase()}. Try a few full {form.full.toLowerCase()} today.</SystemLine> : null}

      <Pressable onPress={() => setHowTo((x) => !x)} accessibilityRole="button" accessibilityState={{ expanded: howTo }}
        style={{ borderWidth: 1, borderColor: c.line, borderStyle: 'dashed', borderRadius: radius.md, padding: space(4), gap: space(3) }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space(4) }}>
          <FormDrawing kind={kind} />
          <View style={{ flex: 1 }}>
            <Txt v="label">How to do it</Txt>
            <Txt v="small" color={c.muted}>{howTo ? 'Tap to hide' : 'Good form protects your joints'}</Txt>
          </View>
        </View>
        {howTo ? form.tips.map((t) => <Txt key={t} v="small">•  {t}</Txt>) : null}
        {howTo ? <Txt v="small" color={c.muted}>Stop if anything hurts. Check with a doctor if you have a health condition.</Txt> : null}
      </Pressable>
    </Screen>
  );
}

/** A simple line drawing of the movement. */
function FormDrawing({ kind }: { kind: 'pushup' | 'squat' }) {
  return (
    <Svg width={92} height={56} viewBox="0 0 92 56" fill="none" stroke={c.system} strokeWidth={2} strokeLinecap="round" accessibilityElementsHidden>
      {kind === 'pushup' ? (
        <>
          <Circle cx={16} cy={18} r={6} />
          <Path d="M22 22 L78 30 M30 23 L30 46 M78 30 L84 46 M14 46 H88" />
        </>
      ) : (
        <>
          <Circle cx={40} cy={8} r={6} />
          <Path d="M40 14 L36 32 L52 36 L50 50 M36 32 L26 40 L30 50 M40 20 L58 22 M14 50 H80" />
        </>
      )}
    </Svg>
  );
}
