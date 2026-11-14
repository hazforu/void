import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Pressable,
  Modal,
  Animated,
  Dimensions,
  Image,
  AccessibilityInfo
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChevronLeft, Sparkles, X } from 'lucide-react-native';

import { Palette } from '@/constants/Colors';
import { font } from '@/constants/Theme';
import { FireflyMemory } from '@/constants/TasksStore';
import {
  FireflySvg,
  FireflyGlowSvg,
  GoldSparklesSvg,
  GoldParticlesSvg,
  JarAmbientHaloSvg
} from './FireflyAssets';

interface FireflyJarModalProps {
  visible: boolean;
  fireflies: FireflyMemory[];
  onClose: () => void;
  onReleaseAll: () => void;
  newFireflyId?: string;
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const JAR_WIDTH = 260;
const JAR_HEIGHT = 390;

const INNER_LEFT = 44;
const INNER_TOP = 112;
const INNER_WIDTH = 172;
const INNER_HEIGHT = 220;

const INSIDE_SLOTS = [
  { x: 86, y: 110 },
  { x: 52, y: 75 },
  { x: 120, y: 145 },
  { x: 122, y: 70 },
  { x: 50, y: 150 },
  { x: 86, y: 55 },
  { x: 86, y: 165 },
  { x: 54, y: 112 },
  { x: 118, y: 108 }
];

const OUTSIDE_SLOTS = [
  { left: -14, top: 40, driftRange: 8, dur: 4600 },
  { left: 248, top: 85, driftRange: 10, dur: 5200 },
  { left: 8, top: 310, driftRange: 7, dur: 4300 }
];

function AmbientOutsideFirefly({ slotIndex }: { slotIndex: number }) {
  const slot = OUTSIDE_SLOTS[slotIndex % OUTSIDE_SLOTS.length];
  const driftX = useRef(new Animated.Value(0)).current;
  const driftY = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animX = Animated.loop(
      Animated.sequence([
        Animated.timing(driftX, {
          toValue: slot.driftRange,
          duration: slot.dur,
          useNativeDriver: true
        }),
        Animated.timing(driftX, {
          toValue: -slot.driftRange,
          duration: slot.dur,
          useNativeDriver: true
        })
      ])
    );

    const animY = Animated.loop(
      Animated.sequence([
        Animated.timing(driftY, {
          toValue: -slot.driftRange * 0.9,
          duration: slot.dur * 0.85,
          useNativeDriver: true
        }),
        Animated.timing(driftY, {
          toValue: slot.driftRange * 0.9,
          duration: slot.dur * 0.85,
          useNativeDriver: true
        })
      ])
    );

    const animPulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 2400 + slotIndex * 400,
          useNativeDriver: true
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 2400 + slotIndex * 400,
          useNativeDriver: true
        })
      ])
    );

    animX.start();
    animY.start();
    animPulse.start();

    return () => {
      animX.stop();
      animY.stop();
      animPulse.stop();
    };
  }, [slotIndex]);

  const glowOpacity = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.45, 0.85]
  });

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.outsideFireflyWrap,
        {
          left: slot.left,
          top: slot.top,
          transform: [{ translateX: driftX }, { translateY: driftY }]
        }
      ]}
    >
      <Animated.View style={[styles.fireflyGlowWrap, { opacity: glowOpacity }]}>
        <FireflyGlowSvg size={38} idPrefix={`out_glow_${slotIndex}`} />
      </Animated.View>
      <FireflySvg size={24} idPrefix={`out_ff_${slotIndex}`} />
    </Animated.View>
  );
}

function CollectedFireflyItem({
  firefly,
  index,
  isSelected,
  onSelect,
  releaseY,
  releaseOpacity,
  isReducedMotion
}: {
  firefly: FireflyMemory;
  index: number;
  isSelected: boolean;
  onSelect: (firefly: FireflyMemory) => void;
  releaseY: Animated.Value;
  releaseOpacity: Animated.Value;
  isReducedMotion: boolean;
}) {
  const slot = INSIDE_SLOTS[index % INSIDE_SLOTS.length];
  const driftX = useRef(new Animated.Value(0)).current;
  const driftY = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(0)).current;
  const flutter = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (isReducedMotion) return;

    const durX = 3400 + ((index * 680) % 2000);
    const durY = 3100 + ((index * 890) % 2200);
    const durPulse = 1900 + ((index * 520) % 1300);
    const durFlutter = 220 + ((index * 24) % 60);

    const animX = Animated.loop(
      Animated.sequence([
        Animated.timing(driftX, {
          toValue: 9,
          duration: durX,
          useNativeDriver: true
        }),
        Animated.timing(driftX, {
          toValue: -9,
          duration: durX,
          useNativeDriver: true
        })
      ])
    );

    const animY = Animated.loop(
      Animated.sequence([
        Animated.timing(driftY, {
          toValue: -11,
          duration: durY,
          useNativeDriver: true
        }),
        Animated.timing(driftY, {
          toValue: 11,
          duration: durY,
          useNativeDriver: true
        })
      ])
    );

    const animPulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: durPulse,
          useNativeDriver: true
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: durPulse,
          useNativeDriver: true
        })
      ])
    );

    const animFlutter = Animated.loop(
      Animated.sequence([
        Animated.timing(flutter, {
          toValue: 1,
          duration: durFlutter,
          useNativeDriver: true
        }),
        Animated.timing(flutter, {
          toValue: 0,
          duration: durFlutter,
          useNativeDriver: true
        })
      ])
    );

    animX.start();
    animY.start();
    animPulse.start();
    animFlutter.start();

    return () => {
      animX.stop();
      animY.stop();
      animPulse.stop();
      animFlutter.stop();
    };
  }, [index, isReducedMotion]);

  const glowScale = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.86, 1.18]
  });

  const glowOpacity = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.55, 0.95]
  });

  const wingRotate = flutter.interpolate({
    inputRange: [0, 1],
    outputRange: ['-5deg', '5deg']
  });

  const baseScale = 0.94 + ((index * 7) % 15) * 0.01;

  return (
    <Animated.View
      style={[
        styles.insideFireflyAnchor,
        {
          left: slot.x - 17,
          top: slot.y - 17,
          transform: [
            { translateX: driftX },
            { translateY: Animated.add(driftY, releaseY) },
            { scale: baseScale }
          ],
          opacity: releaseOpacity
        }
      ]}
    >
      <Pressable
        onPress={() => onSelect(firefly)}
        hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
        style={[
          styles.fireflyTouchWrap,
          isSelected && styles.fireflyTouchWrapSelected
        ]}
        accessibilityLabel={firefly.title}
        accessibilityRole="button"
      >
        <Animated.View
          style={[
            styles.fireflyGlowWrap,
            {
              transform: [{ scale: glowScale }],
              opacity: glowOpacity
            }
          ]}
          pointerEvents="none"
        >
          <FireflyGlowSvg size={44} idPrefix={`in_glow_${index}`} />
        </Animated.View>

        <Animated.View style={{ transform: [{ rotate: wingRotate }] }}>
          <FireflySvg size={28} idPrefix={`in_ff_${index}`} />
        </Animated.View>
      </Pressable>
    </Animated.View>
  );
}

export function FireflyJarModal({
  visible,
  fireflies,
  onClose,
  onReleaseAll,
  newFireflyId
}: FireflyJarModalProps) {
  const insets = useSafeAreaInsets();
  const [selectedFirefly, setSelectedFirefly] = useState<FireflyMemory | null>(null);
  const [isReleasing, setIsReleasing] = useState(false);
  const [releasedMessage, setReleasedMessage] = useState(false);
  const [isReducedMotion, setIsReducedMotion] = useState(false);

  const releaseY = useRef(new Animated.Value(0)).current;
  const releaseOpacity = useRef(new Animated.Value(1)).current;
  const jarShake = useRef(new Animated.Value(0)).current;
  const jarBloom = useRef(new Animated.Value(0)).current;
  const decorPulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setIsReducedMotion);
    const sub = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      setIsReducedMotion
    );
    return () => {
      sub?.remove();
    };
  }, []);

  useEffect(() => {
    if (!visible) {
      setSelectedFirefly(null);
      setIsReleasing(false);
      setReleasedMessage(false);
      releaseY.setValue(0);
      releaseOpacity.setValue(1);
      jarShake.setValue(0);
      jarBloom.setValue(0);
      return;
    }

    const decorAnim = Animated.loop(
      Animated.sequence([
        Animated.timing(decorPulse, {
          toValue: 1,
          duration: 3200,
          useNativeDriver: true
        }),
        Animated.timing(decorPulse, {
          toValue: 0,
          duration: 3200,
          useNativeDriver: true
        })
      ])
    );
    decorAnim.start();

    if (newFireflyId) {
      Animated.sequence([
        Animated.parallel([
          Animated.sequence([
            Animated.timing(jarShake, { toValue: -3, duration: 60, useNativeDriver: true }),
            Animated.timing(jarShake, { toValue: 3, duration: 60, useNativeDriver: true }),
            Animated.timing(jarShake, { toValue: -2, duration: 60, useNativeDriver: true }),
            Animated.timing(jarShake, { toValue: 2, duration: 60, useNativeDriver: true }),
            Animated.timing(jarShake, { toValue: 0, duration: 60, useNativeDriver: true })
          ]),
          Animated.sequence([
            Animated.timing(jarBloom, { toValue: 1, duration: 250, useNativeDriver: true }),
            Animated.timing(jarBloom, { toValue: 0, duration: 500, useNativeDriver: true })
          ])
        ])
      ]).start();
    }

    return () => {
      decorAnim.stop();
    };
  }, [visible, newFireflyId]);

  const handleRelease = () => {
    if (fireflies.length === 0 || isReleasing) return;
    setIsReleasing(true);

    Animated.parallel([
      Animated.timing(releaseY, {
        toValue: -340,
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

  const sparklesOpacity = decorPulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.35, 0.8]
  });

  const particlesOpacity = decorPulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.25, 0.7]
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

        <View
          style={[
            styles.contentContainer,
            { paddingTop: insets.top, paddingBottom: insets.bottom }
          ]}
        >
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
              <View style={styles.ambientHaloLayer} pointerEvents="none">
                <JarAmbientHaloSvg size={340} />
              </View>

              <View style={styles.outsideDecorLayer} pointerEvents="none">
                <AmbientOutsideFirefly slotIndex={0} />
                <AmbientOutsideFirefly slotIndex={1} />
                <AmbientOutsideFirefly slotIndex={2} />

                <Animated.View
                  style={[styles.sparklesPos, { opacity: sparklesOpacity }]}
                >
                  <GoldSparklesSvg width={140} height={140} />
                </Animated.View>

                <Animated.View
                  style={[styles.particlesPos, { opacity: particlesOpacity }]}
                >
                  <GoldParticlesSvg width={160} height={160} />
                </Animated.View>
              </View>

              <Animated.View
                style={[
                  styles.jarImageWrap,
                  { transform: [{ translateX: jarShake }] }
                ]}
                pointerEvents="none"
              >
                <Image
                  source={require('@/assets/illustration/empty_jar.png')}
                  style={styles.jarImage}
                  resizeMode="contain"
                />
                <Animated.View
                  style={[styles.bloomOverlay, { opacity: jarBloom }]}
                  pointerEvents="none"
                />
              </Animated.View>

              <View style={styles.innerGlassArea} pointerEvents="box-none">
                {fireflies.map((firefly, index) => (
                  <CollectedFireflyItem
                    key={firefly.id}
                    firefly={firefly}
                    index={index}
                    isSelected={selectedFirefly?.id === firefly.id}
                    onSelect={setSelectedFirefly}
                    releaseY={releaseY}
                    releaseOpacity={releaseOpacity}
                    isReducedMotion={isReducedMotion}
                  />
                ))}
              </View>
            </View>

            {Boolean(selectedFirefly) ? (
              <View style={styles.memoryCard}>
                <View style={styles.memoryCardTop}>
                  <Text style={styles.memoryCardTitle}>{selectedFirefly?.title}</Text>
                  <Pressable
                    onPress={() => setSelectedFirefly(null)}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    accessibilityLabel="Close memory details"
                  >
                    <X size={16} color={Palette.obsidianTextMuted} />
                  </Pressable>
                </View>
                <Text style={styles.memoryCardDate}>
                  Earned on {selectedFirefly?.earnedDate}
                </Text>
                <Text style={styles.memoryCardBody}>"{selectedFirefly?.message}"</Text>
              </View>
            ) : (
              <View style={styles.hintCard}>
                <Sparkles size={16} color={Palette.warmApricot} />
                <Text style={styles.hintCardText}>
                  {releasedMessage
                    ? 'Your fireflies now light up the garden.'
                    : fireflies.length > 0
                    ? 'Tap a firefly inside the jar to revisit its memory.'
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
    backgroundColor: '#0B0908'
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
    paddingHorizontal: 20
  },
  jarCenterWrapper: {
    width: JAR_WIDTH,
    height: JAR_HEIGHT,
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center'
  },
  ambientHaloLayer: {
    position: 'absolute',
    width: 340,
    height: 340,
    top: 30,
    left: -40,
    alignItems: 'center',
    justifyContent: 'center'
  },
  outsideDecorLayer: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0
  },
  outsideFireflyWrap: {
    position: 'absolute',
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center'
  },
  sparklesPos: {
    position: 'absolute',
    top: 15,
    right: -30
  },
  particlesPos: {
    position: 'absolute',
    bottom: 40,
    left: -40
  },
  jarImageWrap: {
    width: JAR_WIDTH,
    height: JAR_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center'
  },
  jarImage: {
    width: JAR_WIDTH,
    height: JAR_HEIGHT
  },
  bloomOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    backgroundColor: 'rgba(246, 201, 142, 0.22)',
    borderRadius: 40
  },
  innerGlassArea: {
    position: 'absolute',
    left: INNER_LEFT,
    top: INNER_TOP,
    width: INNER_WIDTH,
    height: INNER_HEIGHT,
    borderRadius: 36,
    overflow: 'hidden'
  },
  insideFireflyAnchor: {
    position: 'absolute',
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center'
  },
  fireflyTouchWrap: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 17
  },
  fireflyTouchWrapSelected: {
    borderWidth: 1.5,
    borderColor: 'rgba(255, 230, 130, 0.85)',
    backgroundColor: 'rgba(246, 201, 142, 0.16)'
  },
  fireflyGlowWrap: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center'
  },
  hintCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(26, 20, 16, 0.72)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 10,
    marginTop: 18,
    maxWidth: SCREEN_WIDTH - 48
  },
  hintCardText: {
    ...font('sans', '400'),
    fontSize: 13,
    color: Palette.obsidianTextMuted,
    lineHeight: 18
  },
  memoryCard: {
    backgroundColor: 'rgba(26, 20, 16, 0.85)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.35)',
    padding: 16,
    marginTop: 14,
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
