import React, { useEffect, useMemo, useRef } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { useSettings } from '@/constants/SettingsStore';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedProps,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming
} from 'react-native-reanimated';
import Svg, {
  Circle,
  ClipPath,
  Defs,
  Ellipse,
  G,
  Line,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop
} from 'react-native-svg';
import {
  AtmosConfig,
  BG_H,
  BG_W,
  POND_CLIP,
  POND_GLINTS,
  POND_RIPPLES,
  SHADOW,
  SpriteFrame,
  STREAM_CLIP,
  STREAM_RIPPLES,
  STREAM_STREAKS,
  Streak
} from './sceneConfig';

type Read = { readonly value: number };

export interface Cam {
  s: number;
  ox: number;
  oy: number;
}

const clamp01 = (v: number) => {
  'worklet';
  return v < 0 ? 0 : v > 1 ? 1 : v;
};
const smooth = (t: number) => {
  'worklet';
  return t * t * (3 - 2 * t);
};

export function perspective(y: number) {
  const t = Math.max(0, Math.min(1, (y - 700) / 360));
  return 0.8 + 0.4 * t;
}

export function useClock(duration: number) {
  const { reducedMotion } = useSettings();
  const v = useSharedValue(0);
  useEffect(() => {
    v.value = 0;
    if (reducedMotion) {
      cancelAnimation(v);
      return;
    }
    v.value = withRepeat(withTiming(1, { duration, easing: Easing.linear }), -1, false);
    return () => cancelAnimation(v);
  }, [duration, v, reducedMotion]);
  return v;
}

export function useWind() {
  const { reducedMotion } = useSettings();
  const v = useSharedValue(0);
  useEffect(() => {
    v.value = 0;
    if (reducedMotion) {
      cancelAnimation(v);
      return;
    }
    v.value = withRepeat(
      withTiming(Math.PI * 2, { duration: 12000, easing: Easing.linear }),
      -1,
      false
    );
    return () => cancelAnimation(v);
  }, [v, reducedMotion]);
  return v;
}

interface SpriteLayerProps {
  f: SpriteFrame;
  i: number;
  n: number;
  k: number;
  progress: Read;
}

const SpriteLayer = React.memo(function SpriteLayer({ f, i, n, k, progress }: SpriteLayerProps) {
  const w = f.dw * k;
  const h = (f.dw * f.h * k) / f.w;
  const start = i === 0 ? 0.5 : f.start;
  const last = i === n - 1;

  const style = useAnimatedStyle(() => {
    const p = progress.value;

    const enter = i === 0 ? clamp01(p + 1) : clamp01((p - (i - 1) - 0.45) / 0.55);

    const next = last ? 0 : clamp01((p - i - 0.45) / 0.55);
    const opacity = smooth(enter) * (1 - clamp01(next * 1.5));
    const eased = 1 - (1 - enter) * (1 - enter);
    const scale = (start + (1 - start) * eased) * (1 + 0.03 * clamp01(p - i));
    return { opacity, transform: [{ scale }] };
  });

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        {
          position: 'absolute',
          width: w,
          height: h,
          left: '50%',
          marginLeft: -w / 2,
          bottom: -(f.gap * (f.dw / f.w) * k),
          transformOrigin: '50% 100%'
        },
        style
      ]}
    >
      <Image source={f.src} resizeMode="contain" style={{ width: '100%', height: '100%' }} />
    </Animated.View>
  );
});

interface GrowSpriteProps {
  frames: SpriteFrame[];
  from: number;
  to: number;
  wind: Read;
  cam: Cam;
  x: number;
  y: number;
  scale: number;
  windAmp: number;
  windK?: number;
  phase?: number;
  delay?: number;
  duration?: number;
  shadowWidth?: number;
  opacity?: number;
}

export function GrowSprite({
  frames,
  from,
  to,
  wind,
  cam,
  x,
  y,
  scale,
  windAmp,
  windK = 1,
  phase = 0,
  delay = 0,
  duration = 3200,
  shadowWidth,
  opacity = 1
}: GrowSpriteProps) {
  const progress = useSharedValue(from);
  const lo = useRef(Math.min(from, to));
  const hi = useRef(Math.max(from, to));
  lo.current = Math.min(lo.current, to);
  hi.current = Math.max(hi.current, to);

  useEffect(() => {
    if (Math.abs(progress.value - to) < 0.001) return;
    const timing = withTiming(to, {
      duration,
      easing: duration < 500 ? Easing.out(Easing.quad) : Easing.inOut(Easing.cubic)
    });
    progress.value = delay > 0 ? withDelay(delay, timing) : timing;
  }, [to, delay, duration, progress]);

  const n = frames.length;
  const first = Math.max(0, Math.floor(lo.current));
  const lastIdx = Math.min(n - 1, Math.max(0, Math.ceil(hi.current)));
  const k = cam.s * scale;

  const maxDw = Math.max(...frames.map((f) => f.dw));
  const maxDh = Math.max(...frames.map((f) => (f.dw * f.h) / f.w));
  const boxW = maxDw * k;
  const boxH = maxDh * k;
  const sw = (shadowWidth ?? maxDw * 0.5) * k;

  const sway = useAnimatedStyle(() => ({
    transform: [{ rotate: `${windAmp * Math.sin(wind.value * windK + phase)}deg` }]
  }));
  const shadow = useAnimatedStyle(() => ({ opacity: 0.85 * clamp01(progress.value + 1) }));

  const left = cam.ox + x * cam.s - boxW / 2;
  const top = cam.oy + y * cam.s - boxH;

  const layers: React.ReactNode[] = [];
  for (let i = first; i <= lastIdx; i++) {
    layers.push(<SpriteLayer key={i} f={frames[i]} i={i} n={n} k={k} progress={progress} />);
  }

  return (
    <>
      <Animated.Image
        source={SHADOW}
        resizeMode="stretch"
        pointerEvents="none"
        style={[
          {
            position: 'absolute',
            left: cam.ox + x * cam.s - sw / 2,
            top: cam.oy + y * cam.s - sw * 0.16,
            width: sw,
            height: sw * 0.32
          },
          shadow
        ]}
      />
      <Animated.View
        pointerEvents="none"
        style={[
          { position: 'absolute', left, top, width: boxW, height: boxH, transformOrigin: '50% 100%', opacity },
          sway
        ]}
      >
        {layers}
      </Animated.View>
    </>
  );
}

interface TuftProps {
  src: any;
  w: number;
  h: number;
  dw: number;
  flip: boolean;
  from: number;
  to: number;
  wind: Read;
  cam: Cam;
  x: number;
  y: number;
  scale: number;
  phase: number;
  duration?: number;
}

export function Tuft({
  src,
  w,
  h,
  dw,
  flip,
  from,
  to,
  wind,
  cam,
  x,
  y,
  scale,
  phase,
  duration = 3200
}: TuftProps) {
  const g = useSharedValue(from);
  useEffect(() => {
    g.value = withTiming(to, {
      duration,
      easing: duration < 500 ? Easing.out(Easing.quad) : Easing.inOut(Easing.cubic)
    });
  }, [to, duration, g]);

  const dwPx = dw * cam.s * scale;
  const dhPx = (dwPx * h) / w;
  const style = useAnimatedStyle(() => ({
    transform: [
      { rotate: `${1.6 * Math.sin(wind.value * 2 + phase)}deg` },
      { scale: 0.55 + 0.45 * clamp01(g.value) },
      { scaleX: flip ? -1 : 1 }
    ]
  }));

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        {
          position: 'absolute',
          left: cam.ox + x * cam.s - dwPx / 2,
          top: cam.oy + y * cam.s - dhPx,
          width: dwPx,
          height: dhPx,
          transformOrigin: '50% 100%'
        },
        style
      ]}
    >
      <Image source={src} resizeMode="contain" style={{ width: '100%', height: '100%' }} />
    </Animated.View>
  );
}

export function SoilBed({
  src,
  w,
  h,
  from,
  to,
  cam,
  x,
  y,
  scale,
  duration = 3200
}: {
  src: any;
  w: number;
  h: number;
  from: number;
  to: number;
  cam: Cam;
  x: number;
  y: number;
  scale: number;
  duration?: number;
}) {
  const p = useSharedValue(from);
  useEffect(() => {
    p.value = withTiming(to, {
      duration,
      easing: duration < 500 ? Easing.out(Easing.quad) : Easing.inOut(Easing.cubic)
    });
  }, [to, duration, p]);
  const dw = 190 * cam.s * scale;
  const dh = (dw * h) / w;
  const style = useAnimatedStyle(() => ({
    opacity: 0.95 * (1 - clamp01((p.value - 1) / 2)) * clamp01(p.value + 1)
  }));
  return (
    <Animated.Image
      source={src}
      resizeMode="contain"
      pointerEvents="none"
      style={[
        { position: 'absolute', left: cam.ox + x * cam.s - dw / 2, top: cam.oy + y * cam.s - dh * 0.55, width: dw, height: dh },
        style
      ]}
    />
  );
}

const AnimatedPath = Animated.createAnimatedComponent(Path);

function FlowStreak({ s, clock }: { s: Streak; clock: Read }) {
  const period = s.dash + s.gap;
  const props = useAnimatedProps(() => ({
    strokeDashoffset: s.phase - clock.value * period * s.mult
  }));
  return (
    <AnimatedPath
      d={s.d}
      fill="none"
      stroke={s.col}
      strokeOpacity={s.op}
      strokeWidth={s.width}
      strokeLinecap="round"
      strokeDasharray={`${s.dash} ${s.gap}`}
      animatedProps={props}
    />
  );
}

function Ripple({
  cx,
  cy,
  w,
  aspect,
  offset,
  mult,
  clock,
  gate,
  cam,
  doubleRing = false
}: {
  cx: number;
  cy: number;
  w: number;
  aspect: number;
  offset: number;
  mult: number;
  clock: Read;
  gate: Read;
  cam: Cam;
  doubleRing?: boolean;
}) {
  const rw = w * cam.s;
  const rh = rw * aspect;
  const style = useAnimatedStyle(() => {
    const t = (clock.value * mult + offset) % 1;
    const a = t < 0.12 ? t / 0.12 : 1 - (t - 0.12) / 0.88;
    const sc = 0.15 + 0.85 * t;
    return { opacity: a * 0.62 * gate.value, transform: [{ scale: sc }] };
  });
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        { position: 'absolute', left: cam.ox + cx * cam.s - rw / 2, top: cam.oy + cy * cam.s - rh / 2, width: rw, height: rh },
        style
      ]}
    >
      <Svg width={rw} height={rh}>
        <Ellipse
          cx={rw / 2}
          cy={rh / 2}
          rx={rw / 2 - 1}
          ry={rh / 2 - 1}
          fill="none"
          stroke="#E8F4FF"
          strokeOpacity={0.85}
          strokeWidth={1.1}
        />
        {doubleRing && (
          <Ellipse
            cx={rw / 2}
            cy={rh / 2}
            rx={Math.max(1, (rw / 2 - 1) * 0.6)}
            ry={Math.max(1, (rh / 2 - 1) * 0.6)}
            fill="none"
            stroke="#D6ECFF"
            strokeOpacity={0.48}
            strokeWidth={0.9}
          />
        )}
      </Svg>
    </Animated.View>
  );
}

interface WaterProps {
  cam: Cam;
  level: Read;
  rain: Read;
  flowClock: Read;
  slowClock: Read;
  rippleClock: Read;
  bgSources: { dry: any; half: any; full: any };
}

export function Water({ cam, level, rain, slowClock, rippleClock, bgSources }: WaterProps) {
  const bgStyle = {
    position: 'absolute' as const,
    left: cam.ox,
    top: cam.oy,
    width: BG_W * cam.s,
    height: BG_H * cam.s
  };
  const halfStyle = useAnimatedStyle(() => ({ opacity: clamp01(level.value * 2) }));
  const fullStyle = useAnimatedStyle(() => ({ opacity: clamp01(level.value * 2 - 1) }));
  const streamStyle = useAnimatedStyle(() => ({
    opacity: smooth(clamp01((level.value - 0.05) / 0.55)) * (0.8 + 0.2 * rain.value)
  }));
  const pondStyle = useAnimatedStyle(() => ({
    opacity: smooth(clamp01((level.value - 0.08) / 0.4))
  }));
  const pondGate = useDerivedGate(level, rain, 0.08, 0.4);
  const streamGate = useDerivedValue(() => clamp01((level.value - 0.05) / 0.5) * (0.34 + 0.66 * rain.value));

  const svgBox = {
    position: 'absolute' as const,
    left: cam.ox,
    top: cam.oy,
    width: BG_W * cam.s,
    height: BG_H * cam.s
  };

  return (
    <>
      <Image source={bgSources.dry} resizeMode="cover" style={bgStyle} pointerEvents="none" />
      <Animated.Image source={bgSources.half} resizeMode="cover" style={[bgStyle, halfStyle]} pointerEvents="none" />
      <Animated.Image source={bgSources.full} resizeMode="cover" style={[bgStyle, fullStyle]} pointerEvents="none" />

      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, streamStyle]}>
        <Svg style={svgBox} viewBox={`0 0 ${BG_W} ${BG_H}`}>
          <Defs>
            <ClipPath id="gs_stream_clip">
              <Path d={STREAM_CLIP} />
            </ClipPath>
          </Defs>
          <G clipPath="url(#gs_stream_clip)">
            {STREAM_STREAKS.map((s, i) => (
              <FlowStreak key={`st${i}`} s={s} clock={slowClock} />
            ))}
          </G>
        </Svg>
      </Animated.View>

      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, pondStyle]}>
        <Svg style={svgBox} viewBox={`0 0 ${BG_W} ${BG_H}`}>
          <Defs>
            <ClipPath id="gs_pond_clip">
              <Path d={POND_CLIP} />
            </ClipPath>
          </Defs>
          <G clipPath="url(#gs_pond_clip)">
            {POND_GLINTS.map((s, i) => (
              <FlowStreak key={`pg${i}`} s={s} clock={slowClock} />
            ))}
          </G>
        </Svg>
      </Animated.View>

      {POND_RIPPLES.map(([x, y, w], i) => (
        <Ripple key={`pr${i}`} cx={x} cy={y} w={w} aspect={0.3} offset={(i * 0.37) % 1} mult={1 + (i % 2)} clock={rippleClock} gate={pondGate} cam={cam} />
      ))}
      {STREAM_RIPPLES.map(([x, y, w], i) => (
        <Ripple
          key={`sr${i}`}
          cx={x}
          cy={y}
          w={w}
          aspect={0.36}
          offset={(i * 0.41) % 1}
          mult={1}
          clock={rippleClock}
          gate={streamGate}
          cam={cam}
          doubleRing
        />
      ))}
    </>
  );
}

function useDerivedGate(level: Read, rain: Read, a: number, b: number) {
  return useDerivedValue(() => clamp01((level.value - a) / b) * (0.22 + 0.78 * rain.value));
}

function mulberry(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function RainTile({
  w,
  h,
  count,
  len,
  width,
  color,
  duration,
  seed
}: {
  w: number;
  h: number;
  count: number;
  len: [number, number];
  width: number;
  color: string;
  duration: number;
  seed: number;
}) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = 0;
    t.value = withRepeat(withTiming(1, { duration, easing: Easing.linear }), -1, false);
    return () => cancelAnimation(t);
  }, [duration, t]);

  const lines = useMemo(() => {
    const r = mulberry(seed);
    const out: { x1: number; y1: number; x2: number; y2: number; o: number }[] = [];
    for (let i = 0; i < count; i++) {
      const l = len[0] + r() * (len[1] - len[0]);
      const x = r() * w;
      const y = r() * (h - l);
      out.push({ x1: x, y1: y, x2: x - l * 0.16, y2: y + l, o: 0.35 + r() * 0.65 });
    }
    return out;
  }, [w, h, count, len, seed]);

  const style = useAnimatedStyle(() => ({ transform: [{ translateY: t.value * h }] }));

  const tile = (
    <Svg width={w} height={h}>
      {lines.map((l, i) => (
        <Line key={i} x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2} stroke={color} strokeOpacity={l.o} strokeWidth={width} strokeLinecap="round" />
      ))}
    </Svg>
  );

  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: 0, top: -h, width: w, height: h * 2 }, style]}>
      {tile}
      {tile}
    </Animated.View>
  );
}

const FAR_LEN: [number, number] = [9, 15];
const NEAR_LEN: [number, number] = [18, 30];

export function RainLayer({ w, h, rain }: { w: number; h: number; rain: Read }) {
  const style = useAnimatedStyle(() => ({ opacity: clamp01(rain.value) }));
  return (
    <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, style]}>
      <RainTile w={w} h={h} count={70} len={FAR_LEN} width={0.8} color="#DCE9F7" duration={1100} seed={3} />
      <RainTile w={w} h={h} count={34} len={NEAR_LEN} width={1.3} color="#F1F7FF" duration={700} seed={11} />
    </Animated.View>
  );
}

export function WetTint({ rain }: { rain: Read }) {
  const style = useAnimatedStyle(() => ({ opacity: 0.2 * clamp01(rain.value) }));
  return <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: '#0B1824' }, style]} />;
}

function SunShape() {
  const rays = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330];
  return (
    <>
      <G stroke="#D99B5B" strokeWidth={3} strokeLinecap="round">
        {rays.map((r) => (
          <Path key={r} d="M100 13V25" transform={`rotate(${r} 100 100)`} />
        ))}
      </G>
      <Circle cx={100} cy={100} r={65} fill="url(#gs_sun_disc)" />
      <Path d="M65 77Q83 52 111 55" fill="none" stroke="#FFF0D0" strokeOpacity={0.48} strokeWidth={3} strokeLinecap="round" />
    </>
  );
}

function MoonShape() {
  return (
    <>
      <Circle cx={100} cy={100} r={72} fill="url(#gs_moon_disc)" />
      <G fill="#B99C78" opacity={0.22}>
        <Circle cx={72} cy={72} r={10} />
        <Circle cx={124} cy={62} r={6} />
        <Circle cx={139} cy={111} r={12} />
        <Circle cx={88} cy={132} r={7} />
        <Circle cx={58} cy={108} r={4} />
      </G>
      <Path d="M55 57 Q79 27 111 31" fill="none" stroke="#FFF9E9" strokeOpacity={0.5} strokeWidth={3} strokeLinecap="round" />
    </>
  );
}

export function AtmosphereLayer({
  cfg,
  id,
  visible,
  w,
  h,
  cam,
  rain
}: {
  cfg: AtmosConfig;
  id: string;
  visible: boolean;
  w: number;
  h: number;
  cam: Cam;
  rain: Read;
}) {
  const fade = useSharedValue(visible ? 0 : 1);
  useEffect(() => {
    fade.value = withTiming(visible ? 1 : 0, { duration: 1200, easing: Easing.inOut(Easing.quad) });
  }, [visible, fade]);
  const wrap = useAnimatedStyle(() => ({ opacity: fade.value }));
  const sky = useAnimatedStyle(() => ({ opacity: 1 - 0.65 * clamp01(rain.value) }));

  const size = cfg.sunSize * cam.s;
  const px = cam.ox + cfg.sunX * cam.s;
  const py = cam.oy + cfg.sunY * cam.s;

  return (
    <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, wrap]}>
      <Svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
        <Defs>
          <LinearGradient id={`${id}_top`} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={cfg.top} stopOpacity={cfg.topA} />
            <Stop offset="0.55" stopColor={cfg.top} stopOpacity={cfg.topA * 0.25} />
            <Stop offset="1" stopColor={cfg.top} stopOpacity={0} />
          </LinearGradient>
          <LinearGradient id={`${id}_bot`} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0.7" stopColor="#0B0807" stopOpacity={0} />
            <Stop offset="1" stopColor="#0B0807" stopOpacity={0.4} />
          </LinearGradient>
        </Defs>

        <Rect x={0} y={0} width={w} height={h} fill={cfg.tint} fillOpacity={cfg.tintA} />
        <Rect x={0} y={0} width={w} height={h} fill={`url(#${id}_top)`} />
        <Rect x={0} y={0} width={w} height={h} fill={`url(#${id}_bot)`} />
      </Svg>

      {cfg.sky !== 'none' && (
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, sky]}>
          <Svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
            <Defs>
              <RadialGradient id={`${id}_glow`} cx="50%" cy="50%" rx="50%" ry="50%">
                <Stop offset="0" stopColor={cfg.glow} stopOpacity={cfg.glowA} />
                <Stop offset="0.5" stopColor={cfg.glow} stopOpacity={cfg.glowA * 0.35} />
                <Stop offset="1" stopColor={cfg.glow} stopOpacity={0} />
              </RadialGradient>
              <RadialGradient id={`${id}_haze`} cx="50%" cy="50%" rx="50%" ry="50%">
                <Stop offset="0" stopColor="#D8DCEC" stopOpacity={0.34} />
                <Stop offset="1" stopColor="#D8DCEC" stopOpacity={0} />
              </RadialGradient>
              <RadialGradient id="gs_sun_disc" cx="38%" cy="32%" r="70%">
                <Stop offset="0" stopColor="#F8E5B7" />
                <Stop offset="0.65" stopColor="#E9BE78" />
                <Stop offset="1" stopColor="#D99552" />
              </RadialGradient>
              <RadialGradient id="gs_moon_disc" cx="32%" cy="27%" r="75%">
                <Stop offset="0" stopColor="#FFF3D9" />
                <Stop offset="0.65" stopColor="#EAD8B7" />
                <Stop offset="1" stopColor="#C8AA83" />
              </RadialGradient>
            </Defs>
            <Circle cx={px} cy={py} r={size * 2.1} fill={`url(#${id}_glow)`} />
            <G opacity={cfg.sunA} transform={`translate(${px - size / 2} ${py - size / 2}) scale(${size / 200})`}>
              {cfg.sky === 'sun' ? <SunShape /> : <MoonShape />}
            </G>

            <Circle cx={px} cy={py} r={size * 0.95} fill={`url(#${id}_haze)`} />
          </Svg>
        </Animated.View>
      )}
    </Animated.View>
  );
}

export function FogDrift({
  w,
  h,
  wind,
  opacity,
  color
}: {
  w: number;
  h: number;
  wind: Read;
  opacity: number;
  color: string;
}) {
  const a = useAnimatedStyle(() => ({ transform: [{ translateX: 0.1 * w * Math.sin(wind.value) }] }));
  const b = useAnimatedStyle(() => ({ transform: [{ translateX: -0.12 * w * Math.sin(wind.value + 1.4) }] }));
  const band = (id: string) => (
    <Svg width={w * 1.5} height={h * 0.2}>
      <Defs>
        <RadialGradient id={id} cx="50%" cy="50%" rx="50%" ry="50%">
          <Stop offset="0" stopColor={color} stopOpacity={opacity} />
          <Stop offset="0.48" stopColor={color} stopOpacity={opacity * 0.4} />
          <Stop offset="1" stopColor={color} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Ellipse cx={w * 0.75} cy={h * 0.1} rx={w * 0.72} ry={h * 0.09} fill={`url(#${id})`} />
    </Svg>
  );
  if (opacity <= 0) return null;
  return (
    <>
      <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: -w * 0.25, top: h * 0.36 }, a]}>
        {band('gs_fog_a')}
      </Animated.View>
      <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: -w * 0.25, top: h * 0.5 }, b]}>
        {band('gs_fog_b')}
      </Animated.View>
    </>
  );
}

export function Firefly({ left, top, duration, faint }: { left: number; top: number; duration: number; faint?: boolean }) {
  const { reducedMotion } = useSettings();
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  const glow = useSharedValue(reducedMotion ? 0.6 : 0.2);
  useEffect(() => {
    if (reducedMotion) {
      cancelAnimation(x);
      cancelAnimation(y);
      cancelAnimation(glow);
      x.value = 0;
      y.value = 0;
      glow.value = 0.6;
      return;
    }
    x.value = withRepeat(withTiming(14, { duration, easing: Easing.inOut(Easing.sin) }), -1, true);
    y.value = withRepeat(withTiming(-12, { duration: duration * 1.3, easing: Easing.inOut(Easing.sin) }), -1, true);
    glow.value = withRepeat(
      withSequence(
        withTiming(0.9, { duration: duration / 2, easing: Easing.inOut(Easing.quad) }),
        withTiming(0.15, { duration: duration / 2, easing: Easing.inOut(Easing.quad) })
      ),
      -1,
      false
    );
    return () => {
      cancelAnimation(x);
      cancelAnimation(y);
      cancelAnimation(glow);
    };
  }, [duration, x, y, glow, reducedMotion]);
  const style = useAnimatedStyle(() => ({
    opacity: faint ? glow.value * 0.45 : glow.value,
    transform: [{ translateX: x.value }, { translateY: y.value }]
  }));
  return (
    <Animated.View pointerEvents="none" style={[styles.firefly, { left, top }, style]}>
      <View style={styles.fireflyGlow} />
      <View style={styles.fireflyDot} />
    </Animated.View>
  );
}

export function Butterfly({ left, top, color, duration }: { left: number; top: number; color: string; duration: number }) {
  const { reducedMotion } = useSettings();
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  const flap = useSharedValue(1);
  useEffect(() => {
    if (reducedMotion) {
      cancelAnimation(x);
      cancelAnimation(y);
      cancelAnimation(flap);
      x.value = 0;
      y.value = 0;
      flap.value = 1;
      return;
    }
    x.value = withRepeat(withTiming(34, { duration, easing: Easing.inOut(Easing.sin) }), -1, true);
    y.value = withRepeat(withTiming(-22, { duration: duration * 0.7, easing: Easing.inOut(Easing.sin) }), -1, true);
    flap.value = withRepeat(withTiming(0.3, { duration: 220, easing: Easing.inOut(Easing.quad) }), -1, true);
    return () => {
      cancelAnimation(x);
      cancelAnimation(y);
      cancelAnimation(flap);
    };
  }, [duration, x, y, flap, reducedMotion]);
  const drift = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }, { translateY: y.value }] }));
  const wings = useAnimatedStyle(() => ({ transform: [{ scaleX: flap.value }] }));
  return (
    <Animated.View pointerEvents="none" style={[styles.butterfly, { left, top }, drift]}>
      <Animated.View style={wings}>
        <Svg width={24} height={16} viewBox="-20 -14 40 28">
          <Path d="M0 0 C-6 -8, -14 -12, -18 -4 C-20 4, -8 8, 0 1" fill={color} />
          <Path d="M0 0 C6 -8, 14 -12, 18 -4 C20 4, 8 8, 0 1" fill={color} />
          <Path d="M0 -3 L0 4" stroke="#2B1D14" strokeWidth={1.4} />
        </Svg>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  firefly: { position: 'absolute', width: 12, height: 12, alignItems: 'center', justifyContent: 'center' },
  fireflyGlow: { position: 'absolute', width: 10, height: 10, borderRadius: 5, backgroundColor: 'rgba(255, 230, 130, 0.28)' },
  fireflyDot: { width: 2.5, height: 2.5, borderRadius: 1.25, backgroundColor: '#FFFBE2' },
  butterfly: { position: 'absolute', width: 24, height: 16 }
});
