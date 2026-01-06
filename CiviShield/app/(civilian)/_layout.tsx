import { Tabs } from 'expo-router';
import React from 'react';
import { TouchableOpacity, Text, StyleSheet, Platform } from 'react-native';
import * as Haptics from 'expo-haptics';
import Ionicons from '@expo/vector-icons/Ionicons';

// Theme colors matching Civi Shield AI
const theme = {
  brown: {
    background: '#3E2723',
    tabBarBorder: '#5D4037',
    active: '#D7CCC8',
    inactive: '#A1887F',
  },
  accent: {
    primary: '#8B7355',
    secondary: '#5D4037',
    warning: '#C62828',
    success: '#2E7D32',
    info: '#DAA520',
  }
};

// Haptic feedback for tab press
function HapticTab(props: any) {
  return (
    <TouchableOpacity
      {...props}
      onPress={(e) => {
        if (Platform.OS === 'ios') {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }
        props.onPress?.(e);
      }}
      activeOpacity={0.7}
    />
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: theme.brown.active,
        tabBarInactiveTintColor: theme.brown.inactive,
        tabBarButton: HapticTab,
        tabBarStyle: {
          backgroundColor: theme.brown.background,
          borderTopWidth: 1,
          borderTopColor: theme.brown.tabBarBorder,
          elevation: 8,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.15,
          shadowRadius: 10,
          height: Platform.OS === 'ios' ? 85 : 65,
          paddingBottom: Platform.OS === 'ios' ? 30 : 10,
          paddingTop: 10,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
          letterSpacing: 0.3,
        },
        tabBarIconStyle: {
          marginBottom: Platform.OS === 'ios' ? -4 : 0,
        }
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
            headerShown : false,
          tabBarIcon: ({ color, focused, size }) => (
            <Ionicons
              name={focused ? 'home' : 'home-outline'}
              size={size}
              color={color}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="inspections"
        options={{
          headerShown : false,
          tabBarIcon: ({ color, focused, size }) => (
            <Ionicons
              name={focused ? 'search' : 'search-outline'}
              size={size}
              color={color}
            />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  headerContainer: {
    backgroundColor: theme.brown.background,
    paddingTop: Platform.OS === 'ios' ? 50 : 20,
    paddingBottom: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: theme.brown.tabBarBorder,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: theme.brown.active,
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: theme.brown.inactive,
    letterSpacing: 0.3,
  },
});