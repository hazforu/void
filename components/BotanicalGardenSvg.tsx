import React from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import Svg, {
  G,
  Path,
  Circle,
  Rect,
  Defs,
  LinearGradient,
  RadialGradient,
  Stop,
  Ellipse
} from 'react-native-svg';
import { AtmosphereType, GardenItem } from '@/constants/GardenStore';

interface BotanicalGardenSvgProps {
  width?: number | string;
  height?: number;
  atmosphere: AtmosphereType;
  items: GardenItem[];
  onSelectItem?: (item: GardenItem) => void;
  enableAnimations?: boolean;
}

export function BotanicalGardenSvg({
  width = '100%',
  height = 260,
  atmosphere,
  items,
  onSelectItem
}: BotanicalGardenSvgProps) {
  const hasItem = (type: string) => items.some((i) => i.type === type);
  const findItem = (type: string) => items.find((i) => i.type === type);

  const hasStream = hasItem('water_stream') || hasItem('water_pond');
  const hasPond = hasItem('water_pond');
  const hasButterflies = hasItem('butterflies');
  const hasLavender = hasItem('flower_lavender');
  const hasDaisies = hasItem('flower_daisy');
  const hasChamomile = hasItem('flower_chamomile');
  const hasBridge = hasItem('bridge');
  const isNight = atmosphere === 'moonlit';

  const skyGradients: Record<AtmosphereType, { start: string; mid: string; end: string }> = {
    morning: { start: '#201611', mid: '#3D281D', end: '#583D2D' },
    daylight: { start: '#191F16', mid: '#293725', end: '#3F523A' },
    sunset: { start: '#28140F', mid: '#4A2318', end: '#6E3420' },
    moonlit: { start: '#0F0C17', mid: '#1A1428', end: '#291C3E' },
    rainy: { start: '#11171C', mid: '#1E2730', end: '#2F3F4E' }
  };

  const currentSky = skyGradients[atmosphere] || skyGradients.morning;

  return (
    <View style={[styles.canvasWrapper, { height }]}>
      <Svg width="100%" height="100%" viewBox="0 0 360 260" preserveAspectRatio="xMidYMid slice">
        <Defs>
          <LinearGradient id="gardenSkyGrad" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor={currentSky.start} />
            <Stop offset="50%" stopColor={currentSky.mid} />
            <Stop offset="100%" stopColor={currentSky.end} />
          </LinearGradient>

          <RadialGradient id="sunDawnGlow" cx="50%" cy="50%" r="50%">
            <Stop offset="0%" stopColor="#FFE7A3" stopOpacity="0.8" />
            <Stop offset="50%" stopColor="#D4A373" stopOpacity="0.3" />
            <Stop offset="100%" stopColor="#3D281D" stopOpacity="0" />
          </RadialGradient>

          <RadialGradient id="moonGlow" cx="50%" cy="50%" r="50%">
            <Stop offset="0%" stopColor="#FFF4D0" stopOpacity="0.7" />
            <Stop offset="40%" stopColor="#D6C4F0" stopOpacity="0.25" />
            <Stop offset="100%" stopColor="#1A1428" stopOpacity="0" />
          </RadialGradient>

          <LinearGradient id="waterFlowGrad" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0%" stopColor="#4A758C" stopOpacity="0.75" />
            <Stop offset="50%" stopColor="#6C9EBA" stopOpacity="0.9" />
            <Stop offset="100%" stopColor="#96C5DE" stopOpacity="0.65" />
          </LinearGradient>

          <LinearGradient id="pondBasinGrad" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor="#355668" />
            <Stop offset="100%" stopColor="#1F3440" />
          </LinearGradient>

          <RadialGradient id="lanternGlow" cx="50%" cy="50%" r="50%">
            <Stop offset="0%" stopColor="#FFF2B8" stopOpacity="0.9" />
            <Stop offset="45%" stopColor="#FFAA44" stopOpacity="0.4" />
            <Stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </RadialGradient>

          <RadialGradient id="fireflyAura" cx="50%" cy="50%" r="50%">
            <Stop offset="0%" stopColor="#FFF59E" stopOpacity="0.95" />
            <Stop offset="50%" stopColor="#FFC83B" stopOpacity="0.45" />
            <Stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </RadialGradient>
        </Defs>

        <Rect x="0" y="0" width="360" height="260" fill="url(#gardenSkyGrad)" />

        {atmosphere === 'morning' && (
          <G>
            <Circle cx="265" cy="62" r="42" fill="url(#sunDawnGlow)" />
            <Circle cx="265" cy="62" r="16" fill="#FFF2B8" />
          </G>
        )}

        {atmosphere === 'daylight' && (
          <G>
            <Circle cx="255" cy="52" r="38" fill="url(#sunDawnGlow)" opacity="0.6" />
            <Circle cx="255" cy="52" r="18" fill="#FFF7CC" />
          </G>
        )}

        {atmosphere === 'sunset' && (
          <G>
            <Circle cx="270" cy="74" r="54" fill="url(#sunDawnGlow)" opacity="0.85" />
            <Circle cx="270" cy="74" r="22" fill="#FFA570" />
            <Path d="M180 88 Q270 70 360 88" stroke="#FF8550" strokeWidth="1.5" opacity="0.4" />
          </G>
        )}

        {atmosphere === 'moonlit' && (
          <G>
            <Circle cx="272" cy="56" r="38" fill="url(#moonGlow)" />
            <Circle cx="272" cy="56" r="16" fill="#FDF3CE" />
            <Circle cx="278" cy="52" r="14" fill={currentSky.mid} />
            <Circle cx="80" cy="40" r="1.5" fill="#FAF5EE" opacity="0.8" />
            <Circle cx="130" cy="28" r="1" fill="#FAF5EE" opacity="0.6" />
            <Circle cx="185" cy="45" r="1.2" fill="#FAF5EE" opacity="0.75" />
            <Circle cx="220" cy="25" r="1.5" fill="#FAF5EE" opacity="0.85" />
            <Circle cx="45" cy="65" r="1" fill="#FAF5EE" opacity="0.5" />
          </G>
        )}

        {atmosphere === 'rainy' && (
          <G opacity="0.4">
            <Path d="M50 20 L35 60" stroke="#7EADC2" strokeWidth="1.2" strokeLinecap="round" />
            <Path d="M110 15 L95 55" stroke="#7EADC2" strokeWidth="1.2" strokeLinecap="round" />
            <Path d="M170 30 L155 70" stroke="#7EADC2" strokeWidth="1.2" strokeLinecap="round" />
            <Path d="M230 18 L215 58" stroke="#7EADC2" strokeWidth="1.2" strokeLinecap="round" />
            <Path d="M290 25 L275 65" stroke="#7EADC2" strokeWidth="1.2" strokeLinecap="round" />
            <Path d="M80 70 L65 110" stroke="#7EADC2" strokeWidth="1.2" strokeLinecap="round" />
            <Path d="M200 75 L185 115" stroke="#7EADC2" strokeWidth="1.2" strokeLinecap="round" />
            <Path d="M320 80 L305 120" stroke="#7EADC2" strokeWidth="1.2" strokeLinecap="round" />
          </G>
        )}

        <Path
          d="M0 135 Q60 115 140 128 T280 120 Q320 126 360 122 L360 260 L0 260 Z"
          fill="#1C1510"
          opacity="0.85"
        />

        <Path
          d="M0 158 Q80 142 170 152 T360 145 L360 260 L0 260 Z"
          fill="#251C16"
        />

        {hasBridge && (
          <G transform="translate(180, 142)">
            <Path
              d="M-45 15 C-25 -5, 25 -5, 45 15 L42 22 C22 4, -22 4, -42 22 Z"
              fill="#3A281E"
              stroke="#52392B"
              strokeWidth="1.2"
            />
            <Path
              d="M-44 5 C-24 -15, 24 -15, 44 5"
              stroke="#6E4F3D"
              strokeWidth="2"
              fill="none"
            />
            <Path d="M-35 8 L-35 18 M-15 1 L-15 13 M15 1 L15 13 M35 8 L35 18" stroke="#52392B" strokeWidth="1.5" />
          </G>
        )}

        {hasStream && (
          <Path
            d="M210 154 C195 165, 175 178, 165 195 C150 215, 120 230, 90 260 L140 260 C170 235, 195 215, 205 195 C215 178, 230 166, 240 154 Z"
            fill="url(#waterFlowGrad)"
            opacity="0.9"
          />
        )}

        {hasPond && (
          <G transform="translate(115, 218)">
            <Ellipse cx="0" cy="0" rx="42" ry="16" fill="#1A2830" />
            <Ellipse cx="0" cy="0" rx="38" ry="14" fill="url(#pondBasinGrad)" stroke="#4A6575" strokeWidth="1.5" />
            <Ellipse cx="-14" cy="-2" rx="10" ry="4" fill="#3D5A46" opacity="0.9" />
            <Circle cx="-14" cy="-3" r="2.5" fill="#FAF5EE" />
            <Ellipse cx="16" cy="3" rx="8" ry="3.5" fill="#3D5A46" opacity="0.9" />
            <Path d="M-22 4 Q0 8 22 4" stroke="#6C9EBA" strokeWidth="1" opacity="0.6" fill="none" />
          </G>
        )}

        <Path
          d="M0 192 Q90 178 180 188 T360 182 L360 260 L0 260 Z"
          fill="#1E1712"
        />

        <G transform="translate(180, 208)">
          <Ellipse cx="0" cy="18" rx="34" ry="10" fill="#140E0A" opacity="0.9" />
          <Ellipse cx="0" cy="16" rx="26" ry="7" fill="#241913" />

          {items.length <= 1 ? (
            <G>
              <Path
                d="M0 16 Q-2 2 0 -12"
                stroke="#689658"
                strokeWidth="3.2"
                strokeLinecap="round"
                fill="none"
              />
              <Path
                d="M0 -3 Q-16 -12 -12 2 Q-6 2 0 -1"
                fill="#7EAA6D"
              />
              <Path
                d="M0 -8 Q16 -17 12 -3 Q6 -3 0 -6"
                fill="#8EBA7C"
              />
              <Circle cx="0" cy="-13" r="2" fill="#BAE0A8" />
            </G>
          ) : items.length <= 3 ? (
            <G>
              <Path
                d="M0 16 Q-4 -8 0 -28"
                stroke="#547D46"
                strokeWidth="4"
                strokeLinecap="round"
                fill="none"
              />
              <Path
                d="M-1 -10 Q-24 -24 -18 -4 Q-9 -4 0 -8"
                fill="#6C985D"
              />
              <Path
                d="M1 -18 Q24 -32 18 -12 Q9 -12 0 -16"
                fill="#7FA970"
              />
              <Path
                d="M0 -24 Q-14 -38 -10 -22 Q-4 -22 0 -23"
                fill="#8EB97F"
              />
              <Path
                d="M0 -26 Q14 -40 10 -24 Q4 -24 0 -25"
                fill="#9ECA8E"
              />
              <Circle cx="0" cy="-29" r="2.8" fill="#D2F0C2" />
            </G>
          ) : (
            <G>
              <Path
                d="M0 16 Q-3 -15 0 -42"
                stroke="#47693A"
                strokeWidth="4.5"
                strokeLinecap="round"
                fill="none"
              />
              <Path
                d="M-1 -14 Q-30 -30 -22 -6 Q-10 -6 0 -11"
                fill="#5E884F"
              />
              <Path
                d="M1 -24 Q30 -40 22 -16 Q10 -16 0 -21"
                fill="#6E985E"
              />
              <Path
                d="M0 -32 Q-20 -48 -14 -28 Q-6 -28 0 -30"
                fill="#7FA96F"
              />
              <Path
                d="M0 -36 Q20 -52 14 -32 Q6 -32 0 -34"
                fill="#8FB97E"
              />
              <Circle cx="0" cy="-44" r="5" fill="#E3C26B" opacity="0.9" />
              <Circle cx="-4" cy="-45" r="3.5" fill="#FAF5EE" opacity="0.85" />
              <Circle cx="4" cy="-45" r="3.5" fill="#FAF5EE" opacity="0.85" />
              <Circle cx="0" cy="-49" r="3.5" fill="#FAF5EE" opacity="0.85" />
            </G>
          )}
        </G>

        {hasLavender && (
          <G transform="translate(68, 226)">
            <Path d="M0 0 Q-3 -18 0 -34" stroke="#48683B" strokeWidth="2" strokeLinecap="round" fill="none" />
            <Circle cx="-2" cy="-14" r="3" fill="#9B8FC4" />
            <Circle cx="2" cy="-19" r="3" fill="#B1A5DA" />
            <Circle cx="-1" cy="-25" r="2.8" fill="#9B8FC4" />
            <Circle cx="2" cy="-30" r="2.5" fill="#C5BBE8" />
            <Circle cx="0" cy="-35" r="2" fill="#E2DCFA" />

            <Path d="M12 0 Q10 -15 14 -28" stroke="#48683B" strokeWidth="1.8" strokeLinecap="round" fill="none" />
            <Circle cx="12" cy="-12" r="2.5" fill="#9B8FC4" />
            <Circle cx="15" cy="-17" r="2.5" fill="#B1A5DA" />
            <Circle cx="13" cy="-23" r="2.2" fill="#C5BBE8" />
            <Circle cx="14" cy="-29" r="1.8" fill="#E2DCFA" />
          </G>
        )}

        {hasDaisies && (
          <G transform="translate(290, 224)">
            <Path d="M0 0 Q4 -14 2 -26" stroke="#48683B" strokeWidth="2" strokeLinecap="round" fill="none" />
            <Circle cx="2" cy="-27" r="4" fill="#E3C26B" />
            <Circle cx="-3" cy="-27" r="3.5" fill="#FAF5EE" opacity="0.95" />
            <Circle cx="7" cy="-27" r="3.5" fill="#FAF5EE" opacity="0.95" />
            <Circle cx="2" cy="-32" r="3.5" fill="#FAF5EE" opacity="0.95" />
            <Circle cx="2" cy="-22" r="3.5" fill="#FAF5EE" opacity="0.95" />
            <Circle cx="-1" cy="-30" r="3.2" fill="#FAF5EE" opacity="0.9" />
            <Circle cx="5" cy="-30" r="3.2" fill="#FAF5EE" opacity="0.9" />

            <Path d="M-15 0 Q-12 -10 -14 -18" stroke="#48683B" strokeWidth="1.6" strokeLinecap="round" fill="none" />
            <Circle cx="-14" cy="-19" r="3" fill="#E3C26B" />
            <Circle cx="-18" cy="-19" r="2.5" fill="#FAF5EE" />
            <Circle cx="-10" cy="-19" r="2.5" fill="#FAF5EE" />
            <Circle cx="-14" cy="-23" r="2.5" fill="#FAF5EE" />
            <Circle cx="-14" cy="-15" r="2.5" fill="#FAF5EE" />
          </G>
        )}

        {hasChamomile && (
          <G transform="translate(235, 232)">
            <Path d="M0 0 Q-2 -12 0 -20" stroke="#48683B" strokeWidth="1.8" strokeLinecap="round" fill="none" />
            <Circle cx="0" cy="-20" r="3.2" fill="#D4A373" />
            <Circle cx="-4" cy="-20" r="2.5" fill="#FAF5EE" />
            <Circle cx="4" cy="-20" r="2.5" fill="#FAF5EE" />
            <Circle cx="0" cy="-24" r="2.5" fill="#FAF5EE" />
            <Circle cx="0" cy="-16" r="2.5" fill="#FAF5EE" />
          </G>
        )}

        {items.length >= 4 && (
          <G transform="translate(30, 218)">
            <Path d="M0 16 L2 4 L6 4 L8 16 Z" fill="#2D231C" stroke="#47372D" strokeWidth="1" />
            <Rect x="-2" y="-1" width="12" height="6" rx="1.5" fill="#1C1511" stroke="#523F32" strokeWidth="1" />
            <Circle cx="4" cy="2" r="10" fill="url(#lanternGlow)" />
            <Circle cx="4" cy="2" r="2.5" fill="#FFF4D0" />
            <Path d="M-4 -1 L4 -8 L12 -1 Z" fill="#3D2D23" />
          </G>
        )}

        {hasButterflies && !isNight && (
          <G>
            <G transform="translate(135, 125)">
              <Path
                d="M0 0 C-6 -8, -14 -12, -18 -4 C-20 4, -8 8, 0 1"
                fill="#E8B868"
                opacity="0.95"
              />
              <Path
                d="M0 0 C6 -8, 14 -12, 18 -4 C20 4, 8 8, 0 1"
                fill="#E8B868"
                opacity="0.95"
              />
              <Path
                d="M0 1 C-5 4, -10 10, -8 13 C-5 15, -2 10, 0 3"
                fill="#D4A373"
              />
              <Path
                d="M0 1 C5 4, 10 10, 8 13 C5 15, 2 10, 0 3"
                fill="#D4A373"
              />
              <Path d="M0 -3 L0 4" stroke="#3A281E" strokeWidth="1.2" />
            </G>

            <G transform="translate(245, 140) scale(0.75)">
              <Path
                d="M0 0 C-6 -8, -14 -12, -18 -4 C-20 4, -8 8, 0 1"
                fill="#FFE294"
                opacity="0.9"
              />
              <Path
                d="M0 0 C6 -8, 14 -12, 18 -4 C20 4, 8 8, 0 1"
                fill="#FFE294"
                opacity="0.9"
              />
              <Path d="M0 -3 L0 4" stroke="#3A281E" strokeWidth="1.2" />
            </G>
          </G>
        )}

        {hasButterflies && isNight && (
          <G>
            <Circle cx="120" cy="140" r="16" fill="url(#fireflyAura)" />
            <Circle cx="120" cy="140" r="2.5" fill="#FFFFFF" />

            <Circle cx="225" cy="120" r="14" fill="url(#fireflyAura)" />
            <Circle cx="225" cy="120" r="2" fill="#FFFFFF" />

            <Circle cx="170" cy="165" r="15" fill="url(#fireflyAura)" />
            <Circle cx="170" cy="165" r="2.2" fill="#FFFFFF" />

            <Circle cx="295" cy="180" r="12" fill="url(#fireflyAura)" opacity="0.8" />
            <Circle cx="295" cy="180" r="1.8" fill="#FFFFFF" />
          </G>
        )}
      </Svg>

      <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
        <Pressable
          style={[styles.interactiveHotspot, { left: '42%', top: '65%', width: 60, height: 60 }]}
          onPress={() => onSelectItem?.(findItem('sprout') || items[0])}
          accessibilityLabel="Central Sprout"
        />

        {hasStream && (
          <Pressable
            style={[styles.interactiveHotspot, { left: '32%', top: '68%', width: 50, height: 45 }]}
            onPress={() => {
              const stream = findItem('water_stream') || findItem('water_pond');
              if (stream) onSelectItem?.(stream);
            }}
            accessibilityLabel="Water Stream"
          />
        )}

        {hasButterflies && (
          <Pressable
            style={[styles.interactiveHotspot, { left: '32%', top: '42%', width: 50, height: 45 }]}
            onPress={() => {
              const b = findItem('butterflies');
              if (b) onSelectItem?.(b);
            }}
            accessibilityLabel="Golden Butterflies"
          />
        )}

        {hasLavender && (
          <Pressable
            style={[styles.interactiveHotspot, { left: '15%', top: '75%', width: 45, height: 45 }]}
            onPress={() => {
              const l = findItem('flower_lavender');
              if (l) onSelectItem?.(l);
            }}
            accessibilityLabel="Wild Lavender"
          />
        )}

        {hasDaisies && (
          <Pressable
            style={[styles.interactiveHotspot, { left: '76%', top: '75%', width: 45, height: 45 }]}
            onPress={() => {
              const d = findItem('flower_daisy');
              if (d) onSelectItem?.(d);
            }}
            accessibilityLabel="Morning Daisies"
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  canvasWrapper: {
    width: '100%',
    borderRadius: 20,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#120F0D'
  },
  interactiveHotspot: {
    position: 'absolute',
    borderRadius: 30
  }
});
