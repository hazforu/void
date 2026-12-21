import { useCallback, useEffect, useRef, useState } from 'react';
import { Keyboard, LayoutChangeEvent, Platform } from 'react-native';

export function useKeyboardOffset(enabled: boolean) {
  const [keyboardOffset, setKeyboardOffset] = useState(0);
  const rawHeightRef = useRef(0);
  const containerHeightRef = useRef(0);
  const idleHeightRef = useRef(0);

  const recompute = useCallback(() => {
    const raw = rawHeightRef.current;
    if (!enabled || Platform.OS !== 'android' || raw <= 0) {
      setKeyboardOffset(0);
      return;
    }
    const resizedBy =
      idleHeightRef.current > 0 && containerHeightRef.current > 0
        ? Math.max(0, idleHeightRef.current - containerHeightRef.current)
        : 0;
    setKeyboardOffset(Math.max(0, raw - resizedBy));
  }, [enabled]);

  useEffect(() => {
    if (!enabled || Platform.OS !== 'android') {
      rawHeightRef.current = 0;
      setKeyboardOffset(0);
      return;
    }

    const showSub = Keyboard.addListener('keyboardDidShow', (event) => {
      rawHeightRef.current = event.endCoordinates.height;
      recompute();
    });

    const hideSub = Keyboard.addListener('keyboardDidHide', () => {
      rawHeightRef.current = 0;
      setKeyboardOffset(0);
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, [enabled, recompute]);

  const onContainerLayout = useCallback(
    (event: LayoutChangeEvent) => {
      const nextHeight = event.nativeEvent.layout.height;
      containerHeightRef.current = nextHeight;
      if (rawHeightRef.current <= 0) {
        idleHeightRef.current = nextHeight;
      } else {
        recompute();
      }
    },
    [recompute]
  );

  return { keyboardOffset, onContainerLayout };
}
