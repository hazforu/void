import type { ReactNode } from 'react';
import { StyleProp, StyleSheet, Text, View, ViewStyle, useWindowDimensions } from 'react-native';
import { Image } from 'expo-image';
import Animated, { FadeInDown } from 'react-native-reanimated';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import {
  BookOpen,
  Check,
  EyeOff,
  Feather,
  Fingerprint,
  Leaf,
  Lock,
  Moon,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Sprout,
  Sun,
} from 'lucide-react-native';

import { Palette } from '@/constants/Colors';
import { font, Radius } from '@/constants/Theme';
import { MAX_APP_WIDTH } from '@/constants/Responsive';
import { getSettings } from '@/constants/SettingsStore';
import { ChaosToCalm } from '@/components/brand/ChaosToCalm';

function Reveal({
  i = 0,
  delay,
  children,
  style,
}: {
  i?: number;
  delay?: number;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  if (getSettings().reducedMotion) return <View style={style}>{children}</View>;
  return (
    <Animated.View entering={FadeInDown.delay(delay ?? 120 + i * 110).duration(620)} style={style}>
      {children}
    </Animated.View>
  );
}

function Headline({
  before = '',
  accent,
  after = '',
  size = 31,
}: {
  before?: string;
  accent: string;
  after?: string;
  size?: number;
}) {
  return (
    <Text style={[styles.title, { fontSize: size, lineHeight: size * 1.18 }]}>
      {before}
      <Text style={styles.titleAccent}>{accent}</Text>
      {after}
    </Text>
  );
}

function Eyebrow({ children }: { children: string }) {
  return (
    <View style={styles.eyebrowRow}>
      <View style={styles.eyebrowRule} />
      <Text style={styles.eyebrow}>{children}</Text>
    </View>
  );
}

export function WelcomeSlide() {
  const { width } = useWindowDimensions();
  const logoW = Math.min(Math.min(width, MAX_APP_WIDTH) - 48, 380);
  return (
    <View style={styles.centerBlock}>
      <ChaosToCalm width={logoW} style={{ marginBottom: 14 }} />
      <Reveal delay={2200} style={styles.welcomeCopy}>
        <Text style={styles.welcomeTitle}>
          A quiet place to <Text style={styles.titleAccent}>untangle</Text> your mind.
        </Text>
        <Text style={styles.body}>
          Void is a private space for people who think deeply and feel a lot. Write it out, do the small things, and slowly
          grow, at your own pace.
        </Text>
      </Reveal>
      <Reveal delay={2900}>
        <View style={styles.metaRow}>
          <Text style={styles.metaText}>Offline</Text>
          <View style={styles.metaDot} />
          <Text style={styles.metaText}>Private</Text>
          <View style={styles.metaDot} />
          <Text style={styles.metaText}>Yours</Text>
        </View>
      </Reveal>
      <Reveal delay={3300}>
        <Text style={styles.tapCue}>Tap anywhere to continue</Text>
      </Reveal>
    </View>
  );
}

const PRINCIPLES = [
  {
    Icon: Moon,
    title: 'Quiet by design',
    desc: 'No feed, no audience, no pressure to perform.',
  },
  {
    Icon: EyeOff,
    title: 'Private by default',
    desc: 'Your entries stay on this device, protected by your lock.',
  },
  {
    Icon: Feather,
    title: 'Made to be used lightly',
    desc: 'Two minutes is enough. Open it when you need it.',
  },
];

export function WhySlide() {
  return (
    <View>
      <Reveal i={0}>
        <Eyebrow>WHY VOID</Eyebrow>
      </Reveal>
      <Reveal i={1}>
        <Headline before={'A space to turn\n'} accent="inward" after="." size={33} />
      </Reveal>
      <Reveal i={2}>
        <Text style={[styles.body, { marginTop: 12 }]}>
          If you recharge alone, think before you speak, and carry more than you show, this is made for you.
        </Text>
      </Reveal>

      <View style={styles.principleList}>
        {PRINCIPLES.map(({ Icon, title, desc }, idx) => (
          <Reveal key={title} i={3 + idx} style={styles.principleCard}>
            <View style={styles.principleIcon}>
              <Icon size={18} color={Palette.warmApricot} strokeWidth={1.7} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>{title}</Text>
              <Text style={styles.rowDesc}>{desc}</Text>
            </View>
          </Reveal>
        ))}
      </View>

      <Reveal i={6} style={styles.quoteBlock}>
        <View style={styles.quoteRule} />
        <Text style={styles.pullQuote}>{"You don't have to figure\neverything out today."}</Text>
      </Reveal>
    </View>
  );
}

const LOOP = [
  {
    Icon: BookOpen,
    tab: 'JOURNAL',
    copy: 'Empty your head onto paper where loud thoughts can settle.',
  },
  {
    Icon: Check,
    tab: 'TASKS',
    copy: 'Keep small daily promises to build quiet trust with yourself.',
  },
  {
    Icon: Leaf,
    tab: 'LET GO',
    copy: 'Step away from habits that drain you, one pause at a time.',
  },
  {
    Icon: Sprout,
    tab: 'GROW',
    copy: 'Notice every effort take root in your own quiet garden.',
  },
];

export function HowSlide() {
  return (
    <View style={styles.howContainer}>
      <Reveal i={0}>
        <Eyebrow>HOW IT HELPS</Eyebrow>
      </Reveal>
      <Reveal i={1}>
        <Headline before={'Small things that make room to\u00A0'} accent="breathe" after="." size={33} />
      </Reveal>

      <View style={styles.timeline}>
        {LOOP.map(({ Icon, tab, copy }, idx) => {
          const isLast = idx === LOOP.length - 1;
          return (
            <Reveal key={tab} i={2 + idx} style={styles.timelineRow}>
              <View style={styles.railCol}>
                <View style={styles.node}>
                  <Icon size={18} color={Palette.warmApricot} strokeWidth={1.65} />
                </View>
                {!isLast && <View style={styles.railLine} />}
              </View>
              <View style={[styles.timelineBody, !isLast && styles.timelineBodySpaced]}>
                <Text style={styles.tabTag}>{tab}</Text>
                <Text style={styles.timelineCopy}>{copy}</Text>
              </View>
            </Reveal>
          );
        })}
      </View>
    </View>
  );
}

const TREE_STEPS = [
  { src: require('@/assets/illustration/grow/tree/seed_mound.webp'), w: 48, h: 31, flex: 0.72, drop: 2, label: 'Day 1' },
  { src: require('@/assets/illustration/grow/tree/tree_3.webp'), w: 96, h: 102, flex: 0.78, drop: 3, label: 'Weeks' },
  { src: require('@/assets/illustration/grow/tree/tree_5.webp'), w: 110, h: 116, flex: 1.0, drop: 3, label: 'Months' },
  { src: require('@/assets/illustration/grow/tree/tree_8.webp'), w: 124, h: 131, flex: 1.5, drop: 4, label: 'You, later' },
];

const GARDEN_RHYTHMS = [
  { Icon: Leaf, label: 'Let go of bad habits' },
  { Icon: Sparkles, label: 'Improve your good habits' },
  { Icon: Sun, label: 'Better yourself every day' },
  { Icon: Sprout, label: 'Watch yourself grow daily' },
];

export function GrowSlide() {
  const { width } = useWindowDimensions();
  const cardInnerW = Math.min(width, MAX_APP_WIDTH) - 76;
  const scale = Math.min(1, cardInnerW / 350);
  return (
    <View>
      <Reveal i={0}>
        <Eyebrow>YOUR GARDEN</Eyebrow>
      </Reveal>
      <Reveal i={1}>
        <Headline before={'Watch yourself\n'} accent="grow" after="." size={33} />
      </Reveal>
      <Reveal i={2}>
        <Text style={[styles.body, { marginTop: 12 }]}>
          Your tree grows with every day you show up. Miss a day and nothing is undone; it simply waits for you.
        </Text>
      </Reveal>

      <Reveal i={3}>
        <View style={styles.treeStage}>
          <View style={StyleSheet.absoluteFill} pointerEvents="none">
            <Svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
              <Defs>
                <RadialGradient id="treeGlow" cx="68%" cy="50%" rx="62%" ry="60%" fx="68%" fy="50%">
                  <Stop offset="0%" stopColor="#D4A373" stopOpacity={0.14} />
                  <Stop offset="55%" stopColor="#8FA287" stopOpacity={0.05} />
                  <Stop offset="100%" stopColor="#D4A373" stopOpacity={0} />
                </RadialGradient>
              </Defs>
              <Rect x={0} y={0} width={100} height={100} fill="url(#treeGlow)" />
            </Svg>
          </View>
          <View style={styles.treeRow}>
            {TREE_STEPS.map((t) => (
              <View key={t.label} style={[styles.treeCol, { flex: t.flex }]}>
                <Image
                  source={t.src}
                  style={{ width: t.w * scale, height: t.h * scale, marginBottom: -t.drop * scale }}
                  contentFit="contain"
                  transition={300}
                />
              </View>
            ))}
          </View>
          <View style={styles.ground} />
          <View style={styles.treeLabelRow}>
            {TREE_STEPS.map((t) => (
              <Text key={t.label} style={[styles.treeLabel, { flex: t.flex }]}>
                {t.label}
              </Text>
            ))}
          </View>
        </View>
      </Reveal>

      <Reveal i={4} style={styles.paceBlock}>
        <View style={styles.paceHeader}>
          <View style={styles.paceRule} />
          <Text style={styles.paceHeading}>A little of everything, at your own pace.</Text>
        </View>
        <View style={styles.rhythmRows}>
          {[0, 2].map((start) => (
            <View key={start} style={styles.rhythmRow}>
              {GARDEN_RHYTHMS.slice(start, start + 2).map(({ Icon, label }) => (
                <View key={label} style={styles.rhythmCell}>
                  <View style={styles.rhythmIcon}>
                    <Icon size={17} color={Palette.warmApricot} strokeWidth={1.65} />
                  </View>
                  <Text style={styles.rhythmText}>{label}</Text>
                </View>
              ))}
            </View>
          ))}
        </View>
      </Reveal>
    </View>
  );
}

const PRIVACY_POINTS = [
  {
    Icon: Smartphone,
    title: 'Your space, your device',
    desc: 'Your private entries stay locally on this device.',
  },
  {
    Icon: Fingerprint,
    title: 'Only you can enter',
    desc: 'Unlock with Face ID, fingerprint, or your passcode.',
  },
  {
    Icon: ShieldCheck,
    title: 'Encrypted backups',
    desc: 'Export anytime, sealed with a passphrase only you know.',
  },
];

export function PrivacySlide({ lockAvailable, note }: { lockAvailable: boolean; note: string | null }) {
  return (
    <View>
      <Reveal i={0}>
        <View style={styles.lockBadge}>
          <Lock size={23} color={Palette.warmApricot} strokeWidth={1.65} />
        </View>
      </Reveal>
      <Reveal i={1}>
        <Eyebrow>PRIVACY</Eyebrow>
      </Reveal>
      <Reveal i={2}>
        <Headline before="Keep it " accent="yours" after="." />
      </Reveal>
      <Reveal i={3}>
        <Text style={[styles.body, { marginTop: 12 }]}>
          {lockAvailable
            ? 'Some things are meant to stay private. Lock VOID so only you can open it.'
            : 'Some things are meant to stay private. You can turn on App Lock anytime in Settings.'}
        </Text>
      </Reveal>

      <View style={styles.privacyRule} />

      <View style={styles.privacyList}>
        {PRIVACY_POINTS.map(({ Icon, title, desc }, idx) => (
          <Reveal key={title} i={4 + idx} style={styles.privacyRow}>
            <View style={styles.principleIcon}>
              <Icon size={18} color={Palette.warmApricot} strokeWidth={1.7} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>{title}</Text>
              <Text style={styles.rowDesc}>{desc}</Text>
            </View>
          </Reveal>
        ))}
      </View>
      {note ? <Text style={styles.noteText}>{note}</Text> : null}
    </View>
  );
}

const HAIRLINE = 'rgba(255, 255, 255, 0.07)';

const styles = StyleSheet.create({
  centerBlock: { alignItems: 'center' },
  welcomeCopy: { alignItems: 'center', marginTop: 10 },
  welcomeTitle: {
    ...font('serif', '600'),
    fontSize: 30,
    lineHeight: 37,
    textAlign: 'center',
    color: Palette.obsidianText,
    letterSpacing: -0.3,
    marginBottom: 14,
  },
  body: {
    ...font('sans', '400'),
    fontSize: 15,
    lineHeight: 24,
    color: Palette.obsidianTextMuted,
    textAlign: 'auto',
  },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 22, justifyContent: 'center' },
  metaText: {
    ...font('sans', '600'),
    fontSize: 11,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: Palette.obsidianTextSubtle,
  },
  metaDot: { width: 3, height: 3, borderRadius: 2, backgroundColor: Palette.warmApricot, opacity: 0.7 },
  tapCue: {
    ...font('sans', '500'),
    fontSize: 12,
    letterSpacing: 0.5,
    color: Palette.obsidianTextSubtle,
    marginTop: 28,
    opacity: 0.85,
  },

  eyebrowRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 14 },
  eyebrowRule: { width: 22, height: 1, backgroundColor: Palette.warmApricot, opacity: 0.8 },
  eyebrow: {
    ...font('sans', '600'),
    fontSize: 11,
    letterSpacing: 1.8,
    color: Palette.warmApricot,
  },
  title: {
    ...font('serif', '600'),
    color: Palette.obsidianText,
    letterSpacing: -0.4,
  },
  titleAccent: {
    ...font('serif', '400', true),
    color: Palette.warmApricot,
  },

  principleList: { marginTop: 22, gap: 10 },
  principleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: Palette.obsidianSurface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    paddingVertical: 16,
    paddingHorizontal: 16,
  },
  principleIcon: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    backgroundColor: 'rgba(212, 163, 115, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowTitle: { ...font('sans', '600'), fontSize: 15, color: Palette.obsidianText },
  rowDesc: { ...font('sans', '400'), fontSize: 13.5, lineHeight: 19.5, color: Palette.obsidianTextMuted, marginTop: 3 },
  quoteBlock: { alignItems: 'center', marginTop: 24, gap: 14 },
  quoteRule: { width: 28, height: 1, backgroundColor: Palette.warmApricot, opacity: 0.4 },
  pullQuote: {
    ...font('serif', '400', true),
    fontSize: 17.5,
    lineHeight: 25,
    color: Palette.warmSand,
    textAlign: 'center',
    opacity: 0.92,
  },

  howContainer: { paddingBottom: 28 },
  timeline: { marginTop: 32 },
  timelineRow: { flexDirection: 'row', gap: 16 },
  railCol: { width: 42, alignItems: 'center' },
  node: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(212, 163, 115, 0.06)',
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  railLine: {
    flex: 1,
    width: 1,
    backgroundColor: 'rgba(212, 163, 115, 0.24)',
  },
  timelineBody: { flex: 1, paddingTop: 2 },
  timelineBodySpaced: { paddingBottom: 30 },
  tabTag: {
    ...font('sans', '600'),
    fontSize: 10.5,
    letterSpacing: 1.7,
    color: Palette.warmApricot,
    marginBottom: 4,
    opacity: 0.92,
  },
  timelineCopy: {
    ...font('sans', '400'),
    fontSize: 15,
    lineHeight: 22,
    color: Palette.obsidianText,
    opacity: 0.9,
  },

  treeStage: {
    marginTop: 22,
    backgroundColor: Palette.obsidianSurface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    paddingTop: 18,
    paddingBottom: 12,
    paddingHorizontal: 14,
    overflow: 'hidden',
  },
  treeRow: { flexDirection: 'row', alignItems: 'flex-end', width: '100%', zIndex: 1 },
  treeCol: { alignItems: 'center', justifyContent: 'flex-end' },
  ground: { height: 1, width: '100%', backgroundColor: HAIRLINE },
  treeLabelRow: { flexDirection: 'row', width: '100%', paddingTop: 10 },
  treeLabel: {
    ...font('sans', '500'),
    textAlign: 'center',
    fontSize: 10.5,
    letterSpacing: 0.6,
    color: Palette.obsidianTextSubtle,
  },

  paceBlock: { marginTop: 22 },
  paceHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 18 },
  paceRule: { width: 24, height: 1, backgroundColor: Palette.warmApricot, opacity: 0.55 },
  paceHeading: {
    ...font('serif', '400', true),
    fontSize: 14.5,
    color: Palette.warmSand,
    opacity: 0.9,
    flexShrink: 1,
  },
  rhythmRows: { gap: 16 },
  rhythmRow: { flexDirection: 'row', columnGap: 14 },
  rhythmCell: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  rhythmIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(212, 163, 115, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  rhythmText: {
    ...font('sans', '400'),
    fontSize: 13,
    lineHeight: 18,
    color: Palette.obsidianText,
    opacity: 0.9,
    flex: 1,
  },

  lockBadge: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(212, 163, 115, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.28)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  privacyRule: { height: 1, backgroundColor: HAIRLINE, marginTop: 22, marginBottom: 20 },
  privacyList: { gap: 16 },
  privacyRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  noteText: { ...font('sans', '400'), fontSize: 12.5, color: Palette.warmApricot, marginTop: 16 },
});
