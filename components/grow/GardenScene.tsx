import React, { useEffect, useRef } from 'react';
import {
  StyleSheet,
  View,
  Pressable,
  Animated,
  Easing,
  Platform
} from 'react-native';
import { Palette } from '@/constants/Colors';
import { AtmosphereType } from '@/constants/GardenStore';
import { GardenDiscoveryItem } from '@/services/garden/deriveGarden';

interface GardenSceneProps {
  atmosphere: AtmosphereType;
  unlockedDiscoveries: GardenDiscoveryItem[];
  onSelectElement: (elementId: string) => void;
  onOpenAtmosphere?: () => void;
  cardHeight?: number;
}

const USE_NATIVE_DRIVER = Platform.OS !== 'web';

export function GardenScene({
  atmosphere,
  unlockedDiscoveries,
  onSelectElement,
  cardHeight
}: GardenSceneProps) {
  const breathAnim = useRef(new Animated.Value(0)).current;
  const firefly1 = useRef(new Animated.Value(0)).current;
  const firefly2 = useRef(new Animated.Value(0)).current;
  const rainAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loopBreath = Animated.loop(
      Animated.sequence([
        Animated.timing(breathAnim, {
          toValue: 1,
          duration: 4000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: USE_NATIVE_DRIVER
        }),
        Animated.timing(breathAnim, {
          toValue: 0,
          duration: 4000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: USE_NATIVE_DRIVER
        })
      ])
    );

    const loopFly1 = Animated.loop(
      Animated.sequence([
        Animated.timing(firefly1, {
          toValue: 1,
          duration: 4500,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: USE_NATIVE_DRIVER
        }),
        Animated.timing(firefly1, {
          toValue: 0,
          duration: 4500,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: USE_NATIVE_DRIVER
        })
      ])
    );

    const loopFly2 = Animated.loop(
      Animated.sequence([
        Animated.timing(firefly2, {
          toValue: 1,
          duration: 5400,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: USE_NATIVE_DRIVER
        }),
        Animated.timing(firefly2, {
          toValue: 0,
          duration: 5400,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: USE_NATIVE_DRIVER
        })
      ])
    );

    const loopRain = Animated.loop(
      Animated.timing(rainAnim, {
        toValue: 1,
        duration: 900,
        easing: Easing.linear,
        useNativeDriver: USE_NATIVE_DRIVER
      })
    );

    loopBreath.start();
    loopFly1.start();
    loopFly2.start();
    if (atmosphere === 'rainy') loopRain.start();

    return () => {
      loopBreath.stop();
      loopFly1.stop();
      loopFly2.stop();
      loopRain.stop();
    };
  }, [atmosphere]);

  const f1X = firefly1.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 16]
  });
  const f1Y = firefly1.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -18]
  });

  const f2X = firefly2.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -20]
  });
  const f2Y = firefly2.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 14]
  });

  const sceneHeight = cardHeight ?? 400;

  const rainTranslateY = rainAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-60, sceneHeight]
  });

  const getAtmoOverlay = () => {
    switch (atmosphere) {
      case 'morning':
        return { backgroundColor: 'rgba(255, 215, 140, 0.05)' };
      case 'daylight':
        return { backgroundColor: 'rgba(255, 240, 200, 0.02)' };
      case 'sunset':
        return { backgroundColor: 'rgba(235, 110, 50, 0.08)' };
      case 'moonlit':
        return { backgroundColor: 'rgba(18, 14, 30, 0.1)' };
      case 'rainy':
        return { backgroundColor: 'rgba(30, 48, 65, 0.15)' };
      default:
        return {};
    }
  };

  return (
    <View style={[styles.cardFrame, cardHeight ? { height: cardHeight, minHeight: cardHeight } : null]}>
      <View style={[StyleSheet.absoluteFill, getAtmoOverlay()]} pointerEvents="none" />

      {atmosphere === 'rainy' && (
        <Animated.View
          style={[
            styles.rainLayer,
            { transform: [{ translateY: rainTranslateY }] }
          ]}
          pointerEvents="none"
        >
          <View style={[styles.rainDrop, { left: 40, top: 20 }]} />
          <View style={[styles.rainDrop, { left: 110, top: 80 }]} />
          <View style={[styles.rainDrop, { left: 180, top: 40 }]} />
          <View style={[styles.rainDrop, { left: 250, top: 100 }]} />
          <View style={[styles.rainDrop, { left: 80, top: 160 }]} />
          <View style={[styles.rainDrop, { left: 210, top: 190 }]} />
          <View style={[styles.rainDrop, { left: 290, top: 60 }]} />
        </Animated.View>
      )}

      <Animated.View
        style={[
          styles.fireflyAura,
          {
            left: '32%',
            top: '40%',
            transform: [{ translateX: f1X }, { translateY: f1Y }]
          }
        ]}
        pointerEvents="none"
      >
        <View style={styles.fireflyGlow} />
        <View style={styles.fireflyDot} />
      </Animated.View>

      <Animated.View
        style={[
          styles.fireflyAura,
          {
            right: '28%',
            top: '55%',
            transform: [{ translateX: f2X }, { translateY: f2Y }]
          }
        ]}
        pointerEvents="none"
      >
        <View style={styles.fireflyGlow} />
        <View style={styles.fireflyDot} />
      </Animated.View>

      <Pressable
        style={styles.cardTouchArea}
        onPress={() => onSelectElement('tree')}
        accessibilityLabel="Explore garden"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  cardFrame: {
    alignSelf: 'stretch',
    marginHorizontal: 20,
    flex: 1,
    minHeight: 400,
    borderRadius: 28,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.28)',
    backgroundColor: '#16120E',
    position: 'relative'
  },
  cardTouchArea: {
    ...StyleSheet.absoluteFill
  },
  fireflyAura: {
    position: 'absolute',
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center'
  },
  fireflyGlow: {
    position: 'absolute',
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 230, 130, 0.25)'
  },
  fireflyDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#FFF8D0'
  },
  rainLayer: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0
  },
  rainDrop: {
    position: 'absolute',
    width: 1.5,
    height: 16,
    backgroundColor: 'rgba(180, 215, 240, 0.45)',
    borderRadius: 1
  }
});
