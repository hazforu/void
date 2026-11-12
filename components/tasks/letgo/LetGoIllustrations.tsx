import React from 'react';
import Svg, {
  G,
  Path,
  Circle,
  Rect,
  Defs,
  LinearGradient,
  RadialGradient,
  Stop
} from 'react-native-svg';

export function ButterflyHeroSvg({ width = 340, height = 190 }: { width?: number; height?: number }) {
  return (
    <Svg width={width} height={height} viewBox="0 0 340 190" fill="none">
      <Defs>
        <RadialGradient id="heroGoldenHalo" cx="50%" cy="40%" r="55%">
          <Stop offset="0%" stopColor="#FFE082" stopOpacity="0.45" />
          <Stop offset="35%" stopColor="#D4A373" stopOpacity="0.22" />
          <Stop offset="70%" stopColor="#4A3423" stopOpacity="0.08" />
          <Stop offset="100%" stopColor="#0C0A09" stopOpacity="0" />
        </RadialGradient>
        <LinearGradient id="heroHillBackGrad" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0%" stopColor="#32251D" />
          <Stop offset="100%" stopColor="#1B140F" />
        </LinearGradient>
        <LinearGradient id="heroHillFrontGrad" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0%" stopColor="#251B15" />
          <Stop offset="100%" stopColor="#0F0C09" />
        </LinearGradient>
      </Defs>

      <Circle cx="170" cy="75" r="95" fill="url(#heroGoldenHalo)" />

      <Circle cx="70" cy="45" r="1.5" fill="#FFEAA7" opacity="0.75" />
      <Circle cx="115" cy="30" r="1" fill="#FAF5EE" opacity="0.6" />
      <Circle cx="230" cy="35" r="1.5" fill="#FFEAA7" opacity="0.7" />
      <Circle cx="275" cy="50" r="1" fill="#FAF5EE" opacity="0.5" />
      <Circle cx="150" cy="20" r="1.2" fill="#FAF5EE" opacity="0.6" />
      <Circle cx="195" cy="22" r="1" fill="#FFEAA7" opacity="0.65" />

      <Path
        d="M0 160 Q85 118 170 128 Q255 138 340 120 L340 190 L0 190 Z"
        fill="url(#heroHillBackGrad)"
      />

      <Path
        d="M0 190 L0 148 Q80 122 170 142 Q260 162 340 138 L340 190 Z"
        fill="url(#heroHillFrontGrad)"
      />

      <Path
        d="M26 150 C28 140, 36 138, 42 144 C38 152, 30 154, 26 150 Z"
        fill="#3A2D23"
      />
      <Path
        d="M48 144 C50 136, 56 135, 60 140 C57 146, 52 148, 48 144 Z"
        fill="#4A392D"
      />
      <Path
        d="M280 146 C284 138, 292 139, 294 146 C288 151, 282 150, 280 146 Z"
        fill="#3A2D23"
      />
      <Path
        d="M305 142 C308 134, 316 136, 318 142 C312 147, 307 146, 305 142 Z"
        fill="#4A392D"
      />

      <G transform="translate(170, 72)">
        <Circle cx="0" cy="0" r="28" fill="#FFE699" opacity="0.32" />

        <Path
          d="M-2 -18 Q-24 -30 -26 -6 Q-18 12 -2 0 Z"
          fill="#FCE082"
        />
        <Path
          d="M2 -18 Q24 -30 26 -6 Q18 12 2 0 Z"
          fill="#FCE082"
        />

        <Path
          d="M-2 -15 Q-18 -23 -19 -6 Q-14 6 -2 0 Z"
          fill="#FFF3C4"
          opacity="0.65"
        />
        <Path
          d="M2 -15 Q18 -23 19 -6 Q14 6 2 0 Z"
          fill="#FFF3C4"
          opacity="0.65"
        />

        <Path
          d="M-2 3 Q-18 14 -12 26 Q-3 22 -2 6 Z"
          fill="#E5B242"
        />
        <Path
          d="M2 3 Q18 14 12 26 Q3 22 2 6 Z"
          fill="#E5B242"
        />

        <Path
          d="M0 -22 L0 14"
          stroke="#422E1B"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <Path
          d="M-1 -20 Q-6 -28 -10 -28"
          stroke="#422E1B"
          strokeWidth="1.2"
          strokeLinecap="round"
          fill="none"
        />
        <Path
          d="M1 -20 Q6 -28 10 -28"
          stroke="#422E1B"
          strokeWidth="1.2"
          strokeLinecap="round"
          fill="none"
        />
      </G>
    </Svg>
  );
}

export function MilestoneSproutSvg({
  earned = false,
  size = 36
}: {
  earned?: boolean;
  size?: number;
}) {
  const fillColor = earned ? '#D4A373' : 'none';
  const strokeColor = earned ? '#D4A373' : '#736B63';
  const groundColor = earned ? '#D4A373' : '#524B43';

  return (
    <Svg width={size} height={size} viewBox="0 0 36 36" fill="none">
      <Path
        d="M8 30 L28 30"
        stroke={groundColor}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <Path
        d="M18 30 L18 16"
        stroke={strokeColor}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <Path
        d="M18 20 C18 14 11 11 8 13 C7 18 13 22 18 20 Z"
        fill={fillColor}
        stroke={strokeColor}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <Path
        d="M18 16 C18 10 25 7 28 9 C29 14 23 18 18 16 Z"
        fill={fillColor}
        stroke={strokeColor}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <Path
        d="M18 14 C17 11 17 8 18 6 C19 8 19 11 18 14 Z"
        fill={fillColor}
        stroke={strokeColor}
        strokeWidth="1.2"
      />
    </Svg>
  );
}

export function JarIconSvg({
  size = 22,
  color = '#FAF5EE',
  hasDot = false
}: {
  size?: number;
  color?: string;
  hasDot?: boolean;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M8 3 H16"
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <Path
        d="M9 3 V5 H15 V3"
        stroke={color}
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M7 6 C6.4 6 6 6.5 6 7.2 L6 18.5 C6 20 7.2 21 8.8 21 H15.2 C16.8 21 18 20 18 18.5 L18 7.2 C18 6.5 17.6 6 17 6 Z"
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M8.5 9 V17"
        stroke={color}
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.35"
      />
      {hasDot && (
        <Circle cx="19" cy="5" r="3" fill="#D4A373" />
      )}
    </Svg>
  );
}

export function FireflyJarIllustrationSvg({
  width = 240,
  height = 260
}: {
  width?: number;
  height?: number;
}) {
  return (
    <Svg width={width} height={height} viewBox="0 0 240 260" fill="none">
      <Defs>
        <RadialGradient id="jarWarmInnerAura" cx="50%" cy="50%" r="50%">
          <Stop offset="0%" stopColor="#FFE082" stopOpacity="0.45" />
          <Stop offset="50%" stopColor="#D4A373" stopOpacity="0.2" />
          <Stop offset="100%" stopColor="#0C0A09" stopOpacity="0" />
        </RadialGradient>
        <LinearGradient id="jarGlassReflection" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0%" stopColor="#FAF5EE" stopOpacity="0.3" />
          <Stop offset="40%" stopColor="#FAF5EE" stopOpacity="0.06" />
          <Stop offset="100%" stopColor="#FAF5EE" stopOpacity="0.18" />
        </LinearGradient>
        <LinearGradient id="woodPedestalGrad" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0%" stopColor="#3E2B1F" />
          <Stop offset="50%" stopColor="#5A3E2C" />
          <Stop offset="100%" stopColor="#2E1F16" />
        </LinearGradient>
      </Defs>

      <Circle cx="120" cy="130" r="85" fill="url(#jarWarmInnerAura)" />

      <Path
        d="M45 236 C65 228, 175 228, 195 236 C205 244, 185 252, 120 252 C55 252, 35 244, 45 236 Z"
        fill="#1C140F"
      />

      <Rect x="60" y="210" width="120" height="20" rx="6" fill="url(#woodPedestalGrad)" />
      <Rect x="64" y="210" width="112" height="3" rx="1.5" fill="#845D42" opacity="0.6" />

      <Rect x="98" y="58" width="44" height="10" rx="3" fill="#4A3425" />
      <Rect x="94" y="66" width="52" height="6" rx="2" fill="#382519" />

      <Path
        d="M94 72 C80 78 74 88 74 104 L74 190 C74 204 84 212 100 212 L140 212 C156 212 166 204 166 190 L166 104 C166 88 160 78 146 72 Z"
        fill="#181310"
        stroke="url(#jarGlassReflection)"
        strokeWidth="2"
      />

      <Path
        d="M82 100 Q80 145 83 194"
        stroke="#FAF5EE"
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity="0.35"
      />

      <G transform="translate(108, 126)">
        <Circle cx="0" cy="0" r="10" fill="#FFEAA7" opacity="0.35" />
        <Circle cx="0" cy="0" r="3" fill="#FFF3D0" />
        <Path d="M-2 -3 Q-7 -7 -5 -1 Q-2 1 -1 0 Z" fill="#FCE082" />
        <Path d="M2 -3 Q7 -7 5 -1 Q2 1 1 0 Z" fill="#FCE082" />
      </G>

      <G transform="translate(132, 154)">
        <Circle cx="0" cy="0" r="12" fill="#FFEAA7" opacity="0.4" />
        <Circle cx="0" cy="0" r="3.5" fill="#FFF3D0" />
        <Path d="M-2 -3 Q-8 -8 -6 -1 Q-2 1 -1 0 Z" fill="#FCE082" />
        <Path d="M2 -3 Q8 -8 6 -1 Q2 1 1 0 Z" fill="#FCE082" />
      </G>

      <G transform="translate(118, 178)">
        <Circle cx="0" cy="0" r="9" fill="#FFEAA7" opacity="0.3" />
        <Circle cx="0" cy="0" r="2.8" fill="#FFF3D0" />
        <Path d="M-2 -3 Q-6 -6 -4 -1 Q-2 1 -1 0 Z" fill="#FCE082" />
        <Path d="M2 -3 Q6 -6 4 -1 Q2 1 1 0 Z" fill="#FCE082" />
      </G>

      <Path
        d="M44 226 C48 214, 58 212, 62 218 C58 226, 50 228, 44 226 Z"
        fill="#556B4E"
      />
      <Path
        d="M196 224 C192 212, 182 214, 180 220 C184 228, 192 228, 196 224 Z"
        fill="#667C5E"
      />
      <Circle cx="48" cy="214" r="3" fill="#D4A373" />
      <Circle cx="192" cy="216" r="3" fill="#E8B88A" />
      <Circle cx="58" cy="204" r="1.5" fill="#FFEAA7" opacity="0.8" />
      <Circle cx="180" cy="202" r="1.5" fill="#FFEAA7" opacity="0.8" />
    </Svg>
  );
}

export function MilestoneCelebrationSvg({
  width = 240,
  height = 180
}: {
  width?: number;
  height?: number;
}) {
  return (
    <Svg width={width} height={height} viewBox="0 0 240 180" fill="none">
      <Defs>
        <RadialGradient id="milestoneAura" cx="50%" cy="50%" r="50%">
          <Stop offset="0%" stopColor="#FFE082" stopOpacity="0.45" />
          <Stop offset="45%" stopColor="#D4A373" stopOpacity="0.2" />
          <Stop offset="100%" stopColor="#0C0A09" stopOpacity="0" />
        </RadialGradient>
      </Defs>

      <Circle cx="120" cy="90" r="80" fill="url(#milestoneAura)" />

      <Circle cx="60" cy="40" r="1.5" fill="#FAF5EE" opacity="0.8" />
      <Circle cx="180" cy="45" r="1.5" fill="#FAF5EE" opacity="0.8" />
      <Circle cx="45" cy="110" r="1.2" fill="#FFEAA7" opacity="0.7" />
      <Circle cx="195" cy="115" r="1.2" fill="#FFEAA7" opacity="0.7" />

      <G transform="translate(120, 100)">
        <Circle cx="0" cy="0" r="24" fill="#D4A373" opacity="0.2" />
        <Path d="M0 -22 C6 -14, 6 -4, 0 0 C-6 -4, -6 -14, 0 -22 Z" fill="#FCE082" />
        <Path d="M22 0 C14 6, 4 6, 0 0 C4 -6, 14 -6, 22 0 Z" fill="#FCE082" />
        <Path d="M0 22 C-6 14, -6 4, 0 0 C6 4, 6 14, 0 22 Z" fill="#FCE082" />
        <Path d="M-22 0 C-14 -6, -4 -6, 0 0 C-4 6, -14 6, -22 0 Z" fill="#FCE082" />
        <Circle cx="0" cy="0" r="6" fill="#422E1B" />
        <Circle cx="0" cy="0" r="4" fill="#FFEAA7" />
      </G>

      <G transform="translate(68, 70)">
        <Circle cx="0" cy="0" r="12" fill="#FFE699" opacity="0.3" />
        <Path d="M-1 -10 Q-12 -16 -13 -3 Q-9 6 -1 0 Z" fill="#FCE082" />
        <Path d="M1 -10 Q12 -16 13 -3 Q9 6 1 0 Z" fill="#FCE082" />
        <Path d="M-1 2 Q-9 8 -6 14 Q-1 12 -1 3 Z" fill="#E5B242" />
        <Path d="M1 2 Q9 8 6 14 Q1 12 1 3 Z" fill="#E5B242" />
        <Path d="M0 -11 L0 7" stroke="#422E1B" strokeWidth="1" strokeLinecap="round" />
      </G>

      <G transform="translate(172, 70)">
        <Circle cx="0" cy="0" r="12" fill="#FFE699" opacity="0.3" />
        <Path d="M-1 -10 Q-12 -16 -13 -3 Q-9 6 -1 0 Z" fill="#FCE082" />
        <Path d="M1 -10 Q12 -16 13 -3 Q9 6 1 0 Z" fill="#FCE082" />
        <Path d="M-1 2 Q-9 8 -6 14 Q-1 12 -1 3 Z" fill="#E5B242" />
        <Path d="M1 2 Q9 8 6 14 Q1 12 1 3 Z" fill="#E5B242" />
        <Path d="M0 -11 L0 7" stroke="#422E1B" strokeWidth="1" strokeLinecap="round" />
      </G>
    </Svg>
  );
}

