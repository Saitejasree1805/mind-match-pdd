import React, { useEffect, useRef, useState } from 'react';
import { View, Animated, StyleSheet, Easing, Platform } from 'react-native';
import { COLORS } from '../theme';

const MonolithCanvas: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const pulse = useRef(new Animated.Value(0)).current;
  const scan = useRef(new Animated.Value(0)).current;
  const [pointer, setPointer] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const pulseAnim = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 5200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 5200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );
    const scanAnim = Animated.loop(
      Animated.timing(scan, {
        toValue: 1,
        duration: 9000,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );
    pulseAnim.start();
    scanAnim.start();
    return () => {
      pulseAnim.stop();
      scanAnim.stop();
    };
  }, [pulse, scan]);

  const ringScale = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.95, 1.06] });
  const innerSpin = scan.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  const lineOpacity = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.16, 0.36] });
  const scanTranslate = scan.interpolate({ inputRange: [0, 1], outputRange: [-40, 720] });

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
        <View style={styles.verticalAxisLeft} />
        <View style={styles.verticalAxisRight} />
        <View style={styles.horizontalRuleTop} />

        {/* Traveling synaptic telemetry pulse */}
        <Animated.View
          style={[
            styles.synapseTracer,
            { transform: [{ translateY: scanTranslate }] },
          ]}
        />

        {/* Dual concentric architectural rings */}
        <Animated.View
          style={[
            styles.synapseRing,
            { opacity: lineOpacity, transform: [{ scale: ringScale }] },
          ]}
        />
        <Animated.View
          style={[
            styles.synapseRingInner,
            { transform: [{ rotate: innerSpin }] },
          ]}
        />

        {/* Web pointer-reactive telemetry reticle */}
        {pointer && (
          <View
            style={[
              styles.pointerReticle,
              { left: pointer.x - 90, top: pointer.y - 90 },
            ]}>
            <View style={styles.pointerCrossH} />
            <View style={styles.pointerCrossV} />
          </View>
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
  verticalAxisLeft: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: '14%',
    width: 1,
    backgroundColor: 'rgba(242, 239, 233, 0.04)',
  },
  verticalAxisRight: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    right: '14%',
    width: 1,
    backgroundColor: 'rgba(242, 239, 233, 0.04)',
  },
  horizontalRuleTop: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: '28%',
    height: 1,
    backgroundColor: 'rgba(242, 239, 233, 0.04)',
  },
  synapseTracer: {
    position: 'absolute',
    left: '14%',
    width: 3,
    height: 36,
    marginLeft: -1,
    backgroundColor: 'rgba(56, 189, 248, 0.35)',
  },
  synapseRing: {
    position: 'absolute',
    width: 520,
    height: 520,
    borderRadius: 260,
    borderWidth: 1,
    borderColor: 'rgba(255, 77, 46, 0.16)',
    top: -160,
    right: -140,
  },
  synapseRingInner: {
    position: 'absolute',
    width: 380,
    height: 380,
    borderRadius: 190,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: 'rgba(56, 189, 248, 0.12)',
    top: -90,
    right: -70,
  },
  pointerReticle: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 90,
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.12)',
    backgroundColor: 'rgba(56, 189, 248, 0.025)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pointerCrossH: {
    position: 'absolute',
    width: 18,
    height: 1,
    backgroundColor: 'rgba(56, 189, 248, 0.25)',
  },
  pointerCrossV: {
    position: 'absolute',
    width: 1,
    height: 18,
    backgroundColor: 'rgba(56, 189, 248, 0.25)',
  },
  content: {
    flex: 1,
  },
});

export default MonolithCanvas;
