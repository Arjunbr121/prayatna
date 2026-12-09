import { Linking, View } from 'react-native';
import { MISSION, STUDIO, VISION } from '../src/config';
import { c, radius, space } from '../src/theme/tokens';
import { Button, Screen, StackHeader, Txt } from '../src/ui/kit';
import { JugaadBot } from '../src/ui/JugaadBot';
import { PraMark, SystemWindow } from '../src/ui/System';

/** About: mission, vision, support the team, From Jugaad Labs. */
export default function About() {
  return (
    <Screen header={<StackHeader title="About Prayatna" />}>
      <View style={{ alignItems: 'center', gap: space(2) }}>
        <PraMark size={64} />
        <Txt v="title" style={{ letterSpacing: 6 }}>PRAYATNA</Txt>
        <Txt v="caption" color={c.primary}>{STUDIO.tagline}</Txt>
      </View>
      <SystemWindow title="MISSION"><Txt>{MISSION}</Txt></SystemWindow>
      <SystemWindow title="VISION"><Txt>{VISION}</Txt></SystemWindow>
      <View style={{ gap: space(3), padding: space(4), borderRadius: radius.lg, backgroundColor: c.surface, borderWidth: 1, borderColor: c.line }}>
        <Txt v="heading">Free, no ads, nothing leaves your phone</Txt>
        <Txt v="small" color={c.muted}>If Prayatna helps you, you can support the team with a coffee.</Txt>
        <Button label={STUDIO.coffeeUrl ? 'Buy me a coffee' : 'Buy me a coffee · link coming soon'} icon="coffee" disabled={!STUDIO.coffeeUrl}
          onPress={() => STUDIO.coffeeUrl && Linking.openURL(STUDIO.coffeeUrl)} style={{ backgroundColor: '#FFDD00' }} />
      </View>
      <View style={{ alignItems: 'center', gap: space(2), paddingTop: space(4) }}>
        <JugaadBot size={72} mood="happy" />
        <Txt v="caption">From</Txt>
        <Txt v="heading">{STUDIO.studio}</Txt>
        <Txt v="small" color={c.muted}>{STUDIO.credit}</Txt>
        <Txt v="small" color={c.muted} center>Inspired by the idea of a personal growth system. Original design; no names, art or text from any series.</Txt>
      </View>
    </Screen>
  );
}
