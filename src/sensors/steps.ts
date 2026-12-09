import { Platform } from 'react-native';

// Step counting through expo-sensors' Pedometer, loaded lazily so the app still opens on a
// build without the module (it then just shows no steps).

type SensorsModule = typeof import('expo-sensors');
let mod: SensorsModule | null | undefined;

function sensors(): SensorsModule | null {
  if (Platform.OS === 'web') return null;
  if (mod !== undefined) return mod;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    mod = require('expo-sensors') as SensorsModule;
  } catch {
    mod = null;
  }
  return mod;
}

/** Watch steps taken since now. Returns a stop function; calls back with null if unavailable. */
export function watchSteps(onSteps: (n: number | null) => void): () => void {
  const S = sensors();
  if (!S) {
    onSteps(null);
    return () => {};
  }
  let sub: { remove: () => void } | null = null;
  let stopped = false;
  (async () => {
    try {
      const ok = await S.Pedometer.isAvailableAsync();
      if (!ok) return onSteps(null);
      const perm = await S.Pedometer.requestPermissionsAsync();
      if (!perm.granted) return onSteps(null);
      if (stopped) return;
      sub = S.Pedometer.watchStepCount((r) => onSteps(r.steps));
    } catch {
      onSteps(null);
    }
  })();
  return () => {
    stopped = true;
    sub?.remove();
  };
}
