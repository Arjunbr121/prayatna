import { useWindowDimensions } from 'react-native';
import { c, type Palette } from './tokens';

/** Dark only: kept as a hook so screens don't import the palette directly. */
export function useTheme(): { c: Palette } {
  return { c };
}

export function useLayout() {
  const { width, height } = useWindowDimensions();
  return { width, height };
}
