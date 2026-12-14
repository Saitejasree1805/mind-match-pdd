import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet, Easing } from 'react-native';
import { COLORS } from '../theme';

const MonolithCanvas: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const drift = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(drift, {
          toValue: 1,
          duration: 8000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(drift, {
          toValue: 0,
          duration: 8000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );
    anim.start();
    return () => anim.stop();
  }, [drift]);

  const orbY = drift.interpolate({ inputRange: [0, 1], outputRange: [-18, 18] });

  return (
    <View style={styles.root}>
      <View style={styles.bgLayer} pointerEvents="none">
        <Animated.View style={[styles.softIndigoBlob, { transform: [{ translateY: orbY }] }]} />
        <View style={styles.softSkyBlob} />
        <View style={styles.softMintBlob} />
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
    backgroundColor: 'rgba(79, 70, 229, 0.06)',
    top: -160,
    right: -120,
  },
  softSkyBlob: {
    position: 'absolute',
    width: 420,
    height: 420,
    borderRadius: 210,
    backgroundColor: 'rgba(14, 165, 233, 0.06)',
    bottom: -140,
    left: -120,
  },
  softMintBlob: {
    position: 'absolute',
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: 'rgba(16, 185, 129, 0.05)',
    top: '36%',
    left: '35%',
  },
  content: {
    flex: 1,
  },
});

export default MonolithCanvas;
