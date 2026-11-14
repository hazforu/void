import React from 'react';
import Svg, {
  Circle,
  Ellipse,
  G,
  Defs,
  RadialGradient,
  LinearGradient,
  Stop,
  Path
} from 'react-native-svg';

export function FireflySvg({
  size = 32,
  idPrefix = 'ff'
}: {
  size?: number;
  idPrefix?: string;
}) {
  const haloId = `${idPrefix}_halo`;
  const wingId = `${idPrefix}_wing`;

  return (
    <Svg width={size} height={size} viewBox="0 0 160 160">
      <Defs>
        <RadialGradient id={haloId} cx="50%" cy="50%" r="50%">
          <Stop offset="0%" stopColor="#ffe7a1" stopOpacity={0.75} />
          <Stop offset="35%" stopColor="#f4c56e" stopOpacity={0.24} />
          <Stop offset="100%" stopColor="#f4c56e" stopOpacity={0} />
        </RadialGradient>
        <LinearGradient id={wingId} x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0%" stopColor="#fff0c4" stopOpacity={0.9} />
          <Stop offset="100%" stopColor="#d7a45f" stopOpacity={0.35} />
        </LinearGradient>
      </Defs>
      <Circle cx="80" cy="80" r="75" fill={`url(#${haloId})`} />
      <G fill={`url(#${wingId})`} stroke="#f5d9a3" strokeOpacity={0.8} strokeWidth="2">
        <Ellipse cx="61" cy="65" rx="17" ry="30" transform="rotate(-35 61 65)" />
        <Ellipse cx="98" cy="65" rx="17" ry="30" transform="rotate(35 98 65)" />
        <Ellipse cx="65" cy="95" rx="13" ry="22" transform="rotate(35 65 95)" />
        <Ellipse cx="95" cy="95" rx="13" ry="22" transform="rotate(-35 95 95)" />
      </G>
      <Ellipse cx="80" cy="82" rx="8" ry="19" fill="#6c4a28" />
      <Circle cx="80" cy="104" r="9" fill="#fff1a8" />
      <Circle cx="80" cy="104" r="5" fill="#fffbe0" />
    </Svg>
  );
}

export function FireflyGlowSvg({
  size = 48,
  idPrefix = 'glow'
}: {
  size?: number;
  idPrefix?: string;
}) {
  const gradId = `${idPrefix}_grad`;

  return (
    <Svg width={size} height={size} viewBox="0 0 240 240">
      <Defs>
        <RadialGradient id={gradId} cx="50%" cy="50%" r="50%">
          <Stop offset="0%" stopColor="#fff0a8" stopOpacity={0.95} />
          <Stop offset="18%" stopColor="#f6c66f" stopOpacity={0.45} />
          <Stop offset="55%" stopColor="#e9ad5b" stopOpacity={0.12} />
          <Stop offset="100%" stopColor="#e9ad5b" stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Circle cx="120" cy="120" r="120" fill={`url(#${gradId})`} />
    </Svg>
  );
}

export function GoldSparklesSvg({
  width = 160,
  height = 160
}: {
  width?: number;
  height?: number;
}) {
  return (
    <Svg width={width} height={height} viewBox="0 0 240 240">
      <G fill="#e8b777">
        <Path d="M55 12 Q61 48 96 55 Q61 62 55 98 Q49 62 14 55 Q49 48 55 12Z" />
        <Path
          d="M174 115 Q179 144 208 149 Q179 154 174 183 Q169 154 140 149 Q169 144 174 115Z"
          opacity={0.75}
        />
        <Circle cx="118" cy="35" r="4" />
        <Circle cx="35" cy="166" r="3" />
        <Circle cx="210" cy="54" r="3" />
      </G>
    </Svg>
  );
}

export function GoldParticlesSvg({
  width = 180,
  height = 180,
  idPrefix = 'part'
}: {
  width?: number;
  height?: number;
  idPrefix?: string;
}) {
  const gradId = `${idPrefix}_grad`;

  return (
    <Svg width={width} height={height} viewBox="0 0 300 300">
      <Defs>
        <RadialGradient id={gradId} cx="50%" cy="50%" r="50%">
          <Stop offset="0%" stopColor="#fff0b2" />
          <Stop offset="35%" stopColor="#e8b777" stopOpacity={0.7} />
          <Stop offset="100%" stopColor="#e8b777" stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <G fill={`url(#${gradId})`}>
        <Circle cx="45" cy="70" r="13" />
        <Circle cx="180" cy="42" r="9" />
        <Circle cx="245" cy="180" r="15" />
        <Circle cx="95" cy="245" r="10" />
        <Circle cx="160" cy="150" r="6" />
      </G>
    </Svg>
  );
}

export function JarAmbientHaloSvg({
  size = 320,
  idPrefix = 'halo'
}: {
  size?: number;
  idPrefix?: string;
}) {
  const gradId = `${idPrefix}_grad`;

  return (
    <Svg width={size} height={size} viewBox="0 0 320 320">
      <Defs>
        <RadialGradient id={gradId} cx="50%" cy="50%" r="50%">
          <Stop offset="0%" stopColor="#F6C98E" stopOpacity={0.34} />
          <Stop offset="45%" stopColor="#E8B878" stopOpacity={0.14} />
          <Stop offset="100%" stopColor="#E8B878" stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Circle cx="160" cy="160" r="160" fill={`url(#${gradId})`} />
    </Svg>
  );
}

