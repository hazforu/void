import React from 'react';
import Svg, {
  Circle,
  Ellipse,
  Defs,
  RadialGradient,
  LinearGradient,
  Stop,
  Path
} from 'react-native-svg';

export function FireflyWingsSvg({
  size = 32,
  idPrefix = 'ffw'
}: {
  size?: number;
  idPrefix?: string;
}) {
  const wingGradId = `${idPrefix}_wing_grad`;
  const height = Math.round((200 / 240) * size);

  return (
    <Svg width={size} height={height} viewBox="0 0 240 200">
      <Defs>
        <LinearGradient id={wingGradId} x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0%" stopColor="#fff8d9" stopOpacity={0.82} />
          <Stop offset="55%" stopColor="#f6d99a" stopOpacity={0.38} />
          <Stop offset="100%" stopColor="#dca85a" stopOpacity={0.16} />
        </LinearGradient>
      </Defs>

      <Path
        d="M103 89 C75 49 40 28 25 43 C12 58 31 91 75 112 C88 118 99 111 108 101Z"
        fill={`url(#${wingGradId})`}
        stroke="#f8dfaa"
        strokeWidth={2.2}
      />
      <Path
        d="M103 91 C80 70 54 53 31 48 M93 99 C72 91 52 79 37 62 M80 106 C65 100 52 90 44 78"
        fill="none"
        stroke="#f6dca7"
        strokeWidth={1.25}
        opacity={0.8}
      />
      <Path
        d="M130 88 C151 48 186 30 201 45 C215 60 194 92 151 112 C139 118 130 109 124 99Z"
        fill={`url(#${wingGradId})`}
        stroke="#f8dfaa"
        strokeWidth={2.2}
      />
      <Path
        d="M132 91 C155 70 180 54 196 49 M140 100 C160 89 180 77 192 63 M151 108 C166 100 180 90 187 78"
        fill="none"
        stroke="#f6dca7"
        strokeWidth={1.25}
        opacity={0.8}
      />
      <Path
        d="M100 99 C78 111 68 135 77 147 C87 159 108 144 119 124Z"
        fill={`url(#${wingGradId})`}
        stroke="#e9c98e"
        strokeWidth={1.8}
        opacity={0.72}
      />
      <Path
        d="M137 99 C160 111 171 133 161 146 C151 158 131 143 119 124Z"
        fill={`url(#${wingGradId})`}
        stroke="#e9c98e"
        strokeWidth={1.8}
        opacity={0.72}
      />
    </Svg>
  );
}

export function FireflyBodySvg({
  size = 32,
  idPrefix = 'ffb'
}: {
  size?: number;
  idPrefix?: string;
}) {
  const abdomenGradId = `${idPrefix}_abd_glow`;
  const bodyGradId = `${idPrefix}_body_grad`;
  const height = Math.round((200 / 240) * size);

  return (
    <Svg width={size} height={height} viewBox="0 0 240 200">
      <Defs>
        <RadialGradient id={abdomenGradId} cx="50%" cy="50%" r="50%">
          <Stop offset="0%" stopColor="#fffde0" stopOpacity={1} />
          <Stop offset="22%" stopColor="#fff4a8" stopOpacity={0.95} />
          <Stop offset="52%" stopColor="#ffc84d" stopOpacity={0.42} />
          <Stop offset="100%" stopColor="#ffb52e" stopOpacity={0} />
        </RadialGradient>
        <LinearGradient id={bodyGradId} x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0%" stopColor="#805022" />
          <Stop offset="55%" stopColor="#382414" />
          <Stop offset="100%" stopColor="#1e160f" />
        </LinearGradient>
      </Defs>

      <Ellipse cx="119" cy="127" rx="40" ry="38" fill={`url(#${abdomenGradId})`} opacity={0.95} />
      <Path
        d="M105 103 C116 98 132 109 137 126 C140 140 131 155 118 159 C105 155 96 140 98 124 C99 115 101 108 105 103Z"
        fill="#ffd75b"
        opacity={0.42}
      />
      <Path
        d="M108 103 C119 99 132 110 135 126 C138 139 130 152 118 157 C106 153 99 140 100 126 C101 115 103 108 108 103Z"
        fill="#ffe36d"
        stroke="#ffcf53"
        strokeWidth={2}
      />
      <Path
        d="M111 109 C120 108 128 117 130 128 C132 138 126 147 118 150 C109 145 105 136 106 126 C107 118 108 113 111 109Z"
        fill="#fff9c9"
        opacity={0.9}
      />
      <Ellipse cx="118" cy="130" rx="16" ry="23" fill="#fff7b0" opacity={0.45} />

      <Path
        d="M102 91 Q91 78 81 76 M105 89 Q103 73 110 65"
        fill="none"
        stroke="#8c5b2b"
        strokeWidth={3}
        strokeLinecap="round"
      />
      <Ellipse cx="113" cy="96" rx="17" ry="16" fill={`url(#${bodyGradId})`} stroke="#b17a3c" strokeWidth={1.5} />
      <Ellipse cx="108" cy="91" rx={4.2} ry={3.2} fill="#f9d58a" opacity={0.72} />
      <Path
        d="M124 99 Q132 106 129 116"
        fill="none"
        stroke="#6b431f"
        strokeWidth={5}
        strokeLinecap="round"
      />
      <Path
        d="M126 106 Q135 112 140 119"
        fill="none"
        stroke="#8b5b2b"
        strokeWidth={2}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function FireflySvg({
  size = 32,
  idPrefix = 'ff'
}: {
  size?: number;
  idPrefix?: string;
}) {
  const height = Math.round((200 / 240) * size);

  return (
    <Svg width={size} height={height} viewBox="0 0 240 200">
      <FireflyWingsSvg size={size} idPrefix={`${idPrefix}_w`} />
      <FireflyBodySvg size={size} idPrefix={`${idPrefix}_b`} />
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
  const haloId = `${idPrefix}_halo`;

  return (
    <Svg width={size} height={size} viewBox="0 0 180 180">
      <Defs>
        <RadialGradient id={haloId} cx="50%" cy="50%" r="50%">
          <Stop offset="0%" stopColor="#fff6c6" stopOpacity={0.8} />
          <Stop offset="20%" stopColor="#ffe08a" stopOpacity={0.48} />
          <Stop offset="55%" stopColor="#f6b84f" stopOpacity={0.18} />
          <Stop offset="100%" stopColor="#f6b84f" stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Circle cx="90" cy="90" r="88" fill={`url(#${haloId})`} />
      <Circle cx="90" cy="90" r="24" fill="#ffe9a0" opacity={0.25} />
    </Svg>
  );
}

export function GoldParticleSvg({
  size = 24,
  idPrefix = 'pt'
}: {
  size?: number;
  idPrefix?: string;
}) {
  const dotId = `${idPrefix}_dot`;

  return (
    <Svg width={size} height={size} viewBox="0 0 96 96">
      <Defs>
        <RadialGradient id={dotId} cx="50%" cy="50%" r="50%">
          <Stop offset="0%" stopColor="#fff8cf" stopOpacity={1} />
          <Stop offset="12%" stopColor="#ffe9a0" stopOpacity={0.96} />
          <Stop offset="32%" stopColor="#f6c56b" stopOpacity={0.56} />
          <Stop offset="66%" stopColor="#d99a42" stopOpacity={0.16} />
          <Stop offset="100%" stopColor="#d99a42" stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Circle cx="48" cy="48" r="46" fill={`url(#${dotId})`} />
      <Circle cx="48" cy="48" r="4.2" fill="#fff5c4" opacity={0.85} />
      <Circle cx="48" cy="48" r="2.1" fill="#fff8d8" />
    </Svg>
  );
}

export function GoldSparkleSvg({
  size = 20,
  idPrefix = 'sp'
}: {
  size?: number;
  idPrefix?: string;
}) {
  const shineId = `${idPrefix}_shine`;

  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Defs>
        <RadialGradient id={shineId} cx="50%" cy="50%" r="50%">
          <Stop offset="0%" stopColor="#fff9dc" />
          <Stop offset="45%" stopColor="#ffdf91" />
          <Stop offset="100%" stopColor="#e9a94e" stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Circle cx="32" cy="32" r="28" fill={`url(#${shineId})`} opacity={0.28} />
      <Path
        d="M32 3 C35 23 41 29 61 32 C41 35 35 41 32 61 C29 41 23 35 3 32 C23 29 29 23 32 3Z"
        fill="#f5d18c"
        opacity={0.9}
      />
      <Circle cx="32" cy="32" r="3" fill="#fff8dc" />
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
