import { Feather } from '@expo/vector-icons';
import { View } from 'react-native';
import { levelState } from '../../src/engines/levels';
import { useStore } from '../../src/store/useStore';
import { c, radius, space } from '../../src/theme/tokens';
import { Screen, Txt } from '../../src/ui/kit';
import { SystemLine } from '../../src/ui/System';

const LIST = [
  { name: 'Mauna', days: 7, level: 5, line: 'Digital detox and daily silence' },
  { name: 'Iron body', days: 30, level: 5, line: 'A push-up and squat ladder' },
  { name: 'Mandala jaap', days: 41, level: 10, line: 'Daily jaap of one mantra, the traditional mandala' },
  { name: 'Brahmacharya', days: 21, level: 10, line: 'Sense control: conserve your energy' },
  { name: 'Brahmana Charya', days: 21, level: 15, line: 'Up before 5:30, sandhya, svadhyaya, sattvic food, mauna, seva' },
];

/** Challenges (first version): what is coming and when it opens. Entering one comes next. */
export default function Challenges() {
  const level = levelState(useStore((s) => s.completedDays)).level;
  return (
    <Screen tabs>
      <View style={{ gap: 2 }}>
        <Txt v="caption">Challenges</Txt>
        <Txt v="title">Long vows, one at a time</Txt>
        <Txt v="small" color={c.muted}>On top of your Daily Quest. Enter with a sankalpa; clear it for a title, a big reward box and stat boosts.</Txt>
      </View>
      {LIST.map((ch) => {
        const open = level >= ch.level;
        return (
          <View key={ch.name} style={{ flexDirection: 'row', gap: space(3), alignItems: 'center', padding: space(4), borderRadius: radius.md, borderWidth: 1, borderColor: open ? c.primary : c.line, backgroundColor: c.surface }}>
            <Feather name={open ? 'unlock' : 'lock'} size={18} color={open ? c.primary : c.muted} />
            <View style={{ flex: 1, gap: 2 }}>
              <Txt v="label">{ch.name} · {ch.days} days</Txt>
              <Txt v="small" color={c.muted}>{ch.line}</Txt>
            </View>
            <Txt v="small" color={open ? c.primary : c.muted} style={{ fontWeight: '700' }}>LV {ch.level}</Txt>
          </View>
        );
      })}
      <SystemLine>[ SYSTEM ] Challenges open in the next update. Keep levelling up: the first ones unlock at level 5.</SystemLine>
    </Screen>
  );
}
