import { Feather } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { fmtCountdown, PENALTY } from '../../src/engines/daily';
import { STAT_POINTS_PER_QUEST, XP_PER_QUEST, stageFor } from '../../src/engines/levels';
import { useStore } from '../../src/store/useStore';
import { c, space } from '../../src/theme/tokens';
import { Bar, Button, LinkBtn, Screen, Txt } from '../../src/ui/kit';
import { PraMark, SystemNotice, SystemWindow, type Notice } from '../../src/ui/System';
import { startTask, useDaily } from '../../src/ui/useDaily';
import type { TaskId } from '../../src/types';

/**
 * The Daily Quest: six tasks, body and mind, due at midnight. Everything else in the app hangs
 * off this screen. System notices appear one at a time, most important first.
 */
export default function QuestHome() {
  const profile = useStore((s) => s.profile)!;
  const mantraId = useStore((s) => s.mantraId);
  const completedDays = useStore((s) => s.completedDays);
  const lastLevelSeen = useStore((s) => s.lastLevelSeen);
  const rewardAck = useStore((s) => s.rewardAck);
  const penaltyAck = useStore((s) => s.penaltyAck);
  const noticeDay = useStore((s) => s.noticeDay);
  const completeDay = useStore((s) => s.completeDay);
  const takeRest = useStore((s) => s.takeRest);
  const setAck = useStore((s) => s.setAck);
  const ackLevel = useStore((s) => s.ackLevel);
  const [askRest, setAskRest] = useState(false);
  const d = useDaily();
  const stage = stageFor(d.lv.level);

  // the quest counts the moment the last task is done, even if the notice is never opened
  useEffect(() => {
    if (d.done && !d.completedToday) completeDay(d.today);
  }, [d.done, d.completedToday, d.today, completeDay]);

  const go = (id: TaskId) => {
    const t = d.tasks.find((x) => x.id === id)!;
    startTask(id, t.goal - t.now, mantraId);
  };
  const next = d.next ? d.tasks.find((t) => t.id === d.next!.id)! : null;

  let notice: Notice | null = null;
  if (askRest) {
    notice = {
      title: 'REST DAY', body: 'Take today as your rest day?',
      detail: `Rest is part of training. No quest is needed today and there is no penalty tomorrow. ${d.restLeft} rest day left this week.`,
      cta: 'Rest today', onCta: () => { takeRest(d.today); setAskRest(false); },
      secondary: { label: 'No, I will train', onPress: () => setAskRest(false) },
    };
  } else if (d.penalty && penaltyAck !== d.today && !d.restToday) {
    notice = {
      tone: 'danger', title: 'PENALTY QUEST', body: 'Yesterday\'s quest was not completed.',
      lines: [{ label: 'Extra squats', value: `+${PENALTY.squat}`, tone: 'danger' }, { label: 'Extra dhyan', value: `+${PENALTY.dhyan} min`, tone: 'danger' }],
      detail: 'Added to today\'s quest. This is training, not punishment. What counts is what you do now.',
      cta: 'Accept penalty', onCta: () => setAck('penaltyAck', d.today),
      secondary: d.restLeft > 0 ? { label: `Use a rest day for yesterday (${d.restLeft} left this week)`, onPress: () => { takeRest(d.yesterday); setAck('penaltyAck', d.today); } } : undefined,
    };
  } else if (d.done && rewardAck !== d.today) {
    notice = {
      title: 'QUEST COMPLETE', body: 'Daily Quest complete. You did your part.',
      lines: [{ label: 'XP', value: `+${XP_PER_QUEST}`, tone: 'gold' }, { label: 'Stat points', value: `+${STAT_POINTS_PER_QUEST}`, tone: 'gold' }, { label: 'Reward box', value: '+1', tone: 'gold' }],
      detail: `Quests completed: ${completedDays.length}. A new quest arrives at midnight.`,
      cta: 'Claim reward', onCta: () => setAck('rewardAck', d.today),
    };
  } else if (d.lv.level > lastLevelSeen) {
    notice = {
      title: 'LEVEL UP', body: `You reached level ${d.lv.level}.`,
      detail: `${stage.name} · ${stage.meaning}. Your quest grows a little from tomorrow. See the Level road in Me.`,
      cta: 'Continue', onCta: () => ackLevel(d.lv.level),
    };
  } else if (noticeDay !== d.today && !d.done && !d.restToday) {
    notice = {
      title: 'DAILY QUEST ARRIVED', body: `${profile.name}, train to become strong.`,
      lines: d.tasks.map((t) => ({ label: t.name, value: `${t.goal}${t.unit}`, tone: t.extra > 0 ? ('danger' as const) : undefined })),
      detail: `Finish before midnight: +${XP_PER_QUEST} XP, ${STAT_POINTS_PER_QUEST} stat points and a reward box. Miss it and tomorrow brings a penalty quest.`,
      cta: 'Accept', onCta: () => setAck('noticeDay', d.today),
    };
  }

  const row = (t: (typeof d.tasks)[number], last: boolean) => {
    const isNext = next?.id === t.id;
    const col = t.ok ? c.system : t.extra > 0 ? c.danger : isNext ? c.primary : c.text;
    return (
      <Pressable key={t.id} onPress={() => go(t.id)} disabled={t.ok} accessibilityRole="button"
        accessibilityLabel={`${t.name}, ${t.now} of ${t.goal}${t.unit}${t.ok ? ', done' : ''}${t.extra ? `, includes ${t.extra}${t.unit} penalty` : ''}`}
        style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: space(3), paddingVertical: space(3), minHeight: 52, borderBottomWidth: last ? 0 : 1, borderBottomColor: 'rgba(143,211,255,0.12)', opacity: pressed ? 0.7 : 1 })}>
        <View style={{ width: 22, height: 22, borderRadius: 4, borderWidth: 1.5, borderColor: t.ok ? c.system : isNext ? c.primary : '#4A6378', backgroundColor: t.ok ? c.system : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
          {t.ok ? <Feather name="check" size={14} color={c.bg} /> : null}
        </View>
        <View style={{ flex: 1 }}>
          <Txt v="label" color={t.ok ? c.muted : c.text} style={{ fontSize: 15, textDecorationLine: t.ok ? 'line-through' : 'none' }}>{t.name}</Txt>
          {t.extra > 0 && !t.ok ? <Txt v="small" color={c.danger} style={{ fontSize: 11 }}>includes +{t.extra}{t.unit} penalty</Txt> : null}
        </View>
        <Txt v="label" color={col} style={{ fontSize: 15, fontVariant: ['tabular-nums'] }}>[{t.now}/{t.goal}{t.unit}]</Txt>
      </Pressable>
    );
  };
  const section = (part: 'body' | 'mind') => {
    const list = d.tasks.filter((t) => t.part === part);
    return (
      <View>
        <Txt v="caption">{part === 'body' ? 'Body' : 'Mind'}</Txt>
        {list.map((t, i) => row(t, i === list.length - 1))}
      </View>
    );
  };

  const header = (
    <View style={{ gap: space(2) }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space(2.5) }}>
        <PraMark size={32} />
        <Txt v="heading" style={{ flex: 1 }} numberOfLines={1}>{profile.name}</Txt>
        <View style={{ height: 28, paddingHorizontal: space(3), borderRadius: 14, borderWidth: 1, borderColor: c.primary, justifyContent: 'center' }} accessibilityLabel={`Level ${d.lv.level}`}>
          <Txt v="label" color={c.primary} style={{ fontSize: 12 }}>LV {d.lv.level}</Txt>
        </View>
      </View>
      <Bar value={d.lv.into / d.lv.need} height={3} />
    </View>
  );

  const footer = d.done ? (
    <View style={{ height: 54, borderRadius: 27, borderWidth: 1, borderColor: c.system, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space(2) }}>
      <Feather name="check-circle" size={18} color={c.system} />
      <Txt v="label" color={c.system}>Quest complete · next in {fmtCountdown(d.left)}</Txt>
    </View>
  ) : next ? (
    <Button label={`${next.now === 0 && d.tasks.every((t) => t.now === 0) ? 'Start' : 'Continue'}: ${next.name} [${next.now}/${next.goal}${next.unit}]`} icon="arrow-right" onPress={() => go(next.id)} />
  ) : null;

  return (
    <>
      <Screen tabs header={header} footer={footer}>
        <SystemWindow title={d.restToday && !d.done ? 'REST DAY' : 'DAILY QUEST'} glow={!d.done}
          right={<Txt v="small" color={c.muted} style={{ fontVariant: ['tabular-nums'] }}>Day {d.dayNumber} · {d.done ? 'done' : `${fmtCountdown(d.left)} left`}</Txt>}>
          {d.restToday && !d.done ? <Txt v="small" color={c.muted}>Recovery is part of training. No quest is needed today; you can still train.</Txt> : null}
          {section('body')}
          {section('mind')}
        </SystemWindow>
        {!d.done && !d.restToday && d.restLeft > 0 ? <LinkBtn label={`Rest day (${d.restLeft} left this week)`} onPress={() => setAskRest(true)} /> : null}
      </Screen>
      <SystemNotice notice={notice} />
    </>
  );
}
