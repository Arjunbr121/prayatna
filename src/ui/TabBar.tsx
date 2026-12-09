import { Feather } from '@expo/vector-icons';
import { router, usePathname } from 'expo-router';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { haptic } from '../audio/sfx';
import { useStore } from '../store/useStore';
import { c, space } from '../theme/tokens';
import { PraMark } from './System';
import { TAB_BAR_HEIGHT, Txt, type IconName } from './kit';

/**
 * The bottom bar (Roomzy style): Status · Challenges · Quest (raised) · Rewards · Me.
 * Navigates through expo-router (router.navigate + usePathname), not the tab bar's
 * `navigation` prop, which newer Expo Router doesn't always pass.
 */
const TABS: { id: string; href: string; label: string; icon: IconName }[] = [
  { id: 'status', href: '/status', label: 'Status', icon: 'bar-chart-2' },
  { id: 'challenges', href: '/challenges', label: 'Challenges', icon: 'shield' },
  { id: 'rewards', href: '/rewards', label: 'Rewards', icon: 'gift' },
  { id: 'me', href: '/me', label: 'Me', icon: 'user' },
];

export function TabBar(_props: unknown) {
  const insets = useSafeAreaInsets();
  const path = usePathname();
  const haptics = useStore((s) => s.settings.haptics);
  const statPoints = useStore((s) => s.statPoints);
  const boxes = useStore((s) => s.boxes);
  const current = path === '/' ? 'quest' : path.replace('/', '').split('/')[0];
  const go = (href: string, id: string) => {
    if (haptics) haptic.select();
    if (current === id) return;
    try {
      router.navigate(href as never);
    } catch {
      router.push(href as never);
    }
  };
  const item = (t: (typeof TABS)[number]) => {
    const on = current === t.id;
    const badge = t.id === 'status' && statPoints > 0 ? 'dot' : t.id === 'rewards' && boxes > 0 ? String(Math.min(boxes, 99)) : null;
    return (
      <Pressable key={t.id} onPress={() => go(t.href, t.id)} accessibilityRole="tab" accessibilityState={{ selected: on }}
        accessibilityLabel={t.label + (t.id === 'rewards' && boxes ? `, ${boxes} unopened` : t.id === 'status' && statPoints ? ', stat points to spend' : '')}
        style={{ flex: 1, height: TAB_BAR_HEIGHT, alignItems: 'center', justifyContent: 'center', gap: 3 }}>
        <View>
          <Feather name={t.icon} size={21} color={on ? c.primary : c.muted} />
          {badge === 'dot' ? <View style={{ position: 'absolute', top: -2, right: -4, width: 8, height: 8, borderRadius: 4, backgroundColor: c.accent }} /> : null}
          {badge && badge !== 'dot' ? (
            <View style={{ position: 'absolute', top: -6, right: -11, minWidth: 16, height: 16, borderRadius: 8, paddingHorizontal: 3, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center' }}>
              <Txt v="caption" color={c.onDanger} style={{ fontSize: 10, lineHeight: 12, letterSpacing: 0 }}>{badge}</Txt>
            </View>
          ) : null}
        </View>
        <Txt v="small" numberOfLines={1} color={on ? c.primary : c.muted} style={{ fontSize: 11, lineHeight: 14, fontWeight: on ? '800' : '600' }}>{t.label}</Txt>
      </Pressable>
    );
  };
  const questOn = current === 'quest';
  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', left: 0, right: 0, bottom: Math.max(insets.bottom, 12), paddingHorizontal: space(3), alignItems: 'center' }}>
      <View style={{ width: '100%', maxWidth: 520, flexDirection: 'row', alignItems: 'center', height: TAB_BAR_HEIGHT, borderRadius: 22, backgroundColor: '#151019', borderWidth: 1, borderColor: c.line,
        shadowColor: '#000', shadowOpacity: 0.4, shadowRadius: 14, shadowOffset: { width: 0, height: 4 }, elevation: 10 }}>
        {TABS.slice(0, 2).map(item)}
        <Pressable onPress={() => go('/', 'quest')} accessibilityRole="tab" accessibilityState={{ selected: questOn }} accessibilityLabel="Daily Quest"
          style={{ flex: 1, alignItems: 'center', gap: 3 }}>
          <View style={{ width: 58, height: 58, borderRadius: 29, marginTop: -26, backgroundColor: c.primary, alignItems: 'center', justifyContent: 'center', borderWidth: 4, borderColor: c.bg,
            shadowColor: c.primary, shadowOpacity: 0.5, shadowRadius: 14, shadowOffset: { width: 0, height: 0 }, elevation: 12 }}>
            <PraMark size={30} color={c.onPrimary} />
          </View>
          <Txt v="small" color={c.primary} style={{ fontSize: 11, lineHeight: 14, fontWeight: '800' }}>Quest</Txt>
        </Pressable>
        {TABS.slice(2).map(item)}
      </View>
    </View>
  );
}
