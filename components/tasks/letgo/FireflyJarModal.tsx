import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Pressable,
  Modal,
  Animated,
  Dimensions,
  Image,
  AccessibilityInfo,
  Easing,
  Platform,
  ScrollView
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChevronLeft, Sparkles, X } from 'lucide-react-native';

import { Palette } from '@/constants/Colors';
import { font } from '@/constants/Theme';
import { FireflyMemory } from '@/constants/TasksStore';
import {
  FireflyWingsSvg,
  FireflyBodySvg,
  FireflyGlowSvg,
  GoldParticleSvg,
  GoldSparkleSvg,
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

const CORK_WIDTH = 108;
const CORK_HEIGHT = 36;
const CORK_LEFT = 76;
const CORK_TOP = 17;

const USE_NATIVE_DRIVER = Platform.OS !== 'web';

const NECK_OPENING_X = 86;
const NECK_OPENING_Y = -76;

const INSIDE_SLOTS = [
  { x: 86, y: 110, rx: 8, ry: 10, dur: 4200 },
  { x: 52, y: 75, rx: 7, ry: 9, dur: 3800 },
  { x: 120, y: 145, rx: 9, ry: 11, dur: 4600 },
  { x: 122, y: 70, rx: 8, ry: 9, dur: 4100 },
  { x: 50, y: 150, rx: 7, ry: 10, dur: 4400 },
  { x: 86, y: 55, rx: 8, ry: 8, dur: 3700 },
  { x: 86, y: 165, rx: 9, ry: 11, dur: 4800 },
  { x: 54, y: 112, rx: 7, ry: 9, dur: 4000 },
  { x: 118, y: 108, rx: 8, ry: 10, dur: 4300 }
];

const OUTSIDE_SLOTS = [
  { left: -14, top: 40, rx: 7, ry: 9, dur: 4600 },
  { left: 248, top: 85, rx: 8, ry: 10, dur: 5200 },
  { left: 8, top: 310, rx: 6, ry: 8, dur: 4300 }
];

const AMBIENT_PARTICLE_SLOTS = [
  { left: -22, top: 65, size: 18, dur: 3400, driftRange: 4 },
  { left: 252, top: 115, size: 22, dur: 4100, driftRange: 5 },
  { left: 12, top: 215, size: 16, dur: 3100, driftRange: 3 },
  { left: 240, top: 265, size: 20, dur: 3800, driftRange: 4 },
  { left: -10, top: 328, size: 18, dur: 4500, driftRange: 5 }
];

const AMBIENT_SPARKLE_SLOTS = [
  { left: 232, top: 48, size: 15, dur: 3600 },
  { left: 22, top: 175, size: 13, dur: 4300 }
];

const NECK_PARTICLE_SLOTS = [
  { x: 116, y: 22, dx: -14, dy: -24, size: 14 },
  { x: 138, y: 18, dx: 16, dy: -28, size: 16 },
  { x: 104, y: 32, dx: -22, dy: -18, size: 12 },
  { x: 148, y: 30, dx: 24, dy: -20, size: 15 },
  { x: 126, y: 14, dx: 4, dy: -34, size: 18 }
];

function AmbientOutsideFirefly({ slotIndex }: { slotIndex: number }) {
  const slot = OUTSIDE_SLOTS[slotIndex % OUTSIDE_SLOTS.length];
  const flight = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(0)).current;
  const flutter = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const flightAnim = Animated.loop(
      Animated.timing(flight, {
        toValue: 1,
        duration: slot.dur,
        easing: Easing.linear,
        useNativeDriver: USE_NATIVE_DRIVER
      })
    );

    const pulseAnim = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 2400 + slotIndex * 400,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: USE_NATIVE_DRIVER
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 2400 + slotIndex * 400,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: USE_NATIVE_DRIVER
        })
      ])
    );

    const flutterAnim = Animated.loop(
      Animated.sequence([
        Animated.timing(flutter, {
          toValue: 1,
          duration: 200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: USE_NATIVE_DRIVER
        }),
        Animated.timing(flutter, {
          toValue: 0,
          duration: 200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: USE_NATIVE_DRIVER
        })
      ])
    );

    flightAnim.start();
    pulseAnim.start();
    flutterAnim.start();

    return () => {
      flightAnim.stop();
      pulseAnim.stop();
      flutterAnim.stop();
    };
  }, [slotIndex]);

  const driftX = flight.interpolate({
    inputRange: [0, 0.25, 0.5, 0.75, 1],
    outputRange: [0, slot.rx, 0, -slot.rx, 0]
  });

  const driftY = flight.interpolate({
    inputRange: [0, 0.25, 0.5, 0.75, 1],
    outputRange: [-slot.ry, 0, slot.ry, 0, -slot.ry]
  });

  const glowOpacity = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.45, 0.85]
  });

  const wingScale = flutter.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0.72]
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

      <View style={styles.fireflyCompositeWrap}>
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            { transform: [{ scaleX: wingScale }] }
          ]}
        >
          <FireflyWingsSvg size={24} idPrefix={`out_w_${slotIndex}`} />
        </Animated.View>
        <View style={StyleSheet.absoluteFill}>
          <FireflyBodySvg size={24} idPrefix={`out_b_${slotIndex}`} />
        </View>
      </View>
    </Animated.View>
  );
}

function AmbientParticleItem({ slotIndex }: { slotIndex: number }) {
  const slot = AMBIENT_PARTICLE_SLOTS[slotIndex % AMBIENT_PARTICLE_SLOTS.length];
  const pulse = useRef(new Animated.Value(0)).current;
  const drift = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const pulseAnim = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: slot.dur,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: USE_NATIVE_DRIVER
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: slot.dur,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: USE_NATIVE_DRIVER
        })
      ])
    );

    const driftAnim = Animated.loop(
      Animated.sequence([
        Animated.timing(drift, {
          toValue: slot.driftRange,
          duration: slot.dur * 1.2,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: USE_NATIVE_DRIVER
        }),
        Animated.timing(drift, {
          toValue: -slot.driftRange,
          duration: slot.dur * 1.2,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: USE_NATIVE_DRIVER
        })
      ])
    );

    pulseAnim.start();
    driftAnim.start();

    return () => {
      pulseAnim.stop();
      driftAnim.stop();
    };
  }, [slotIndex]);

  const opacity = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.35, 0.85]
  });

  const scale = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.92, 1.1]
  });

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.ambientParticlePos,
        {
          left: slot.left,
          top: slot.top,
          opacity,
          transform: [{ translateY: drift }, { scale }]
        }
      ]}
    >
      <GoldParticleSvg size={slot.size} idPrefix={`pt_${slotIndex}`} />
    </Animated.View>
  );
}

function AmbientSparkleItem({ slotIndex }: { slotIndex: number }) {
  const slot = AMBIENT_SPARKLE_SLOTS[slotIndex % AMBIENT_SPARKLE_SLOTS.length];
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: slot.dur,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: USE_NATIVE_DRIVER
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: slot.dur,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: USE_NATIVE_DRIVER
        })
      ])
    );
    anim.start();
    return () => anim.stop();
  }, [slotIndex]);

  const opacity = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.2, 0.72]
  });

  const scale = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.85, 1.05]
  });

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.ambientSparklePos,
        {
          left: slot.left,
          top: slot.top,
          opacity,
          transform: [{ scale }]
        }
      ]}
    >
      <GoldSparkleSvg size={slot.size} idPrefix={`spk_${slotIndex}`} />
    </Animated.View>
  );
}

function NeckReleaseParticleItem({
  slot,
  progress
}: {
  slot: typeof NECK_PARTICLE_SLOTS[0];
  progress: Animated.Value;
}) {
  const translateX = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, slot.dx]
  });

  const translateY = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, slot.dy]
  });

  const opacity = progress.interpolate({
    inputRange: [0, 0.25, 0.7, 1],
    outputRange: [0, 0.85, 0.6, 0]
  });

  const scale = progress.interpolate({
    inputRange: [0, 0.35, 1],
    outputRange: [0.6, 1.15, 0.8]
  });

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.neckParticleItem,
        {
          left: slot.x - slot.size / 2,
          top: slot.y - slot.size / 2,
          opacity,
          transform: [{ translateX }, { translateY }, { scale }]
        }
      ]}
    >
      <GoldParticleSvg size={slot.size} idPrefix={`np_${slot.x}`} />
    </Animated.View>
  );
}

function CollectedFireflyItem({
  firefly,
  index,
  isSelected,
  onSelect,
  releaseAnim,
  isReleasing,
  isReducedMotion
}: {
  firefly: FireflyMemory;
  index: number;
  isSelected: boolean;
  onSelect: (firefly: FireflyMemory) => void;
  releaseAnim: Animated.Value;
  isReleasing: boolean;
  isReducedMotion: boolean;
}) {
  const waypoints = useMemo<{ x: number; y: number }[]>(() => {
    const pts: { x: number; y: number }[] = [];
    let s = ((index + 1) * 9301 + 49297) % 233280;
    const nextR = () => {
      s = (s * 9301 + 49297) % 233280;
      return s / 233280;
    };
    const startX = 26 + nextR() * 115;
    const startY = 32 + nextR() * 148;
    pts.push({ x: startX, y: startY });
    for (let i = 0; i < 5; i++) {
      pts.push({
        x: 24 + nextR() * 120,
        y: 30 + nextR() * 152
      });
    }
    pts.push({ x: startX, y: startY });
    return pts;
  }, [index]);

  const flight = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(0)).current;
  const flutter = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (isReducedMotion || isReleasing) return;

    const durFlight = 6200 + ((index * 1350) % 3600);
    const durPulse = 1900 + ((index * 520) % 1300);
    const durFlutter = 190 + ((index * 18) % 50);

    const flightAnim = Animated.loop(
      Animated.timing(flight, {
        toValue: 1,
        duration: durFlight,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: USE_NATIVE_DRIVER
      })
    );

    const pulseAnim = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: durPulse,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: USE_NATIVE_DRIVER
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: durPulse,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: USE_NATIVE_DRIVER
        })
      ])
    );

    const flutterAnim = Animated.loop(
      Animated.sequence([
        Animated.timing(flutter, {
          toValue: 1,
          duration: durFlutter,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: USE_NATIVE_DRIVER
        }),
        Animated.timing(flutter, {
          toValue: 0,
          duration: durFlutter,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: USE_NATIVE_DRIVER
        })
      ])
    );

    flightAnim.start();
    pulseAnim.start();
    flutterAnim.start();

    return () => {
      flightAnim.stop();
      pulseAnim.stop();
      flutterAnim.stop();
    };
  }, [index, isReducedMotion, isReleasing]);

  const wanderX = flight.interpolate({
    inputRange: [0, 0.16, 0.33, 0.5, 0.66, 0.83, 1],
    outputRange: waypoints.map((p: { x: number; y: number }) => p.x)
  });

  const wanderY = flight.interpolate({
    inputRange: [0, 0.16, 0.33, 0.5, 0.66, 0.83, 1],
    outputRange: waypoints.map((p: { x: number; y: number }) => p.y)
  });

  const wingFlapScale = flutter.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0.68]
  });

  const glowScale = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.86, 1.18]
  });

  const glowOpacity = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.55, 0.95]
  });

  const baseScale = 0.94 + ((index * 7) % 15) * 0.01;

  const startX = waypoints[0].x;
  const startY = waypoints[0].y;
  const spreadOffset = -60 + ((index * 37) % 120);
  const destX = NECK_OPENING_X + spreadOffset * 1.5;
  const destY = NECK_OPENING_Y - 140 - ((index * 28) % 80);
  const neckFunnelX = NECK_OPENING_X + (((index % 3) - 1) * 6);
  const neckFunnelY = NECK_OPENING_Y + 12;

  const releaseFlightX = releaseAnim.interpolate({
    inputRange: [0, 0.42, 1],
    outputRange: [startX, neckFunnelX, destX]
  });

  const releaseFlightY = releaseAnim.interpolate({
    inputRange: [0, 0.42, 1],
    outputRange: [startY, neckFunnelY, destY]
  });

  const releaseScale = releaseAnim.interpolate({
    inputRange: [0, 0.42, 0.7, 1],
    outputRange: [baseScale, 0.78, 1.15, 0.4]
  });

  const releaseOpacity = releaseAnim.interpolate({
    inputRange: [0, 0.42, 0.75, 1],
    outputRange: [1, 1, 0.85, 0]
  });

  const releaseRotate = releaseAnim.interpolate({
    inputRange: [0, 0.42, 1],
    outputRange: [
      '0deg',
      '0deg',
      spreadOffset >= 0 ? '22deg' : '-22deg'
    ]
  });

  return (
    <Animated.View
      style={[
        styles.insideFireflyAnchor,
        {
          left: -17,
          top: -17,
          transform: [
            { translateX: isReleasing ? releaseFlightX : wanderX },
            { translateY: isReleasing ? releaseFlightY : wanderY },
            { scale: isReleasing ? releaseScale : baseScale },
            { rotate: isReleasing ? releaseRotate : '0deg' }
          ],
          opacity: isReleasing ? releaseOpacity : 1
        }
      ]}
      pointerEvents={isReleasing ? 'none' : 'auto'}
    >
      <Pressable
        onPress={() => onSelect(firefly)}
        hitSlop={{ top: 14, bottom: 14, left: 14, right: 14 }}
        style={[
          styles.fireflyTouchWrap,
          isSelected && styles.fireflyTouchWrapSelected
        ]}
        accessibilityLabel={firefly.title}
        accessibilityRole="button"
        disabled={isReleasing}
      >
        <Animated.View
          style={[
            styles.fireflyGlowWrap,
            {
              transform: [{ scale: glowScale }],
              opacity: isSelected ? 1 : glowOpacity
            }
          ]}
          pointerEvents="none"
        >
          <FireflyGlowSvg size={40} idPrefix={`in_glow_${index}`} />
        </Animated.View>

        <View style={styles.fireflyCompositeWrap}>
          <Animated.View
            style={[
              StyleSheet.absoluteFill,
              { transform: [{ scaleX: wingFlapScale }] }
            ]}
          >
            <FireflyWingsSvg size={28} idPrefix={`in_w_${index}`} />
          </Animated.View>
          <View style={StyleSheet.absoluteFill}>
            <FireflyBodySvg size={28} idPrefix={`in_b_${index}`} />
          </View>
        </View>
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

  const jarShake = useRef(new Animated.Value(0)).current;
  const jarBloom = useRef(new Animated.Value(0)).current;
  const corkLiftY = useRef(new Animated.Value(0)).current;
  const corkDriftX = useRef(new Animated.Value(0)).current;
  const corkRotate = useRef(new Animated.Value(0)).current;
  const corkOpacity = useRef(new Animated.Value(1)).current;
  const neckGlow = useRef(new Animated.Value(0)).current;
  const neckParticlesAnim = useRef(new Animated.Value(0)).current;

  const unreleasedFireflies = fireflies.filter((f) => !f.released);
  const releasedFireflies = fireflies.filter((f) => f.released);

  const fireflyReleaseAnims = useRef<Animated.Value[]>([]).current;

  if (fireflyReleaseAnims.length !== unreleasedFireflies.length) {
    fireflyReleaseAnims.length = 0;
    for (let i = 0; i < unreleasedFireflies.length; i++) {
      fireflyReleaseAnims.push(new Animated.Value(0));
    }
  }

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

  const resetAllAnimations = () => {
    setSelectedFirefly(null);
    setIsReleasing(false);
    jarShake.setValue(0);
    jarBloom.setValue(0);
    corkLiftY.setValue(0);
    corkDriftX.setValue(0);
    corkRotate.setValue(0);
    corkOpacity.setValue(1);
    neckGlow.setValue(0);
    neckParticlesAnim.setValue(0);
    fireflyReleaseAnims.forEach((val) => val.setValue(0));
  };

  useEffect(() => {
    if (!visible) {
      resetAllAnimations();
      setReleasedMessage(false);
      return;
    }

    if (newFireflyId) {
      Animated.sequence([
        Animated.parallel([
          Animated.sequence([
            Animated.timing(jarShake, { toValue: -2.5, duration: 60, useNativeDriver: USE_NATIVE_DRIVER }),
            Animated.timing(jarShake, { toValue: 2.5, duration: 60, useNativeDriver: USE_NATIVE_DRIVER }),
            Animated.timing(jarShake, { toValue: -1.5, duration: 60, useNativeDriver: USE_NATIVE_DRIVER }),
            Animated.timing(jarShake, { toValue: 1.5, duration: 60, useNativeDriver: USE_NATIVE_DRIVER }),
            Animated.timing(jarShake, { toValue: 0, duration: 60, useNativeDriver: USE_NATIVE_DRIVER })
          ]),
          Animated.sequence([
            Animated.timing(jarBloom, { toValue: 1, duration: 250, useNativeDriver: USE_NATIVE_DRIVER }),
            Animated.timing(jarBloom, { toValue: 0, duration: 500, useNativeDriver: USE_NATIVE_DRIVER })
          ])
        ])
      ]).start();
    }
  }, [visible, newFireflyId]);

  const handleRelease = () => {
    if (unreleasedFireflies.length === 0 || isReleasing) return;
    setIsReleasing(true);
    setSelectedFirefly(null);

    if (isReducedMotion) {
      onReleaseAll();
      setIsReleasing(false);
      setReleasedMessage(true);
      return;
    }

    const shakeSequence = Animated.sequence([
      Animated.timing(jarShake, { toValue: -2, duration: 70, useNativeDriver: USE_NATIVE_DRIVER }),
      Animated.timing(jarShake, { toValue: 2, duration: 70, useNativeDriver: USE_NATIVE_DRIVER }),
      Animated.timing(jarShake, { toValue: -1.5, duration: 70, useNativeDriver: USE_NATIVE_DRIVER }),
      Animated.timing(jarShake, { toValue: 1, duration: 70, useNativeDriver: USE_NATIVE_DRIVER }),
      Animated.timing(jarShake, { toValue: 0, duration: 70, useNativeDriver: USE_NATIVE_DRIVER })
    ]);

    const corkLiftSequence = Animated.parallel([
      Animated.timing(corkLiftY, {
        toValue: -46,
        duration: 720,
        easing: Easing.out(Easing.back(1.15)),
        useNativeDriver: USE_NATIVE_DRIVER
      }),
      Animated.timing(corkDriftX, {
        toValue: -14,
        duration: 720,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: USE_NATIVE_DRIVER
      }),
      Animated.timing(corkRotate, {
        toValue: 1,
        duration: 720,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: USE_NATIVE_DRIVER
      }),
      Animated.sequence([
        Animated.timing(neckGlow, {
          toValue: 1,
          duration: 350,
          useNativeDriver: USE_NATIVE_DRIVER
        }),
        Animated.timing(neckGlow, {
          toValue: 0.4,
          duration: 1200,
          useNativeDriver: USE_NATIVE_DRIVER
        }),
        Animated.timing(neckGlow, {
          toValue: 0,
          duration: 600,
          useNativeDriver: USE_NATIVE_DRIVER
        })
      ]),
      Animated.timing(neckParticlesAnim, {
        toValue: 1,
        duration: 1800,
        easing: Easing.out(Easing.quad),
        useNativeDriver: USE_NATIVE_DRIVER
      })
    ]);

    const fireflyEscapes = fireflyReleaseAnims.map((val, idx) =>
      Animated.sequence([
        Animated.delay(200 + idx * 140),
        Animated.timing(val, {
          toValue: 1,
          duration: 1600,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: USE_NATIVE_DRIVER
        })
      ])
    );

    const corkFadeSequence = Animated.sequence([
      Animated.delay(1800),
      Animated.timing(corkOpacity, {
        toValue: 0,
        duration: 600,
        useNativeDriver: USE_NATIVE_DRIVER
      })
    ]);

    Animated.sequence([
      shakeSequence,
      Animated.parallel([
        corkLiftSequence,
        Animated.parallel(fireflyEscapes),
        corkFadeSequence
      ])
    ]).start(() => {
      onReleaseAll();
      setIsReleasing(false);
      setReleasedMessage(true);
      corkLiftY.setValue(0);
      corkDriftX.setValue(0);
      corkRotate.setValue(0);
      corkOpacity.setValue(1);
      neckGlow.setValue(0);
      neckParticlesAnim.setValue(0);
      fireflyReleaseAnims.forEach((val) => val.setValue(0));
    });
  };

  const corkRotateStr = corkRotate.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '-16deg']
  });
  const corkTranslateX = Animated.add(corkDriftX, jarShake);

  const unreleasedCount = fireflies.filter((f) => !f.released).length;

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
            source={require('@/assets/illustration/letgobackground.webp')}
            style={styles.backgroundImage}
            resizeMode="stretch"
          />
        </View>

        <View style={[styles.contentContainer, { paddingTop: insets.top, paddingBottom: insets.bottom + 16 }]}>
          <View style={styles.headerRow}>
            <Pressable
              onPress={onClose}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
              style={styles.backButton}
              accessibilityLabel="Back to Let Go"
            >
              <ChevronLeft size={22} color={Palette.obsidianText} />
            </Pressable>
            <View style={styles.headerTitleWrap}>
              <Text style={styles.headerTitle}>Milestone Fireflies</Text>
              <Text style={styles.headerSubtitle}>
                {unreleasedFireflies.length > 0
                  ? `${unreleasedFireflies.length} glowing in jar`
                  : releasedFireflies.length > 0
                  ? `${releasedFireflies.length} lighting the garden`
                  : 'A quiet vessel of light'}
              </Text>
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

                {AMBIENT_PARTICLE_SLOTS.map((_, idx) => (
                  <AmbientParticleItem key={`amb_pt_${idx}`} slotIndex={idx} />
                ))}

                {AMBIENT_SPARKLE_SLOTS.map((_, idx) => (
                  <AmbientSparkleItem key={`amb_spk_${idx}`} slotIndex={idx} />
                ))}
              </View>

              <Animated.View
                style={[
                  styles.jarImageWrap,
                  { transform: [{ translateX: jarShake }] }
                ]}
                pointerEvents="none"
              >
                <Image
                  source={require('@/assets/illustration/empty_jar.webp')}
                  style={styles.jarImage}
                  resizeMode="contain"
                />
                <Animated.View
                  style={[styles.bloomOverlay, { opacity: jarBloom }]}
                  pointerEvents="none"
                />
              </Animated.View>

              <View
                style={[
                  styles.innerGlassArea,
                  isReleasing && styles.innerGlassAreaReleasing
                ]}
                pointerEvents="box-none"
              >
                {unreleasedFireflies.map((firefly, index) => (
                  <CollectedFireflyItem
                    key={firefly.id}
                    firefly={firefly}
                    index={index}
                    isSelected={selectedFirefly?.id === firefly.id}
                    onSelect={setSelectedFirefly}
                    releaseAnim={fireflyReleaseAnims[index] ?? new Animated.Value(0)}
                    isReleasing={isReleasing}
                    isReducedMotion={isReducedMotion}
                  />
                ))}
              </View>

              <Animated.View
                style={[styles.neckGlowWrap, { opacity: neckGlow }]}
                pointerEvents="none"
              >
                <FireflyGlowSvg size={110} idPrefix="neck_glow" />
              </Animated.View>

              <Animated.View
                style={[
                  styles.corkWrap,
                  {
                    transform: [
                      { translateY: corkLiftY },
                      { translateX: corkTranslateX },
                      { rotate: corkRotateStr }
                    ],
                    opacity: corkOpacity
                  }
                ]}
                pointerEvents="none"
              >
                <Image
                  source={require('@/assets/illustration/cork.webp')}
                  style={styles.corkImage}
                  resizeMode="contain"
                />
              </Animated.View>

              <View style={styles.neckParticlesLayer} pointerEvents="none">
                {NECK_PARTICLE_SLOTS.map((slot, idx) => (
                  <NeckReleaseParticleItem
                    key={`np_${idx}`}
                    slot={slot}
                    progress={neckParticlesAnim}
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
                  {selectedFirefly?.released ? ' · Lighting your garden' : ''}
                </Text>
                <Text style={styles.memoryCardBody}>"{selectedFirefly?.message}"</Text>
              </View>
            ) : (
              <View style={styles.hintCard}>
                <Sparkles size={16} color={Palette.warmApricot} />
                <Text style={styles.hintCardText}>
                  {unreleasedFireflies.length === 0
                    ? releasedFireflies.length > 0
                      ? 'All memories have been released into the night sky. Reach your next milestone to catch a new firefly.'
                      : 'Reach milestones to gather glowing memories in your jar.'
                    : 'Tap a firefly inside the jar to revisit its memory.'}
                </Text>
              </View>
            )}
          </View>

          <View style={styles.bottomBar}>
            <Pressable
              onPress={handleRelease}
              disabled={unreleasedFireflies.length === 0 || isReleasing}
              style={[
                styles.releaseButton,
                (unreleasedFireflies.length === 0 || isReleasing) && styles.releaseButtonDisabled
              ]}
              accessibilityLabel="Release fireflies to garden"
              accessibilityRole="button"
            >
              <Sparkles
                size={18}
                color={
                  unreleasedFireflies.length === 0 || isReleasing
                    ? Palette.obsidianTextSubtle
                    : '#1C1612'
                }
              />
              <Text
                style={[
                  styles.releaseButtonText,
                  (unreleasedFireflies.length === 0 || isReleasing) && styles.releaseButtonTextDisabled
                ]}
              >
                {isReleasing
                  ? 'Releasing to Garden...'
                  : unreleasedFireflies.length > 0
                  ? `Release ${unreleasedFireflies.length} to Garden`
                  : 'All Memories in Garden'}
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
    bottom: 0
  },
  backgroundImage: {
    width: '100%',
    height: '100%'
  },
  contentContainer: {
    flex: 1,
    justifyContent: 'space-between'
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(28, 22, 18, 0.65)',
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.22)',
    alignItems: 'center',
    justifyContent: 'center'
  },
  headerTitleWrap: {
    alignItems: 'center'
  },
  headerTitle: {
    ...font('serif', '600'),
    fontSize: 20,
    color: Palette.obsidianText,
    letterSpacing: 0.3
  },
  headerSubtitle: {
    ...font('sans', '400'),
    fontSize: 12,
    color: Palette.obsidianTextMuted,
    marginTop: 2
  },
  navPlaceholder: {
    width: 40
  },
  stageArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8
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
  ambientParticlePos: {
    position: 'absolute'
  },
  ambientSparklePos: {
    position: 'absolute'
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
  innerGlassAreaReleasing: {
    overflow: 'visible'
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
    justifyContent: 'center'
  },
  fireflyTouchWrapSelected: {
    borderRadius: 17,
    borderWidth: 1,
    borderColor: 'rgba(246, 201, 142, 0.65)',
    backgroundColor: 'rgba(246, 201, 142, 0.12)'
  },
  fireflyGlowWrap: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center'
  },
  fireflyCompositeWrap: {
    width: 28,
    height: 23,
    alignItems: 'center',
    justifyContent: 'center'
  },
  corkWrap: {
    position: 'absolute',
    left: CORK_LEFT,
    top: CORK_TOP,
    width: CORK_WIDTH,
    height: CORK_HEIGHT,
    zIndex: 15
  },
  corkImage: {
    width: CORK_WIDTH,
    height: CORK_HEIGHT
  },
  neckGlowWrap: {
    position: 'absolute',
    left: 75,
    top: -20,
    width: 110,
    height: 110,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 8
  },
  neckParticlesLayer: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    zIndex: 20
  },
  neckParticleItem: {
    position: 'absolute'
  },
  memoryCard: {
    width: SCREEN_WIDTH - 48,
    backgroundColor: 'rgba(24, 18, 14, 0.94)',
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.28)',
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginTop: 14
  },
  memoryCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  memoryCardTitle: {
    ...font('serif', '600'),
    fontSize: 15,
    color: Palette.obsidianText
  },
  memoryCardDate: {
    ...font('sans', '400'),
    fontSize: 11,
    color: Palette.obsidianTextMuted,
    marginTop: 2
  },
  memoryCardBody: {
    ...font('serif', '400'),
    fontSize: 13,
    color: Palette.obsidianText,
    fontStyle: 'italic',
    marginTop: 6,
    lineHeight: 18
  },
  hintCard: {
    width: SCREEN_WIDTH - 48,
    backgroundColor: 'rgba(24, 18, 14, 0.65)',
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.15)',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 14
  },
  hintCardText: {
    ...font('sans', '400'),
    fontSize: 12,
    color: Palette.obsidianTextMuted,
    flex: 1,
    lineHeight: 16
  },
  bottomBar: {
    paddingHorizontal: 20,
    paddingTop: 8
  },
  releaseButton: {
    height: 52,
    borderRadius: 26,
    backgroundColor: Palette.ctaBg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: '#F6C98E',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4
  },
  releaseButtonDisabled: {
    backgroundColor: 'rgba(40, 30, 24, 0.6)',
    shadowOpacity: 0,
    elevation: 0
  },
  releaseButtonText: {
    ...font('sans', '600'),
    fontSize: 15,
    color: Palette.ctaText
  },
  releaseButtonTextDisabled: {
    color: Palette.obsidianTextSubtle
  }
});
