import React from 'react';
import { Tabs } from 'expo-router';
import { Text, Platform } from 'react-native';
import { useTheme } from '../../context/ThemeContext';

export default function TabLayout() {
  const { theme } = useTheme();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: theme.textMuted,
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
          marginTop: 2,
        },
        tabBarStyle: {
          backgroundColor: theme.cardBackground,
          borderTopColor: theme.border,
          borderTopWidth: 1.5,
          height: Platform.OS === 'ios' ? 92 : 68,
          paddingBottom: Platform.OS === 'ios' ? 28 : 12,
          paddingTop: 10,
          elevation: 12,
          shadowColor: theme.shadowColor,
          shadowOpacity: theme.shadowOpacity * 0.8,
          shadowRadius: 6,
          shadowOffset: { width: 0, height: -3 },
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ focused }) => (
            <Text style={{ fontSize: 22, opacity: focused ? 1 : 0.55 }}>🏠</Text>
          ),
        }}
      />
      <Tabs.Screen
        name="applications"
        options={{
          title: 'Tracker',
          tabBarIcon: ({ focused }) => (
            <Text style={{ fontSize: 22, opacity: focused ? 1 : 0.55 }}>💼</Text>
          ),
        }}
      />
      <Tabs.Screen
        name="journal"
        options={{
          title: 'Reflections',
          tabBarIcon: ({ focused }) => (
            <Text style={{ fontSize: 22, opacity: focused ? 1 : 0.55 }}>✍️</Text>
          ),
        }}
      />
      <Tabs.Screen
        name="goals"
        options={{
          title: 'Objectives',
          tabBarIcon: ({ focused }) => (
            <Text style={{ fontSize: 22, opacity: focused ? 1 : 0.55 }}>🎯</Text>
          ),
        }}
      />
      <Tabs.Screen
        name="themes"
        options={{
          title: 'Covers',
          tabBarIcon: ({ focused }) => (
            <Text style={{ fontSize: 22, opacity: focused ? 1 : 0.55 }}>🎨</Text>
          ),
        }}
      />
    </Tabs>
  );
}
