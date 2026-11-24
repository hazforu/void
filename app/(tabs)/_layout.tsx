import React from 'react';
import { Tabs } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import {
  Sun,
  BookOpen,
  CheckCircle2,
  Sprout,
  Compass
} from 'lucide-react-native';

import Colors, { Palette } from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { font } from '@/constants/Theme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useGardenStore } from '@/constants/GardenStore';

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme];
  const insets = useSafeAreaInsets();
  const bottomInset = Math.max(insets.bottom, 8);
  const { hasUnreadUnlock } = useGardenStore();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Palette.warmApricot,
        tabBarInactiveTintColor: '#6E6678',
        tabBarStyle: {
          backgroundColor: Palette.obsidianBg,
          borderTopColor: 'rgba(255, 255, 255, 0.07)',
          borderTopWidth: 1,
          height: 64 + bottomInset,
          paddingBottom: bottomInset,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          ...font('sans', '500'),
          fontSize: 11,
        },
        headerStyle: {
          backgroundColor: theme.headerBackground,
          elevation: 0,
          shadowOpacity: 0,
          borderBottomWidth: 1,
          borderBottomColor: theme.border,
        },
        headerTitleStyle: {
          ...font('serif', '600'),
          fontSize: 20,
          color: theme.text,
        },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          headerShown: false,
          title: 'Home',
          tabBarIcon: ({ color, focused }) => (
            <View style={styles.tabIconWrapper}>
              <Sun size={20} color={color} strokeWidth={focused ? 2.2 : 1.7} />
              {focused && <View style={styles.activeTabUnderline} />}
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="journal"
        options={{
          headerShown: false,
          title: 'Journal',
          tabBarIcon: ({ color, focused }) => (
            <View style={styles.tabIconWrapper}>
              <BookOpen size={20} color={color} strokeWidth={focused ? 2.2 : 1.7} />
              {focused && <View style={styles.activeTabUnderline} />}
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="tasks"
        options={{
          headerShown: false,
          title: 'Tasks',
          tabBarIcon: ({ color, focused }) => (
            <View style={styles.tabIconWrapper}>
              <CheckCircle2 size={20} color={color} strokeWidth={focused ? 2.2 : 1.7} />
              {focused && <View style={styles.activeTabUnderline} />}
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="garden"
        options={{
          headerShown: false,
          title: 'Grow',
          tabBarIcon: ({ color, focused }) => (
            <View style={styles.tabIconWrapper}>
              <Sprout size={20} color={color} strokeWidth={focused ? 2.2 : 1.7} />
              {hasUnreadUnlock && <View style={styles.growUnreadDot} />}
              {focused && <View style={styles.activeTabUnderline} />}
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="discover"
        options={{
          headerShown: false,
          title: 'Discover',
          tabBarIcon: ({ color, focused }) => (
            <View style={styles.tabIconWrapper}>
              <Compass size={20} color={color} strokeWidth={focused ? 2.2 : 1.7} />
              {focused && <View style={styles.activeTabUnderline} />}
            </View>
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabIconWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeTabUnderline: {
    width: 14,
    height: 2,
    borderRadius: 1,
    backgroundColor: Palette.warmApricot,
    marginTop: 3,
  },
  growUnreadDot: {
    position: 'absolute',
    top: -2,
    right: -4,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Palette.warmApricot,
  },
});
