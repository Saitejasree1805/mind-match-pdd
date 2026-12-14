import React, { useEffect, useRef } from 'react';
import { TouchableOpacity, Text, StyleSheet, Animated, View } from 'react-native';
import { CardItem } from '../hooks/useGame';
import { COLORS, RADIUS, WEB_BLUR } from '../theme';

interface GameCardProps {
  card: CardItem;
  onPress: () => void;
  cardTheme?: string;
  size?: number;
}

const THEME_BACK_COLORS: Record<string, { bg: string; border: string; glow: string }> = {
  'neon-brain': { bg: 'rgba(124, 58, 237, 0.16)', border: 'rgba(167, 139, 250, 0.45)', glow: '#7c3aed' },
  'space-nebula': { bg: 'rgba(6, 182, 212, 0.16)', border: 'rgba(34, 211, 238, 0.45)', glow: '#06b6d4' },
  'magic-runes': { bg: 'rgba(16, 185, 129, 0.16)', border: 'rgba(52, 211, 153, 0.45)', glow: '#10b981' },
  'retro-pixel': { bg: 'rgba(245, 158, 11, 0.16)', border: 'rgba(251, 191, 36, 0.45)', glow: '#f59e0b' },
};

const GameCard: React.FC<GameCardProps> = ({
  card,
  onPress,
  cardTheme = 'neon-brain',
  size = 76,
}) => {
  const { isFlipped, isMatched, value } = card;
  const themeStyle = THEME_BACK_COLORS[cardTheme] || THEME_BACK_COLORS['neon-brain'];
  const revealed = isFlipped || isMatched;

  const scaleAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.timing(scaleAnim, { toValue: 0.92, duration: 90, useNativeDriver: true }),
      Animated.spring(scaleAnim, { toValue: isMatched ? 1.03 : 1, friction: 5, tension: 120, useNativeDriver: true }),
    ]).start();
  }, [revealed, isMatched, scaleAnim]);

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity
        activeOpacity={0.85}
        disabled={revealed}
        onPress={onPress}
        style={[
          styles.card,
          {
            width: size,
            height: size,
            backgroundColor: isMatched
              ? 'rgba(16, 185, 129, 0.2)'
              : revealed
                ? 'rgba(255, 255, 255, 0.14)'
                : themeStyle.bg,
            borderColor: isMatched
              ? COLORS.success
              : revealed
                ? COLORS.cyan
                : themeStyle.border,
            shadowColor: isMatched ? COLORS.success : revealed ? COLORS.cyan : themeStyle.glow,
          },
        ]}>
        <View style={styles.specularSheen} pointerEvents="none" />
        <Text style={[styles.emoji, { fontSize: size * 0.44 }]}>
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
    borderTopColor: 'rgba(255, 255, 255, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    margin: 5,
    overflow: 'hidden',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 5,
    ...WEB_BLUR,
  },
  specularSheen: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '38%',
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  emoji: {
    textAlign: 'center',
  },
});

export default GameCard;
