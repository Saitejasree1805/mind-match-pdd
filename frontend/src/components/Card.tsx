import React, { useEffect, useRef, useState } from 'react';
import { TouchableOpacity, Text, StyleSheet, Animated, View, Platform } from 'react-native';
import { CardItem } from '../hooks/useGame';
import { COLORS, RADIUS, WEB_BLUR } from '../theme';

interface CardProps {
  card: CardItem;
  onPress: () => void;
  onHover?: () => void;
  cardTheme?: string;
  size?: number;
  isMismatched?: boolean;
  isSonarTarget?: boolean;
  isOpponentFocused?: boolean;
}

const THEME_BACK_COLORS: Record<string, { bg: string; border: string; glow: string }> = {
  'neon-brain': { bg: 'rgba(124, 58, 237, 0.18)', border: 'rgba(167, 139, 250, 0.5)', glow: '#7c3aed' },
  'space-nebula': { bg: 'rgba(6, 182, 212, 0.18)', border: 'rgba(34, 211, 238, 0.5)', glow: '#06b6d4' },
  'magic-runes': { bg: 'rgba(16, 185, 129, 0.18)', border: 'rgba(52, 211, 153, 0.5)', glow: '#10b981' },
  'retro-pixel': { bg: 'rgba(236, 72, 153, 0.18)', border: 'rgba(244, 114, 182, 0.55)', glow: '#ec4899' },
};

const Card: React.FC<CardProps> = ({
  card,
  onPress,
  onHover,
  cardTheme = 'neon-brain',
  size = 76,
  isMismatched = false,
  isSonarTarget = false,
  isOpponentFocused = false,
}) => {
  const { isFlipped, isMatched, value, isGlitch } = card;
  const themeStyle = THEME_BACK_COLORS[cardTheme] || THEME_BACK_COLORS['neon-brain'];
  const revealed = isFlipped || isMatched;

  const flipAnim = useRef(new Animated.Value(revealed ? 1 : 0)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    Animated.spring(flipAnim, {
      toValue: revealed ? 1 : 0,
      friction: 7,
      tension: 90,
      useNativeDriver: true,
    }).start();
  }, [revealed, flipAnim]);

  useEffect(() => {
    if (!isMismatched) {
      return;
    }
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: -7, duration: 55, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 7, duration: 55, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -5, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 50, useNativeDriver: true }),
    ]).start();
  }, [isMismatched, shakeAnim]);

  const rotateY = flipAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: ['0deg', '90deg', '180deg'],
  });

  const scale = flipAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [hovered ? 1.05 : 1, 0.94, isMatched ? 1.03 : 1],
  });

  const borderColor = isSonarTarget
    ? COLORS.cyan
    : isMatched
      ? COLORS.success
      : revealed
        ? COLORS.cyan
        : isOpponentFocused
          ? COLORS.gold
          : isGlitch
            ? COLORS.pink
            : themeStyle.border;

  const bgColor = isSonarTarget
    ? 'rgba(6, 182, 212, 0.34)'
    : isMatched
      ? 'rgba(16, 185, 129, 0.22)'
      : revealed
        ? 'rgba(255, 255, 255, 0.14)'
        : themeStyle.bg;

  const webHoverProps: any = Platform.OS === 'web'
    ? {
        onMouseEnter: () => {
          setHovered(true);
          onHover?.();
        },
        onMouseLeave: () => setHovered(false),
      }
    : {};

  return (
    <Animated.View
      style={{
        transform: [
          { perspective: 1000 },
          { translateX: shakeAnim },
          { rotateY },
          { scale },
        ],
      }}>
      <TouchableOpacity
        activeOpacity={0.85}
        disabled={revealed}
        onPress={() => {
          onHover?.();
          onPress();
        }}
        {...webHoverProps}
        style={[
          styles.card,
          {
            width: size,
            height: size,
            backgroundColor: bgColor,
            borderColor,
            shadowColor: isSonarTarget || revealed ? COLORS.cyan : isMatched ? COLORS.success : themeStyle.glow,
          },
          isSonarTarget && styles.sonarGlow,
          hovered && !revealed && styles.hoverGlow,
        ]}>
        <View style={[styles.specularSheen, hovered && styles.specularSheenBright]} pointerEvents="none" />
        {isGlitch && !revealed && (
          <View style={styles.glitchBadge} pointerEvents="none">
            <Text style={styles.glitchText}>⚡</Text>
          </View>
        )}
        {isOpponentFocused && !revealed && (
          <View style={styles.reticleBadge} pointerEvents="none">
            <Text style={styles.reticleText}>🎯</Text>
          </View>
        )}
        <Text
          style={[
            styles.emoji,
            {
              fontSize: size * 0.44,
              transform: [{ scaleX: revealed ? -1 : 1 }],
            },
          ]}>
          {revealed ? (value || '❓') : '🧠'}
        </Text>
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: RADIUS.lg,
    borderWidth: 1.5,
    borderTopColor: 'rgba(255, 255, 255, 0.38)',
    alignItems: 'center',
    justifyContent: 'center',
    margin: 4,
    overflow: 'hidden',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.32,
    shadowRadius: 12,
    elevation: 5,
    ...WEB_BLUR,
  },
  sonarGlow: {
    borderWidth: 2.5,
    shadowOpacity: 0.7,
    shadowRadius: 18,
  },
  hoverGlow: {
    borderColor: 'rgba(255, 255, 255, 0.65)',
  },
  specularSheen: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '40%',
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  specularSheenBright: {
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
  },
  glitchBadge: {
    position: 'absolute',
    top: 4,
    right: 5,
  },
  glitchText: { fontSize: 10 },
  reticleBadge: {
    position: 'absolute',
    bottom: 4,
    right: 4,
  },
  reticleText: { fontSize: 12 },
  emoji: {
    textAlign: 'center',
  },
});

export default Card;
