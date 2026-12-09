import { useState } from 'react';
import { RANGES, rangeLabel } from '../src/data/content';
import { useStore } from '../src/store/useStore';
import { c } from '../src/theme/tokens';
import type { TestRange } from '../src/types';
import { Button, OptionRow, Screen, StackHeader, Txt, goBack } from '../src/ui/kit';
import { SystemWindow } from '../src/ui/System';

/** Redo the quick test: sets new starting numbers for push-ups and squats. History is kept. */
export default function QuickTest() {
  const profile = useStore((s) => s.profile);
  const updateProfile = useStore((s) => s.updateProfile);
  const [push, setPush] = useState<TestRange | null>(profile?.pushRange ?? null);
  const [squat, setSquat] = useState<TestRange | null>(profile?.squatRange ?? null);
  const ranges = RANGES.map((r) => ({ value: r, label: rangeLabel(r) }));
  return (
    <Screen header={<StackHeader title="Quick test" />}
      footer={<Button label="Save my new start" disabled={!push || !squat} onPress={() => { updateProfile({ pushRange: push!, squatRange: squat! }); goBack(); }} />}>
      <SystemWindow title="QUICK TEST">
        <Txt v="label">How many push-ups can you do right now, in one go?</Txt>
        <OptionRow label="Push-ups in one go" options={ranges} value={push} onChange={setPush} />
        <Txt v="label">And squats?</Txt>
        <OptionRow label="Squats in one go" options={ranges} value={squat} onChange={setSquat} />
        <Txt v="small" color={c.muted}>Your quest's push-up and squat goals start from here and keep growing with your level. Your history is kept.</Txt>
      </SystemWindow>
    </Screen>
  );
}
