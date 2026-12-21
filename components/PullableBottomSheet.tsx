import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  StyleSheet,
  View,
  Pressable,
  Modal,
  Animated,
  Easing,
  Keyboard,
  Platform,
  KeyboardAvoidingView,
  PanResponder,
  useWindowDimensions
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Palette } from '@/constants/Colors';
import { useKeyboardOffset } from '@/utils/useKeyboardOffset';

interface PullableBottomSheetProps {
  visible: boolean;
  onClose: () => void;
  children: React.ReactNode;
  avoidKeyboard?: boolean;
}

const COLLAPSED_RATIO = 0.62;
const EXPANDED_RATIO = 0.92;
const USE_NATIVE_DRIVER = Platform.OS !== 'web';

export function PullableBottomSheet({
  visible,
  onClose,
  children,
  avoidKeyboard = false
}: PullableBottomSheetProps) {
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();

  const [mounted, setMounted] = useState(visible);
  const [fixedHeight, setFixedHeight] = useState(false);
  const { keyboardOffset, onContainerLayout } = useKeyboardOffset(
    mounted && avoidKeyboard
  );

  const translateY = useRef(new Animated.Value(windowHeight)).current;
  const backdropOpacity = useRef(new Animated.Value(0)).current;
  const heightAnim = useRef(new Animated.Value(0)).current;

  const onCloseRef = useRef(onClose);
  const windowHeightRef = useRef(windowHeight);
  const restHeightRef = useRef(0);
  const expandedRef = useRef(false);
  const fixedRef = useRef(false);
  const collapsedMaxRef = useRef(0);
  const expandedMaxRef = useRef(0);

  const availableHeight =
    avoidKeyboard && Platform.OS === 'android'
      ? Math.max(240, windowHeight - keyboardOffset)
      : windowHeight;
  const collapsedMax = Math.round(
    Math.min(windowHeight * COLLAPSED_RATIO, availableHeight - insets.top - 16)
  );
  const expandedMax = Math.round(
    Math.min(availableHeight * EXPANDED_RATIO, availableHeight - insets.top - 12)
  );

  collapsedMaxRef.current = collapsedMax;
  expandedMaxRef.current = expandedMax;

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    windowHeightRef.current = windowHeight;
  }, [windowHeight]);

  const setFixed = (value: boolean) => {
    fixedRef.current = value;
    setFixedHeight(value);
  };

  useEffect(() => {
    if (visible) {
      setMounted(true);
      expandedRef.current = false;
      setFixed(false);
      translateY.setValue(windowHeightRef.current);
      Animated.parallel([
        Animated.spring(translateY, {
          toValue: 0,
          damping: 24,
          mass: 0.85,
          stiffness: 220,
          useNativeDriver: USE_NATIVE_DRIVER
        }),
        Animated.timing(backdropOpacity, {
          toValue: 1,
          duration: 200,
          useNativeDriver: USE_NATIVE_DRIVER
        })
      ]).start();
    } else if (mounted) {
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: windowHeightRef.current,
          duration: 180,
          useNativeDriver: USE_NATIVE_DRIVER
        }),
        Animated.timing(backdropOpacity, {
          toValue: 0,
          duration: 180,
          useNativeDriver: USE_NATIVE_DRIVER
        })
      ]).start(() => {
        setMounted(false);
      });
    }
  }, [visible]);

  const springBack = () => {
    Animated.spring(translateY, {
      toValue: 0,
      damping: 20,
      stiffness: 240,
      useNativeDriver: USE_NATIVE_DRIVER
    }).start();
  };

  const animateHeight = (to: number, done?: () => void) => {
    Animated.timing(heightAnim, {
      toValue: to,
      duration: 220,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false
    }).start(done);
  };

  const handleClose = () => {
    Keyboard.dismiss();
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: windowHeightRef.current,
        duration: 180,
        useNativeDriver: USE_NATIVE_DRIVER
      }),
      Animated.timing(backdropOpacity, {
        toValue: 0,
        duration: 180,
        useNativeDriver: USE_NATIVE_DRIVER
      })
    ]).start(() => {
      onCloseRef.current();
    });
  };

  const handleCloseRef = useRef(handleClose);
  handleCloseRef.current = handleClose;

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: (_, gestureState) =>
          Math.abs(gestureState.dy) > 3,
        onPanResponderGrant: () => {
          if (!expandedRef.current) {
            heightAnim.setValue(restHeightRef.current);
            setFixed(true);
          }
        },
        onPanResponderMove: (_, gestureState) => {
          if (gestureState.dy > 0) {
            translateY.setValue(gestureState.dy);
            return;
          }
          if (!expandedRef.current && fixedRef.current) {
            const next = Math.min(
              expandedMaxRef.current,
              restHeightRef.current - gestureState.dy
            );
            heightAnim.setValue(next);
          }
        },
        onPanResponderRelease: (_, gestureState) => {
          const pulledUp = gestureState.dy < -40 || gestureState.vy < -0.5;
          const pulledDown = gestureState.dy > 80 || gestureState.vy > 0.45;

          if (pulledDown) {
            const hardPull = gestureState.dy > 220 || gestureState.vy > 1.2;
            if (expandedRef.current && !hardPull) {
              expandedRef.current = false;
              animateHeight(restHeightRef.current, () => setFixed(false));
              springBack();
            } else {
              handleCloseRef.current();
            }
            return;
          }

          springBack();

          if (expandedRef.current) return;

          if (pulledUp && fixedRef.current) {
            expandedRef.current = true;
            animateHeight(expandedMaxRef.current);
            return;
          }

          if (fixedRef.current) {
            animateHeight(restHeightRef.current, () => setFixed(false));
          }
        }
      }),
    [translateY, heightAnim]
  );

  if (!mounted) return null;

  const bottomPadding =
    keyboardOffset > 0 ? 14 : Math.max(insets.bottom, 12) + 16;

  return (
    <Modal
      visible={mounted}
      transparent
      animationType="none"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={handleClose}
    >
      <View
        onLayout={onContainerLayout}
        style={[
          sheetStyles.rootBackdrop,
          keyboardOffset > 0 ? { paddingBottom: keyboardOffset } : null
        ]}
      >
        <Animated.View
          style={[
            sheetStyles.dimOverlay,
            { opacity: backdropOpacity }
          ]}
        >
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={handleClose}
            accessibilityLabel="Dismiss sheet"
          />
        </Animated.View>

        <KeyboardAvoidingView
          behavior={avoidKeyboard && Platform.OS === 'ios' ? 'padding' : undefined}
          style={sheetStyles.keyboardWrapper}
          pointerEvents="box-none"
        >
          <Animated.View
            style={[
              sheetStyles.mover,
              { transform: [{ translateY }] }
            ]}
          >
            <Animated.View
              onLayout={(e) => {
                if (!fixedRef.current) {
                  restHeightRef.current = e.nativeEvent.layout.height;
                }
              }}
              style={[
                sheetStyles.card,
                {
                  paddingBottom: bottomPadding,
                  maxHeight: fixedHeight ? expandedMax : collapsedMax
                },
                fixedHeight ? { height: heightAnim } : null
              ]}
            >
              <View
                {...panResponder.panHandlers}
                style={sheetStyles.dragZone}
                accessibilityLabel="Drag to expand or close"
              >
                <View style={sheetStyles.handle} />
              </View>
              {children}
            </Animated.View>
          </Animated.View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const sheetStyles = StyleSheet.create({
  rootBackdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    position: 'relative'
  },
  dimOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0, 0, 0, 0.72)'
  },
  keyboardWrapper: {
    width: '100%',
    alignItems: 'center'
  },
  mover: {
    width: '100%'
  },
  card: {
    width: '100%',
    overflow: 'hidden',
    backgroundColor: '#18120E',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    paddingHorizontal: 20,
    paddingTop: 4
  },
  dragZone: {
    width: '100%',
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    cursor: Platform.OS === 'web' ? ('grab' as any) : undefined
  },
  handle: {
    width: 42,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.24)'
  }
});

