import type { ActiveJaap } from '../types.ts';

export const MALA = 108;
/** Gaps longer than this between taps are treated as a break, not practice time. */
export const MAX_GAP_MS = 45_000;

export type TapFeedback = 'tap' | 'mala' | 'done' | 'none';

export function startJaap(mantraId: string, target: number, now = Date.now()): ActiveJaap {
  return { mantraId, count: 0, target: clampTarget(target), seconds: 0, lastTapAt: null, startedAt: new Date(now).toISOString() };
}

export function clampTarget(t: number): number {
  if (!Number.isFinite(t)) return MALA;
  return Math.min(100_000, Math.max(1, Math.round(t)));
}

export function tap(state: ActiveJaap, now = Date.now()): { state: ActiveJaap; feedback: TapFeedback } {
  if (state.count >= state.target) return { state, feedback: 'none' };
  const gap = state.lastTapAt == null ? 0 : now - state.lastTapAt;
  const seconds = state.seconds + (gap > 0 && gap <= MAX_GAP_MS ? gap / 1000 : 0);
  const count = state.count + 1;
  const feedback: TapFeedback = count >= state.target ? 'done' : count % MALA === 0 ? 'mala' : 'tap';
  return { state: { ...state, count, seconds, lastTapAt: now }, feedback };
}

export function undo(state: ActiveJaap): ActiveJaap {
  return state.count > 0 ? { ...state, count: state.count - 1 } : state;
}

/** A pause breaks the timing chain so the gap isn't counted. */
export function pause(state: ActiveJaap): ActiveJaap {
  return { ...state, lastTapAt: null };
}

export function restart(state: ActiveJaap): ActiveJaap {
  return { ...state, count: 0, seconds: 0, lastTapAt: null };
}

export function malaInfo(count: number, target: number) {
  const totalMalas = Math.max(1, Math.ceil(target / MALA));
  const currentMala = Math.min(totalMalas, Math.floor(count / MALA) + 1);
  const bead = count >= target ? MALA : count % MALA; // beads lit on the current mala
  const beadsThisMala = Math.min(MALA, target - (currentMala - 1) * MALA);
  return { totalMalas, currentMala, bead, beadsThisMala, progress: target ? count / target : 0 };
}
