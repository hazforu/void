import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import 'react-native-reanimated';

import Colors from '@/constants/Colors';
import { Typography } from '@/constants/Theme';
import { useColorScheme } from '@/components/useColorScheme';

export { ErrorBoundary } from 'expo-router';

export const unstable_settings = {
  anchor: '(tabs)',
};

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
  });

  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) {
    return null;
  }

  return <RootLayoutNav />;
}

function RootLayoutNav() {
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
          fontFamily: Typography.serif,
          fontWeight: '600',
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
        name="modal" 
        options={{ 
          presentation: 'modal',
          title: 'Quick Add',
          headerShown: false,
        }} 
      />
      <Stack.Screen 
        name="notes/index" 
        options={{ 
          title: 'Private Notes',
        }} 
      />
      <Stack.Screen 
        name="notes/thought-dump" 
        options={{ 
          title: 'Thought Dump',
        }} 
      />
      <Stack.Screen 
        name="garden/index" 
        options={{ 
          title: 'Bloom Garden',
        }} 
      />
      <Stack.Screen 
        name="create/index" 
        options={{ 
          title: 'Creative Writing Studio',
        }} 
      />
      <Stack.Screen 
        name="discover/index" 
        options={{ 
          title: 'Awareness Library',
        }} 
      />
      <Stack.Screen 
        name="settings/index" 
        options={{ 
          title: 'Settings & Privacy',
        }} 
      />
    </Stack>
  );
}
