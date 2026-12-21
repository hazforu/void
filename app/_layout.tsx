import { useFonts } from 'expo-font';
import {
  Fraunces_400Regular,
  Fraunces_500Medium,
  Fraunces_600SemiBold,
  Fraunces_700Bold,
  Fraunces_400Regular_Italic,
  Fraunces_700Bold_Italic,
} from '@expo-google-fonts/fraunces';
import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_400Regular_Italic,
  PlusJakartaSans_700Bold_Italic,
} from '@expo-google-fonts/plus-jakarta-sans';
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  Inter_400Regular_Italic,
  Inter_700Bold_Italic,
} from '@expo-google-fonts/inter';
import {
  Lora_400Regular,
  Lora_500Medium,
  Lora_600SemiBold,
  Lora_700Bold,
  Lora_400Regular_Italic,
  Lora_500Medium_Italic,
  Lora_600SemiBold_Italic,
  Lora_700Bold_Italic,
} from '@expo-google-fonts/lora';
import {
  Caveat_400Regular,
  Caveat_500Medium,
  Caveat_600SemiBold,
  Caveat_700Bold,
} from '@expo-google-fonts/caveat';
import { Stack, usePathname } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import 'react-native-reanimated';

import Colors, { Palette } from '@/constants/Colors';
import { font } from '@/constants/Theme';
import { useColorScheme } from '@/components/useColorScheme';
import { MAX_APP_WIDTH } from '@/constants/Responsive';
import { AppLockProvider } from '@/components/security/AppLockProvider';
import { OnboardingModal } from '@/components/onboarding/OnboardingModal';
import { SplashIntro } from '@/components/splash/SplashIntro';
import { WebDownloadButton, WebDownloadMobileBanner } from '@/components/web/WebDownloadButton';
import { getSettings } from '@/constants/SettingsStore';
import { useQuickSaveImport } from '@/services/quickSave';
import { initAnalytics, trackPath } from '@/services/analytics/analytics';

export { ErrorBoundary } from 'expo-router';

export const unstable_settings = {
  anchor: '(tabs)',
};

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [introDone, setIntroDone] = useState(() => !getSettings().hasCompletedOnboarding);
  const [loaded, error] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
    Fraunces_400Regular,
    Fraunces_500Medium,
    Fraunces_600SemiBold,
    Fraunces_700Bold,
    Fraunces_400Regular_Italic,
    Fraunces_700Bold_Italic,
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_400Regular_Italic,
    PlusJakartaSans_700Bold_Italic,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    Inter_400Regular_Italic,
    Inter_700Bold_Italic,
    Lora_400Regular,
    Lora_500Medium,
    Lora_600SemiBold,
    Lora_700Bold,
    Lora_400Regular_Italic,
    Lora_500Medium_Italic,
    Lora_600SemiBold_Italic,
    Lora_700Bold_Italic,
    Caveat_400Regular,
    Caveat_500Medium,
    Caveat_600SemiBold,
    Caveat_700Bold,
  });

  useQuickSaveImport(loaded);

  useEffect(() => {
    initAnalytics();
  }, []);

  useEffect(() => {
    if (error) {
      if (__DEV__) {
        console.warn('Font loading error:', error);
      }
      SplashScreen.hideAsync();
    }
  }, [error]);

  useEffect(() => {
    if (loaded || error) {
      SplashScreen.hideAsync();
    }
  }, [loaded, error]);

  if (!loaded && !error) {
    return null;
  }

  return (
    <View style={styles.outerContainer}>
      <StatusBar style="light" />
      <View style={styles.canvasContainer}>
        <AppLockProvider>
          {introDone && <WebDownloadMobileBanner />}
          <RootLayoutNav />
          {introDone && <OnboardingModal />}
        </AppLockProvider>
        {!introDone && <SplashIntro onDone={() => setIntroDone(true)} />}
      </View>
      <WebDownloadButton />
    </View>
  );
}

function RootLayoutNav() {
  const pathname = usePathname();
  useEffect(() => {
    trackPath(pathname);
  }, [pathname]);
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme];

  return (
    <Stack
      screenOptions={{
        headerStyle: {
          backgroundColor: theme.headerBackground,
        },
        headerTintColor: theme.text,
        headerTitleStyle: {
          ...font('serif', '600'),
          fontSize: 18,
        },
        headerShadowVisible: false,
        contentStyle: {
          backgroundColor: theme.background,
        },
      }}
    >
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen
        name="notes/folders"
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="notes/thought-dump"
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen name="topics/index" options={{ headerShown: false }} />
      <Stack.Screen name="topics/[id]" options={{ headerShown: false }} />
      <Stack.Screen
        name="settings/index"
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="settings/developer"
        options={{
          headerShown: false,
        }}
      />
    </Stack>
  );
}

const styles = StyleSheet.create({
  outerContainer: {
    flex: 1,
    backgroundColor: Palette.obsidianBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  canvasContainer: {
    flex: 1,
    width: '100%',
    maxWidth: MAX_APP_WIDTH,
    overflow: 'hidden',
  },
});
