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

export function LanternIllustrationSvg({ width = 240, height = 180 }: { width?: number; height?: number }) {
  return (
    <Svg width={width} height={height} viewBox="0 0 240 180" fill="none">
      <Defs>
        <RadialGradient id="lanternWarmGlow" cx="50%" cy="45%" r="55%">
          <Stop offset="0%" stopColor="#FFE4A0" stopOpacity="0.45" />
          <Stop offset="50%" stopColor="#D4A373" stopOpacity="0.18" />
          <Stop offset="100%" stopColor="#1B1511" stopOpacity="0" />
        </RadialGradient>
        <LinearGradient id="bookCoverGrad" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0%" stopColor="#3A281E" />
          <Stop offset="50%" stopColor="#4A3428" />
          <Stop offset="100%" stopColor="#2E2018" />
        </LinearGradient>
        <LinearGradient id="bookPageGrad" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0%" stopColor="#C9B6A1" />
          <Stop offset="100%" stopColor="#DFD0C0" />
        </LinearGradient>
        <RadialGradient id="flameGrad" cx="50%" cy="50%" r="50%">
          <Stop offset="0%" stopColor="#FFF9E6" />
          <Stop offset="60%" stopColor="#FFCC66" />
          <Stop offset="100%" stopColor="#D4A373" />
        </RadialGradient>
      </Defs>

      <Circle cx="120" cy="85" r="75" fill="url(#lanternWarmGlow)" />

      <Path
        d="M50 162 C70 158, 170 158, 190 162 C195 168, 185 174, 120 174 C55 174, 45 168, 50 162 Z"
        fill="#1E1915"
      />

      <Rect x="65" y="142" width="110" height="14" rx="2" fill="url(#bookCoverGrad)" />
      <Rect x="70" y="140" width="102" height="4" fill="url(#bookPageGrad)" />
      <Rect x="64" y="137" width="112" height="3" fill="#2E2018" />

      <Rect x="74" y="124" width="92" height="13" rx="2" fill="#2A1E17" />
      <Rect x="78" y="122" width="86" height="4" fill="url(#bookPageGrad)" />
      <Rect x="73" y="119" width="94" height="3" fill="#201712" />

      <Rect x="96" y="66" width="48" height="52" rx="4" fill="#221813" stroke="#523B2D" strokeWidth="2" />
      <Rect x="100" y="70" width="40" height="44" rx="2" fill="#181310" opacity="0.85" />

      <Circle cx="120" cy="92" r="14" fill="url(#flameGrad)" opacity="0.3" />
      <Path
        d="M120 84 C117 88, 116 91, 117 94 C118 97, 122 97, 123 94 C124 91, 123 88, 120 84 Z"
        fill="url(#flameGrad)"
      />

      <Path d="M100 66 L120 54 L140 66 Z" fill="#3D2B20" />
      <Circle cx="120" cy="52" r="4" fill="#523B2D" />
      <Path
        d="M116 48 C116 43, 124 43, 124 48"
        stroke="#523B2D"
        strokeWidth="2"
        fill="none"
      />

      <Path
        d="M58 150 C62 144, 68 142, 72 146 C70 152, 64 154, 58 150 Z"
        fill="#556B4E"
      />
      <Path
        d="M178 148 C182 142, 188 144, 186 150 C182 154, 176 152, 178 148 Z"
        fill="#667C5E"
      />
      <Circle cx="62" cy="142" r="2.5" fill="#D4A373" />
      <Circle cx="182" cy="144" r="2.5" fill="#E8B88A" />
      <Circle cx="90" cy="155" r="1.5" fill="#FAF5EE" opacity="0.6" />
      <Circle cx="155" cy="154" r="1.5" fill="#FAF5EE" opacity="0.6" />
      <Circle cx="138" cy="74" r="1" fill="#FFE4A0" opacity="0.8" />
      <Circle cx="102" cy="78" r="1" fill="#FFE4A0" opacity="0.7" />
    </Svg>
  );
}

export function BookSproutIllustrationSvg({ width = 200, height = 150 }: { width?: number; height?: number }) {
  return (
    <Svg width={width} height={height} viewBox="0 0 200 150" fill="none">
      <Defs>
        <RadialGradient id="bookAmbientGlow" cx="50%" cy="40%" r="55%">
          <Stop offset="0%" stopColor="#8A9A86" stopOpacity="0.25" />
          <Stop offset="60%" stopColor="#D4A373" stopOpacity="0.1" />
          <Stop offset="100%" stopColor="#1B1511" stopOpacity="0" />
        </RadialGradient>
        <LinearGradient id="pageGradLeft" x1="1" y1="0" x2="0" y2="0">
          <Stop offset="0%" stopColor="#C8BAA8" />
          <Stop offset="100%" stopColor="#E6DAD0" />
        </LinearGradient>
        <LinearGradient id="pageGradRight" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0%" stopColor="#C8BAA8" />
          <Stop offset="100%" stopColor="#E6DAD0" />
        </LinearGradient>
      </Defs>

      <Circle cx="100" cy="70" r="65" fill="url(#bookAmbientGlow)" />

      <Path
        d="M36 112 Q100 120 100 114 Q100 120 164 112 L168 116 Q100 125 100 118 Q100 125 32 116 Z"
        fill="#2E2018"
      />

      <Path
        d="M38 108 Q70 104 100 112 L100 114 Q70 107 38 111 Z"
        fill="#8C7A6B"
      />
      <Path
        d="M162 108 Q130 104 100 112 L100 114 Q130 107 162 111 Z"
        fill="#8C7A6B"
      />

      <Path
        d="M40 106 Q70 96 99 110 L99 112 Q70 99 40 109 Z"
        fill="url(#pageGradLeft)"
      />
      <Path
        d="M160 106 Q130 96 101 110 L101 112 Q130 99 160 109 Z"
        fill="url(#pageGradRight)"
      />

      <Path
        d="M100 110 Q98 75 100 52"
        stroke="#5C7A54"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />

      <Path
        d="M100 78 C90 75 80 65 84 56 C94 56 98 68 100 78 Z"
        fill="#6E8E64"
      />
      <Path
        d="M100 68 C110 65 120 55 116 46 C106 46 102 58 100 68 Z"
        fill="#7EA273"
      />
      <Path
        d="M100 52 C95 44 96 34 100 30 C104 34 105 44 100 52 Z"
        fill="#92B986"
      />

      <Circle cx="84" cy="52" r="1.5" fill="#FFEAA7" opacity="0.8" />
      <Circle cx="120" cy="42" r="1.5" fill="#FFEAA7" opacity="0.8" />
      <Circle cx="100" cy="24" r="2" fill="#FFF3D0" opacity="0.9" />
    </Svg>
  );
}

export function JarButterflyIllustrationSvg({ width = 200, height = 180 }: { width?: number; height?: number }) {
  return (
    <Svg width={width} height={height} viewBox="0 0 200 180" fill="none">
      <Defs>
        <RadialGradient id="jarAuraGlow" cx="50%" cy="50%" r="55%">
          <Stop offset="0%" stopColor="#F5D076" stopOpacity="0.35" />
          <Stop offset="45%" stopColor="#D4A373" stopOpacity="0.15" />
          <Stop offset="100%" stopColor="#1B1511" stopOpacity="0" />
        </RadialGradient>
        <LinearGradient id="glassReflect" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0%" stopColor="#FAF5EE" stopOpacity="0.25" />
          <Stop offset="50%" stopColor="#FAF5EE" stopOpacity="0.05" />
          <Stop offset="100%" stopColor="#FAF5EE" stopOpacity="0.15" />
        </LinearGradient>
      </Defs>

      <Circle cx="100" cy="95" r="75" fill="url(#jarAuraGlow)" />

      <Path
        d="M60 162 C75 158, 125 158, 140 162 C145 166, 135 170, 100 170 C65 170, 55 166, 60 162 Z"
        fill="#1C1713"
      />

      <Rect x="82" y="42" width="36" height="8" rx="2" fill="#523F32" />
      <Rect x="80" y="48" width="40" height="4" rx="1" fill="#3D2D22" />

      <Path
        d="M80 52 C72 56 68 64 68 76 L68 136 C68 146 76 154 90 154 L110 154 C124 154 132 146 132 136 L132 76 C132 64 128 56 120 52 Z"
        fill="#181310"
        stroke="url(#glassReflect)"
        strokeWidth="1.5"
      />

      <Path
        d="M74 72 Q72 100 75 136"
        stroke="#FAF5EE"
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.3"
      />

      <G transform="translate(100, 96)">
        <Circle cx="0" cy="0" r="14" fill="#FFDF85" opacity="0.35" />
        <Path
          d="M-1 -12 Q-14 -18 -16 -4 Q-12 6 -1 0 Z"
          fill="#F5C75B"
        />
        <Path
          d="M1 -12 Q14 -18 16 -4 Q12 6 1 0 Z"
          fill="#F5C75B"
        />
        <Path
          d="M-1 2 Q-12 8 -8 15 Q-2 14 -1 4 Z"
          fill="#E5B242"
        />
        <Path
          d="M1 2 Q12 8 8 15 Q2 14 1 4 Z"
          fill="#E5B242"
        />
        <Path
          d="M0 -14 L0 8"
          stroke="#47321F"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </G>

      <Circle cx="76" cy="104" r="1.5" fill="#FFEAA7" opacity="0.7" />
      <Circle cx="122" cy="85" r="1.5" fill="#FFEAA7" opacity="0.7" />
      <Circle cx="108" cy="132" r="1.2" fill="#FFEAA7" opacity="0.5" />
      <Circle cx="50" cy="115" r="1.2" fill="#D4A373" opacity="0.6" />
      <Circle cx="150" cy="120" r="1.2" fill="#D4A373" opacity="0.6" />
    </Svg>
  );
}

export function ButterflyHaloSvg({ size = 160 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 160 160" fill="none">
      <Defs>
        <RadialGradient id="haloRadial" cx="50%" cy="50%" r="50%">
          <Stop offset="0%" stopColor="#F5D076" stopOpacity="0.4" />
          <Stop offset="50%" stopColor="#D4A373" stopOpacity="0.15" />
          <Stop offset="100%" stopColor="#1B1511" stopOpacity="0" />
        </RadialGradient>
      </Defs>

      <Circle cx="80" cy="80" r="70" fill="url(#haloRadial)" />

      <Circle
        cx="80"
        cy="80"
        r="54"
        stroke="#D4A373"
        strokeWidth="1"
        strokeDasharray="4 6"
        opacity="0.4"
      />
      <Circle
        cx="80"
        cy="80"
        r="62"
        stroke="#8A9A86"
        strokeWidth="1"
        strokeDasharray="2 8"
        opacity="0.3"
      />

      <G transform="translate(80, 80)">
        <Circle cx="0" cy="0" r="22" fill="#FFE699" opacity="0.25" />

        <Path
          d="M-2 -18 Q-22 -28 -24 -6 Q-18 10 -2 0 Z"
          fill="#F7CE65"
        />
        <Path
          d="M2 -18 Q22 -28 24 -6 Q18 10 2 0 Z"
          fill="#F7CE65"
        />
        <Path
          d="M-2 3 Q-18 12 -12 24 Q-3 20 -2 6 Z"
          fill="#E5B242"
        />
        <Path
          d="M2 3 Q18 12 12 24 Q3 20 2 6 Z"
          fill="#E5B242"
        />
        <Path
          d="M0 -20 L0 12"
          stroke="#3D2918"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <Path
          d="M-1 -19 Q-5 -25 -8 -26"
          stroke="#3D2918"
          strokeWidth="1"
          strokeLinecap="round"
          fill="none"
        />
        <Path
          d="M1 -19 Q5 -25 8 -26"
          stroke="#3D2918"
          strokeWidth="1"
          strokeLinecap="round"
          fill="none"
        />
      </G>

      <Circle cx="40" cy="50" r="1.5" fill="#FAF5EE" opacity="0.6" />
      <Circle cx="120" cy="50" r="1.5" fill="#FAF5EE" opacity="0.6" />
      <Circle cx="35" cy="110" r="1.5" fill="#D4A373" opacity="0.6" />
      <Circle cx="125" cy="110" r="1.5" fill="#D4A373" opacity="0.6" />
    </Svg>
  );
}

export function SoftHeartSvg({ size = 80 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 80 80" fill="none">
      <Defs>
        <RadialGradient id="heartGlow" cx="50%" cy="50%" r="50%">
          <Stop offset="0%" stopColor="#E06B6B" stopOpacity="0.25" />
          <Stop offset="100%" stopColor="#1B1511" stopOpacity="0" />
        </RadialGradient>
      </Defs>
      <Circle cx="40" cy="40" r="36" fill="url(#heartGlow)" />
      <Path
        d="M40 58 C24 46 16 36 16 26 C16 18 22 14 28 14 C33 14 37 17 40 21 C43 17 47 14 52 14 C58 14 64 18 64 26 C64 36 56 46 40 58 Z"
        stroke="#E06B6B"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </Svg>
  );
}

