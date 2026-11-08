import React from 'react';
import { Link, Tabs } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { 
  Sun, 
  BookHeart, 
  CheckCircle2, 
  Sprout, 
  Compass, 
  Plus 
} from 'lucide-react-native';

import Colors, { Palette } from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { Typography } from '@/constants/Theme';

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme];

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Palette.warmGold,
        tabBarInactiveTintColor: '#6E6678',
        tabBarStyle: {
          backgroundColor: '#07060A',
          borderTopColor: 'rgba(255, 255, 255, 0.05)',
          borderTopWidth: 1,
          height: 66,
          paddingBottom: 10,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontFamily: Typography.sans,
          fontSize: 11,
          fontWeight: '500',
        },
        headerStyle: {
          backgroundColor: theme.headerBackground,
          elevation: 0,
          shadowOpacity: 0,
          borderBottomWidth: 1,
          borderBottomColor: theme.border,
        },
        headerTitleStyle: {
          fontFamily: Typography.serif,
          fontSize: 20,
          color: theme.text,
          fontWeight: '600',
        },
        headerRight: () => (
          <Link href="/modal" asChild>
            <Pressable 
              style={({ pressed }) => [
                styles.quickAddButton,
                { backgroundColor: Palette.warmGold, opacity: pressed ? 0.75 : 1 }
              ]}
              accessibilityLabel="Quick add"
            >
              <Plus size={18} color="#07060A" strokeWidth={2.5} />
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
            <View style={focused ? styles.activeTabGlow : undefined}>
              <Sun size={22} color={color} strokeWidth={focused ? 2.3 : 1.8} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="journal"
        options={{
          title: 'Journal',
          headerTitle: 'Personal Journal',
          tabBarIcon: ({ color, focused }) => (
            <BookHeart size={22} color={color} strokeWidth={focused ? 2.3 : 1.8} />
          ),
        }}
      />
      <Tabs.Screen
        name="tasks"
        options={{
          title: 'Tasks',
          headerTitle: 'Everyday Tasks',
          tabBarIcon: ({ color, focused }) => (
            <CheckCircle2 size={22} color={color} strokeWidth={focused ? 2.3 : 1.8} />
          ),
        }}
      />
      <Tabs.Screen
        name="garden"
        options={{
          title: 'Grow',
          headerTitle: 'Bloom Garden',
          tabBarIcon: ({ color, focused }) => (
            <Sprout size={22} color={color} strokeWidth={focused ? 2.3 : 1.8} />
          ),
        }}
      />
      <Tabs.Screen
        name="discover"
        options={{
          title: 'Discover',
          headerTitle: 'Mental Awareness & Wellbeing',
          tabBarIcon: ({ color, focused }) => (
            <Compass size={22} color={color} strokeWidth={focused ? 2.3 : 1.8} />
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
  activeTabGlow: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});