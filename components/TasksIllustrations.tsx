import Svg, {
  Path,
  Circle,
  Defs,
  RadialGradient,
  Stop
} from 'react-native-svg';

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
