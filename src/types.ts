// Everything the app stores. All of it stays on the phone.

export type TaskId = 'pushup' | 'squat' | 'walk' | 'jaap' | 'dhyan' | 'verse';

/** Answer ranges for the first-launch quick test. */
export type TestRange = '0' | '1-5' | '6-15' | '16-30' | '30+';

export type Profile = {
  name: string;
  become: string[]; // up to 3, from BECOME
  injury: boolean; // health check: easier versions by default
  pushRange: TestRange;
  squatRange: TestRange;
  createdAt: string;
};

export type SessionKind = 'pushup' | 'squat' | 'move' | 'jaap' | 'dhyan' | 'verse';

export type Session = {
  id: string;
  kind: SessionKind;
  title: string;
  count: number; // reps, beads, returns (dhyan), verses
  target: number;
  seconds: number;
  completed: boolean;
  endedAt: string;
  mantraId?: string;
  variant?: 'full' | 'easier'; // push-ups and squats
  mode?: 'walk' | 'run'; // move
  steps?: number; // move, when the phone has a step sensor
  anchor?: string; // dhyan
  verseRef?: string; // verse
};

export type ActiveJaap = {
  mantraId: string;
  count: number;
  target: number;
  seconds: number;
  lastTapAt: number | null;
  startedAt: string;
};

export type Reminders = { morning: string | null; evening: string | null; reflection: string | null };

export type Settings = {
  sound: boolean;
  haptics: boolean;
  keepAwake: boolean;
  reminders: Reminders;
};
