import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { findMantra, GOALS, MANTRAS, SUGGEST, type Goal } from '../src/data/mantras';
import { useStore } from '../src/store/useStore';
import { radius, space, temple } from '../src/theme/tokens';
import { Chip, Screen, StackHeader, Txt } from '../src/ui/kit';

/** The Mantra guide: what do you want from jaap? → a suggested mantra → its page. */
export default function Mantras() {
  const params = useLocalSearchParams<{ first?: string; target?: string }>();
  const current = useStore((s) => s.mantraId);
  const [goal, setGoal] = useState<Goal | null>(null);
  const suggested = goal ? findMantra(SUGGEST[goal]) : null;
  const open = (id: string) => router.push({ pathname: '/mantra/[id]', params: { id, then: params.first ? 'jaap' : '', target: params.target ?? '' } });

  return (
    <Screen tone="temple" header={<StackHeader title="Mantra guide" color={temple.text} />}>
      <View style={{ gap: space(2) }}>
        <Txt v="title" color={temple.text}>{params.first ? 'First, choose your mantra' : 'Your mantra'}</Txt>
        <Txt v="small" color={temple.muted}>What do you want from jaap? The System will suggest a mantra. You can change it any time in Me.</Txt>
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space(2) }}>
        {GOALS.map((g) => <Chip key={g.id} tone="temple" label={g.label} on={goal === g.id} onPress={() => setGoal(g.id)} />)}
      </View>
      {suggested ? (
        <Pressable onPress={() => open(suggested.id)} accessibilityRole="button" accessibilityLabel={`Suggested: ${suggested.name}`}
          style={{ padding: space(4), borderRadius: radius.lg, borderWidth: 1.5, borderColor: temple.gold, backgroundColor: 'rgba(195,164,105,0.08)', gap: space(1) }}>
          <Txt v="caption" color={temple.gold}>The System suggests</Txt>
          <Txt color={temple.text} style={{ fontSize: 24, lineHeight: 36, fontWeight: '600' }}>{suggested.devanagari.split('\n')[0]}</Txt>
          <Txt v="label" color={temple.text}>{suggested.name}</Txt>
          <Txt v="small" color={temple.muted}>{suggested.meaning}</Txt>
        </Pressable>
      ) : null}
      <View style={{ gap: space(2) }}>
        <Txt v="caption" color={temple.muted}>All mantras</Txt>
        {MANTRAS.map((m) => (
          <Pressable key={m.id} onPress={() => open(m.id)} accessibilityRole="button" accessibilityLabel={m.name}
            style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: space(3), padding: space(3.5), borderRadius: radius.md, backgroundColor: pressed ? temple.line : temple.surface })}>
            <View style={{ flex: 1, gap: 2 }}>
              <Txt v="label" color={temple.text}>{m.name}</Txt>
              <Txt v="small" color={temple.muted} numberOfLines={1}>{GOALS.find((g) => g.id === m.goal)?.label}</Txt>
            </View>
            {current === m.id ? <Txt v="caption" color={temple.gold}>Yours</Txt> : null}
          </Pressable>
        ))}
      </View>
    </Screen>
  );
}
