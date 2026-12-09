// Levels come only from completed Daily Quests: 120 XP each.
// Level n needs 100 + 40(n−1) XP, so early levels come fast and later ones ask for weeks.

export const XP_PER_QUEST = 120;
export const STAT_POINTS_PER_QUEST = 3;

export const xpForLevel = (level: number) => 100 + 40 * (level - 1);

export function levelFromXp(xp: number): { level: number; into: number; need: number } {
  let level = 1;
  let left = Math.max(0, xp);
  while (left >= xpForLevel(level)) {
    left -= xpForLevel(level);
    level++;
  }
  return { level, into: left, need: xpForLevel(level) };
}

export function levelState(completedDays: string[]) {
  return levelFromXp(completedDays.length * XP_PER_QUEST);
}

/** Total XP needed to reach `level` from zero. */
export function xpToReach(level: number): number {
  let sum = 0;
  for (let l = 1; l < level; l++) sum += xpForLevel(l);
  return sum;
}

/** Quests (days) needed to reach `level` from zero, at one quest a day. */
export const questsToReach = (level: number) => Math.ceil(xpToReach(level) / XP_PER_QUEST);

export const STAGES = [
  { from: 1, name: 'Arambh', meaning: 'Beginning' },
  { from: 5, name: 'Abhyasa', meaning: 'Steady practice' },
  { from: 10, name: 'Sthirata', meaning: 'Steadiness' },
  { from: 15, name: 'Tapas', meaning: 'Sustained effort' },
  { from: 20, name: 'Tejas', meaning: 'Inner radiance' },
];

export function stageFor(level: number) {
  return [...STAGES].reverse().find((s) => level >= s.from)!;
}

/** The Level road: what each milestone brings. */
export const MILESTONES = [
  { level: 1, title: 'Arambh · beginning', brings: 'The Daily Quest' },
  { level: 5, title: 'Abhyasa · steady practice', brings: 'Challenges open: Mauna 7 days, Iron body 30 days' },
  { level: 10, title: 'Sthirata · steadiness', brings: 'Jaap grows to 2 malas · Mandala and Brahmacharya open · first big treat' },
  { level: 15, title: 'Tapas · sustained effort', brings: 'Brahmana Charya opens' },
  { level: 20, title: 'Tejas · inner radiance', brings: 'Jaap grows to 3 malas · title "Tejasvi" · big treat' },
  { level: 30, title: 'Top stage', brings: 'The quest reaches full size' },
];
