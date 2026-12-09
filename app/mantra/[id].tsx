import { router, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';
import { BENEFITS, findMantra, SCIENCE } from '../../src/data/mantras';
import { useStore } from '../../src/store/useStore';
import { radius, space, temple } from '../../src/theme/tokens';
import { Button, Screen, StackHeader, Txt } from '../../src/ui/kit';

/** One mantra, in full: text, pronunciation, word by word, purpose and an honest note on the science. */
export default function MantraPage() {
  const params = useLocalSearchParams<{ id: string; then?: string; target?: string }>();
  const m = findMantra(params.id);
  const current = useStore((s) => s.mantraId);
  const setMantra = useStore((s) => s.setMantra);
  if (!m) return <Screen tone="temple" header={<StackHeader title="Mantra" color={temple.text} />}><Txt color={temple.text}>This mantra was not found.</Txt></Screen>;
  const mine = current === m.id;
  const choose = () => {
    setMantra(m.id);
    if (params.then === 'jaap') router.replace({ pathname: '/jaap', params: { target: params.target || '108' } });
    else router.back();
  };
  const head = (t: string) => <Txt v="caption" color={temple.gold}>{t}</Txt>;
  return (
    <Screen tone="temple" header={<StackHeader title={m.name} color={temple.text} />}
      footer={<Button label={mine ? (params.then === 'jaap' ? 'Start jaap' : 'This is your mantra') : params.then === 'jaap' ? 'Make this my mantra · start' : 'Make this my mantra'} disabled={mine && params.then !== 'jaap'} onPress={choose} />}>
      <Txt center color={temple.text} style={{ fontSize: 26, lineHeight: 42, fontWeight: '600' }}>{m.devanagari}</Txt>
      <View style={{ padding: space(3.5), borderRadius: radius.md, backgroundColor: temple.surface, gap: space(1) }}>
        {head('Pronunciation')}
        <Txt v="label" color={temple.text}>{m.syllables}</Txt>
        <Txt v="small" color={temple.muted}>{m.notes}</Txt>
        <Txt v="small" color={temple.muted} style={{ fontStyle: 'italic' }}>Recorded audio is coming in a later update.</Txt>
      </View>
      <View style={{ gap: space(1.5) }}>
        {head('Word by word')}
        {m.words.map((w) => <Txt key={w.w} v="small" color={temple.text}><Txt v="small" color={temple.text} style={{ fontWeight: '800' }}>{w.w}</Txt>  {w.m}</Txt>)}
      </View>
      <View style={{ gap: space(1) }}>
        {head('Meaning')}
        <Txt color={temple.text}>{m.meaning}</Txt>
      </View>
      <View style={{ gap: space(1) }}>
        {head('What it is for')}
        <Txt v="small" color={temple.text}>{m.purpose}{m.source ? ` Source: ${m.source}.` : ''}</Txt>
      </View>
      <View style={{ gap: space(1) }}>
        {head('How chanting helps')}
        <Txt v="small" color={temple.muted}>{SCIENCE}</Txt>
        {BENEFITS.map((b) => <Txt key={b} v="small" color={temple.text}>•  {b}</Txt>)}
      </View>
    </Screen>
  );
}
