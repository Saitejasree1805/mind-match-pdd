import React, { useEffect, useRef, useState } from 'react';
import { View, Animated, StyleSheet, Easing, Platform } from 'react-native';
import { COLORS } from '../theme';

const MonolithCanvas: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const drift = useRef(new Animated.Value(0)).current;
  const orbit = useRef(new Animated.Value(0)).current;
  const [pointer, setPointer] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const driftAnim = Animated.loop(
      Animated.sequence([
        Animated.timing(drift, {
          toValue: 1,
          duration: 7000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(drift, {
          toValue: 0,
          duration: 7000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );
    const orbitAnim = Animated.loop(
      Animated.timing(orbit, {
        toValue: 1,
        duration: 16000,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );
    driftAnim.start();
    orbitAnim.start();
    return () => {
      driftAnim.stop();
      orbitAnim.stop();
    };
  }, [drift, orbit]);

  const orb1Y = drift.interpolate({ inputRange: [0, 1], outputRange: [-24, 24] });
  const orb2X = drift.interpolate({ inputRange: [0, 1], outputRange: [28, -28] });
  const orbScale = drift.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1.12] });
  const spin = orbit.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });

  const webMouseProps: any =
    Platform.OS === 'web'
      ? {
          onMouseMove: (e: any) => {
            const rect = e.currentTarget?.getBoundingClientRect?.();
            if (rect) {
              setPointer({ x: e.clientX - rect.left, y: e.clientY - rect.top });
            }
          },
          onMouseLeave: () => setPointer(null),
        }
      : {};

  return (
    <View style={styles.root} {...webMouseProps}>
      <View style={styles.bgLayer} pointerEvents="none">
        {/* Bioluminescent Aurora Pools */}
        <Animated.View
          style={[
            styles.auroraMint,
            { transform: [{ translateY: orb1Y }, { scale: orbScale }] },
          ]}
        />
        <Animated.View
          style={[
            styles.auroraViolet,
            { transform: [{ translateX: orb2X }, { scale: orbScale }] },
          ]}
        />
        <View style={styles.auroraCyan} />

        {/* Rotating Orbital Horizon Ring */}
        <Animated.View style={[styles.orbitalRing, { transform: [{ rotate: spin }] }]}>
          <View style={styles.orbitalNodeMint} />
          <View style={styles.orbitalNodeCyan} />
        </Animated.View>

        {/* Pointer-reactive bioluminescent cursor aura (Web) */}
        {pointer && (
          <View
            style={[
              styles.pointerAura,
              { left: pointer.x - 130, top: pointer.y - 130 },
            ]}
          />
        )}
      </View>
      <View style={styles.content}>{children}</View>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  bgLayer: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
  },
  auroraMint: {
    position: 'absolute',
    width: 440,
    height: 440,
    borderRadius: 220,
    backgroundColor: 'rgba(0, 255, 163, 0.08)',
    top: -140,
    right: -100,
  },
  auroraViolet: {
    position: 'absolute',
    width: 520,
    height: 520,
    borderRadius: 260,
    backgroundColor: 'rgba(168, 85, 247, 0.11)',
    bottom: -180,
    left: -140,
  },
  auroraCyan: {
    position: 'absolute',
    width: 340,
    height: 340,
    borderRadius: 170,
    backgroundColor: 'rgba(0, 229, 255, 0.06)',
    top: '32%',
    left: '25%',
  },
  orbitalRing: {
    position: 'absolute',
    width: 640,
    height: 640,
    borderRadius: 320,
    borderWidth: 1,
    borderColor: 'rgba(0, 229, 255, 0.09)',
    top: -200,
    right: -180,
    alignItems: 'center',
    justifyContent: 'center',
  },
  orbitalNodeMint: {
    position: 'absolute',
    top: -4,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.primary,
  },
  orbitalNodeCyan: {
    position: 'absolute',
    bottom: -4,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.cyan,
  },
  pointerAura: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: 'rgba(0, 229, 255, 0.065)',
    borderWidth: 1,
    borderColor: 'rgba(0, 255, 163, 0.14)',
  },
  content: {
    flex: 1,
  },
});

export default MonolithCanvas;
