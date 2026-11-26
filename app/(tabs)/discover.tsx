import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { ChevronRight } from 'lucide-react-native';

import { useScale } from '@/constants/Responsive';
import { font } from '@/constants/Theme';
import { BANNERS, HERO, ARTICLES, THUMBS } from '@/constants/DiscoverArt';
import {
  CURATED_IDS,
  FOOTNOTE,
  RAIL_IDS,
  MORE,
  getGroup,
  getTopic,
  type Group,
} from '@/constants/DiscoverContent';
import {
  ArrowDot,
  D,
  EdgeFade,
  SearchField,
  SectionHeader,
  openGroup,
  openTopic,
} from '@/components/discover/DiscoverBits';

export default function DiscoverScreen() {
  const insets = useSafeAreaInsets();
  const { sc, fs, contentWidth } = useScale();

  const heroW = Math.round(contentWidth * 0.54);
  const heroH = Math.round(heroW * 1.5);

  const curated = CURATED_IDS.map((id) => getGroup(id)).filter(Boolean) as Group[];
  const rail = RAIL_IDS.map((id) => getTopic(id)).filter(Boolean);

  return (
    <View style={styles.screen}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: insets.top, paddingBottom: insets.bottom + sc(90) }}
      >
        <Animated.View
          entering={FadeIn.duration(900)}
          style={{
            position: 'absolute',
            pointerEvents: 'none',
            top: insets.top + sc(4),
            right: -sc(10),
            width: heroW,
            height: heroH,
          }}
        >
          <Image source={HERO} style={StyleSheet.absoluteFill} contentFit="cover" />
          <EdgeFade from="left" style={{ top: 0, bottom: 0, left: 0, width: '34%' }} />
          <EdgeFade from="bottom" style={{ left: 0, right: 0, bottom: 0, height: '26%' }} />
        </Animated.View>

        <View style={{ paddingHorizontal: D.gutter, marginTop: sc(26) }}>
          <Text style={styles.eyebrow}>DISCOVERY</Text>
          <Text
            style={[
              styles.heading,
              { fontSize: fs(36), lineHeight: fs(42), marginTop: sc(10) },
            ]}
          >
            {'A little about\nbeing human.'}
          </Text>
          <Text
            style={[
              styles.sub,
              { fontSize: fs(15), lineHeight: fs(22), marginTop: sc(12), maxWidth: contentWidth * 0.74 },
            ]}
          >
            {'Things we feel, fear, experience, and don’t always know how to explain.'}
          </Text>
        </View>

        <View style={{ paddingHorizontal: D.gutter, marginTop: sc(30) }}>
          <SearchField
            placeholder="What would you like to understand?"
            onPress={() => router.push({ pathname: '/topics', params: { focus: '1' } } as any)}
          />
        </View>

        <View style={{ paddingHorizontal: D.gutter, marginTop: sc(30) }}>
          <SectionHeader title="Curated for you" action="See all" onAction={() => router.push('/topics' as any)} />
          <View style={{ marginTop: sc(14), gap: sc(12) }}>
            {curated.map((g, i) => (
              <Animated.View key={g.id} entering={FadeInDown.delay(140 + i * 70).duration(520)}>
                <Pressable
                  onPress={() => openGroup(g.id)}
                  style={({ pressed }) => [styles.curated, { height: sc(104) }, pressed && { opacity: 0.85 }]}
                >
                  <View style={styles.curatedArt}>
                    <Image source={BANNERS[g.banner!]} style={StyleSheet.absoluteFill} contentFit="cover" />
                    <EdgeFade
                      from="right"
                      color={D.card}
                      style={{ top: 0, bottom: 0, right: 0, width: '58%' }}
                    />
                  </View>
                  <View style={styles.curatedText}>
                    <Text style={[styles.curatedTitle, { fontSize: fs(19), lineHeight: fs(24) }]} numberOfLines={2}>
                      {g.title}
                    </Text>
                    <Text style={[styles.curatedBlurb, { fontSize: fs(12.5), lineHeight: fs(18) }]} numberOfLines={2}>
                      {g.blurb}
                    </Text>
                  </View>
                  <ArrowDot />
                </Pressable>
              </Animated.View>
            ))}
          </View>
        </View>

        <View style={{ marginTop: sc(34) }}>
          <View style={{ paddingHorizontal: D.gutter }}>
            <SectionHeader title="Explore topics" action="See all" onAction={() => router.push('/topics' as any)} />
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: D.gutter, gap: sc(12), paddingTop: sc(14) }}
          >
            {rail.map((t) => (
              <Pressable
                key={t!.id}
                onPress={() => openTopic(t!.id)}
                style={({ pressed }) => [
                  styles.railCard,
                  { width: sc(136), height: sc(124) },
                  pressed && { opacity: 0.88, transform: [{ scale: 0.98 }] },
                ]}
              >
                <Image source={ARTICLES[t!.id]} style={StyleSheet.absoluteFill} contentFit="cover" />
                <EdgeFade
                  from="bottom"
                  color="#0A0806"
                  style={{ left: 0, right: 0, bottom: 0, height: '60%' }}
                />
                <Text style={[styles.railTitle, { fontSize: fs(15) }]} numberOfLines={1}>
                  {t!.title}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        <View style={{ paddingHorizontal: D.gutter, marginTop: sc(34) }}>
          <SectionHeader title="More to explore" />
          <View style={{ marginTop: sc(8) }}>
            {MORE.map((m, i) => {
              const g = m.kind === 'group' ? getGroup(m.id) : undefined;
              const t = m.kind === 'topic' ? getTopic(m.id) : undefined;
              const title = g?.title ?? t?.title ?? '';
              const blurb = g?.blurb ?? t?.blurb ?? '';
              return (
                <Pressable
                  key={m.id}
                  onPress={() => (m.kind === 'group' ? openGroup(m.id) : openTopic(m.id))}
                  style={({ pressed }) => [
                    styles.moreRow,
                    i < MORE.length - 1 && styles.moreDivider,
                    pressed && { opacity: 0.7 },
                  ]}
                >
                  <Image source={THUMBS[m.thumb]} style={styles.moreThumb} contentFit="cover" />
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.moreTitle, { fontSize: fs(17) }]}>{title}</Text>
                    <Text style={[styles.moreBlurb, { fontSize: fs(13), lineHeight: fs(18) }]} numberOfLines={2}>
                      {blurb}
                    </Text>
                  </View>
                  <View style={styles.moreChevron}>
                    <ChevronRight size={16} color={D.body} strokeWidth={1.6} />
                  </View>
                </Pressable>
              );
            })}
          </View>

          <Text style={[styles.footnote, { fontSize: fs(12), lineHeight: fs(18) }]}>
            {FOOTNOTE}
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: D.bg,
  },
  topRow: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
  },
  eyebrow: {
    ...font('sans', '500'),
    fontSize: 12,
    letterSpacing: 1.6,
    color: D.muted,
  },
  heading: {
    ...font('serif', '400'),
    color: D.text,
    letterSpacing: -0.4,
  },
  sub: {
    ...font('sans', '400'),
    color: D.muted,
  },
  curated: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 22,
    overflow: 'hidden',
    backgroundColor: D.card,
    borderWidth: 1,
    borderColor: D.cardBorder,
    paddingRight: 14,
  },
  curatedArt: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: '42%',
  },
  curatedText: {
    flex: 1,
    marginLeft: '39%',
    paddingRight: 10,
    paddingVertical: 12,
  },
  curatedTitle: {
    ...font('serif', '400'),
    color: D.text,
  },
  curatedBlurb: {
    ...font('sans', '400'),
    color: D.muted,
    marginTop: 4,
  },
  railCard: {
    borderRadius: 22,
    backgroundColor: D.card,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    overflow: 'hidden',
    position: 'relative',
    justifyContent: 'flex-end',
  },
  railTitle: {
    ...font('serif', '400'),
    color: '#FAF5EE',
    paddingHorizontal: 12,
    paddingBottom: 12,
  },
  moreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 12,
  },
  moreDivider: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: D.hairline,
  },
  moreThumb: {
    width: 100,
    height: 68,
    borderRadius: 12,
    backgroundColor: D.card,
  },
  moreTitle: {
    ...font('serif', '400'),
    color: D.text,
  },
  moreBlurb: {
    ...font('sans', '400'),
    color: D.muted,
    marginTop: 2,
  },
  moreChevron: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderWidth: 1,
    borderColor: D.cardBorder,
  },
  footnote: {
    ...font('sans', '400'),
    color: D.muted,
    marginTop: 22,
  },
});
