import React, {
    forwardRef,
    useCallback,
    useEffect,
    useImperativeHandle,
    useMemo,
    useRef,
    useState
} from 'react';
import { Image, PanResponder, Pressable, StyleSheet, View } from 'react-native';
import Animated, {
    Easing,
    interpolate,
    useAnimatedStyle,
    useDerivedValue,
    useSharedValue,
    withTiming,
    type SharedValue
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import Svg, { Defs, LinearGradient, Rect, Stop, Path as SvgPath } from 'react-native-svg';





const IMG_W = 801;
const IMG_H = 512;
const PAGE_W_RATIO = 328 / IMG_W;
const PAGE_H_RATIO = 456 / IMG_H;
const PAGE_TOP_RATIO = 8 / IMG_H;
const LEFT_X_RATIO = 69 / IMG_W;
const RIGHT_X_RATIO = 406 / IMG_W;
const COVER_ASPECT = 642 / 913;

const STRIPS = 9;
const PERSPECTIVE = 1800;
const MAX_BEND = 5;

export type Side = 'left' | 'right';

interface Props {
    width: number;
    spreadIndex: number;
    totalSpreads: number;
    opened: boolean;
    coverSource: any;
    spreadSource: any;
    pageLeftSource: any;
    pageRightSource: any;

    renderPage: (spreadIdx: number, side: Side, pageW: number, pageH: number) => React.ReactNode;
    onSpreadChange: (n: number) => void;
    onPagePress?: (side: Side) => void;
    onCoverPress?: () => void;
    onRibbonPress?: () => void;
    onFlipStart?: () => void;
    onFlipEnd?: () => void;
}

export interface BookSpreadHandle {
    flipTo: (target: number, duration?: number) => void;
}




function toRad(d: number) {
    'worklet';
    return (d * Math.PI) / 180;
}

function leafAngle(p: number, i: number) {
    'worklet';
    const bend = Math.sin(2 * Math.PI * p) * MAX_BEND;
    const t = p * 180 + i * bend;
    return Math.min(180, Math.max(0, t));
}


function EdgeShade({
    w,
    h,
    from,
    strength
}: {
    w: number;
    h: number;
    from: 'left' | 'right';
    strength: number;
}) {
    const id = `g_${from}_${Math.round(strength * 100)}`;
    return (
        <Svg width={w} height={h} style={StyleSheet.absoluteFill} pointerEvents="none">
            <Defs>
                <LinearGradient id={id} x1={from === 'left' ? '0' : '1'} y1="0" x2={from === 'left' ? '1' : '0'} y2="0">
                    <Stop offset="0" stopColor="#1a0f06" stopOpacity={strength} />
                    <Stop offset="0.35" stopColor="#1a0f06" stopOpacity={strength * 0.35} />
                    <Stop offset="1" stopColor="#1a0f06" stopOpacity={0} />
                </LinearGradient>
            </Defs>
            <Rect x="0" y="0" width={w} height={h} fill={`url(#${id})`} />
        </Svg>
    );
}


function Face({
    side,
    w,
    h,
    paper,
    children
}: {
    side: Side;
    w: number;
    h: number;
    paper: any;
    children?: React.ReactNode;
}) {
    const gutterPad = w * 0.12;
    const outerPad = w * 0.1;
    return (
        <View style={{ width: w, height: h, overflow: 'hidden' }}>
            <Image source={paper} style={{ width: w, height: h }} resizeMode="stretch" />
            <View
                style={{
                    position: 'absolute',
                    top: h * 0.06,
                    bottom: h * 0.1,
                    left: side === 'left' ? outerPad : gutterPad,
                    right: side === 'left' ? gutterPad : outerPad
                }}
            >
                {children}
            </View>
            { }
            <View
                pointerEvents="none"
                style={{
                    position: 'absolute',
                    top: 0,
                    width: w * 0.4,
                    height: h,
                    ...(side === 'left' ? { right: 0 } : { left: 0 })
                }}
            >
                <EdgeShade w={w * 0.4} h={h} from={side === 'left' ? 'right' : 'left'} strength={0.22} />
            </View>
        </View>
    );
}




function LeafStrip({
    i,
    dir,
    progress,
    leafW,
    leafH,
    front,
    back
}: {
    i: number;
    dir: 'next' | 'prev';
    progress: SharedValue<number>;
    leafW: number;
    leafH: number;
    front: React.ReactNode;
    back: React.ReactNode;
}) {
    const w = leafW / STRIPS;
    const s = dir === 'next' ? 1 : -1;
    const naturalLeft = dir === 'next' ? i * w : leafW - (i + 1) * w;

    const stripStyle = useAnimatedStyle(() => {
        'worklet';
        const p = progress.value;
        let sum = 0;
        for (let j = 0; j < i; j++) sum += w * Math.cos(toRad(leafAngle(p, j)));
        const theta = leafAngle(p, i);
        return {
            transform: [
                { perspective: PERSPECTIVE },
                { translateX: s * (sum - i * w) },
                { translateX: -s * (w / 2) },
                { rotateY: `${-s * theta}deg` },
                { translateX: s * (w / 2) }
            ]
        };
    });

    const frontStyle = useAnimatedStyle(() => {
        'worklet';
        return { opacity: leafAngle(progress.value, i) < 90 ? 1 : 0 };
    });
    const backStyle = useAnimatedStyle(() => {
        'worklet';
        return { opacity: leafAngle(progress.value, i) < 90 ? 0 : 1 };
    });
    const shadeStyle = useAnimatedStyle(() => {
        'worklet';
        const th = toRad(leafAngle(progress.value, i));
        return { opacity: 0.5 * Math.abs(Math.sin(th)) * (0.6 + 0.4 * (i / STRIPS)) };
    });

    return (
        <Animated.View
            pointerEvents="none"
            style={[
                {
                    position: 'absolute',
                    left: naturalLeft,
                    top: 0,
                    width: w + 1,
                    height: leafH,
                    overflow: 'hidden'
                },
                stripStyle
            ]}
        >
            <Animated.View style={[StyleSheet.absoluteFill, frontStyle]}>
                <View style={{ position: 'absolute', left: -naturalLeft, width: leafW, height: leafH }}>{front}</View>
            </Animated.View>
            <Animated.View style={[StyleSheet.absoluteFill, backStyle]}>
                { }
                <View
                    style={{
                        position: 'absolute',
                        left: -naturalLeft,
                        width: leafW,
                        height: leafH,
                        transform: [{ scaleX: -1 }]
                    }}
                >
                    {back}
                </View>
            </Animated.View>
            <Animated.View
                pointerEvents="none"
                style={[StyleSheet.absoluteFill, { backgroundColor: '#1a0f06' }, shadeStyle]}
            />
        </Animated.View>
    );
}

function Leaf(props: {
    dir: 'next' | 'prev';
    progress: SharedValue<number>;
    leafW: number;
    leafH: number;
    front: React.ReactNode;
    back: React.ReactNode;
}) {
    const strips = useMemo(() => Array.from({ length: STRIPS }, (_, i) => i), []);
    return (
        <View style={{ width: props.leafW, height: props.leafH }} pointerEvents="none">
            {strips.map((i) => (
                <LeafStrip key={i} i={i} {...props} />
            ))}
        </View>
    );
}




export const BookSpread = forwardRef<BookSpreadHandle, Props>(function BookSpread(
    {
        width,
        spreadIndex,
        totalSpreads,
        opened,
        coverSource,
        spreadSource,
        pageLeftSource,
        pageRightSource,
        renderPage,
        onSpreadChange,
        onPagePress,
        onCoverPress,
        onRibbonPress,
        onFlipStart,
        onFlipEnd
    },
    ref
) {
    const W = width;
    const H = Math.round(W * (IMG_H / IMG_W));
    const pw = Math.round(W * PAGE_W_RATIO);
    const ph = Math.round(H * PAGE_H_RATIO);
    const pTop = Math.round(H * PAGE_TOP_RATIO);
    const leftX = Math.round(W * LEFT_X_RATIO);
    const rightX = Math.round(W * RIGHT_X_RATIO);
    const gutterX = Math.round(W * (401 / IMG_W));

    const coverW = Math.round(H * COVER_ASPECT);


    const progress = useSharedValue(0);
    const [turning, setTurning] = useState<null | { dir: 'next' | 'prev'; target: number }>(null);
    const turningRef = useRef(turning);
    turningRef.current = turning;
    const spreadRef = useRef(spreadIndex);
    spreadRef.current = spreadIndex;
    const dragging = useRef(false);

    const commit = useCallback(
        (target: number) => {
            onSpreadChange(target);
            setTurning(null);
            progress.value = 0;
            dragging.current = false;
            onFlipEnd?.();
        },
        [onSpreadChange, onFlipEnd, progress]
    );

    const cancel = useCallback(() => {
        setTurning(null);
        progress.value = 0;
        dragging.current = false;
    }, [progress]);

    const flipTo = useCallback(
        (target: number, duration = 650) => {
            if (turningRef.current) return;
            if (target === spreadRef.current || target < 0 || target >= totalSpreads) return;
            onFlipStart?.();
            setTurning({ dir: target > spreadRef.current ? 'next' : 'prev', target });
            progress.value = 0;
            progress.value = withTiming(
                1,
                { duration, easing: Easing.inOut(Easing.cubic) },
                (finished) => {
                    'worklet';
                    if (finished) scheduleOnRN(commit, target);
                }
            );
        },
        [totalSpreads, commit, onFlipStart, progress]
    );

    useImperativeHandle(ref, () => ({ flipTo }), [flipTo]);


    const pan = useMemo(
        () =>
            PanResponder.create({
                onMoveShouldSetPanResponderCapture: (_, g) =>
                    opened && !turningRef.current && Math.abs(g.dx) > 10 && Math.abs(g.dx) > Math.abs(g.dy) * 1.4,
                onPanResponderGrant: (_, g) => {
                    const cur = spreadRef.current;
                    const dir = g.dx < 0 ? 'next' : 'prev';
                    const target = dir === 'next' ? cur + 1 : cur - 1;
                    if (target < 0 || target >= totalSpreads) return;
                    dragging.current = true;
                    onFlipStart?.();
                    setTurning({ dir, target });
                    progress.value = 0;
                },
                onPanResponderMove: (_, g) => {
                    if (!dragging.current) return;
                    const t = turningRef.current;
                    const goingNext = t ? t.dir === 'next' : g.dx < 0;
                    const d = goingNext ? -g.dx : g.dx;
                    progress.value = Math.min(1, Math.max(0, d / (W * 0.55)));
                },
                onPanResponderRelease: (_, g) => {
                    if (!dragging.current) return;
                    const t = turningRef.current;
                    if (!t) return;
                    const speed = t.dir === 'next' ? -g.vx : g.vx;
                    const go = progress.value > 0.33 || speed > 0.6;
                    if (go) {
                        progress.value = withTiming(
                            1,
                            { duration: 320, easing: Easing.out(Easing.cubic) },
                            (fin) => {
                                'worklet';
                                if (fin) scheduleOnRN(commit, t.target);
                            }
                        );
                    } else {
                        progress.value = withTiming(0, { duration: 240 }, (fin) => {
                            'worklet';
                            if (fin) scheduleOnRN(cancel);
                        });
                    }
                },
                onPanResponderTerminate: () => {
                    if (dragging.current) cancel();
                }
            }),
        [W, totalSpreads, commit, cancel, onFlipStart, progress]
    );


    const openP = useSharedValue(opened ? 1 : 0);
    const [coverVisible, setCoverVisible] = useState(!opened);
    const hideCover = useCallback(() => setCoverVisible(false), []);
    useEffect(() => {
        if (opened) {
            openP.value = withTiming(
                1,
                { duration: 900, easing: Easing.inOut(Easing.cubic) },
                (fin) => {
                    'worklet';
                    if (fin) scheduleOnRN(hideCover);
                }
            );
        } else {
            setCoverVisible(true);
            openP.value = withTiming(0, { duration: 600, easing: Easing.inOut(Easing.cubic) });
        }
    }, [opened, openP, hideCover]);


    const coverLeafP = useDerivedValue(() => openP.value * 0.5);

    const stageStyle = useAnimatedStyle(() => ({

        transform: [{ translateX: -(gutterX + coverW / 2 - W / 2) * (1 - openP.value) }]
    }));
    const spreadLayerStyle = useAnimatedStyle(() => ({
        opacity: interpolate(openP.value, [0, 0.3, 0.85], [0, 0, 1])
    }));
    const spreadShadowStyle = useAnimatedStyle(() => ({
        opacity: interpolate(openP.value, [0, 1], [0.0, 1])
    }));


    const castStyle = useAnimatedStyle(() => ({
        opacity: Math.sin(Math.PI * progress.value) * 0.9
    }));


    const cur = spreadIndex;
    const tgt = turning ? turning.target : cur;
    const leftIdx = turning && turning.dir === 'prev' ? tgt : cur;
    const rightIdx = turning && turning.dir === 'next' ? tgt : cur;

    const face = (idx: number, side: Side) => (
        <Face side={side} w={pw} h={ph} paper={side === 'left' ? pageLeftSource : pageRightSource}>
            {renderPage(idx, side, pw, ph)}
        </Face>
    );

    return (
        <Animated.View style={[{ width: W, height: H }, stageStyle]} {...pan.panHandlers}>
            { }
            <Animated.View
                pointerEvents="none"
                style={[
                    {
                        position: 'absolute',
                        left: W * 0.04,
                        right: W * 0.04,
                        bottom: -6,
                        height: 18,
                        borderRadius: 40,
                        backgroundColor: '#000',
                        opacity: 0.5
                    },
                    spreadShadowStyle
                ]}
            />

            { }
            <Animated.View style={[StyleSheet.absoluteFill, spreadLayerStyle]}>
                <View style={{ width: W, height: H, overflow: 'hidden' }}>
                    <Image source={spreadSource} style={{ width: W, height: H }} resizeMode="stretch" />
                </View>

                { }
                <View
                    pointerEvents="none"
                    style={{ position: 'absolute', left: gutterX - 7, top: pTop + 6 }}
                >
                    <Svg width={14} height={H - pTop + 8}>
                        <Defs>
                            <LinearGradient id="rbn" x1="0" y1="0" x2="1" y2="0">
                                <Stop offset="0" stopColor="#A07C42" />
                                <Stop offset="0.35" stopColor="#D2B173" />
                                <Stop offset="0.7" stopColor="#C9A86A" />
                                <Stop offset="1" stopColor="#8A6732" />
                            </LinearGradient>
                        </Defs>
                        <SvgPath
                            d={`M0 0 L14 0 L14 ${H - pTop + 8} L7 ${H - pTop - 2} L0 ${H - pTop + 8} Z`}
                            fill="url(#rbn)"
                        />
                    </Svg>
                </View>

                <Pressable
                    style={{ position: 'absolute', left: leftX, top: pTop, width: pw, height: ph }}
                    onPress={() => onPagePress?.('left')}
                    disabled={!opened || !!turning}
                >
                    {face(leftIdx, 'left')}
                    {turning?.dir === 'prev' && (
                        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, castStyle]}>
                            <EdgeShade w={pw} h={ph} from="right" strength={0.55} />
                        </Animated.View>
                    )}
                    {turning?.dir === 'next' && (
                        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, castStyle]}>
                            <EdgeShade w={pw} h={ph} from="right" strength={0.4} />
                        </Animated.View>
                    )}
                </Pressable>

                <Pressable
                    style={{ position: 'absolute', left: rightX, top: pTop, width: pw, height: ph }}
                    onPress={() => onPagePress?.('right')}
                    disabled={!opened || !!turning}
                >
                    {face(rightIdx, 'right')}
                    {turning?.dir === 'next' && (
                        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, castStyle]}>
                            <EdgeShade w={pw} h={ph} from="left" strength={0.55} />
                        </Animated.View>
                    )}
                    {turning?.dir === 'prev' && (
                        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, castStyle]}>
                            <EdgeShade w={pw} h={ph} from="left" strength={0.4} />
                        </Animated.View>
                    )}
                </Pressable>

                { }
                {turning && (
                    <View
                        pointerEvents="none"
                        style={{
                            position: 'absolute',
                            top: pTop,
                            left: turning.dir === 'next' ? rightX : leftX,
                            width: pw,
                            height: ph
                        }}
                    >
                        <Leaf
                            dir={turning.dir}
                            progress={progress}
                            leafW={pw}
                            leafH={ph}
                            front={
                                turning.dir === 'next' ? face(cur, 'right') : face(cur, 'left')
                            }
                            back={
                                turning.dir === 'next' ? face(tgt, 'left') : face(tgt, 'right')
                            }
                        />
                    </View>
                )}
            </Animated.View>

            { }
            {coverVisible && (
                <View
                    style={{ position: 'absolute', left: gutterX, top: 0, width: coverW, height: H }}
                >
                    <Pressable
                        onPress={onCoverPress}
                        disabled={opened}
                        style={{ width: coverW, height: H }}
                        accessibilityLabel="Open Garden Diary"
                    >
                        <Leaf
                            dir="next"
                            progress={coverLeafP}
                            leafW={coverW}
                            leafH={H}
                            front={
                                <Image source={coverSource} style={{ width: coverW, height: H }} resizeMode="stretch" />
                            }
                            back={<View style={{ width: coverW, height: H, backgroundColor: '#3a2416' }} />}
                        />
                    </Pressable>
                </View>
            )}
        </Animated.View>
    );
});
