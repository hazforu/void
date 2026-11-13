import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  Easing
} from 'react-native-reanimated';
import Svg, {
  G,
  Path,
  Circle,
  Ellipse,
  Defs,
  LinearGradient,
  RadialGradient,
  Stop
} from 'react-native-svg';

const WIDE_INFINITY_PATH_POINTS: readonly [number, number, number][] = [
  [500.0, 240.0, -32.15],
  [486.11, 219.84, -37.0],
  [470.93, 201.36, -41.79],
  [454.63, 184.56, -46.49],
  [437.36, 169.44, -51.1],
  [419.28, 156.0, -55.64],
  [400.55, 144.24, -60.12],
  [381.32, 134.16, -64.56],
  [361.75, 125.76, -68.99],
  [342.01, 119.04, -73.45],
  [322.24, 114.0, -77.98],
  [302.61, 110.64, -82.64],
  [283.26, 108.96, -87.49],
  [264.37, 108.96, -92.58],
  [246.08, 110.64, -98.0],
  [228.56, 114.0, -103.81],
  [211.96, 119.04, -110.08],
  [196.44, 125.76, -116.86],
  [182.15, 134.16, -124.16],
  [169.26, 144.24, -131.97],
  [157.92, 156.0, -140.16],
  [148.29, 169.44, -148.58],
  [140.52, 184.56, -156.99],
  [134.78, 201.36, -165.15],
  [131.22, 219.84, -172.87],
  [130.0, 240.0, -180.0],
  [131.22, 260.16, -187.13],
  [134.78, 278.64, -194.85],
  [140.52, 295.44, -203.01],
  [148.29, 310.56, -211.42],
  [157.92, 324.0, -219.84],
  [169.26, 335.76, -228.03],
  [182.15, 345.84, -235.84],
  [196.44, 354.24, -243.14],
  [211.96, 360.96, -249.92],
  [228.56, 366.0, -256.19],
  [246.08, 369.36, -262.0],
  [264.37, 371.04, -267.42],
  [283.26, 371.04, -272.51],
  [302.61, 369.36, -277.36],
  [322.24, 366.0, -282.02],
  [342.01, 360.96, -286.55],
  [361.75, 354.24, -291.01],
  [381.32, 345.84, -295.44],
  [400.55, 335.76, -299.88],
  [419.28, 324.0, -304.36],
  [437.36, 310.56, -308.9],
  [454.63, 295.44, -313.51],
  [470.93, 278.64, -318.21],
  [486.11, 260.16, -323.0],
  [500.0, 240.0, -327.85],
  [513.89, 219.84, -323.0],
  [529.07, 201.36, -318.21],
  [545.37, 184.56, -313.51],
  [562.64, 169.44, -308.9],
  [580.72, 156.0, -304.36],
  [599.45, 144.24, -299.88],
  [618.68, 134.16, -295.44],
  [638.25, 125.76, -291.01],
  [657.99, 119.04, -286.55],
  [677.76, 114.0, -282.02],
  [697.39, 110.64, -277.36],
  [716.74, 108.96, -272.51],
  [735.63, 108.96, -267.42],
  [753.92, 110.64, -262.0],
  [771.44, 114.0, -256.19],
  [788.04, 119.04, -249.92],
  [803.56, 125.76, -243.14],
  [817.85, 134.16, -235.84],
  [830.74, 144.24, -228.03],
  [842.08, 156.0, -219.84],
  [851.71, 169.44, -211.42],
  [859.48, 184.56, -203.01],
  [865.22, 201.36, -194.85],
  [868.78, 219.84, -187.13],
  [870.0, 240.0, -180.0],
  [868.78, 260.16, -172.87],
  [865.22, 278.64, -165.15],
  [859.48, 295.44, -156.99],
  [851.71, 310.56, -148.58],
  [842.08, 324.0, -140.16],
  [830.74, 335.76, -131.97],
  [817.85, 345.84, -124.16],
  [803.56, 354.24, -116.86],
  [788.04, 360.96, -110.08],
  [771.44, 366.0, -103.81],
  [753.92, 369.36, -98.0],
  [735.63, 371.04, -92.58],
  [716.74, 371.04, -87.49],
  [697.39, 369.36, -82.64],
  [677.76, 366.0, -77.98],
  [657.99, 360.96, -73.45],
  [638.25, 354.24, -68.99],
  [618.68, 345.84, -64.56],
  [599.45, 335.76, -60.12],
  [580.72, 324.0, -55.64],
  [562.64, 310.56, -51.1],
  [545.37, 295.44, -46.49],
  [529.07, 278.64, -41.79],
  [513.89, 260.16, -37.0],
];

interface LetGoHeroBannerProps {
  width?: number;
  height?: number;
}

export function LetGoHeroBanner({ width = 340, height }: LetGoHeroBannerProps) {
  const containerHeight = height ?? Math.round(width * (480 / 1000));
  const scaleX = width / 1000;
  const scaleY = containerHeight / 480;

  const butterflyWidth = Math.round(52 * (width / 340));
  const butterflyHeight = Math.round((190 / 240) * butterflyWidth);

  const pivotX = butterflyWidth * 0.5;
  const pivotY = butterflyHeight * (96 / 190);

  const flightProgress = useSharedValue(0);
  const flapProgress = useSharedValue(0);

  const starLargeTwinkle = useSharedValue(0);
  const starSmallTwinkle = useSharedValue(0);
  const starTinyTwinkle = useSharedValue(0);
  const glowDotsTwinkle = useSharedValue(0);

  useEffect(() => {
    flightProgress.value = withRepeat(
      withTiming(1, { duration: 13000, easing: Easing.linear }),
      -1,
      false
    );
    flapProgress.value = withRepeat(
      withTiming(1, { duration: 250, easing: Easing.inOut(Easing.sin) }),
      -1,
      true
    );
    starLargeTwinkle.value = withRepeat(
      withTiming(1, { duration: 2700, easing: Easing.inOut(Easing.sin) }),
      -1,
      true
    );
    starSmallTwinkle.value = withRepeat(
      withTiming(1, { duration: 3800, easing: Easing.inOut(Easing.sin) }),
      -1,
      true
    );
    starTinyTwinkle.value = withRepeat(
      withTiming(1, { duration: 4800, easing: Easing.inOut(Easing.sin) }),
      -1,
      true
    );
    glowDotsTwinkle.value = withRepeat(
      withTiming(1, { duration: 3400, easing: Easing.inOut(Easing.sin) }),
      -1,
      true
    );
  }, [
    flightProgress,
    flapProgress,
    starLargeTwinkle,
    starSmallTwinkle,
    starTinyTwinkle,
    glowDotsTwinkle
  ]);

  const butterflyAnimatedStyle = useAnimatedStyle(() => {
    'worklet';
    const progress = flightProgress.value;
    const rawIdx = progress * 99;
    const idx = Math.floor(rawIdx);
    const frac = rawIdx - idx;
    const p1 = WIDE_INFINITY_PATH_POINTS[idx];
    const p2 = idx < 99 ? WIDE_INFINITY_PATH_POINTS[idx + 1] : WIDE_INFINITY_PATH_POINTS[0];

    const x = p1[0] + frac * (p2[0] - p1[0]);
    const y = p1[1] + frac * (p2[1] - p1[1]);
    const angle = p1[2] + frac * (p2[2] - p1[2]);

    const screenX = x * scaleX;
    const screenY = y * scaleY;

    return {
      transform: [
        { translateX: screenX - pivotX },
        { translateY: screenY - pivotY },
        { rotate: `${angle}deg` }
      ]
    };
  });

  const wingsFlapStyle = useAnimatedStyle(() => {
    'worklet';
    const flap = flapProgress.value;
    const scale = 1 - flap * 0.28;
    return {
      transform: [{ scaleX: scale }]
    };
  });

  const starLargeStyle = useAnimatedStyle(() => {
    'worklet';
    const t = starLargeTwinkle.value;
    return {
      opacity: 0.58 + t * 0.42,
      transform: [{ scale: 0.93 + t * 0.14 }]
    };
  });

  const starSmallStyle = useAnimatedStyle(() => {
    'worklet';
    const t = starSmallTwinkle.value;
    return {
      opacity: 0.55 + t * 0.45,
      transform: [{ scale: 0.92 + t * 0.16 }]
    };
  });

  const starTinyStyle = useAnimatedStyle(() => {
    'worklet';
    const t = starTinyTwinkle.value;
    return {
      opacity: 0.52 + t * 0.48,
      transform: [{ scale: 0.91 + t * 0.17 }]
    };
  });

  const glowDotsStyle = useAnimatedStyle(() => {
    'worklet';
    const t = glowDotsTwinkle.value;
    return {
      opacity: 0.6 + t * 0.4,
      transform: [{ scale: 0.94 + t * 0.12 }]
    };
  });

  return (
    <View
      style={[styles.heroContainer, { width, height: containerHeight }]}
      pointerEvents="none"
    >
      <Animated.View
        style={[
          styles.starItem,
          {
            left: width * 0.25 - 24,
            top: containerHeight * 0.32 - 24
          },
          starLargeStyle
        ]}
      >
        <Svg width={48} height={48} viewBox="-24 -24 48 48" fill="none">
          <Defs>
            <RadialGradient id="starGlowL">
              <Stop offset="0" stopColor="#FFF3D8" stopOpacity="0.9" />
              <Stop offset="0.38" stopColor="#E8B878" stopOpacity="0.35" />
              <Stop offset="1" stopColor="#D99D5D" stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Circle r={24} fill="url(#starGlowL)" />
          <Path
            d="M0 -10 C1.8 -3.2 3.2 -1.8 10 0 C3.2 1.8 1.8 3.2 0 10 C-1.8 3.2 -3.2 1.8 -10 0 C-3.2 -1.8 -1.8 -3.2 0 -10Z"
            fill="#E9B879"
          />
          <Circle r={1.7} fill="#FFF0D2" />
        </Svg>
      </Animated.View>

      <Animated.View
        style={[
          styles.starItem,
          {
            left: width * 0.74 - 16,
            top: containerHeight * 0.32 - 16
          },
          starSmallStyle
        ]}
      >
        <Svg width={32} height={32} viewBox="-16 -16 32 32" fill="none">
          <Defs>
            <RadialGradient id="starGlowS">
              <Stop offset="0" stopColor="#FFF3D8" stopOpacity="0.9" />
              <Stop offset="0.38" stopColor="#E8B878" stopOpacity="0.35" />
              <Stop offset="1" stopColor="#D99D5D" stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Circle r={16} fill="url(#starGlowS)" />
          <Path
            d="M0 -7 C1.2 -2.2 2.2 -1.2 7 0 C2.2 1.2 1.2 2.2 0 7 C-1.2 2.2 -2.2 1.2 -7 0 C-2.2 -1.2 -1.2 -2.2 0 -7Z"
            fill="#DFAE73"
          />
          <Circle r={1.2} fill="#FFF1D5" />
        </Svg>
      </Animated.View>

      <Animated.View
        style={[
          styles.starItem,
          {
            left: width * 0.84 - 12,
            top: containerHeight * 0.74 - 12
          },
          starTinyStyle
        ]}
      >
        <Svg width={24} height={24} viewBox="-12 -12 24 24" fill="none">
          <Defs>
            <RadialGradient id="starGlowT">
              <Stop offset="0" stopColor="#FFF3D8" stopOpacity="0.9" />
              <Stop offset="0.38" stopColor="#E8B878" stopOpacity="0.35" />
              <Stop offset="1" stopColor="#D99D5D" stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Circle r={11} fill="url(#starGlowT)" />
          <Path
            d="M0 -5 C0.8 -1.5 1.5 -0.8 5 0 C1.5 0.8 0.8 1.5 0 5 C-0.8 1.5 -1.5 0.8 -5 0 C-1.5 -0.8 -0.8 -1.5 0 -5Z"
            fill="#D9A66D"
          />
        </Svg>
      </Animated.View>

      <Animated.View
        style={[
          styles.starItem,
          {
            left: width * 0.18 - 8,
            top: containerHeight * 0.73 - 8
          },
          glowDotsStyle
        ]}
      >
        <Svg width={16} height={16} viewBox="-8 -8 16 16" fill="none">
          <Defs>
            <RadialGradient id="dotGlow1">
              <Stop offset="0" stopColor="#FFF2D5" stopOpacity="1" />
              <Stop offset="0.28" stopColor="#EFC184" stopOpacity="0.82" />
              <Stop offset="1" stopColor="#D99D5D" stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Circle r={8} fill="url(#dotGlow1)" />
          <Circle r={1.65} fill="#F4D09A" />
        </Svg>
      </Animated.View>

      <Animated.View
        style={[
          styles.starItem,
          {
            left: width * 0.5 - 6,
            top: containerHeight * 0.22 - 6
          },
          glowDotsStyle
        ]}
      >
        <Svg width={12} height={12} viewBox="-6 -6 12 12" fill="none">
          <Defs>
            <RadialGradient id="dotGlow2">
              <Stop offset="0" stopColor="#FFF2D5" stopOpacity="1" />
              <Stop offset="0.28" stopColor="#EFC184" stopOpacity="0.82" />
              <Stop offset="1" stopColor="#D99D5D" stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Circle r={6} fill="url(#dotGlow2)" />
          <Circle r={1.25} fill="#EBC18A" />
        </Svg>
      </Animated.View>

      <Animated.View
        style={[
          styles.starItem,
          {
            left: width * 0.91 - 5,
            top: containerHeight * 0.21 - 5
          },
          starSmallStyle
        ]}
      >
        <Svg width={10} height={10} viewBox="-5 -5 10 10" fill="none">
          <Defs>
            <RadialGradient id="dotGlow3">
              <Stop offset="0" stopColor="#FFF2D5" stopOpacity="1" />
              <Stop offset="0.28" stopColor="#EFC184" stopOpacity="0.82" />
              <Stop offset="1" stopColor="#D99D5D" stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Circle r={5} fill="url(#dotGlow3)" />
          <Circle r={1.05} fill="#EBC18A" />
        </Svg>
      </Animated.View>

      <Animated.View
        style={[
          styles.starItem,
          {
            left: width * 0.08 - 5,
            top: containerHeight * 0.21 - 5
          },
          starTinyStyle
        ]}
      >
        <Svg width={10} height={10} viewBox="-5 -5 10 10" fill="none">
          <Defs>
            <RadialGradient id="dotGlow4">
              <Stop offset="0" stopColor="#FFF2D5" stopOpacity="1" />
              <Stop offset="0.28" stopColor="#EFC184" stopOpacity="0.82" />
              <Stop offset="1" stopColor="#D99D5D" stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Circle r={5} fill="url(#dotGlow4)" />
          <Circle r={1.05} fill="#EBC18A" />
        </Svg>
      </Animated.View>

      <Svg width={width} height={containerHeight} viewBox="0 0 1000 480" fill="none" style={StyleSheet.absoluteFill}>
        <Path
          d="M 500 240 C 390 65, 130 65, 130 240 C 130 415, 390 415, 500 240 C 610 65, 870 65, 870 240 C 870 415, 610 415, 500 240"
          stroke="#F6C98E"
          strokeWidth={6}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={[2, 14]}
          opacity={0.18}
        />
        <Path
          id="flight-path"
          d="M 500 240 C 390 65, 130 65, 130 240 C 130 415, 390 415, 500 240 C 610 65, 870 65, 870 240 C 870 415, 610 415, 500 240"
          stroke="#C9955F"
          strokeWidth={3}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={[2, 14]}
          opacity={0.92}
        />
      </Svg>

      <Animated.View
        style={[
          styles.butterflyContainer,
          { width: butterflyWidth, height: butterflyHeight },
          butterflyAnimatedStyle
        ]}
      >
        <Svg width={butterflyWidth} height={butterflyHeight} viewBox="0 0 240 190" fill="none">
          <Defs>
            <RadialGradient id="softGlow">
              <Stop offset="0" stopColor="#F6C98E" stopOpacity="0.34" />
              <Stop offset="1" stopColor="#F6C98E" stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Ellipse cx="120" cy="94" rx="100" ry="78" fill="url(#softGlow)" />
        </Svg>

        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            wingsFlapStyle
          ]}
        >
          <Svg width={butterflyWidth} height={butterflyHeight} viewBox="0 0 240 190" fill="none">
            <Defs>
              <LinearGradient id="wingGold" x1="0" y1="0" x2="1" y2="1">
                <Stop offset="0" stopColor="#FFF0D0" stopOpacity="0.96" />
                <Stop offset="0.48" stopColor="#E8B978" stopOpacity="0.82" />
                <Stop offset="1" stopColor="#A96F3E" stopOpacity="0.72" />
              </LinearGradient>
              <LinearGradient id="wingLight" x1="0" y1="0" x2="1" y2="1">
                <Stop offset="0" stopColor="#FFF4DA" stopOpacity="0.92" />
                <Stop offset="1" stopColor="#D99C5D" stopOpacity="0.68" />
              </LinearGradient>
            </Defs>
            <G id="leftWings">
              <Path
                d="M119 94 C99 72 89 36 63 25 C43 16 30 35 34 59 C38 82 70 99 119 99 C96 105 78 119 75 137 C72 155 92 163 107 148 C118 137 121 115 119 94Z"
                fill="url(#wingGold)"
                fillOpacity={0.83}
                stroke="#F7D8A6"
                strokeWidth={2}
                strokeLinejoin="round"
              />
              <Path
                d="M116 93 C96 69 85 43 65 31 M113 96 C86 82 59 75 39 57 M112 99 C85 96 59 94 42 83 M114 104 C96 115 82 128 78 143 M116 107 C107 124 103 139 104 151"
                stroke="#FFF0D2"
                strokeOpacity={0.72}
                strokeWidth={1.15}
                strokeLinecap="round"
              />
              <Path
                d="M119 96 C98 92 77 92 54 91 M119 97 C102 105 91 117 83 132"
                stroke="#D69C61"
                strokeOpacity={0.58}
                strokeWidth={0.8}
              />
              <Path
                d="M116 103 C103 115 99 135 108 148 C115 157 124 145 123 127 C122 116 120 108 116 103Z"
                fill="url(#wingLight)"
                fillOpacity={0.72}
                stroke="#F5D4A1"
                strokeWidth={1.25}
              />
            </G>
            <G id="rightWings">
              <Path
                d="M121 94 C141 72 151 36 177 25 C197 16 210 35 206 59 C202 82 170 99 121 99 C144 105 162 119 165 137 C168 155 148 163 133 148 C122 137 119 115 121 94Z"
                fill="url(#wingGold)"
                fillOpacity={0.83}
                stroke="#F7D8A6"
                strokeWidth={2}
                strokeLinejoin="round"
              />
              <Path
                d="M124 93 C144 69 155 43 175 31 M127 96 C154 82 181 75 201 57 M128 99 C155 96 181 94 198 83 M126 104 C144 115 158 128 162 143 M124 107 C133 124 137 139 136 151"
                stroke="#FFF0D2"
                strokeOpacity={0.72}
                strokeWidth={1.15}
                strokeLinecap="round"
              />
              <Path
                d="M121 96 C142 92 163 92 186 91 M121 97 C138 105 149 117 157 132"
                stroke="#D69C61"
                strokeOpacity={0.58}
                strokeWidth={0.8}
              />
              <Path
                d="M124 103 C137 115 141 135 132 148 C125 157 116 145 117 127 C118 116 120 108 124 103Z"
                fill="url(#wingLight)"
                fillOpacity={0.72}
                stroke="#F5D4A1"
                strokeWidth={1.25}
              />
            </G>
          </Svg>
        </Animated.View>

        <View style={StyleSheet.absoluteFill} pointerEvents="none">
          <Svg width={butterflyWidth} height={butterflyHeight} viewBox="0 0 240 190" fill="none">
            <Defs>
              <LinearGradient id="bodyGold" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor="#FFF0CB" />
                <Stop offset="1" stopColor="#B77B43" />
              </LinearGradient>
            </Defs>
            <G id="body">
              <Ellipse cx="120" cy="101" rx={4.2} ry={19} fill="url(#bodyGold)" stroke="#FFE8BE" strokeWidth={1} />
              <Circle cx="120" cy="79" r={5.2} fill="url(#bodyGold)" stroke="#FFE8BE" strokeWidth={1} />
              <Path
                d="M118 76 C112 67 106 64 101 62 M122 76 C128 67 134 64 139 62"
                stroke="#EBC38B"
                strokeWidth={1.5}
                strokeLinecap="round"
              />
              <Circle cx="101" cy="62" r={2} fill="#F9DCA9" />
              <Circle cx="139" cy="62" r={2} fill="#F9DCA9" />
            </G>
          </Svg>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  heroContainer: {
    position: 'relative',
    overflow: 'visible'
  },
  starItem: {
    position: 'absolute'
  },
  butterflyContainer: {
    position: 'absolute',
    left: 0,
    top: 0
  }
});
