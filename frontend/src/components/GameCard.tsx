import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { CardItem } from '../hooks/useGame';
import { COLORS, RADIUS } from '../theme';

interface GameCardProps {
  card: CardItem;
  onPress: () => void;
  cardTheme?: string;
  size?: number;
}

const THEME_BACK_COLORS: Record<string, { bg: string; border: string }> = {
  'neon-brain': { bg: '#161b33', border: '#7c3aed' },
  'space-nebula': { bg: '#0f172a', border: '#06b6d4' },
  'magic-runes': { bg: '#132a1c', border: '#10b981' },
  'retro-pixel': { bg: '#27172f', border: '#f59e0b' },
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

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      disabled={revealed}
      onPress={onPress}
      style={[
        styles.card,
        {
          width: size,
          height: size,
          backgroundColor: revealed ? (isMatched ? 'rgba(16, 185, 129, 0.16)' : '#1e293b') : themeStyle.bg,
          borderColor: isMatched ? COLORS.success : revealed ? COLORS.cyan : themeStyle.border,
        },
      ]}>
      <Text style={[styles.emoji, { fontSize: size * 0.44 }]}>
        {revealed ? (value || '❓') : '🧠'}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    margin: 4,
  },
  emoji: {
    textAlign: 'center',
  },
});

export default GameCard;
