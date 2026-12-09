import { Platform } from 'react-native';

// Local notifications only: scheduled on the device, no server, no push token.
//
// expo-notifications is loaded lazily and inside try/catch. Importing it at the top of the
// app crashed startup ("Cannot find native module 'ExpoApplication'") when the native side
// wasn't available (Expo Go / a build without the module). Now the app always opens; if
// notifications aren't available, reminders just report "not scheduled".

type NotificationsModule = typeof import('expo-notifications');
let mod: NotificationsModule | null | undefined;

function notifications(): NotificationsModule | null {
  if (Platform.OS === 'web') return null;
  if (mod !== undefined) return mod;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    mod = require('expo-notifications') as NotificationsModule;
  } catch {
    mod = null;
  }
  return mod;
}

export function setupNotificationHandler() {
  try {
    notifications()?.setNotificationHandler({
      handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
    });
  } catch {
    // notifications unavailable: the app works without them
  }
}

export async function scheduleDaily(id: string, time: string, title: string, body: string): Promise<boolean> {
  const N = notifications();
  if (!N) return false;
  try {
    const perm = await N.getPermissionsAsync();
    const granted = perm.granted || (await N.requestPermissionsAsync()).granted;
    if (!granted) return false;
    if (Platform.OS === 'android') {
      await N.setNotificationChannelAsync('system', { name: 'System messages', importance: N.AndroidImportance.DEFAULT });
    }
    await N.cancelScheduledNotificationAsync(id).catch(() => {});
    const [hour, minute] = time.split(':').map(Number);
    await N.scheduleNotificationAsync({
      identifier: id,
      content: { title, body },
      trigger: { type: N.SchedulableTriggerInputTypes.DAILY, hour, minute, channelId: 'system' },
    });
    return true;
  } catch {
    return false;
  }
}

export async function cancelReminder(id: string) {
  const N = notifications();
  if (!N) return;
  await N.cancelScheduledNotificationAsync(id).catch(() => {});
}

/** The System's three daily messages. Times "HH:MM" or null (off). */
export async function syncReminders(r: { morning: string | null; evening: string | null; reflection: string | null }) {
  const plan: [string, string | null, string, string][] = [
    ['morning', r.morning, 'Daily Quest arrived', 'Train to become strong. Your quest is ready.'],
    ['evening', r.evening, 'The day is ending', 'Is your Daily Quest done? Finish before midnight.'],
    ['reflection', r.reflection, 'Day complete', 'What did you do today, and how are you better than yesterday?'],
  ];
  // the evening warning and the reflection share 9 pm by default; nudge the reflection a minute later
  for (const [id, time, title, body] of plan) {
    if (!time) await cancelReminder(id);
    else await scheduleDaily(id, id === 'reflection' && time === r.evening ? bump(time) : time, title, body);
  }
}

function bump(t: string) {
  const [h, m] = t.split(':').map(Number);
  const mm = (h * 60 + m + 1) % 1440;
  return `${String(Math.floor(mm / 60)).padStart(2, '0')}:${String(mm % 60).padStart(2, '0')}`;
}
