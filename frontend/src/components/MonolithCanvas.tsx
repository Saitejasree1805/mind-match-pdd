import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet, Easing } from 'react-native';
import { COLORS } from '../theme';

const MonolithCanvas: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const drift = useRef(new Animated.Value(0)).current;
  const spin = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const driftAnim = Animated.loop(
      Animated.sequence([
        Animated.timing(drift, {
          toValue: 1,
          duration: 6000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(drift, {
          toValue: 0,
          duration: 6000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );
    const spinAnim = Animated.loop(
      Animated.timing(spin, {
        toValue: 1,
        duration: 24000,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );
    driftAnim.start();
    spinAnim.start();
    return () => {
      driftAnim.stop();
      spinAnim.stop();
    };
  }, [drift, spin]);

  const orbY = drift.interpolate({ inputRange: [0, 1], outputRange: [-22, 22] });
  const orbX = drift.interpolate({ inputRange: [0, 1], outputRange: [18, -18] });
  const rotate = spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  const counterRotate = spin.interpolate({ inputRange: [0, 1], outputRange: ['360deg', '0deg'] });

  return (
    <View style={styles.root}>
      <View style={styles.bgLayer} pointerEvents="none">
        <Animated.View style={[styles.softIndigoBlob, { transform: [{ translateY: orbY }] }]} />
        <Animated.View style={[styles.softSkyBlob, { transform: [{ translateX: orbX }] }]} />
        <View style={styles.softMintBlob} />

        {/* Animated Geometric Studio Rings & Floating Prism */}
        <Animated.View style={[styles.orbitRing, { transform: [{ rotate }] }]}>
          <View style={styles.orbitDotIndigo} />
          <View style={styles.orbitDotCyan} />
        </Animated.View>
        <Animated.View
          style={[
            styles.floatingDiamond,
            { transform: [{ translateY: orbY }, { rotate: counterRotate }] },
          ]}
        />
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
  softIndigoBlob: {
    position: 'absolute',
    width: 460,
    height: 460,
    borderRadius: 230,
    backgroundColor: 'rgba(79, 70, 229, 0.07)',
    top: -160,
    right: -120,
  },
  softSkyBlob: {
    position: 'absolute',
    width: 420,
    height: 420,
    borderRadius: 210,
    backgroundColor: 'rgba(14, 165, 233, 0.07)',
    bottom: -140,
    left: -120,
  },
  softMintBlob: {
    position: 'absolute',
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: 'rgba(16, 185, 129, 0.06)',
    top: '36%',
    left: '35%',
  },
  orbitRing: {
    position: 'absolute',
    width: 540,
    height: 540,
    borderRadius: 270,
    borderWidth: 1.5,
    borderColor: 'rgba(79, 70, 229, 0.09)',
    top: -190,
    right: -170,
    alignItems: 'center',
    justifyContent: 'center',
  },
  orbitDotIndigo: {
    position: 'absolute',
    top: -5,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: 'rgba(79, 70, 229, 0.35)',
  },
  orbitDotCyan: {
    position: 'absolute',
    bottom: -5,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: 'rgba(14, 165, 233, 0.35)',
  },
  floatingDiamond: {
    position: 'absolute',
    bottom: 90,
    right: 48,
    width: 54,
    height: 54,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'rgba(139, 92, 246, 0.16)',
  },
  content: {
    flex: 1,
  },
});

export default MonolithCanvas;
