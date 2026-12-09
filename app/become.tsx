import { useState } from 'react';
import { View } from 'react-native';
import { BECOME } from '../src/data/content';
import { useStore } from '../src/store/useStore';
import { c, space } from '../src/theme/tokens';
import { Button, Chip, Screen, StackHeader, Txt, goBack } from '../src/ui/kit';

/** Change who you want to become (up to 3). */
export default function Become() {
  const profile = useStore((s) => s.profile);
  const updateProfile = useStore((s) => s.updateProfile);
  const [sel, setSel] = useState<string[]>(profile?.become ?? []);
  return (
    <Screen header={<StackHeader title="Who I want to become" />} footer={<Button label="Save" disabled={!sel.length} onPress={() => { updateProfile({ become: sel }); goBack(); }} />}>
      <Txt v="small" color={c.muted}>Pick up to 3. The System trains you toward them, and the AI guide will remember them.</Txt>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space(2.5) }}>
        {BECOME.map((b) => {
          const on = sel.includes(b);
          return <Chip key={b} label={b} on={on} onPress={() => setSel((x) => (on ? x.filter((y) => y !== b) : x.length < 3 ? [...x, b] : x))} />;
        })}
      </View>
    </Screen>
  );
}
