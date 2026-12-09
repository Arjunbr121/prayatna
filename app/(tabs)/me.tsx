import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Linking, Modal, Platform, Pressable, ScrollView, Switch, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { shareBackup } from '../../src/backup/backup';
import { HELPLINES } from '../../src/config';
import { findMantra } from '../../src/data/mantras';
import { goalsFor, baselineFor } from '../../src/engines/daily';
import { levelState, MILESTONES, questsToReach, stageFor, xpToReach, XP_PER_QUEST } from '../../src/engines/levels';
import { syncReminders } from '../../src/notifications/reminders';
import { useStore } from '../../src/store/useStore';
import { c, radius, space } from '../../src/theme/tokens';
import type { Reminders } from '../../src/types';
import { Bar, Group, ListRow, Screen, ToggleRow, Txt } from '../../src/ui/kit';
import { SystemWindow } from '../../src/ui/System';

/** Me: who you are and are becoming, your progress, your practice, reminders and settings. */
export default function Me() {
  const profile = useStore((s) => s.profile)!;
  const completedDays = useStore((s) => s.completedDays);
  const mantraId = useStore((s) => s.mantraId);
  const settings = useStore((s) => s.settings);
  const updateSettings = useStore((s) => s.updateSettings);
  const updateProfile = useStore((s) => s.updateProfile);
  const exportData = useStore((s) => s.exportData);
  const resetAll = useStore((s) => s.resetAll);
  const [road, setRoad] = useState(false);
  const lv = levelState(completedDays);
  const stage = stageFor(lv.level);

  const setReminder = (k: keyof Reminders, v: string | null) => {
    const next = { ...settings.reminders, [k]: v };
    updateSettings({ reminders: next });
    syncReminders(next).catch(() => {});
  };
  const confirmReset = () => {
    const go = () => { resetAll(); router.replace('/onboarding'); };
    const msg = 'This deletes your profile, every quest, session and level on this phone. It cannot be undone. Export a backup first if you want to keep it.';
    if (Platform.OS === 'web') { if (window.confirm(msg)) go(); return; }
    Alert.alert('Start over?', msg, [{ text: 'Cancel', style: 'cancel' }, { text: 'Delete everything', style: 'destructive', onPress: go }]);
  };

  return (
    <Screen tabs>
      <View style={{ flexDirection: 'row', gap: space(3.5), alignItems: 'center', padding: space(4), borderRadius: radius.lg, backgroundColor: c.surface, borderWidth: 1, borderColor: c.line }}>
        <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: c.surfaceAlt, alignItems: 'center', justifyContent: 'center' }}>
          <Txt v="title" color={c.primary}>{profile.name.slice(0, 1).toUpperCase()}</Txt>
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Txt v="heading">{profile.name}</Txt>
          <Txt v="small" color={c.primary} style={{ fontWeight: '700' }}>LV {lv.level} · {stage.name}</Txt>
          <Txt v="small" color={c.muted} numberOfLines={2}>Becoming: {profile.become.join(' · ') || '—'}</Txt>
        </View>
      </View>

      <Pressable onPress={() => setRoad(true)} accessibilityRole="button" accessibilityLabel="My progress: open the Level road">
        <SystemWindow title="MY PROGRESS" right={<Feather name="chevron-right" size={18} color={c.system} />}>
          <Txt v="heading">Level {lv.level} · {lv.into}/{lv.need} XP to level {lv.level + 1}</Txt>
          <Bar value={lv.into / lv.need} height={4} />
          <Txt v="small" color={c.muted}>{stage.name} · {stage.meaning}. Tap to see the Level road.</Txt>
        </SystemWindow>
      </Pressable>

      <Group title="My practice">
        <ListRow icon="disc" label="My mantra" hint={findMantra(mantraId)?.name ?? 'Not chosen yet'} onPress={() => router.push('/mantras')} />
        <ListRow icon="compass" label="Who I want to become" hint={profile.become.join(' · ') || 'Choose up to 3'} onPress={() => router.push('/become')} />
        <ToggleRow icon="heart" label="Easier versions by default" hint="For an injury or health condition" value={profile.injury} onChange={(v) => updateProfile({ injury: v })} />
        <ListRow icon="activity" label="Redo the quick test" hint="Resets your starting push-ups and squats" onPress={() => router.push('/test')} last />
      </Group>

      <Group title="Reminders" footer="Local notifications from this phone. No account, no server.">
        <TimeRow label="Morning quest" value={settings.reminders.morning} fallback="06:30" onChange={(v) => setReminder('morning', v)} />
        <TimeRow label="Evening warning" value={settings.reminders.evening} fallback="21:00" onChange={(v) => setReminder('evening', v)} />
        <TimeRow label="Nightly reflection" value={settings.reminders.reflection} fallback="21:00" onChange={(v) => setReminder('reflection', v)} last />
      </Group>

      <Group title="Sound and screen">
        <ToggleRow icon="volume-2" label="Sound" hint="Beads, bells and the bowl" value={settings.sound} onChange={(v) => updateSettings({ sound: v })} />
        <ToggleRow icon="smartphone" label="Vibration" value={settings.haptics} onChange={(v) => updateSettings({ haptics: v })} />
        <ToggleRow icon="sun" label="Keep screen awake" hint="During jaap, dhyan and walks" value={settings.keepAwake} onChange={(v) => updateSettings({ keepAwake: v })} last />
      </Group>

      <Group title="If you're struggling" footer="Prayatna helps you build strength and steady habits. It is not therapy or medical care.">
        {HELPLINES.map((h, i) => (
          <ListRow key={h.tel} icon="phone" label={h.label} hint={h.hint} onPress={Platform.OS === 'web' ? undefined : () => Linking.openURL(`tel:${h.tel}`)} last={i === HELPLINES.length - 1} />
        ))}
      </Group>

      <Group title="Your data" footer="Everything lives on this phone: no account, no analytics, no ads. Export a backup now and then.">
        <ListRow icon="download" label="Export a backup" onPress={() => shareBackup(exportData())} />
        <ListRow icon="trash-2" label="Start over" hint="Deletes everything on this phone" danger onPress={confirmReset} last />
      </Group>

      <Group title="About">
        <ListRow icon="info" label="About Prayatna" hint="Mission, vision, From Jugaad Labs" onPress={() => router.push('/about')} last />
      </Group>

      <LevelRoad visible={road} onClose={() => setRoad(false)} />
    </Screen>
  );
}

/** A reminder time with −/+ in 30-minute steps and an on/off switch. */
function TimeRow({ label, value, fallback, onChange, last }: { label: string; value: string | null; fallback: string; onChange: (v: string | null) => void; last?: boolean }) {
  const shift = (d: number) => {
    const [h, m] = (value ?? fallback).split(':').map(Number);
    const t = (((h * 60 + m + d) % 1440) + 1440) % 1440;
    onChange(`${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`);
  };
  const pretty = (t: string) => {
    const [h, m] = t.split(':').map(Number);
    return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`;
  };
  const step = (icon: 'minus' | 'plus', d: number) => (
    <Pressable onPress={() => shift(d)} disabled={!value} accessibilityRole="button" accessibilityLabel={`${label} ${d < 0 ? 'earlier' : 'later'}`} hitSlop={4}
      style={{ width: 36, height: 36, borderRadius: 18, borderWidth: 1, borderColor: c.line, alignItems: 'center', justifyContent: 'center', opacity: value ? 1 : 0.35 }}>
      <Feather name={icon} size={14} color={c.text} />
    </Pressable>
  );
  return (
    <ListRow label={label} hint={value ? pretty(value) : 'Off'} last={last}
      right={
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space(2) }}>
          {step('minus', -30)}
          {step('plus', 30)}
          <Switch value={!!value} onValueChange={(on) => onChange(on ? fallback : null)} trackColor={{ true: c.primary, false: c.line }} thumbColor="#F3EBDD" accessibilityLabel={`${label} on`} />
        </View>
      } />
  );
}

/** The Level road, as a bottom sheet: where you are, what the next level brings, the road ahead. */
function LevelRoad({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const insets = useSafeAreaInsets();
  const completedDays = useStore((s) => s.completedDays);
  const profile = useStore((s) => s.profile);
  const lv = levelState(completedDays);
  const stage = stageFor(lv.level);
  const base = profile ? baselineFor(profile.pushRange, profile.squatRange) : undefined;
  const now = goalsFor(lv.level, base);
  const nextG = goalsFor(lv.level + 1, base);
  const grows = ([['pushup', 'push-up'], ['squat', 'squat'], ['walk', 'min walk'], ['dhyan', 'min dhyan'], ['jaap', 'jaap']] as const)
    .filter(([k]) => nextG[k] > now[k]).map(([k, n]) => `+${nextG[k] - now[k]} ${n}`);
  const questsLeft = Math.ceil((lv.need - lv.into) / XP_PER_QUEST);
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.55)' }} onPress={onClose} accessibilityRole="button" accessibilityLabel="Close the Level road" />
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, maxHeight: '88%', borderTopLeftRadius: 24, borderTopRightRadius: 24, backgroundColor: '#110C15', borderTopWidth: 1, borderColor: c.line }}>
        <ScrollView contentContainerStyle={{ padding: space(5), paddingBottom: insets.bottom + space(6), gap: space(4) }}>
          <View style={{ width: 40, height: 4, borderRadius: 2, backgroundColor: '#3A3344', alignSelf: 'center' }} />
          <View style={{ gap: 4 }}>
            <Txt v="caption" color={c.system}>[ Level road ]</Txt>
            <Txt v="title">LV {lv.level} · {stage.name}</Txt>
            <Txt v="small" color={c.muted}>{stage.meaning} · {lv.need - lv.into} XP to level {lv.level + 1} · about {questsLeft} {questsLeft === 1 ? 'quest' : 'quests'} at your pace</Txt>
          </View>
          <View style={{ padding: space(3.5), borderRadius: radius.md, backgroundColor: 'rgba(143,211,255,0.06)', borderWidth: 1, borderColor: 'rgba(143,211,255,0.25)', gap: space(1) }}>
            <Txt v="label">Level {lv.level + 1} brings: {grows.length ? grows.join(' · ') : 'the same quest, steadier'}</Txt>
            <Txt v="small" color={c.muted}>Each level asks a little more, so your body and mind adapt step by step. That steady, small increase is how real strength is built.</Txt>
          </View>
          <View style={{ gap: space(3.5) }}>
            {MILESTONES.map((m) => {
              const reached = lv.level >= m.level;
              const isNext = !reached && MILESTONES.find((x) => lv.level < x.level) === m;
              const col = reached ? c.system : isNext ? c.primary : c.muted;
              const days = questsToReach(m.level) - completedDays.length;
              return (
                <View key={m.level} style={{ flexDirection: 'row', gap: space(3) }}>
                  <View style={{ width: 14, height: 14, borderRadius: 7, borderWidth: 2, borderColor: col, backgroundColor: reached ? col : 'transparent', marginTop: 3 }} />
                  <View style={{ flex: 1, gap: 1 }}>
                    <Txt v="label" color={col}>LV {m.level}{reached ? ' · reached' : days > 0 ? ` · about ${days} quests away` : ''}</Txt>
                    <Txt v="label">{m.title}</Txt>
                    <Txt v="small" color={c.muted}>{m.brings}</Txt>
                  </View>
                </View>
              );
            })}
          </View>
          <Txt v="small" color={c.muted}>{xpToReach(lv.level) + lv.into} XP earned so far · {completedDays.length} quests completed</Txt>
        </ScrollView>
      </View>
    </Modal>
  );
}
