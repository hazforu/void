import React, { useId } from 'react';
import {
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  View,
  ViewStyle,
} from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import Svg, { Defs, LinearGradient, RadialGradient, Rect, Stop } from 'react-native-svg';
import { ArrowRight, ChevronLeft, ChevronRight, Search, X } from 'lucide-react-native';

import { Palette } from '@/constants/Colors';
import { font } from '@/constants/Theme';
import { ARTICLES } from '@/constants/DiscoverArt';
import type { Topic } from '@/constants/DiscoverContent';

export const D = {
  bg: Palette.obsidianBg,
  card: '#211A15',
  cardBorder: 'rgba(255, 255, 255, 0.07)',
  pill: 'rgba(255, 255, 255, 0.045)',
  pillBorder: 'rgba(255, 255, 255, 0.09)',
  hairline: 'rgba(255, 255, 255, 0.07)',
  text: Palette.obsidianText,
  body: '#D9CEC4',
  muted: Palette.obsidianTextMuted,
  subtle: '#8A8078',
  accent: Palette.warmApricot,
  gutter: 22,
};

export function openTopic(id: string) {
  router.push(`/topics/${id}` as any);
}

export function openGroup(id: string) {
  router.push({ pathname: '/topics', params: { group: id } } as any);
}

export function goBack() {
  if (router.canGoBack()) router.back();
  else router.replace('/discover' as any);
}


type Edge = 'left' | 'right' | 'top' | 'bottom';

const VEC: Record<Edge, { x1: number; y1: number; x2: number; y2: number }> = {
  left: { x1: 0, y1: 0, x2: 1, y2: 0 },
  right: { x1: 1, y1: 0, x2: 0, y2: 0 },
  top: { x1: 0, y1: 0, x2: 0, y2: 1 },
  bottom: { x1: 0, y1: 1, x2: 0, y2: 0 },
};

export function EdgeFade({
  from,
  color = D.bg,
  style,
}: {
  from: Edge;
  color?: string;
  style: StyleProp<ViewStyle>;
}) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const v = VEC[from];
  return (
    <View style={[{ position: 'absolute', pointerEvents: 'none' }, style]}>
      <Svg width="100%" height="100%" viewBox="0 0 1 1" preserveAspectRatio="none">
        <Defs>
          <LinearGradient id={id} x1={v.x1} y1={v.y1} x2={v.x2} y2={v.y2}>
            <Stop offset="0" stopColor={color} stopOpacity="1" />
            <Stop offset="0.4" stopColor={color} stopOpacity="0.72" />
            <Stop offset="0.75" stopColor={color} stopOpacity="0.22" />
            <Stop offset="1" stopColor={color} stopOpacity="0" />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="1" height="1" fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}

export function Glow({ style }: { style?: StyleProp<ViewStyle> }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <View style={[StyleSheet.absoluteFill, { pointerEvents: 'none' }, style]}>
      <Svg width="100%" height="100%">
        <Defs>
          <RadialGradient id={id} cx="50%" cy="52%" rx="50%" ry="50%">
            <Stop offset="0" stopColor={Palette.warmApricot} stopOpacity="0.2" />
            <Stop offset="0.6" stopColor={Palette.warmBronze} stopOpacity="0.06" />
            <Stop offset="1" stopColor={Palette.warmBronze} stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}


export function BackButton({ filled = false }: { filled?: boolean }) {
  return (
    <Pressable
      onPress={goBack}
      hitSlop={10}
      accessibilityRole="button"
      accessibilityLabel="Go back"
      style={({ pressed }) => [
        styles.back,
        filled && styles.backFilled,
        pressed && { opacity: 0.6 },
      ]}
    >
      <ChevronLeft size={26} color={D.text} strokeWidth={1.6} />
    </Pressable>
  );
}

export function SectionHeader({
  title,
  action,
  onAction,
  size = 21,
}: {
  title: string;
  action?: string;
  onAction?: () => void;
  size?: number;
}) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={[styles.sectionTitle, { fontSize: size }]}>{title}</Text>
      {action ? (
        <Pressable onPress={onAction} hitSlop={10} style={styles.sectionAction}>
          <Text style={styles.sectionActionText}>{action}</Text>
          <ArrowRight size={14} color={D.muted} strokeWidth={1.6} />
        </Pressable>
      ) : null}
    </View>
  );
}

type SearchFieldProps = {
  placeholder: string;
  onPress?: () => void;
  value?: string;
  onChangeText?: (t: string) => void;
  autoFocus?: boolean;
};

export function SearchField({ placeholder, onPress, value, onChangeText, autoFocus }: SearchFieldProps) {
  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="search"
        style={({ pressed }) => [styles.search, pressed && { opacity: 0.8 }]}
      >
        <Search size={20} color={D.muted} strokeWidth={1.6} />
        <Text style={[styles.searchText, { color: D.subtle }]}>{placeholder}</Text>
      </Pressable>
    );
  }
  return (
    <View style={styles.search}>
      <Search size={20} color={D.muted} strokeWidth={1.6} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={D.subtle}
        autoFocus={autoFocus}
        autoCorrect={false}
        autoCapitalize="none"
        returnKeyType="search"
        selectionColor={D.accent}
        style={[styles.searchText, styles.searchInput, { color: D.text }]}
      />
      {value ? (
        <Pressable onPress={() => onChangeText?.('')} hitSlop={12}>
          <X size={18} color={D.muted} strokeWidth={1.6} />
        </Pressable>
      ) : null}
    </View>
  );
}

export function ArrowDot() {
  return (
    <View style={styles.arrowDot}>
      <ArrowRight size={15} color={D.body} strokeWidth={1.6} />
    </View>
  );
}

export function TopicRow({ topic, last = false }: { topic: Topic; last?: boolean }) {
  return (
    <Pressable
      onPress={() => openTopic(topic.id)}
      style={({ pressed }) => [styles.row, !last && styles.rowDivider, pressed && { opacity: 0.7 }]}
    >
      <View style={styles.rowArt}>
        <Image source={ARTICLES[topic.id]} style={styles.rowArtImg} contentFit="cover" />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.rowTitle} numberOfLines={1}>
          {topic.title}
        </Text>
        <Text style={styles.rowBlurb} numberOfLines={2}>
          {topic.blurb}
        </Text>
      </View>
      <ChevronRight size={18} color={D.subtle} strokeWidth={1.6} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  back: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backFilled: {
    backgroundColor: 'rgba(12, 10, 9, 0.55)',
    borderWidth: 1,
    borderColor: D.cardBorder,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    ...font('serif', '400'),
    color: D.text,
    letterSpacing: -0.1,
  },
  sectionAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  sectionActionText: {
    ...font('sans', '400'),
    fontSize: 13,
    color: D.muted,
  },
  search: {
    height: 50,
    borderRadius: 25,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 18,
    backgroundColor: D.pill,
    borderWidth: 1,
    borderColor: D.pillBorder,
  },
  searchText: {
    ...font('sans', '400'),
    fontSize: 15,
  },
  searchInput: {
    flex: 1,
    height: '100%',
    paddingVertical: 0,
  },
  arrowDot: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderWidth: 1,
    borderColor: D.cardBorder,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 12,
  },
  rowDivider: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: D.hairline,
  },
  rowArt: {
    width: 68,
    height: 68,
    borderRadius: 16,
    backgroundColor: D.card,
    borderWidth: 1,
    borderColor: D.cardBorder,
    position: 'relative',
    overflow: 'hidden',
  },
  rowArtImg: {
    width: '100%',
    height: '100%',
  },
  rowTitle: {
    ...font('serif', '400'),
    fontSize: 18,
    color: D.text,
  },
  rowBlurb: {
    ...font('sans', '400'),
    fontSize: 13,
    lineHeight: 18,
    color: D.muted,
    marginTop: 2,
  },
});
