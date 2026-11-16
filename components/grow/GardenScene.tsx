import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  View,
  Image,
  ImageSourcePropType,
  Pressable,
  useWindowDimensions,
  LayoutChangeEvent
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  cancelAnimation,
  Easing
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { AtmosphereType } from '@/constants/GardenStore';
import { GardenDiscoveryItem, GardenHabitFlower } from '@/services/garden/deriveGarden';

interface GardenSceneProps {
  atmosphere?: AtmosphereType;
  unlockedDiscoveries: GardenDiscoveryItem[];
  stageIndex: number;
  habitFlowers: GardenHabitFlower[];
  onSelectElement: (elementId: string) => void;
  cardHeight?: number;
}

const BG_W = 848;
const BG_H = 1264;
const TREE_X = 424;
const TREE_Y = 870;
const TREE_BOX_W = 440;
const TREE_BOX_H = 480;

const BACKGROUND = require('@/assets/grow/garden/background.webp');

const TREE_IMAGES: ImageSourcePropType[] = [
  require('@/assets/grow/diary/plant_seed.webp'),
  require('@/assets/grow/diary/plant_sprout.webp'),
  require('@/assets/grow/diary/plant_sapling.webp'),
  require('@/assets/grow/diary/plant_young.webp'),
  require('@/assets/grow/diary/plant_mature.webp'),
  require('@/assets/grow/diary/plant_flourishing.webp')
];

type Asset = { source: ImageSourcePropType; w: number; h: number };

const ASSETS = {
  stream: { source: require('@/assets/grow/garden/water_stream.webp'), w: 592, h: 493 },
  pond: { source: require('@/assets/grow/garden/water_pond.webp'), w: 669, h: 352 },
  bridge: { source: require('@/assets/grow/garden/bridge_b.webp'), w: 315, h: 151 },
  lantern: { source: require('@/assets/grow/garden/lantern_b.webp'), w: 148, h: 326 },
  grass: { source: require('@/assets/grow/garden/grass_b.webp'), w: 256, h: 346 }
} satisfies Record<string, Asset>;

type FlowerType = GardenHabitFlower['flowerType'];

const FLOWER_BLOOM: Record<FlowerType, Asset> = {
  white: { source: require('@/assets/grow/garden/flower_white.webp'), w: 341, h: 542 },
  lavender: { source: require('@/assets/grow/garden/flower_lavender.webp'), w: 263, h: 592 },
  daisy: { source: require('@/assets/grow/garden/flower_daisy.webp'), w: 304, h: 533 },
  chamomile: { source: require('@/assets/grow/garden/flower_chamomile.webp'), w: 268, h: 508 }
};

const FLOWER_BUD: Record<FlowerType, Asset> = {
  white: { source: require('@/assets/grow/garden/bud_white.webp'), w: 285, h: 447 },
  lavender: { source: require('@/assets/grow/garden/bud_lavender.webp'), w: 232, h: 471 },
  daisy: { source: require('@/assets/grow/garden/bud_daisy.webp'), w: 237, h: 465 },
  chamomile: { source: require('@/assets/grow/garden/bud_chamomile.webp'), w: 231, h: 460 }
};

const FLOWER_SLOTS = [
  { x: 250, y: 925 },
  { x: 190, y: 835 },
  { x: 300, y: 790 },
  { x: 440, y: 1085 },
  { x: 545, y: 1165 },
  { x: 625, y: 1105 },
  { x: 705, y: 1165 },
  { x: 480, y: 1040 }
];

const FLOWER_HEIGHT: Record<GardenHabitFlower['stage'], number> = {
  bloom: 135,
  bud: 105,
  sprout: 72,
  seed: 48
};

const GRASS_TUFTS = [
  { x: 55, y: 1258, w: 150 },
  { x: 800, y: 1260, w: 160 },
  { x: 470, y: 1264, w: 130 }
];

function perspective(y: number) {
  const t = Math.max(0, Math.min(1, (y - 820) / 380));
  return 0.75 + 0.45 * t;
}

interface Frame {
  s: number;
  ox: number;
  oy: number;
}

function Piece({
  asset,
  x,
  y,
  w,
  h,
  frame,
  flip,
  opacity
}: {
  asset: Asset | { source: ImageSourcePropType };
  x: number;
  y: number;
  w: number;
  h: number;
  frame: Frame;
  flip?: boolean;
  opacity?: number;
}) {
  return (
    <Image
      source={asset.source}
      resizeMode="contain"
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: frame.ox + (x - w / 2) * frame.s,
        top: frame.oy + (y - h) * frame.s,
        width: w * frame.s,
        height: h * frame.s,
        opacity: opacity ?? 1,
        transform: flip ? [{ scaleX: -1 }] : undefined
      }}
    />
  );
}

function Shadow({ x, y, w, frame }: { x: number; y: number; w: number; frame: Frame }) {
  return (
    <View
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: frame.ox + (x - w / 2) * frame.s,
        top: frame.oy + (y - 8) * frame.s,
        width: w * frame.s,
        height: 16 * frame.s,
        borderRadius: 999,
        backgroundColor: 'rgba(0, 0, 0, 0.28)'
      }}
    />
  );
}

function Sway({
  children,
  origin,
  angle,
  duration
}: {
  children: React.ReactNode;
  origin: string;
  angle: number;
  duration: number;
}) {
  const v = useSharedValue(-angle);

  useEffect(() => {
    v.value = withRepeat(
      withTiming(angle, { duration, easing: Easing.inOut(Easing.sin) }),
      -1,
      true
    );
    return () => cancelAnimation(v);
  }, [angle, duration, v]);

  const style = useAnimatedStyle(() => ({
    transform: [{ rotate: `${v.value}deg` }]
  }));

  return (
    <Animated.View
      style={[StyleSheet.absoluteFill, { transformOrigin: origin }, style]}
      pointerEvents="none"
    >
      {children}
    </Animated.View>
  );
}

function Firefly({ left, top, duration }: { left: number; top: number; duration: number }) {
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  const glow = useSharedValue(0.35);

  useEffect(() => {
    x.value = withRepeat(withTiming(18, { duration, easing: Easing.inOut(Easing.sin) }), -1, true);
    y.value = withRepeat(
      withTiming(-16, { duration: duration * 1.3, easing: Easing.inOut(Easing.sin) }),
      -1,
      true
    );
    glow.value = withRepeat(
      withSequence(
        withTiming(1, { duration: duration / 2, easing: Easing.inOut(Easing.quad) }),
        withTiming(0.3, { duration: duration / 2, easing: Easing.inOut(Easing.quad) })
      ),
      -1,
      false
    );
    return () => {
      cancelAnimation(x);
      cancelAnimation(y);
      cancelAnimation(glow);
    };
  }, [duration, x, y, glow]);

  const style = useAnimatedStyle(() => ({
    opacity: glow.value,
    transform: [{ translateX: x.value }, { translateY: y.value }]
  }));

  return (
    <Animated.View style={[styles.firefly, { left, top }, style]} pointerEvents="none">
      <View style={styles.fireflyGlow} />
      <View style={styles.fireflyDot} />
    </Animated.View>
  );
}

function Butterfly({
  left,
  top,
  color,
  duration
}: {
  left: number;
  top: number;
  color: string;
  duration: number;
}) {
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  const flap = useSharedValue(1);

  useEffect(() => {
    x.value = withRepeat(withTiming(34, { duration, easing: Easing.inOut(Easing.sin) }), -1, true);
    y.value = withRepeat(
      withTiming(-22, { duration: duration * 0.7, easing: Easing.inOut(Easing.sin) }),
      -1,
      true
    );
    flap.value = withRepeat(withTiming(0.3, { duration: 220, easing: Easing.inOut(Easing.quad) }), -1, true);
    return () => {
      cancelAnimation(x);
      cancelAnimation(y);
      cancelAnimation(flap);
    };
  }, [duration, x, y, flap]);

  const drift = useAnimatedStyle(() => ({
    transform: [{ translateX: x.value }, { translateY: y.value }]
  }));
  const wings = useAnimatedStyle(() => ({
    transform: [{ scaleX: flap.value }]
  }));

  return (
    <Animated.View style={[styles.butterfly, { left, top }, drift]} pointerEvents="none">
      <Animated.View style={wings}>
        <Svg width={26} height={18} viewBox="-20 -14 40 28">
          <Path d="M0 0 C-6 -8, -14 -12, -18 -4 C-20 4, -8 8, 0 1" fill={color} />
          <Path d="M0 0 C6 -8, 14 -12, 18 -4 C20 4, 8 8, 0 1" fill={color} />
          <Path d="M0 -3 L0 4" stroke="#3A281E" strokeWidth="1.4" />
        </Svg>
      </Animated.View>
    </Animated.View>
  );
}

export function GardenScene({
  unlockedDiscoveries,
  stageIndex,
  habitFlowers,
  onSelectElement,
  cardHeight
}: GardenSceneProps) {
  const window = useWindowDimensions();
  const [size, setSize] = useState({ w: window.width - 40, h: cardHeight ?? 400 });

  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (width > 0 && height > 0) setSize({ w: width, h: height });
  };

  const s = Math.max(size.w / BG_W, size.h / BG_H);
  const frame: Frame = { s, ox: (size.w - BG_W * s) / 2, oy: size.h - BG_H * s };
  const px = (x: number) => frame.ox + x * s;
  const py = (y: number) => frame.oy + y * s;

  const has = (id: string) => unlockedDiscoveries.some((d) => d.id === id);
  const hasStream = has('stone_pond');
  const hasPond = has('lily_pad');
  const hasBridge = has('bridge') && hasStream;
  const hasLantern = has('lantern');
  const hasButterflies = has('butterflies');
  const hasFireflies = has('fireflies');

  const treeStage = Math.max(0, Math.min(TREE_IMAGES.length - 1, stageIndex));
  const flowers = habitFlowers.slice(0, FLOWER_SLOTS.length).map((f, i) => {
    const slot = FLOWER_SLOTS[i];
    const asset = f.stage === 'bloom' ? FLOWER_BLOOM[f.flowerType] : FLOWER_BUD[f.flowerType];
    const h = FLOWER_HEIGHT[f.stage] * perspective(slot.y);
    return { key: f.habitId, f, slot, asset, h, w: (h * asset.w) / asset.h };
  });
  const backFlowers = flowers.filter((f) => f.slot.y < TREE_Y);
  const frontFlowers = flowers.filter((f) => f.slot.y >= TREE_Y);

  const renderFlower = (item: (typeof flowers)[number]) => (
    <Piece
      key={item.key}
      asset={item.asset}
      x={item.slot.x}
      y={item.slot.y}
      w={item.w}
      h={item.h}
      frame={frame}
      opacity={item.f.stage === 'seed' ? 0.75 : 1}
    />
  );

  const streamW = 400;
  const pondW = 360;
  const bridgeW = 210;
  const lanternH = 215;

  return (
    <View
      style={[
        styles.cardFrame,
        cardHeight ? { height: cardHeight, minHeight: cardHeight } : null
      ]}
      onLayout={onLayout}
    >
      <Image
        source={BACKGROUND}
        resizeMode="stretch"
        pointerEvents="none"
        style={{
          position: 'absolute',
          left: frame.ox,
          top: frame.oy,
          width: BG_W * s,
          height: BG_H * s
        }}
      />

      {hasStream && (
        <Piece
          asset={ASSETS.stream}
          x={640}
          y={1060}
          w={streamW}
          h={(streamW * ASSETS.stream.h) / ASSETS.stream.w}
          frame={frame}
          flip
        />
      )}
      {hasPond && (
        <Piece
          asset={ASSETS.pond}
          x={215}
          y={1170}
          w={pondW}
          h={(pondW * ASSETS.pond.h) / ASSETS.pond.w}
          frame={frame}
        />
      )}
      {hasBridge && (
        <>
          <Shadow x={640} y={935} w={170} frame={frame} />
          <Piece
            asset={ASSETS.bridge}
            x={640}
            y={935}
            w={bridgeW}
            h={(bridgeW * ASSETS.bridge.h) / ASSETS.bridge.w}
            frame={frame}
          />
        </>
      )}
      {hasLantern && (
        <>
          <Shadow x={115} y={880} w={70} frame={frame} />
          <Piece
            asset={ASSETS.lantern}
            x={115}
            y={880}
            w={(lanternH * ASSETS.lantern.w) / ASSETS.lantern.h}
            h={lanternH}
            frame={frame}
          />
        </>
      )}

      {backFlowers.map(renderFlower)}

      <Shadow x={TREE_X} y={TREE_Y} w={treeStage === 0 ? 90 : 120 + treeStage * 24} frame={frame} />
      <Sway
        origin={`${px(TREE_X)}px ${py(TREE_Y)}px`}
        angle={treeStage >= 3 ? 0.7 : 1.4}
        duration={treeStage >= 3 ? 6400 : 4800}
      >
        <TreeImage source={TREE_IMAGES[treeStage]} frame={frame} />
      </Sway>

      {frontFlowers.map(renderFlower)}

      {GRASS_TUFTS.map((g, i) => (
        <Piece
          key={i}
          asset={ASSETS.grass}
          x={g.x}
          y={g.y}
          w={g.w}
          h={(g.w * ASSETS.grass.h) / ASSETS.grass.w}
          frame={frame}
        />
      ))}

      <Firefly left={px(300)} top={py(700)} duration={4500} />
      <Firefly left={px(560)} top={py(760)} duration={5400} />
      {hasFireflies && (
        <>
          <Firefly left={px(150)} top={py(780)} duration={4900} />
          <Firefly left={px(700)} top={py(720)} duration={5100} />
          <Firefly left={px(420)} top={py(950)} duration={4200} />
          <Firefly left={px(90)} top={py(680)} duration={5800} />
        </>
      )}

      {hasButterflies && (
        <>
          <Butterfly left={px(330)} top={py(760)} color="#E8B868" duration={4200} />
          <Butterfly left={px(560)} top={py(720)} color="#FFE294" duration={5200} />
        </>
      )}

      <Pressable
        style={[
          styles.hotspot,
          {
            left: px(TREE_X - TREE_BOX_W / 2),
            top: py(TREE_Y - TREE_BOX_H),
            width: TREE_BOX_W * s,
            height: TREE_BOX_H * s
          }
        ]}
        onPress={() => onSelectElement('tree')}
        accessibilityRole="button"
        accessibilityLabel="Explore garden"
      />
      {hasStream && (
        <Pressable
          style={[styles.hotspot, { left: px(450), top: py(780), width: 390 * s, height: 280 * s }]}
          onPress={() => onSelectElement('stone_pond')}
          accessibilityRole="button"
          accessibilityLabel="Stone pond"
        />
      )}
      {hasPond && (
        <Pressable
          style={[styles.hotspot, { left: px(40), top: py(985), width: 350 * s, height: 185 * s }]}
          onPress={() => onSelectElement('lily_pad')}
          accessibilityRole="button"
          accessibilityLabel="Water lilies"
        />
      )}
      {hasBridge && (
        <Pressable
          style={[styles.hotspot, { left: px(540), top: py(830), width: 200 * s, height: 105 * s }]}
          onPress={() => onSelectElement('bridge')}
          accessibilityRole="button"
          accessibilityLabel="Arched bridge"
        />
      )}
      {hasLantern && (
        <Pressable
          style={[styles.hotspot, { left: px(65), top: py(665), width: 100 * s, height: 215 * s }]}
          onPress={() => onSelectElement('lantern')}
          accessibilityRole="button"
          accessibilityLabel="Garden lantern"
        />
      )}
      {flowers.map((item) => (
        <Pressable
          key={`hit_${item.key}`}
          style={[
            styles.hotspot,
            {
              left: px(item.slot.x - item.w / 2),
              top: py(item.slot.y - item.h),
              width: item.w * s,
              height: item.h * s
            }
          ]}
          onPress={() => onSelectElement(`flower_${item.f.flowerType}`)}
          accessibilityRole="button"
          accessibilityLabel={item.f.habitName}
        />
      ))}
    </View>
  );
}

function TreeImage({ source, frame }: { source: ImageSourcePropType; frame: Frame }) {
  return (
    <View
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: frame.ox + (TREE_X - TREE_BOX_W / 2) * frame.s,
        top: frame.oy + (TREE_Y - TREE_BOX_H) * frame.s,
        width: TREE_BOX_W * frame.s,
        height: TREE_BOX_H * frame.s,
        justifyContent: 'flex-end'
      }}
    >
      <Image source={source} resizeMode="contain" style={{ width: '100%', height: '100%' }} />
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
  hotspot: {
    position: 'absolute'
  },
  firefly: {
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
    backgroundColor: 'rgba(255, 230, 130, 0.28)'
  },
  fireflyDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#FFF8D0'
  },
  butterfly: {
    position: 'absolute',
    width: 26,
    height: 18
  }
});
