import { View } from 'react-native';
import { baselineFor, goalsFor } from '../../src/engines/daily';
import { stageFor } from '../../src/engines/levels';
import { useStore } from '../../src/store/useStore';
import { c } from '../../src/theme/tokens';
import { Bar, Screen, Txt } from '../../src/ui/kit';
import { SystemLine, SystemWindow } from '../../src/ui/System';
import { useDaily } from '../../src/ui/useDaily';

/** Status (first version): Dhairya, level and stage, and you vs your Day 1. Stats come next. */
export default function Status() {
  const profile = useStore((s) => s.profile)!;
  const statPoints = useStore((s) => s.statPoints);
  const completedDays = useStore((s) => s.completedDays);
  const d = useDaily(false);
  const stage = stageFor(d.lv.level);
  const base = baselineFor(profile.pushRange, profile.squatRange);
  const day1 = goalsFor(1, base);
  const rows: [string, string, string][] = [
    ['Push-ups goal', String(day1.pushup), String(d.goals.pushup)],
    ['Squats goal', String(day1.squat), String(d.goals.squat)],
    ['Dhyan', `${day1.dhyan} min`, `${d.goals.dhyan} min`],
    ['Quests done', '0', String(completedDays.length)],
  ];
  return (
    <Screen tabs>
      <View style={{ gap: 2 }}>
        <Txt v="caption">Status</Txt>
        <Txt v="title">{profile.name}</Txt>
        <Txt v="small" color={c.primary} style={{ fontWeight: '700' }}>LV {d.lv.level} · {stage.name} · {stage.meaning}</Txt>
      </View>
      <SystemWindow title="DHAIRYA" glow right={<Txt v="small" color={c.muted}>confidence</Txt>}>
        <Txt v="number" style={{ fontSize: 48, lineHeight: 54 }}>{d.dhairya.days ? `${d.dhairya.percent}%` : '—'}</Txt>
        <Bar value={d.dhairya.percent / 100} height={6} color={c.system} />
        <Txt v="small" color={c.muted}>{d.dhairya.days ? `You kept your promise on ${d.dhairya.kept} of the last ${d.dhairya.days} ${d.dhairya.days === 1 ? 'day' : 'days'}.` : 'Finish your first quest to start your Dhairya.'} Confidence is proof that you do what you say.</Txt>
      </SystemWindow>
      <SystemWindow title="YOU VS DAY 1">
        {rows.map(([l, a, b]) => (
          <View key={l} style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Txt style={{ flex: 1 }}>{l}</Txt>
            <Txt v="label" color={c.muted} style={{ width: 64, textAlign: 'right', fontVariant: ['tabular-nums'] }}>{a}</Txt>
            <Txt v="label" color={c.muted} style={{ width: 28, textAlign: 'center' }}>→</Txt>
            <Txt v="label" color={c.system} style={{ width: 64, fontVariant: ['tabular-nums'] }}>{b}</Txt>
          </View>
        ))}
        <Txt v="small" color={c.muted}>Only you, against who you were. Never anyone else.</Txt>
      </SystemWindow>
      <SystemLine>[ SYSTEM ] {statPoints} stat points saved. Bala, Prana, Ekagrata, Sanyam and Sahas open in the next update, where you spend them to steer your growth.</SystemLine>
    </Screen>
  );
}
