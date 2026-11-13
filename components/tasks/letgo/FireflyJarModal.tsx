import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Pressable,
  Modal,
  Animated,
  Dimensions,
  Image
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChevronLeft, Sparkles, X, Heart } from 'lucide-react-native';

import { Palette } from '@/constants/Colors';
import { font } from '@/constants/Theme';
import { FireflyMemory } from '@/constants/TasksStore';
import { FireflyJarIllustrationSvg } from './LetGoIllustrations';

interface FireflyJarModalProps {
  visible: boolean;
  fireflies: FireflyMemory[];
  onClose: () => void;
  onReleaseAll: () => void;
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export function FireflyJarModal({
  visible,
  fireflies,
  onClose,
  onReleaseAll
}: FireflyJarModalProps) {
  const insets = useSafeAreaInsets();
  const [selectedFirefly, setSelectedFirefly] = useState<FireflyMemory | null>(null);
  const [isReleasing, setIsReleasing] = useState(false);
  const [releasedMessage, setReleasedMessage] = useState(false);

  const floatAnim1 = useRef(new Animated.Value(0)).current;
  const floatAnim2 = useRef(new Animated.Value(0)).current;
  const floatAnim3 = useRef(new Animated.Value(0)).current;
  const releaseY = useRef(new Animated.Value(0)).current;
  const releaseOpacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (!visible) {
      setSelectedFirefly(null);
      setIsReleasing(false);
      setReleasedMessage(false);
      releaseY.setValue(0);
      releaseOpacity.setValue(1);
      return;
    }

    const anim1 = Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim1, {
          toValue: 1,
          duration: 3200,
          useNativeDriver: true
        }),
        Animated.timing(floatAnim1, {
          toValue: 0,
          duration: 3200,
          useNativeDriver: true
        })
      ])
    );

    const anim2 = Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim2, {
          toValue: 1,
          duration: 2700,
          useNativeDriver: true
        }),
        Animated.timing(floatAnim2, {
          toValue: 0,
          duration: 2700,
          useNativeDriver: true
        })
      ])
    );

    const anim3 = Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim3, {
          toValue: 1,
          duration: 3600,
          useNativeDriver: true
        }),
        Animated.timing(floatAnim3, {
          toValue: 0,
          duration: 3600,
          useNativeDriver: true
        })
      ])
    );

    anim1.start();
    anim2.start();
    anim3.start();

    return () => {
      anim1.stop();
      anim2.stop();
      anim3.stop();
    };
  }, [visible]);

  const handleRelease = () => {
    if (fireflies.length === 0 || isReleasing) return;
    setIsReleasing(true);

    Animated.parallel([
      Animated.timing(releaseY, {
        toValue: -260,
        duration: 1800,
        useNativeDriver: true
      }),
      Animated.timing(releaseOpacity, {
        toValue: 0,
        duration: 1800,
        useNativeDriver: true
      })
    ]).start(() => {
      onReleaseAll();
      setIsReleasing(false);
      setReleasedMessage(true);
      setSelectedFirefly(null);
    });
  };

  const unreleasedCount = fireflies.filter((f) => !f.released).length;

  const f1TranslateY = floatAnim1.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -10]
  });
  const f2TranslateY = floatAnim2.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 12]
  });
  const f3TranslateY = floatAnim3.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -8]
  });

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent={false}
      onRequestClose={onClose}
    >
      <View style={styles.root}>
        <View pointerEvents="none" style={styles.backgroundWrapper}>
          <Image
            source={require('@/assets/illustration/letgobackground.png')}
            style={styles.backgroundImage}
            resizeMode="stretch"
          />
        </View>

        <View style={[styles.contentContainer, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
          <View style={styles.navBar}>
          <Pressable
            style={styles.backButton}
            onPress={onClose}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            accessibilityLabel="Back"
          >
            <ChevronLeft size={22} color={Palette.obsidianText} />
          </Pressable>
          <View style={styles.navTitleCenter}>
            <Text style={styles.navTitle}>Firefly Jar</Text>
            <Text style={styles.navSubtitle}>Memories of moments you chose peace.</Text>
          </View>
          <View style={styles.navPlaceholder} />
        </View>

        <View style={styles.stageArea}>
          <View style={styles.jarCenterWrapper}>
            <FireflyJarIllustrationSvg width={270} height={290} />

            <Animated.View
              style={[
                styles.firefliesLayer,
                {
                  transform: [{ translateY: releaseY }],
                  opacity: releaseOpacity
                }
              ]}
              pointerEvents="box-none"
            >
              {fireflies.map((firefly, index) => {
                const offsets = [
                  { top: 120, left: 105, anim: f1TranslateY },
                  { top: 155, left: 135, anim: f2TranslateY },
                  { top: 180, left: 115, anim: f3TranslateY },
                  { top: 135, left: 145, anim: f1TranslateY }
                ];
                const pos = offsets[index % offsets.length];
                const isSelected = selectedFirefly?.id === firefly.id;

                return (
                  <Animated.View
                    key={firefly.id}
                    style={[
                      styles.floatingFireflyItem,
                      {
                        top: pos.top,
                        left: pos.left,
                        transform: [{ translateY: pos.anim }]
                      }
                    ]}
                  >
                    <Pressable
                      style={[
                        styles.fireflyTouchTarget,
                        isSelected && styles.fireflyTouchTargetSelected
                      ]}
                      onPress={() => setSelectedFirefly(firefly)}
                      accessibilityLabel={firefly.title}
                    >
                      <View style={styles.fireflyHaloGlow} />
                      <View style={styles.fireflyCoreGlow} />
                    </Pressable>
                  </Animated.View>
                );
              })}
            </Animated.View>
          </View>

          {Boolean(selectedFirefly) ? (
            <View style={styles.memoryCard}>
              <View style={styles.memoryCardTop}>
                <Text style={styles.memoryCardTitle}>{selectedFirefly?.title}</Text>
                <Pressable
                  onPress={() => setSelectedFirefly(null)}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <X size={16} color={Palette.obsidianTextMuted} />
                </Pressable>
              </View>
              <Text style={styles.memoryCardDate}>Earned on {selectedFirefly?.earnedDate}</Text>
              <Text style={styles.memoryCardBody}>"{selectedFirefly?.message}"</Text>
            </View>
          ) : (
            <View style={styles.hintCard}>
              <Sparkles size={16} color={Palette.warmApricot} />
              <Text style={styles.hintCardText}>
                {releasedMessage
                  ? 'Your fireflies now light up the garden.'
                  : fireflies.length > 0
                  ? 'Tap a firefly to see its memory'
                  : 'Reach milestones to gather glowing memories in your jar.'}
              </Text>
            </View>
          )}
        </View>

        <View style={styles.footerAction}>
          <Pressable
            style={[
              styles.primaryCtaBtn,
              (unreleasedCount === 0 || isReleasing) && styles.primaryCtaBtnDisabled
            ]}
            onPress={handleRelease}
            disabled={unreleasedCount === 0 || isReleasing}
            accessibilityLabel="Release to Garden"
          >
            <Text style={styles.primaryCtaBtnText}>
              {unreleasedCount === 0
                ? 'All Fireflies in Garden'
                : 'Release to Garden →'}
            </Text>
          </Pressable>
        </View>
      </View>
    </View>
  </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Palette.obsidianBg
  },
  backgroundWrapper: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    overflow: 'hidden'
  },
  backgroundImage: {
    width: '100%',
    height: '100%'
  },
  contentContainer: {
    flex: 1,
    justifyContent: 'space-between',
    backgroundColor: 'transparent'
  },
  navBar: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'flex-start'
  },
  navTitleCenter: {
    alignItems: 'center'
  },
  navTitle: {
    ...font('serif', '500'),
    fontSize: 17,
    color: Palette.obsidianText
  },
  navSubtitle: {
    ...font('sans', '400'),
    fontSize: 11.5,
    color: Palette.obsidianTextMuted,
    marginTop: 2
  },
  navPlaceholder: {
    width: 40
  },
  stageArea: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24
  },
  jarCenterWrapper: {
    width: 270,
    height: 290,
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center'
  },
  firefliesLayer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0
  },
  floatingFireflyItem: {
    position: 'absolute'
  },
  fireflyTouchTarget: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center'
  },
  fireflyTouchTargetSelected: {
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.4)',
    borderRadius: 16
  },
  fireflyHaloGlow: {
    position: 'absolute',
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#FFE57F',
    opacity: 0.35
  },
  fireflyCoreGlow: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FFF9C4',
    shadowColor: '#FFE57F',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 8
  },
  hintCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.obsidianSurface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 10,
    marginTop: 20,
    maxWidth: SCREEN_WIDTH - 48
  },
  hintCardText: {
    ...font('sans', '400'),
    fontSize: 13,
    color: Palette.obsidianTextMuted
  },
  memoryCard: {
    backgroundColor: Palette.obsidianSurface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.3)',
    padding: 16,
    marginTop: 18,
    width: '100%',
    maxWidth: SCREEN_WIDTH - 48
  },
  memoryCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  memoryCardTitle: {
    ...font('serif', '500'),
    fontSize: 15,
    color: Palette.obsidianText
  },
  memoryCardDate: {
    ...font('sans', '400'),
    fontSize: 11.5,
    color: Palette.obsidianTextMuted,
    marginTop: 3,
    marginBottom: 8
  },
  memoryCardBody: {
    ...font('serif', '400'),
    fontSize: 13,
    color: Palette.obsidianText,
    lineHeight: 18,
    fontStyle: 'italic'
  },
  footerAction: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 20,
    backgroundColor: 'transparent'
  },
  primaryCtaBtn: {
    height: 52,
    borderRadius: 26,
    backgroundColor: Palette.ctaBg,
    justifyContent: 'center',
    alignItems: 'center'
  },
  primaryCtaBtnDisabled: {
    opacity: 0.4
  },
  primaryCtaBtnText: {
    ...font('sans', '600'),
    fontSize: 15,
    color: Palette.ctaText
  }
});

