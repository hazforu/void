import { useWindowDimensions } from 'react-native';

export const DESIGN_WIDTH = 390;
export const MAX_APP_WIDTH = 480;

export function useScale() {
  const { width } = useWindowDimensions();
  const contentWidth = Math.min(width, MAX_APP_WIDTH);
  const rawRatio = contentWidth / DESIGN_WIDTH;
  const scale = Math.max(0.86, Math.min(rawRatio, 1.22));

  const sc = (n: number) => Math.round(n * scale * 10) / 10;
  const fs = (n: number, factor = 0.5) => Math.round((n + (n * scale - n) * factor) * 10) / 10;

  return {
    scale,
    sc,
    fs,
    contentWidth,
    isLargeScreen: width > MAX_APP_WIDTH,
  };
}

