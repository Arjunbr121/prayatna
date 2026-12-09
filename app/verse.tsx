import { View } from 'react-native';
import { chapterOf, verseNoOf, VERSES } from '../src/data/gita';
import { useStore } from '../src/store/useStore';
import { radius, space, temple } from '../src/theme/tokens';
import { Button, Screen, StackHeader, Txt, goBack } from '../src/ui/kit';
import { SystemStrip } from '../src/ui/System';
import { useDaily } from '../src/ui/useDaily';

/** The Gita path: one verse a day, in order. Read it aloud, understand it, take one line into the day. */
export default function Verse() {
  const d = useDaily(false);
  const addSession = useStore((s) => s.addSession);
  const { verse: v, index } = d.verse;
  const read = d.progress.verse >= 1;
  const done = () => {
    if (!read) addSession({ kind: 'verse', title: `Bhagavad Gita ${v.ref}`, count: 1, target: 1, seconds: 0, completed: true, endedAt: new Date().toISOString(), verseRef: v.ref });
    goBack();
  };
  const block = (label: string, text: string, quiet?: boolean) => (
    <View style={{ gap: space(1) }}>
      <Txt v="caption" color={temple.gold}>{label}</Txt>
      <Txt v={quiet ? 'small' : 'body'} color={quiet ? temple.muted : temple.text} style={quiet ? { lineHeight: 20 } : undefined}>{text}</Txt>
    </View>
  );
  return (
    <Screen tone="temple" header={<StackHeader title="Gita path" color={temple.text} />} footer={<Button label={read ? 'Back to quest' : 'I read it · done'} icon={read ? undefined : 'check'} onPress={done} />}>
      <SystemStrip label="GITA PATH" value={`${index + 1}/${VERSES.length}`} />
      <Txt v="caption" color={temple.muted}>Chapter {chapterOf(v.ref)} · Verse {verseNoOf(v.ref)}</Txt>
      <Txt center color={temple.gold} style={{ fontSize: 19, lineHeight: 34, fontWeight: '600' }}>{v.sa}</Txt>
      <Txt v="small" center color={temple.muted}>Read it aloud, slowly.</Txt>
      {block('Meaning', v.meaning)}
      {block('Context', v.context, true)}
      {block('Inner meaning', v.inner, true)}
      <View style={{ padding: space(3.5), borderRadius: radius.md, backgroundColor: temple.surface, gap: space(1) }}>
        <Txt v="caption" color={temple.gold}>For today</Txt>
        <Txt color={temple.text}>{v.today}</Txt>
      </View>
      <Txt v="small" color={temple.muted}>Starter set of 19 key verses, in the Gita's order. The full 700-verse path, with word-by-word meanings, comes in a later update. Meanings are written in plain words for this app.</Txt>
    </Screen>
  );
}
