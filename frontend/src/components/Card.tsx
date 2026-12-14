import React, { useEffect, useRef, useState } from 'react';
import { TouchableOpacity, Text, StyleSheet, Animated, View, Platform } from 'react-native';
import { CardItem } from '../hooks/useGame';
import { COLORS, RADIUS, TYPE } from '../theme';
import NeuralGlyph from './NeuralGlyph';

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

const THEME_ACCENTS: Record<string, string> = {
  'neon-brain': COLORS.cyan,
  'space-nebula': COLORS.textPrimary,
  'magic-runes': COLORS.volt,
  'retro-pixel': COLORS.primary,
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
  const accent = THEME_ACCENTS[cardTheme] || COLORS.cyan;
  const revealed = isFlipped || isMatched;

  const flipAnim = useRef(new Animated.Value(revealed ? 1 : 0)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const pressAnim = useRef(new Animated.Value(1)).current;
  const matchAnim = useRef(new Animated.Value(1)).current;
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    Animated.spring(flipAnim, {
      toValue: revealed ? 1 : 0,
      friction: 7,
      tension: 95,
      useNativeDriver: true,
    }).start();
  }, [revealed, flipAnim]);

  useEffect(() => {
    if (!isMatched) {
      return;
    }
    Animated.sequence([
      Animated.spring(matchAnim, { toValue: 1.12, friction: 4, tension: 140, useNativeDriver: true }),
      Animated.spring(matchAnim, { toValue: 1, friction: 6, tension: 110, useNativeDriver: true }),
    ]).start();
  }, [isMatched, matchAnim]);

  useEffect(() => {
    if (!isMismatched) {
      return;
    }
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: -6, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 6, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -4, duration: 45, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 45, useNativeDriver: true }),
    ]).start();
  }, [isMismatched, shakeAnim]);

  const rotateY = flipAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: ['0deg', '90deg', '180deg'],
  });

  const scale = flipAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [hovered ? 1.03 : 1, 0.94, 1],
  });

  const borderColor = isSonarTarget
    ? COLORS.cyan
    : isMatched
      ? COLORS.success
      : revealed
        ? accent
        : isOpponentFocused
          ? COLORS.volt
          : isGlitch
            ? COLORS.primary
            : hovered
              ? COLORS.borderHighlight
              : COLORS.border;

  const bgColor = isSonarTarget
    ? 'rgba(56, 189, 248, 0.16)'
    : isMatched
      ? 'rgba(46, 229, 157, 0.14)'
      : revealed
        ? COLORS.surfaceElevated
        : COLORS.surface;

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
          { scale: Animated.multiply(Animated.multiply(scale, pressAnim), matchAnim) },
        ],
      }}>
      <TouchableOpacity
        activeOpacity={0.9}
        disabled={revealed}
        onPressIn={() => {
          Animated.spring(pressAnim, { toValue: 0.93, friction: 6, tension: 180, useNativeDriver: true }).start();
        }}
        onPressOut={() => {
          Animated.spring(pressAnim, { toValue: 1, friction: 6, tension: 160, useNativeDriver: true }).start();
        }}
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
          },
          isSonarTarget && styles.sonarBorder,
        ]}>
        {/* Architectural corner index */}
        <Text style={[styles.tileIndex, revealed && { transform: [{ scaleX: -1 }] }]}>
          {String(card.id + 1).padStart(2, '0')}
        </Text>

        {isGlitch && !revealed && <View style={styles.glitchDot} />}
        {isOpponentFocused && !revealed && (
          <View style={styles.reticleBox} pointerEvents="none">
            <Text style={styles.reticleText}>[ + ]</Text>
          </View>
        )}

        {revealed && value ? (
          <View style={{ transform: [{ scaleX: -1 }] }}>
            <NeuralGlyph
              symbol={value}
              size={Math.round(size * 0.44)}
              color={isMatched ? COLORS.success : accent}
            />
          </View>
        ) : (
          <View style={styles.backMark}>
            <View style={[styles.backInner, { borderColor: isGlitch ? COLORS.primary : COLORS.border }]} />
          </View>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    margin: 5,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 4,
  },
  sonarBorder: {
    borderWidth: 2,
  },
  tileIndex: {
    ...TYPE.mono,
    position: 'absolute',
    top: 4,
    left: 5,
    fontSize: 8,
    color: COLORS.textMuted,
  },
  glitchDot: {
    position: 'absolute',
    top: 5,
    right: 5,
    width: 5,
    height: 5,
    backgroundColor: COLORS.primary,
  },
  reticleBox: {
    position: 'absolute',
    bottom: 3,
    right: 4,
  },
  reticleText: {
    ...TYPE.mono,
    fontSize: 9,
    fontWeight: '900',
    color: COLORS.volt,
  },
  backMark: {
    width: '36%',
    height: '36%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backInner: {
    width: '100%',
    height: '100%',
    borderWidth: 1.5,
    borderRadius: RADIUS.xs,
    transform: [{ rotate: '45deg' }],
  },
});

export default Card;
