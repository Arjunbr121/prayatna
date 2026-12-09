import type { TestRange } from '../types';

export const BECOME = ['Confident', 'Physically strong', 'Disciplined', 'Calm and focused', 'Fearless', 'Healthy and fit', 'Spiritually rooted', 'Free from bad habits'];

export const RANGES: TestRange[] = ['0', '1-5', '6-15', '16-30', '30+'];
export const rangeLabel = (r: TestRange) => r.replace('-', '–');

export const AWAKENING = 'A training System has awakened for you. It will make you strong in body and mind, if you show up every day.';

export const VOW = (name: string) => `I, ${name}, will do my part every day and let go of the results.`;

export const FORM: Record<'pushup' | 'squat', { full: string; easier: string; tips: string[] }> = {
  pushup: {
    full: 'Push-ups',
    easier: 'Knee push-ups',
    tips: ['Body in one straight line, head to heels (or knees)', 'Lower your chest to about a fist from the floor', 'Elbows at about 45°, not flared out'],
  },
  squat: {
    full: 'Squats',
    easier: 'Chair squats',
    tips: ['Feet shoulder-width apart, toes slightly out', 'Sit back as if onto a chair, chest up', 'Knees follow your toes; push up through your heels'],
  },
};

export const ANCHORS = [
  { id: 'breath', label: 'Breath', line: 'Feel the breath at the tip of the nose.' },
  { id: 'mantra', label: 'My mantra', line: 'Repeat your mantra silently.' },
  { id: 'name', label: "Krishna's name", line: 'Repeat "Krishna" silently with each breath.' },
  { id: 'flame', label: 'Flame', line: 'Rest your eyes softly on the flame.' },
] as const;
export type AnchorId = (typeof ANCHORS)[number]['id'];
