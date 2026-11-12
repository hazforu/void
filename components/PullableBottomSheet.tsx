import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  StyleSheet,
  View,
  Pressable,
  Modal,
  Animated,
  Platform,
  KeyboardAvoidingView,
  PanResponder,
  Dimensions
} from 'react-native';

import { Palette } from '@/constants/Colors';

interface PullableBottomSheetProps {
  visible: boolean;
  onClose: () => void;
  children: React.ReactNode;
  avoidKeyboard?: boolean;
}

export function PullableBottomSheet({
  visible,
  onClose,
  children,
  avoidKeyboard = false
}: PullableBottomSheetProps) {
  const [mounted, setMounted] = useState(visible);
  const translateY = useRef(new Animated.Value(600)).current;
  const backdropOpacity = useRef(new Animated.Value(0)).current;
  const screenHeight = Dimensions.get('window').height;
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (visible) {
      setMounted(true);
      translateY.setValue(screenHeight);
      Animated.parallel([
        Animated.spring(translateY, {
          toValue: 0,
          damping: 24,
          mass: 0.85,
          stiffness: 220,
          useNativeDriver: true
        }),
        Animated.timing(backdropOpacity, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true
        })
      ]).start();
    } else if (mounted) {
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: screenHeight,
          duration: 180,
          useNativeDriver: true
        }),
        Animated.timing(backdropOpacity, {
          toValue: 0,
          duration: 180,
          useNativeDriver: true
        })
      ]).start(() => {
        setMounted(false);
      });
    }
  }, [visible]);

  const handleClose = () => {
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: screenHeight,
        duration: 180,
        useNativeDriver: true
      }),
      Animated.timing(backdropOpacity, {
        toValue: 0,
        duration: 180,
        useNativeDriver: true
      })
    ]).start(() => {
      onCloseRef.current();
    });
  };

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: (_, gestureState) => {
          return gestureState.dy > 3;
        },
        onPanResponderMove: (_, gestureState) => {
          if (gestureState.dy > 0) {
            translateY.setValue(gestureState.dy);
          }
        },
        onPanResponderRelease: (_, gestureState) => {
          if (gestureState.dy > 80 || gestureState.vy > 0.45) {
            handleClose();
          } else {
            Animated.spring(translateY, {
              toValue: 0,
              damping: 20,
              stiffness: 240,
              useNativeDriver: true
            }).start();
          }
        }
      }),
    [handleClose, translateY]
  );

  if (!mounted) return null;

  return (
    <Modal
      visible={mounted}
      transparent
      animationType="none"
      onRequestClose={handleClose}
    >
      <View style={sheetStyles.rootBackdrop}>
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
              sheetStyles.card,
              { transform: [{ translateY }] }
            ]}
          >
            <View
              {...panResponder.panHandlers}
              style={sheetStyles.dragZone}
              accessibilityLabel="Drag down to close"
            >
              <View style={sheetStyles.handle} />
            </View>
            {children}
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
  card: {
    width: '100%',
    maxHeight: '90%',
    backgroundColor: '#18120E',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    paddingHorizontal: 20,
    paddingTop: 4,
    paddingBottom: 32
  },
  dragZone: {
    width: '100%',
    height: 32,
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
