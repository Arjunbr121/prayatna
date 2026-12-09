import { addDays, daysBetween, fromKey } from './dates.ts';
import type { Session, TaskId, TestRange } from '../types.ts';

// The Daily Quest: one fixed body + mind set, the same every day, growing with your level.
// Pure functions so the rules are easy to test.

export type Part = 'body' | 'mind';
export type Task = { id: TaskId; name: string; part: Part; unit: '' | ' min'; easier?: string };

export const TASKS: Task[] = [
  { id: 'pushup', name: 'Push-ups', part: 'body', unit: '', easier: 'Knee push-ups count' },
  { id: 'squat', name: 'Squats', part: 'body', unit: '', easier: 'Chair squats count' },
  { id: 'walk', name: 'Walk or run', part: 'body', unit: ' min', easier: 'A slow walk counts' },
  { id: 'jaap', name: 'Jaap', part: 'mind', unit: '' },
  { id: 'dhyan', name: 'Dhyan', part: 'mind', unit: ' min' },
  { id: 'verse', name: 'Gita verse', part: 'mind', unit: '' },
];

export type Goals = Record<TaskId, number>;
export type Baseline = { pushup: number; squat: number };

/** Starting goals from the quick test ("how many can you do in one go?"). */
export const PUSH_START: Record<TestRange, number> = { '0': 5, '1-5': 6, '6-15': 10, '16-30': 18, '30+': 28 };
export const SQUAT_START: Record<TestRange, number> = { '0': 8, '1-5': 10, '6-15': 15, '16-30': 22, '30+': 32 };
export const DEFAULT_BASELINE: Baseline = { pushup: 10, squat: 15 };

export function baselineFor(push: TestRange, squat: TestRange): Baseline {
  return { pushup: PUSH_START[push], squat: SQUAT_START[squat] };
}

/** Goals for a level (1 = start). Body tasks grow about one rep a level, mind tasks more slowly. */
export function goalsFor(level: number, base: Baseline = DEFAULT_BASELINE): Goals {
  const l = Math.max(0, level - 1);
  return {
    pushup: Math.min(Math.max(50, base.pushup), base.pushup + Math.floor(l * 1.4)),
    squat: Math.min(Math.max(60, base.squat), base.squat + Math.floor(l * 1.55)),
    walk: Math.min(30, 10 + Math.floor(l * 0.7)),
    jaap: level >= 20 ? 324 : level >= 10 ? 216 : 108,
    dhyan: Math.min(20, 5 + Math.floor(l / 2)),
    verse: 1,
  };
}

/** The penalty quest after a missed day: added on top of the normal goals. */
export const PENALTY = { squat: 30, dhyan: 5 };

export function withPenalty(g: Goals, penalty: boolean): Goals {
  return penalty ? { ...g, squat: g.squat + PENALTY.squat, dhyan: g.dhyan + PENALTY.dhyan } : g;
}

const onDay = (s: Session, day: string) => {
  const d = new Date(s.endedAt);
  const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  return k === day;
};

/** Today's progress, summed from the day's sessions. Run minutes count double. */
export function progressFor(sessions: Session[], day: string): Goals {
  const p: Goals = { pushup: 0, squat: 0, walk: 0, jaap: 0, dhyan: 0, verse: 0 };
  let walkSec = 0;
  let dhyanSec = 0;
  for (const s of sessions) {
    if (!onDay(s, day)) continue;
    if (s.kind === 'pushup') p.pushup += s.count;
    else if (s.kind === 'squat') p.squat += s.count;
    else if (s.kind === 'move') walkSec += s.seconds * (s.mode === 'run' ? 2 : 1);
    else if (s.kind === 'jaap') p.jaap += s.count;
    else if (s.kind === 'dhyan') dhyanSec += s.seconds;
    else if (s.kind === 'verse' && s.completed) p.verse = 1;
  }
  p.walk = Math.floor(walkSec / 60);
  p.dhyan = Math.floor(dhyanSec / 60);
  return p;
}

export const taskDone = (id: TaskId, p: Goals, g: Goals) => p[id] >= g[id];
export const allDone = (p: Goals, g: Goals) => TASKS.every((t) => taskDone(t.id, p, g));
export const percent = (p: Goals, g: Goals) =>
  Math.round((TASKS.reduce((s, t) => s + Math.min(1, p[t.id] / g[t.id]), 0) / TASKS.length) * 100);
export const nextTask = (p: Goals, g: Goals) => TASKS.find((t) => !taskDone(t.id, p, g)) ?? null;

/** A penalty is due if yesterday was a training day that was neither completed nor a rest day. */
export function penaltyActive(today: string, startDay: string, completedDays: string[], restDays: string[]): boolean {
  if (!startDay) return false;
  const y = addDays(today, -1);
  if (daysBetween(startDay, y) < 0) return false;
  return !completedDays.includes(y) && !restDays.includes(y);
}

/** Monday of the week a day falls in. */
export function weekStart(day: string): string {
  const d = fromKey(day);
  const dow = (d.getDay() + 6) % 7;
  return addDays(day, -dow);
}

export const REST_PER_WEEK = 1;

export function restLeft(today: string, restDays: string[]): number {
  const ws = weekStart(today);
  const used = restDays.filter((d) => daysBetween(ws, d) >= 0 && daysBetween(d, addDays(ws, 6)) >= 0).length;
  return Math.max(0, REST_PER_WEEK - used);
}

/**
 * Dhairya, the confidence score: the share of days (up to the last 30, from the start day,
 * not counting today) on which you kept your promise: quest completed or an honest rest day.
 * A missed day lowers it a little; it never resets to zero.
 */
export function dhairya(today: string, startDay: string, completedDays: string[], restDays: string[]): { percent: number; kept: number; days: number } {
  if (!startDay) return { percent: 0, kept: 0, days: 0 };
  const span = Math.min(30, Math.max(0, daysBetween(startDay, today)));
  let kept = 0;
  for (let i = 1; i <= span; i++) {
    const d = addDays(today, -i);
    if (completedDays.includes(d) || restDays.includes(d)) kept++;
  }
  // today counts once it is done, so a perfect first day shows 100%
  const doneToday = completedDays.includes(today) || restDays.includes(today);
  const days = span + (doneToday ? 1 : 0);
  const total = kept + (doneToday ? 1 : 0);
  return { percent: days ? Math.round((total / days) * 100) : 0, kept: total, days };
}

export function msToMidnight(now: Date): number {
  const m = new Date(now);
  m.setHours(24, 0, 0, 0);
  return m.getTime() - now.getTime();
}

export function fmtCountdown(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

/** After 3 days of finishing the goal with the easier version, suggest trying full ones. */
export function readyToMoveUp(sessions: Session[], kind: 'pushup' | 'squat', today: string, goal: number): boolean {
  let days = 0;
  for (let i = 1; i <= 3; i++) {
    const d = addDays(today, -i);
    const daySessions = sessions.filter((s) => s.kind === kind && onDay(s, d));
    const total = daySessions.reduce((a, s) => a + s.count, 0);
    const easier = daySessions.length > 0 && daySessions.every((s) => s.variant === 'easier');
    if (easier && total >= goal) days++;
  }
  return days === 3;
}
