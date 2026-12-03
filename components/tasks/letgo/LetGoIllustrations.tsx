import Svg, {
  G,
  Path,
  Circle,
  Defs,
  RadialGradient,
  Stop
} from 'react-native-svg';
import { LetGoHeroBanner } from './LetGoHeroBanner';

export { LetGoHeroBanner };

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

