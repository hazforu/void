import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';

import { useScale } from '@/constants/Responsive';
import { font } from '@/constants/Theme';
import { ARTICLES, SPRITES } from '@/constants/DiscoverArt';
import {
  FOOTNOTE,
  HEAVY_NOTE,
  getTopic,
  groupsOf,
  relatedTo,
  tagOf,
} from '@/constants/DiscoverContent';
import { BackButton, D, EdgeFade, Glow, TopicRow } from '@/components/discover/DiscoverBits';

const TAG_SPRITE = {
  mind: 'butterfly',
  people: 'ivy',
  self: 'pressedFlower',
  heavier: 'dandelion',
  phobias: 'fern',
  sleep: 'aster',
  trauma: 'ivy',
  habits: 'dandelion',
  daily: 'aster',
} as const;

export default function TopicScreen() {
  const insets = useSafeAreaInsets();
  const { sc, fs, contentWidth } = useScale();
  const { id } = useLocalSearchParams<{ id: string }>();
  const topic = getTopic(id);

  if (!topic) {
    return (
      <View style={[styles.screen, { paddingTop: insets.top + 6, paddingHorizontal: sc(14) }]}>
        <BackButton />
        <View style={styles.missing}>
          <Text style={styles.missingTitle}>This page isn’t here</Text>
          <Text style={styles.missingText}>It may have moved. Head back and try another topic.</Text>
        </View>
      </View>
    );
  }

  const group = groupsOf(topic.id)[0];
  const sprite = SPRITES[TAG_SPRITE[(group?.id ?? 'daily') as keyof typeof TAG_SPRITE]];
  const related = relatedTo(topic.id, 3);
  const stageH = sc(318);

  return (
    <View style={styles.screen}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + sc(44) }}
      >
        <View style={{ height: stageH + insets.top }}>
          <Glow />
          <Animated.View
            entering={FadeIn.duration(800)}
            style={{
              position: 'absolute',
              top: insets.top + sc(14),
              left: D.gutter,
              right: D.gutter,
              height: stageH - sc(36),
              borderRadius: 22,
              overflow: 'hidden',
              backgroundColor: D.card,
              borderWidth: 1,
              borderColor: D.cardBorder,
            }}
          >
            <Image
              source={ARTICLES[topic.id]}
              style={StyleSheet.absoluteFill}
              contentFit="cover"
            />
            <EdgeFade from="bottom" color={D.bg} style={{ left: 0, right: 0, bottom: 0, height: sc(48) }} />
          </Animated.View>
          <Image
            source={sprite}
            contentFit="contain"
            style={{
              position: 'absolute',
              left: D.gutter - 6,
              bottom: sc(12),
              width: sc(48),
              height: sc(70),
              opacity: 0.9,
              transform: [{ rotate: '-8deg' }],
            }}
          />
        </View>

        <Animated.View entering={FadeInDown.delay(120).duration(520)} style={styles.block}>
          <Text style={styles.eyebrow}>{tagOf(topic.id).toUpperCase()}</Text>
          <Text style={[styles.title, { fontSize: fs(34), lineHeight: fs(40) }]}>{topic.title}</Text>
          <Text style={[styles.lede, { fontSize: fs(17), lineHeight: fs(26) }]}>{topic.lede}</Text>
        </Animated.View>

        <View style={styles.block}>
          <View style={styles.rule} />

          <Text style={styles.h2}>What it is</Text>
          <Text style={[styles.body, { fontSize: fs(15.5), lineHeight: fs(25) }]}>{topic.what}</Text>

          <Text style={[styles.h2, { marginTop: sc(34) }]}>How it can feel</Text>
          <View style={{ marginTop: 6 }}>
            {topic.feels.map((line, i) => (
              <View key={i} style={[styles.feelRow, i < topic.feels.length - 1 && styles.feelDivider]}>
                <View style={[styles.dot, { marginTop: Math.round((fs(23) - 5) / 2) }]} />
                <Text style={[styles.feelText, { fontSize: fs(15.5), lineHeight: fs(23) }]}>{line}</Text>
              </View>
            ))}
          </View>

          <Text style={[styles.h2, { marginTop: sc(34) }]}>What can help</Text>
          <View style={{ marginTop: 10, gap: 16 }}>
            {topic.helps.map((line, i) => (
              <View key={i} style={styles.helpRow}>
                <Text style={[styles.helpNum, { lineHeight: fs(24) }]}>{i + 1}</Text>
                <Text style={[styles.helpText, { fontSize: fs(15.5), lineHeight: fs(24) }]}>{line}</Text>
              </View>
            ))}
          </View>

          {topic.heavy ? (
            <View style={styles.note}>
              <Text style={styles.noteText}>{HEAVY_NOTE}</Text>
            </View>
          ) : null}

          <Text style={styles.foot}>{FOOTNOTE}</Text>
        </View>

        {related.length > 0 ? (
          <View style={[styles.block, { marginTop: sc(30) }]}>
            <Text style={styles.h2}>Keep reading</Text>
            <View style={{ marginTop: 6 }}>
              {related.map((t, i) => (
                <TopicRow key={t.id} topic={t} last={i === related.length - 1} />
              ))}
            </View>
          </View>
        ) : null}
      </ScrollView>

      <View style={[styles.backWrap, { top: insets.top + 6 }]}>
        <BackButton filled />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: D.bg,
  },
  backWrap: {
    position: 'absolute',
    left: 14,
    zIndex: 10,
  },
  block: {
    paddingHorizontal: D.gutter,
  },
  eyebrow: {
    ...font('sans', '500'),
    fontSize: 12,
    letterSpacing: 1.6,
    color: D.muted,
  },
  title: {
    ...font('serif', '400'),
    color: D.text,
    letterSpacing: -0.4,
    marginTop: 8,
  },
  lede: {
    ...font('serif', '400', true),
    color: '#CDBFB1',
    marginTop: 10,
  },
  rule: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: D.hairline,
    marginTop: 26,
    marginBottom: 26,
  },
  h2: {
    ...font('serif', '400'),
    fontSize: 21,
    color: D.text,
  },
  body: {
    ...font('sans', '400'),
    color: D.body,
    marginTop: 10,
  },
  feelRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
    paddingVertical: 11,
  },
  feelDivider: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: D.hairline,
  },
  feelText: {
    ...font('sans', '400'),
    color: D.body,
    flex: 1,
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: D.accent,
    opacity: 0.75,
  },
  helpRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
  },
  helpNum: {
    ...font('serif', '400'),
    fontSize: 20,
    width: 18,
    color: D.accent,
  },
  helpText: {
    ...font('sans', '400'),
    color: D.body,
    flex: 1,
  },
  note: {
    marginTop: 30,
    padding: 16,
    borderRadius: 16,
    backgroundColor: D.card,
    borderWidth: 1,
    borderColor: D.cardBorder,
  },
  noteText: {
    ...font('sans', '400'),
    fontSize: 14,
    lineHeight: 21,
    color: D.muted,
  },
  foot: {
    ...font('sans', '400'),
    fontSize: 12.5,
    lineHeight: 19,
    color: D.subtle,
    marginTop: 26,
  },
  missing: {
    marginTop: 80,
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  missingTitle: {
    ...font('serif', '400'),
    fontSize: 22,
    color: D.text,
  },
  missingText: {
    ...font('sans', '400'),
    fontSize: 14,
    color: D.muted,
    marginTop: 8,
    textAlign: 'center',
  },
});
