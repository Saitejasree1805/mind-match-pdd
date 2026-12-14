import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet, Easing, Platform } from 'react-native';
import { COLORS } from '../theme';

const LiquidBackground: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const drift1 = useRef(new Animated.Value(0)).current;
  const drift2 = useRef(new Animated.Value(0)).current;
  const drift3 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loopAnim = (val: Animated.Value, duration: number) =>
      Animated.loop(
        Animated.sequence([
          Animated.timing(val, {
            toValue: 1,
            duration,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
          Animated.timing(val, {
            toValue: 0,
            duration,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
        ]),
      );

    const a1 = loopAnim(drift1, 7000);
    const a2 = loopAnim(drift2, 9000);
    const a3 = loopAnim(drift3, 11000);
    a1.start();
    a2.start();
    a3.start();

    return () => {
      a1.stop();
      a2.stop();
      a3.stop();
    };
  }, [drift1, drift2, drift3]);

  const orb1Transform = {
    transform: [
      { translateX: drift1.interpolate({ inputRange: [0, 1], outputRange: [-20, 40] }) },
      { translateY: drift1.interpolate({ inputRange: [0, 1], outputRange: [-15, 35] }) },
      { scale: drift1.interpolate({ inputRange: [0, 1], outputRange: [1, 1.12] }) },
    ],
  };

  const orb2Transform = {
    transform: [
      { translateX: drift2.interpolate({ inputRange: [0, 1], outputRange: [30, -35] }) },
      { translateY: drift2.interpolate({ inputRange: [0, 1], outputRange: [25, -25] }) },
      { scale: drift2.interpolate({ inputRange: [0, 1], outputRange: [1.08, 0.94] }) },
    ],
  };

  const orb3Transform = {
    transform: [
      { translateX: drift3.interpolate({ inputRange: [0, 1], outputRange: [-25, 25] }) },
      { translateY: drift3.interpolate({ inputRange: [0, 1], outputRange: [20, -30] }) },
    ],
  };

  return (
    <View style={styles.root}>
      <View style={styles.orbLayer} pointerEvents="none">
        <Animated.View style={[styles.orb, styles.orbViolet, orb1Transform]} />
        <Animated.View style={[styles.orb, styles.orbCyan, orb2Transform]} />
        <Animated.View style={[styles.orb, styles.orbPlasma, orb3Transform]} />
      </View>
      <View style={styles.content}>{children}</View>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.bg,
    overflow: 'hidden',
  },
  orbLayer: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
  },
  orb: {
    position: 'absolute',
    borderRadius: 999,
    ...(Platform.OS === 'web' ? ({ filter: 'blur(70px)' } as any) : {}),
  },
  orbViolet: {
    width: 360,
    height: 360,
    top: -90,
    left: -90,
    backgroundColor: 'rgba(155, 92, 255, 0.24)',
  },
  orbCyan: {
    width: 320,
    height: 320,
    top: '30%',
    right: -100,
    backgroundColor: 'rgba(0, 229, 255, 0.18)',
  },
  orbPlasma: {
    width: 300,
    height: 300,
    bottom: -90,
    left: '22%',
    backgroundColor: 'rgba(192, 38, 255, 0.16)',
  },
  content: {
    flex: 1,
  },
});

export default LiquidBackground;
