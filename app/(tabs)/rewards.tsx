import { View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { useStore } from '../../src/store/useStore';
import { c, space } from '../../src/theme/tokens';
import { Screen, Txt } from '../../src/ui/kit';
import { SystemLine, SystemWindow } from '../../src/ui/System';

/** Rewards (first version): your saved boxes. Your treat list and opening boxes come next. */
export default function Rewards() {
  const boxes = useStore((s) => s.boxes);
  return (
    <Screen tabs>
      <View style={{ gap: 2 }}>
        <Txt v="caption">Rewards</Txt>
        <Txt v="title">Treats you earn</Txt>
        <Txt v="small" color={c.muted}>Every finished quest gives a reward box. Soon you will fill them with your own treats: a cheat meal, a movie, new shoes.</Txt>
      </View>
      <SystemWindow title="REWARD BOXES" glow={boxes > 0}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space(4) }}>
          <Svg width={64} height={64} viewBox="0 0 24 24" fill="none" stroke={c.primary} strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" accessibilityElementsHidden>
            <Rect x={3} y={8} width={18} height={13} rx={1} />
            <Path d="M3 12h18M12 8v13M12 8c-2-4-6-4-6-1s6 1 6 1 6 2 6-1-4-3-6 1" />
          </Svg>
          <View style={{ flex: 1 }}>
            <Txt v="number">{boxes}</Txt>
            <Txt v="small" color={c.muted}>{boxes === 1 ? 'box saved' : 'boxes saved'}</Txt>
          </View>
        </View>
      </SystemWindow>
      <SystemLine>[ SYSTEM ] Opening boxes and your own treat list arrive in the next update. Every box you earn now is kept.</SystemLine>
    </Screen>
  );
}
