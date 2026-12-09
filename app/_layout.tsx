import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { initAudio } from '../src/audio/sfx';
import { setupNotificationHandler } from '../src/notifications/reminders';
import { useStore } from '../src/store/useStore';
import { c } from '../src/theme/tokens';
import { BootIntro } from '../src/ui/BootIntro';

setupNotificationHandler();

export default function RootLayout() {
  const hydrated = useStore((s) => s.hydrated);
  useEffect(() => {
    initAudio();
  }, []);
  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      {hydrated ? (
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.bg }, animation: 'fade' }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="onboarding" options={{ gestureEnabled: false }} />
          <Stack.Screen name="strength" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="walk" options={{ gestureEnabled: false }} />
          <Stack.Screen name="jaap" options={{ gestureEnabled: false }} />
          <Stack.Screen name="mantras" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="mantra/[id]" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="dhyan" options={{ gestureEnabled: false }} />
          <Stack.Screen name="verse" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="become" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="test" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="about" options={{ animation: 'slide_from_right' }} />
        </Stack>
      ) : (
        <View style={{ flex: 1, backgroundColor: c.bg }} />
      )}
      <BootIntro />
    </SafeAreaProvider>
  );
}
