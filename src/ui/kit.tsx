import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { type ComponentProps, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { c as C, radius, space, temple, type, type TypeName } from '../theme/tokens';

// The small set of building blocks every screen is made of.

export type IconName = ComponentProps<typeof Feather>['name'];

/** Height of the floating bottom bar, and the space tab screens leave for it. */
export const TAB_BAR_HEIGHT = 66;
export function useTabBarSpace() {
  const insets = useSafeAreaInsets();
  return TAB_BAR_HEIGHT + Math.max(insets.bottom, 12) + space(2);
}

export function Txt({ v = 'body', color, style, children, center, numberOfLines }: {
  v?: TypeName; color?: string; style?: StyleProp<TextStyle>; children: ReactNode; center?: boolean; numberOfLines?: number;
}) {
  const t = type[v];
  return (
    <Text numberOfLines={numberOfLines} maxFontSizeMultiplier={1.5}
      style={[{ ...t, color: color ?? (v === 'caption' ? C.muted : C.text) }, v === 'caption' && { textTransform: 'uppercase' }, center && { textAlign: 'center' }, style]}>
      {children}
    </Text>
  );
}

/**
 * A scrolling page. `header` stays fixed at the top and `footer` (the main action) stays fixed
 * at the bottom, above the bottom bar on tab screens; only the content in between scrolls.
 * `tone="temple"` is the calm look for jaap, dhyan and the Gita.
 */
export function Screen({ children, tabs = false, header, footer, tone = 'system', scroll = true }: {
  children: ReactNode; tabs?: boolean; header?: ReactNode; footer?: ReactNode; tone?: 'system' | 'temple'; scroll?: boolean;
}) {
  const insets = useSafeAreaInsets();
  const bar = useTabBarSpace();
  const bg = tone === 'temple' ? temple.bg : C.bg;
  const line = tone === 'temple' ? temple.line : C.line;
  const padX = space(5);
  const footerBottom = tabs ? bar + space(1) : Math.max(insets.bottom, space(3)) + space(1);
  const body = <View style={{ width: '100%', maxWidth: 560, gap: space(5), flexGrow: scroll ? 0 : 1 }}>{children}</View>;
  return (
    <View style={{ flex: 1, backgroundColor: bg }}>
      {header ? (
        <View style={{ paddingTop: insets.top + space(2), paddingHorizontal: padX, backgroundColor: bg, borderBottomWidth: 1, borderBottomColor: line, alignItems: 'center', zIndex: 2 }}>
          <View style={{ width: '100%', maxWidth: 560, paddingBottom: space(3) }}>{header}</View>
        </View>
      ) : null}
      {scroll ? (
        <ScrollView style={{ flex: 1 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingTop: header ? space(5) : insets.top + space(6), paddingBottom: footer ? footerBottom + 92 : tabs ? bar + space(4) : insets.bottom + space(10), paddingHorizontal: padX, alignItems: 'center' }}>
          {body}
        </ScrollView>
      ) : (
        <View style={{ flex: 1, paddingTop: header ? space(4) : insets.top + space(4), paddingBottom: footer ? footerBottom + 84 : tabs ? bar : insets.bottom + space(4), paddingHorizontal: padX, alignItems: 'center' }}>{body}</View>
      )}
      {footer ? (
        <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingTop: space(3), paddingBottom: footerBottom, paddingHorizontal: padX, backgroundColor: bg, borderTopWidth: 1, borderTopColor: line, alignItems: 'center' }}>
          <View style={{ width: '100%', maxWidth: 560 }}>{footer}</View>
        </View>
      ) : null}
    </View>
  );
}

/** Fixed header for pushed screens: back, title, optional right action. */
export function StackHeader({ title, right, onBack, color = C.text }: { title?: string; right?: ReactNode; onBack?: () => void; color?: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space(2), minHeight: 44 }}>
      <Pressable onPress={onBack ?? goBack} accessibilityRole="button" accessibilityLabel="Back" hitSlop={8} style={{ width: 40, height: 44, justifyContent: 'center', marginLeft: -6 }}>
        <Feather name="chevron-left" size={24} color={color} />
      </Pressable>
      <Txt v="heading" color={color} numberOfLines={1} style={{ flex: 1 }}>{title ?? ''}</Txt>
      {right}
    </View>
  );
}

export function goBack() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

export function Button({ label, onPress, kind = 'primary', icon, disabled, style, small }: {
  label: string; onPress: () => void; kind?: 'primary' | 'ghost' | 'outline' | 'danger'; icon?: IconName; disabled?: boolean; style?: StyleProp<ViewStyle>; small?: boolean;
}) {
  const bg = { primary: C.primary, ghost: 'transparent', outline: 'transparent', danger: C.danger }[kind];
  const fg = { primary: C.onPrimary, ghost: C.text, outline: C.text, danger: C.onDanger }[kind];
  const h = small ? 44 : 54;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled }} disabled={disabled} onPress={onPress}
      style={({ pressed }) => [{
        height: h, borderRadius: h / 2, backgroundColor: bg, borderWidth: kind === 'outline' ? 1 : 0, borderColor: C.line,
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space(2), paddingHorizontal: space(5),
        opacity: disabled ? 0.4 : 1, transform: [{ scale: pressed ? 0.98 : 1 }],
      }, style]}>
      {icon ? <Feather name={icon} size={18} color={fg} /> : null}
      <Txt v="label" color={fg} style={{ fontSize: small ? 14 : 16, fontWeight: '800' }}>{label}</Txt>
    </Pressable>
  );
}

/** A plain underlined text action. */
export function LinkBtn({ label, onPress, color = C.muted }: { label: string; onPress: () => void; color?: string }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" hitSlop={8} style={{ alignSelf: 'center', minHeight: 44, justifyContent: 'center', paddingHorizontal: space(2) }}>
      <Txt v="small" color={color} style={{ textDecorationLine: 'underline' }}>{label}</Txt>
    </Pressable>
  );
}

/** A selectable pill (multi- or single-select). */
export function Chip({ label, on, onPress, tone = 'system' }: { label: string; on?: boolean; onPress: () => void; tone?: 'system' | 'temple' }) {
  const text = tone === 'temple' ? temple.text : C.text;
  const line = tone === 'temple' ? temple.line : C.line;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityState={{ selected: !!on }}
      style={({ pressed }) => ({ minHeight: 44, paddingHorizontal: space(4), borderRadius: radius.pill, justifyContent: 'center', flexDirection: 'row', alignItems: 'center', gap: 6,
        borderWidth: on ? 1.5 : 1, borderColor: on ? C.primary : line, backgroundColor: on ? 'rgba(195,164,105,0.16)' : 'transparent', opacity: pressed ? 0.8 : 1 })}>
      {on ? <Feather name="check" size={14} color={C.primary} /> : null}
      <Txt v="label" color={text} style={{ fontWeight: '600' }}>{label}</Txt>
    </Pressable>
  );
}

/** Options in an even row: the selected one framed in gold. */
export function OptionRow<T extends string>({ options, value, onChange, label }: { options: { value: T; label: string }[]; value: T | null; onChange: (v: T) => void; label?: string }) {
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={{ flexDirection: 'row', gap: space(2) }}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable key={o.value} onPress={() => onChange(o.value)} accessibilityRole="radio" accessibilityState={{ checked: on }}
            style={{ flex: 1, minHeight: 46, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4,
              borderWidth: on ? 1.5 : 1, borderColor: on ? C.primary : C.line, backgroundColor: on ? 'rgba(195,164,105,0.16)' : 'transparent' }}>
            <Txt v="label" numberOfLines={1} style={{ fontVariant: ['tabular-nums'] }}>{o.label}</Txt>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Row({ children, gap = 3, style, wrap }: { children: ReactNode; gap?: number; style?: StyleProp<ViewStyle>; wrap?: boolean }) {
  return <View style={[{ flexDirection: 'row', alignItems: 'center', gap: space(gap), flexWrap: wrap ? 'wrap' : 'nowrap' }, style]}>{children}</View>;
}

/** Grouped rows: a titled card of rows separated by hairlines. */
export function Group({ title, children, footer }: { title: string; children: ReactNode; footer?: string }) {
  return (
    <View style={{ gap: space(2) }}>
      <Txt v="caption" style={{ marginLeft: space(1) }}>{title}</Txt>
      <View style={{ backgroundColor: C.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: C.line, overflow: 'hidden' }}>{children}</View>
      {footer ? <Txt v="small" color={C.muted} style={{ marginHorizontal: space(1) }}>{footer}</Txt> : null}
    </View>
  );
}

export function ListRow({ icon, label, hint, value, onPress, right, last, danger }: {
  icon?: IconName; label: string; hint?: string; value?: string; onPress?: () => void; right?: ReactNode; last?: boolean; danger?: boolean;
}) {
  const body = (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space(3), paddingVertical: space(3), paddingHorizontal: space(4), minHeight: 56, borderBottomWidth: last ? 0 : StyleSheet.hairlineWidth, borderBottomColor: C.line }}>
      {icon ? <Feather name={icon} size={18} color={danger ? C.danger : C.muted} /> : null}
      <View style={{ flex: 1, gap: 2 }}>
        <Txt v="label" color={danger ? C.danger : C.text}>{label}</Txt>
        {hint ? <Txt v="small" color={C.muted}>{hint}</Txt> : null}
      </View>
      {value ? <Txt v="small" color={C.muted}>{value}</Txt> : null}
      {right}
      {onPress && !right ? <Feather name="chevron-right" size={18} color={C.muted} /> : null}
    </View>
  );
  if (!onPress) return body;
  return <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({ pressed }) => ({ backgroundColor: pressed ? C.surfaceAlt : 'transparent' })}>{body}</Pressable>;
}

export function ToggleRow({ label, value, onChange, hint, icon, last }: { label: string; value: boolean; onChange: (v: boolean) => void; hint?: string; icon?: IconName; last?: boolean }) {
  return <ListRow icon={icon} label={label} hint={hint} last={last}
    right={<Switch value={value} onValueChange={onChange} trackColor={{ true: C.primary, false: C.line }} thumbColor="#F3EBDD" accessibilityLabel={label} />} />;
}

/** A thin progress bar. */
export function Bar({ value, color = C.primary, height = 4, track = C.surfaceAlt }: { value: number; color?: string; height?: number; track?: string }) {
  return (
    <View style={{ height, borderRadius: height / 2, backgroundColor: track, overflow: 'hidden' }}>
      <View style={{ height, width: `${Math.max(0, Math.min(1, value)) * 100}%`, backgroundColor: color, borderRadius: height / 2 }} />
    </View>
  );
}
