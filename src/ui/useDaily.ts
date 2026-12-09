import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { verseFor } from '../data/gita';
import { addDays, dayKey, daysBetween } from '../engines/dates';
import { allDone, baselineFor, DEFAULT_BASELINE, dhairya, goalsFor, msToMidnight, nextTask, penaltyActive, progressFor, restLeft, taskDone, TASKS, withPenalty } from '../engines/daily';
import { levelState } from '../engines/levels';
import { useStore } from '../store/useStore';
import type { TaskId } from '../types';

/** Everything the Daily Quest needs, derived from the store and the clock. */
export function useDaily(tick = true) {
  const sessions = useStore((s) => s.sessions);
  const startDay = useStore((s) => s.startDay);
  const completedDays = useStore((s) => s.completedDays);
  const restDays = useStore((s) => s.restDays);
  const profile = useStore((s) => s.profile);
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    if (!tick) return;
    const t = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(t);
  }, [tick]);
  const today = dayKey(now);

  return useMemo(() => {
    const lv = levelState(completedDays);
    const base = profile ? baselineFor(profile.pushRange, profile.squatRange) : DEFAULT_BASELINE;
    const plain = goalsFor(lv.level, base);
    const penalty = penaltyActive(today, startDay, completedDays, restDays);
    const goals = withPenalty(plain, penalty);
    const progress = progressFor(sessions, today);
    const dayIndex = Math.max(0, daysBetween(startDay || today, today));
    return {
      today,
      yesterday: addDays(today, -1),
      dayNumber: dayIndex + 1,
      lv,
      goals,
      progress,
      penalty,
      done: allDone(progress, goals),
      completedToday: completedDays.includes(today),
      restToday: restDays.includes(today),
      restLeft: restLeft(today, restDays),
      next: nextTask(progress, goals),
      left: msToMidnight(now),
      verse: verseFor(dayIndex),
      dhairya: dhairya(today, startDay, completedDays, restDays),
      tasks: TASKS.map((t) => ({ ...t, now: Math.min(progress[t.id], goals[t.id]), goal: goals[t.id], extra: goals[t.id] - plain[t.id], ok: taskDone(t.id, progress, goals) })),
    };
  }, [sessions, startDay, completedDays, restDays, profile, today, now]);
}

/** Open the right screen for a task, asking only for what is still left. */
export function startTask(id: TaskId, remaining: number, mantraId: string | null) {
  const left = String(Math.max(1, Math.ceil(remaining)));
  if (id === 'pushup' || id === 'squat') router.push({ pathname: '/strength', params: { kind: id, target: left } });
  else if (id === 'walk') router.push({ pathname: '/walk', params: { min: left } });
  else if (id === 'jaap') router.push(mantraId ? { pathname: '/jaap', params: { target: left } } : { pathname: '/mantras', params: { first: '1', target: left } });
  else if (id === 'dhyan') router.push({ pathname: '/dhyan', params: { min: left } });
  else router.push('/verse');
}
