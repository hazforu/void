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
  [500.0, 240.0, -34.38],
  [486.14, 221.28, -38.66],
  [471.14, 203.88, -42.84],
  [455.12, 187.79, -46.9],
  [438.2, 173.02, -50.85],
  [420.5, 159.57, -54.69],
  [401.03, 146.77, -58.65],
  [382.07, 136.03, -62.3],
  [361.53, 126.1, -66.09],
  [340.64, 117.65, -69.84],
  [318.36, 110.32, -73.78],
  [297.18, 104.91, -77.53],
  [274.91, 100.79, -81.56],
  [251.73, 98.24, -85.91],
  [229.0, 97.51, -90.47],
  [206.92, 98.6, -95.28],
  [184.63, 101.72, -100.72],
  [162.5, 107.13, -106.93],
  [140.96, 115.16, -114.11],
  [121.35, 125.59, -122.1],
  [102.54, 139.67, -131.73],
  [87.27, 155.87, -141.79],
  [75.08, 174.69, -152.34],
  [66.27, 196.14, -162.9],
  [61.46, 218.11, -172.18],
  [60.0, 241.14, -180.37],
  [61.6, 262.93, -188.23],
  [66.57, 284.8, -197.53],
  [75.52, 306.15, -208.11],
  [87.85, 324.86, -218.64],
  [103.24, 340.95, -228.67],
  [122.16, 354.91, -238.27],
  [141.86, 365.24, -246.22],
  [163.47, 373.16, -253.37],
  [185.67, 378.48, -259.55],
  [208.01, 381.49, -264.97],
  [230.13, 382.5, -269.77],
  [252.88, 381.68, -274.31],
  [276.08, 379.03, -278.66],
  [298.36, 374.83, -282.68],
  [319.53, 369.33, -286.42],
  [341.8, 361.92, -290.36],
  [362.68, 353.39, -294.11],
  [383.2, 343.37, -297.91],
  [402.13, 332.56, -301.57],
  [421.56, 319.67, -305.53],
  [439.22, 306.15, -309.38],
  [456.09, 291.3, -313.34],
  [472.05, 275.14, -317.4],
  [486.98, 257.66, -321.59],
  [500.78, 238.86, -325.37],
  [513.86, 221.28, -321.34],
  [528.86, 203.88, -317.16],
  [544.88, 187.79, -313.1],
  [561.8, 173.02, -309.15],
  [579.5, 159.57, -305.31],
  [598.97, 146.77, -301.35],
  [617.93, 136.03, -297.7],
  [638.47, 126.1, -293.91],
  [659.36, 117.65, -290.16],
  [681.64, 110.32, -286.22],
  [702.82, 104.91, -282.47],
  [725.09, 100.79, -278.44],
  [748.27, 98.24, -274.09],
  [771.0, 97.51, -269.53],
  [793.08, 98.6, -264.72],
  [815.37, 101.72, -259.28],
  [837.5, 107.13, -253.07],
  [859.04, 115.16, -245.89],
  [878.65, 125.59, -237.9],
  [897.46, 139.67, -228.27],
  [912.73, 155.87, -218.21],
  [924.92, 174.69, -207.66],
  [933.73, 196.14, -197.1],
  [938.54, 218.11, -187.82],
  [940.0, 240.0, -180.0],
  [938.4, 262.93, -171.77],
  [933.43, 284.8, -162.47],
  [924.48, 306.15, -151.89],
  [912.15, 324.86, -141.36],
  [896.76, 340.95, -131.33],
  [877.84, 354.91, -121.73],
  [858.14, 365.24, -113.78],
  [836.53, 373.16, -106.63],
  [814.33, 378.48, -100.45],
  [791.99, 381.49, -95.03],
  [769.87, 382.5, -90.23],
  [747.12, 381.68, -85.69],
  [723.92, 379.03, -81.34],
  [701.64, 374.83, -77.32],
  [680.47, 369.33, -73.58],
  [658.2, 361.92, -69.64],
  [637.32, 353.39, -65.89],
  [616.8, 343.37, -62.09],
  [597.87, 332.56, -58.43],
  [578.44, 319.67, -54.47],
  [560.78, 306.15, -50.62],
  [543.91, 291.3, -46.66],
  [527.95, 275.14, -42.6],
  [513.02, 257.66, -38.41]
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
          d="M 500 240 C 370 50, 60 50, 60 240 C 60 430, 370 430, 500 240 C 630 50, 940 50, 940 240 C 940 430, 630 430, 500 240"
          stroke="#F6C98E"
          strokeWidth={6}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={[2, 14]}
          opacity={0.18}
        />
        <Path
          id="flight-path"
          d="M 500 240 C 370 50, 60 50, 60 240 C 60 430, 370 430, 500 240 C 630 50, 940 50, 940 240 C 940 430, 630 430, 500 240"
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
    overflow: 'hidden'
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
