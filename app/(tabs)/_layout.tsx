import React from 'react';
import { Link, Tabs } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import {
  Sun,
  BookOpen,
  CheckCircle2,
  Sprout,
  Compass,
  Plus
} from 'lucide-react-native';

import Colors, { Palette } from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { font } from '@/constants/Theme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme];
  const insets = useSafeAreaInsets();
  const bottomInset = Math.max(insets.bottom, 8);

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
        headerRight: () => (
          <Link href="/modal" asChild>
            <Pressable
              style={({ pressed }) => [
                styles.quickAddButton,
                { backgroundColor: Palette.warmApricot, opacity: pressed ? 0.75 : 1 }
              ]}
              accessibilityLabel="Quick add"
            >
              <Plus size={18} color="#0C0A09" strokeWidth={2.5} />
            </Pressable>
          </Link>
        ),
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
          title: 'Tasks',
          headerTitle: 'Everyday Tasks',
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
          title: 'Grow',
          headerTitle: 'Bloom Garden',
          tabBarIcon: ({ color, focused }) => (
            <View style={styles.tabIconWrapper}>
              <Sprout size={20} color={color} strokeWidth={focused ? 2.2 : 1.7} />
              {focused && <View style={styles.activeTabUnderline} />}
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="discover"
        options={{
          title: 'Discover',
          headerTitle: 'Mental Awareness & Wellbeing',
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
  quickAddButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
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
});
