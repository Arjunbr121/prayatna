import { Redirect, Tabs } from 'expo-router';
import { useStore } from '../../src/store/useStore';
import { TabBar } from '../../src/ui/TabBar';

export default function TabsLayout() {
  const hasProfile = useStore((s) => !!s.profile);
  if (!hasProfile) return <Redirect href="/onboarding" />;
  return (
    <Tabs tabBar={(p) => <TabBar {...p} />} screenOptions={{ headerShown: false, animation: 'fade' }}>
      <Tabs.Screen name="status" />
      <Tabs.Screen name="challenges" />
      <Tabs.Screen name="index" />
      <Tabs.Screen name="rewards" />
      <Tabs.Screen name="me" />
    </Tabs>
  );
}
