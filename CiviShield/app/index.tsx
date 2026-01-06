import React from 'react';
import { View, StyleSheet, Dimensions, Text } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { router } from "expo-router";
import { useEffect } from "react";

const { width, height } = Dimensions.get('window');

export default function SplashScreen() {
  const fadeAnim = useSharedValue(0);
  const scaleAnim = useSharedValue(0.8);

  useEffect(() => {
    fadeAnim.value = withTiming(1, { duration: 600 });

    scaleAnim.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 700, easing: Easing.inOut(Easing.ease) }),
        withTiming(0.92, { duration: 700, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );

    const timer = setTimeout(() => {
      router.replace("/(auth)/auth");
    }, 5000);

    return () => clearTimeout(timer);
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: fadeAnim.value,
    transform: [{ scale: scaleAnim.value }],
  }));

  return (
    <LinearGradient
      colors={['#3E2723', '#5D4037', '#8D6E63']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.container}
    >
      <View style={styles.textContainer}>
        <Text style={styles.appName}>Civi Shield AI</Text>
        <Text style={styles.subtitle}>AI-Powered Infrastructure Safety</Text>
      </View>
            
      <Animated.View style={[styles.shieldPlaceholder, animatedStyle]}>
        <Animated.Image 
          source={require('@/assets/images/shield.png')} 
          style={styles.shield} 
          resizeMode="contain" 
        />
      </Animated.View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  textContainer: {
    position: 'absolute',
    bottom: height * 0.15,
    alignItems: 'center',
  },
  appName: {
    fontSize: 36,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 1,
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 5,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#FFD700',
    letterSpacing: 2,
    textTransform: 'uppercase',
    opacity: 0.9,
  },
  shieldPlaceholder: {
    position: 'absolute',
    top: height * 0.25,
    justifyContent: 'center',
    alignItems: 'center',
  },
  shield: {
    width: 380,
    height: 300,
    // backgroundColor: 'rgba(212, 175, 55, 0.3)',
    // borderWidth: 3,
    // borderColor: '#CD7F32',
    // borderRadius: 90,
  },
});