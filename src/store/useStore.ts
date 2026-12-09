import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { dayKey } from '../engines/dates';
import { STAT_POINTS_PER_QUEST } from '../engines/levels';
import type { ActiveJaap, Profile, Session, Settings } from '../types';

// All app data, persisted on the device only. A fresh key for the rebuilt app: data from the
// earlier test builds is not carried over.

type Data = {
  hydrated: boolean;
  introSeen: boolean; // the studio intro plays in full only on the very first launch
  profile: Profile | null;
  startDay: string;
  settings: Settings;
  mantraId: string | null; // "my mantra", chosen in the Mantra guide
  sessions: Session[];
  completedDays: string[];
  restDays: string[];
  statPoints: number;
  boxes: number;
  lastLevelSeen: number;
  rewardAck: string; // day whose quest-complete notice was shown
  penaltyAck: string; // day the penalty notice was answered
  noticeDay: string; // day the morning "quest arrived" notice was shown
  activeJaap: ActiveJaap | null;
};

type Actions = {
  finishIntro: () => void;
  finishOnboarding: (p: Omit<Profile, 'createdAt'>) => void;
  updateProfile: (p: Partial<Profile>) => void;
  updateSettings: (s: Partial<Settings>) => void;
  setMantra: (id: string) => void;
  addSession: (s: Omit<Session, 'id'>) => void;
  completeDay: (day: string) => void;
  takeRest: (day: string) => void;
  setAck: (k: 'rewardAck' | 'penaltyAck' | 'noticeDay', day: string) => void;
  ackLevel: (level: number) => void;
  saveJaap: (a: ActiveJaap | null) => void;
  exportData: () => string;
  importData: (json: string) => boolean;
  resetAll: () => void;
};

export const DEFAULT_SETTINGS: Settings = {
  sound: true,
  haptics: true,
  keepAwake: true,
  reminders: { morning: '06:30', evening: '21:00', reflection: '21:00' },
};

const initial: Data = {
  hydrated: false,
  introSeen: false,
  profile: null,
  startDay: '',
  settings: DEFAULT_SETTINGS,
  mantraId: null,
  sessions: [],
  completedDays: [],
  restDays: [],
  statPoints: 0,
  boxes: 0,
  lastLevelSeen: 1,
  rewardAck: '',
  penaltyAck: '',
  noticeDay: '',
  activeJaap: null,
};

const BACKUP_TAG = 'prayatna-backup';
const uid = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

export const useStore = create<Data & Actions>()(
  persist(
    (set, get) => ({
      ...initial,
      finishIntro: () => set({ introSeen: true }),
      finishOnboarding: (p) => set({ profile: { ...p, createdAt: new Date().toISOString() }, startDay: get().startDay || dayKey(), noticeDay: dayKey() }),
      updateProfile: (p) => set((s) => (s.profile ? { profile: { ...s.profile, ...p } } : s)),
      updateSettings: (u) => set((s) => ({ settings: { ...s.settings, ...u, reminders: { ...s.settings.reminders, ...(u.reminders ?? {}) } } })),
      setMantra: (id) => set({ mantraId: id }),
      addSession: (s) => set((st) => ({ sessions: [{ ...s, id: uid() }, ...st.sessions].slice(0, 5000) })),
      completeDay: (day) =>
        set((s) => (s.completedDays.includes(day) ? s : { completedDays: [...s.completedDays, day], statPoints: s.statPoints + STAT_POINTS_PER_QUEST, boxes: s.boxes + 1 })),
      takeRest: (day) => set((s) => (s.restDays.includes(day) ? s : { restDays: [...s.restDays, day] })),
      setAck: (k, day) => set({ [k]: day } as Partial<Data>),
      ackLevel: (level) => set({ lastLevelSeen: level }),
      saveJaap: (a) => set({ activeJaap: a }),
      exportData: () => {
        const { profile, startDay, settings, mantraId, sessions, completedDays, restDays, statPoints, boxes } = get();
        return JSON.stringify({ tag: BACKUP_TAG, version: 1, exportedAt: new Date().toISOString(), data: { profile, startDay, settings, mantraId, sessions, completedDays, restDays, statPoints, boxes } });
      },
      importData: (json) => {
        try {
          const parsed = JSON.parse(json);
          if (parsed?.tag !== BACKUP_TAG || !parsed.data) return false;
          const d = parsed.data;
          set({
            profile: d.profile ?? null,
            startDay: typeof d.startDay === 'string' ? d.startDay : '',
            settings: { ...DEFAULT_SETTINGS, ...(d.settings ?? {}) },
            mantraId: typeof d.mantraId === 'string' ? d.mantraId : null,
            sessions: Array.isArray(d.sessions) ? d.sessions : [],
            completedDays: Array.isArray(d.completedDays) ? d.completedDays : [],
            restDays: Array.isArray(d.restDays) ? d.restDays : [],
            statPoints: typeof d.statPoints === 'number' ? d.statPoints : 0,
            boxes: typeof d.boxes === 'number' ? d.boxes : 0,
          });
          return true;
        } catch {
          return false;
        }
      },
      resetAll: () => set({ ...initial, hydrated: true, introSeen: true }),
    }),
    {
      name: 'prayatna-v2',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ hydrated, ...rest }) => {
        void hydrated;
        return Object.fromEntries(Object.entries(rest).filter(([, v]) => typeof v !== 'function')) as Partial<Data>;
      },
      // deep-merge settings so fields added later get their defaults on existing installs
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<Data>;
        const s = p.settings ?? DEFAULT_SETTINGS;
        return { ...current, ...p, settings: { ...DEFAULT_SETTINGS, ...s, reminders: { ...DEFAULT_SETTINGS.reminders, ...(s.reminders ?? {}) } } };
      },
      onRehydrateStorage: () => () => {
        useStore.setState({ hydrated: true });
      },
    },
  ),
);
