import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn } from 'react-native-reanimated';

import { useScale } from '@/constants/Responsive';
import { font } from '@/constants/Theme';
import { BANNERS, SPRITES, THUMBS } from '@/constants/DiscoverArt';
import {
  allTopics,
  getGroup,
  searchTopics,
  topicsOf,
} from '@/constants/DiscoverContent';
import {
  BackButton,
  D,
  EdgeFade,
  SearchField,
  SectionHeader,
  TopicRow,
} from '@/components/discover/DiscoverBits';

export default function ExploreTopicsScreen() {
  const insets = useSafeAreaInsets();
  const { sc, fs } = useScale();
  const params = useLocalSearchParams<{ group?: string; focus?: string }>();

  const [query, setQuery] = useState('');
  const searching = query.trim().length > 0;

  const showAll = params.group === 'all';
  const group = showAll ? undefined : getGroup(params.group);

  const results = useMemo(() => searchTopics(query), [query]);
  const everything = useMemo(() => allTopics(), []);

  return (
    <View style={styles.screen}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingTop: insets.top, paddingBottom: insets.bottom + sc(40) }}
      >
        <View style={[styles.header, { paddingHorizontal: sc(14) }]}>
          <BackButton />
          <View style={styles.headerTitleWrap}>
            <Text style={[styles.headerTitle, { fontSize: fs(22) }]}>Explore Topics</Text>
          </View>
        </View>

        <View style={{ paddingHorizontal: D.gutter, marginTop: sc(14) }}>
          <SearchField
            placeholder="Search topics..."
            value={query}
            onChangeText={setQuery}
            autoFocus={params.focus === '1'}
          />
        </View>

        {searching ? (
          <View style={{ paddingHorizontal: D.gutter, marginTop: sc(22) }}>
            {results.length > 0 ? (
              results.map((t, i) => <TopicRow key={t.id} topic={t} last={i === results.length - 1} />)
            ) : (
              <View style={styles.empty}>
                <Image source={SPRITES.fern} style={{ width: sc(70), height: sc(100) }} contentFit="contain" />
                <Text style={styles.emptyTitle}>Nothing by that name yet</Text>
                <Text style={styles.emptyText}>Try a feeling instead, like “worry” or “tired”.</Text>
              </View>
            )}
          </View>
        ) : group ? (
          <View style={{ paddingHorizontal: D.gutter, marginTop: sc(22) }}>
            {group.banner || group.thumb ? (
              <Animated.View entering={FadeIn.duration(600)} style={[styles.banner, { height: sc(176) }]}>
                <Image
                  source={group.banner ? BANNERS[group.banner] : THUMBS[group.thumb!]}
                  style={StyleSheet.absoluteFill}
                  contentFit="cover"
                />
                <EdgeFade from="bottom" style={{ left: 0, right: 0, bottom: 0, height: '78%' }} />
                <View style={styles.bannerText}>
                  <Text style={[styles.bannerTitle, { fontSize: fs(25), lineHeight: fs(30) }]}>{group.title}</Text>
                  <Text style={styles.bannerBlurb}>{group.blurb}</Text>
                </View>
              </Animated.View>
            ) : (
              <View>
                <Text style={[styles.bannerTitle, { fontSize: fs(26), lineHeight: fs(32) }]}>
                  {group.title}
                </Text>
                <Text style={[styles.bannerBlurb, { marginTop: 4 }]}>
                  {group.blurb}
                </Text>
              </View>
            )}
            <View style={{ marginTop: sc(14) }}>
              {topicsOf(group).map((t, i, arr) => (
                <TopicRow key={t.id} topic={t} last={i === arr.length - 1} />
              ))}
            </View>
          </View>
        ) : (
          <View style={{ paddingHorizontal: D.gutter, marginTop: sc(22) }}>
            <SectionHeader title="A–Z" size={20} />
            <View style={{ marginTop: sc(10) }}>
              {everything.map((t, i, arr) => (
                <TopicRow key={t.id} topic={t} last={i === arr.length - 1} />
              ))}
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: D.bg,
  },
  header: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerTitleWrap: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    pointerEvents: 'none',
  },
  headerTitle: {
    ...font('serif', '400'),
    color: D.text,
  },
  banner: {
    borderRadius: 22,
    overflow: 'hidden',
    backgroundColor: D.card,
    borderWidth: 1,
    borderColor: D.cardBorder,
  },
  bannerText: {
    position: 'absolute',
    left: 18,
    right: 18,
    bottom: 16,
  },
  bannerTitle: {
    ...font('serif', '400'),
    color: D.text,
    letterSpacing: -0.2,
  },
  bannerBlurb: {
    ...font('sans', '400'),
    fontSize: 13.5,
    color: D.muted,
    marginTop: 4,
  },
  empty: {
    alignItems: 'center',
    paddingTop: 36,
  },
  emptyTitle: {
    ...font('serif', '400'),
    fontSize: 19,
    color: D.text,
    marginTop: 10,
  },
  emptyText: {
    ...font('sans', '400'),
    fontSize: 14,
    color: D.muted,
    marginTop: 6,
    textAlign: 'center',
  },
});
