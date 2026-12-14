import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  useWindowDimensions,
  Modal,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { useGame, Difficulty } from '../hooks/useGame';
import GameCard from '../components/GameCard';
import GlassCard from '../components/GlassCard';
import ResultModal from '../components/ResultModal';
import { COLORS, CONTENT_MAX_WIDTH, GLASS_CARD, RADIUS, WEB_BLUR } from '../theme';

const DIFFICULTIES: Array<{ key: Difficulty; icon: string; grid: string; label: string }> = [
  { key: 'easy', icon: '🟢', grid: '8 cards', label: 'Easy' },
  { key: 'medium', icon: '🟡', grid: '16 cards', label: 'Medium' },
  { key: 'hard', icon: '🔴', grid: '24 cards', label: 'Hard' },
];

const THEMES = [
  { key: 'neon-brain', label: '⚡ Neon' },
  { key: 'space-nebula', label: '🌌 Space' },
  { key: 'magic-runes', label: '🌿 Runes' },
  { key: 'retro-pixel', label: '🎮 Retro' },
];

const GameScreen: React.FC = () => {
  const route = useRoute<any>();
  const navigation = useNavigation<any>();
  const { width } = useWindowDimensions();

  const challenge = route.params?.challenge || null;
  const initialDiff: Difficulty = challenge?.difficulty || 'medium';

  const [difficulty, setDifficulty] = useState<Difficulty>(initialDiff);
  const [cardTheme, setCardTheme] = useState('neon-brain');

  const {
    cards,
    moves,
    matchesFound,
    time,
    score,
    gameStatus,
    flipLog,
    pairs,
    startGame,
    pauseGame,
    flipCard,
    resetGame,
  } = useGame(difficulty);

  useEffect(() => {
    if (challenge?.difficulty) {
      setDifficulty(challenge.difficulty);
      resetGame();
    }
  }, [challenge?._id, challenge?.difficulty, resetGame]);

  const cardSize = Math.max(54, Math.floor((Math.min(width, 460) - 96) / 4));
  const gridWidth = (cardSize + 8) * 4;
  const formatTime = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.scroll}>
      <View style={styles.container}>
        {gameStatus === 'idle' && (
          <View style={styles.setupWrap}>
            <Text style={styles.title}>{challenge ? '🎯 Daily Challenge' : 'Solo Arena'}</Text>
            <Text style={styles.subtitle}>
              {challenge ? challenge.title : 'Select your grid complexity and glass theme'}
            </Text>

            {challenge && (
              <GlassCard style={styles.challengeBanner}>
                <Text style={styles.challengeTag}>CHALLENGE TARGETS</Text>
                <Text style={styles.challengeTitle}>{challenge.title}</Text>
                <Text style={styles.challengeMeta}>
                  ⏱️ &lt;= {challenge.targetTime}s · 🖱️ &lt;= {challenge.targetMoves} moves · 💎 +{challenge.pointsReward} pts
                </Text>
              </GlassCard>
            )}

            <GlassCard style={styles.sectionCard}>
              <Text style={styles.sectionTitle}>Difficulty</Text>
              <View style={styles.diffRow}>
                {DIFFICULTIES.map(d => {
                  const active = difficulty === d.key;
                  const locked = !!challenge && !active;
                  return (
                    <TouchableOpacity
                      key={d.key}
                      disabled={locked}
                      onPress={() => !challenge && setDifficulty(d.key)}
                      style={[styles.diffBtn, active && styles.diffBtnActive, locked && styles.locked]}>
                      <Text style={styles.diffIcon}>{d.icon}</Text>
                      <Text style={styles.diffLabel}>{d.label}</Text>
                      <Text style={styles.diffGrid}>{d.grid}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <Text style={[styles.sectionTitle, { marginTop: 10 }]}>Glass Card Theme</Text>
              <View style={styles.themeRow}>
                {THEMES.map(t => (
                  <TouchableOpacity
                    key={t.key}
                    onPress={() => setCardTheme(t.key)}
                    style={[styles.themeBtn, cardTheme === t.key && styles.themeBtnActive]}>
                    <Text style={styles.themeText}>{t.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </GlassCard>

            <TouchableOpacity style={styles.startBtn} onPress={startGame}>
              <Text style={styles.startText}>🧠 Start Session</Text>
            </TouchableOpacity>
          </View>
        )}

        {(gameStatus === 'playing' || gameStatus === 'paused') && (
          <View style={styles.boardWrap}>
            <View style={styles.hud}>
              <View style={styles.hudStat}>
                <Text style={styles.hudVal}>{formatTime(time)}</Text>
                <Text style={styles.hudLbl}>Time</Text>
              </View>
              <View style={styles.hudStat}>
                <Text style={styles.hudVal}>{moves}</Text>
                <Text style={styles.hudLbl}>Moves</Text>
              </View>
              <View style={styles.hudStat}>
                <Text style={styles.hudVal}>{matchesFound}/{pairs}</Text>
                <Text style={styles.hudLbl}>Pairs</Text>
              </View>
              <TouchableOpacity style={styles.pauseBtn} onPress={pauseGame}>
                <Text style={styles.pauseText}>{gameStatus === 'paused' ? '▶' : '⏸'}</Text>
              </TouchableOpacity>
            </View>

            <GlassCard style={styles.boardGlass}>
              <View style={[styles.grid, { width: gridWidth }]}>
                {cards.map(card => (
                  <GameCard
                    key={card.id}
                    card={card}
                    cardTheme={cardTheme}
                    size={cardSize}
                    onPress={() => flipCard(card.id)}
                  />
                ))}
              </View>
            </GlassCard>

            <TouchableOpacity style={styles.restartBtn} onPress={resetGame}>
              <Text style={styles.restartText}>↩ Change Difficulty</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      <Modal visible={gameStatus === 'paused'} transparent animationType="fade">
        <View style={styles.pauseOverlay}>
          <GlassCard style={styles.pauseBox}>
            <Text style={styles.pauseEmoji}>⏸</Text>
            <Text style={styles.pauseTitle}>Game Paused</Text>
            <View style={styles.pauseBtns}>
              <TouchableOpacity style={[styles.pBtn, styles.pBtnPrimary]} onPress={pauseGame}>
                <Text style={styles.pBtnText}>▶ Resume</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.pBtn, styles.pBtnSecondary]} onPress={resetGame}>
                <Text style={styles.pBtnText}>🏠 Exit</Text>
              </TouchableOpacity>
            </View>
          </GlassCard>
        </View>
      </Modal>

      <ResultModal
        visible={gameStatus === 'complete'}
        score={score}
        moves={moves}
        time={time}
        difficulty={difficulty}
        flipLog={flipLog}
        challengeId={challenge?._id || null}
        onPlayAgain={() => {
          resetGame();
          setTimeout(startGame, 100);
        }}
        onExit={() => {
          resetGame();
          navigation.setParams({ challenge: undefined });
        }}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { flexGrow: 1, padding: 16, paddingTop: 20, paddingBottom: 28 },
  container: { width: '100%', maxWidth: CONTENT_MAX_WIDTH, alignSelf: 'center' },
  setupWrap: { gap: 16 },
  title: { fontSize: 28, fontWeight: '900', color: COLORS.textPrimary, textAlign: 'center' },
  subtitle: { fontSize: 14, color: COLORS.textSecondary, textAlign: 'center', marginBottom: 4 },
  challengeBanner: {
    borderLeftWidth: 4,
    borderLeftColor: COLORS.gold,
    backgroundColor: 'rgba(245, 158, 11, 0.1)',
    padding: 16,
  },
  challengeTag: { color: COLORS.gold, fontSize: 11, fontWeight: '800', letterSpacing: 0.8 },
  challengeTitle: { color: COLORS.textPrimary, fontSize: 16, fontWeight: '800', marginVertical: 4 },
  challengeMeta: { color: COLORS.textSecondary, fontSize: 12 },
  sectionCard: { gap: 12 },
  sectionTitle: { fontSize: 13, fontWeight: '700', color: COLORS.textSecondary, textTransform: 'uppercase', letterSpacing: 0.8 },
  diffRow: { flexDirection: 'row', gap: 10 },
  diffBtn: {
    flex: 1,
    backgroundColor: COLORS.glass,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
    paddingVertical: 14,
    alignItems: 'center',
    gap: 4,
  },
  diffBtnActive: {
    borderColor: COLORS.primaryLight,
    backgroundColor: 'rgba(124, 58, 237, 0.28)',
  },
  locked: { opacity: 0.35 },
  diffIcon: { fontSize: 22 },
  diffLabel: { color: COLORS.textPrimary, fontWeight: '800', fontSize: 14 },
  diffGrid: { color: COLORS.textMuted, fontSize: 11 },
  themeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  themeBtn: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: COLORS.glass,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.pill,
    paddingVertical: 12,
    alignItems: 'center',
  },
  themeBtnActive: {
    borderColor: COLORS.cyan,
    backgroundColor: 'rgba(6, 182, 212, 0.22)',
  },
  themeText: { color: COLORS.textPrimary, fontWeight: '700', fontSize: 13 },
  startBtn: {
    backgroundColor: COLORS.primary,
    borderWidth: 1,
    borderColor: 'rgba(196, 181, 253, 0.45)',
    borderRadius: RADIUS.pill,
    paddingVertical: 16,
    alignItems: 'center',
    shadowColor: COLORS.primary,
    shadowOpacity: 0.45,
    shadowRadius: 16,
    elevation: 6,
  },
  startText: { color: COLORS.textPrimary, fontSize: 17, fontWeight: '800' },
  boardWrap: { alignItems: 'center', gap: 14 },
  hud: { flexDirection: 'row', gap: 8, width: '100%', alignItems: 'center' },
  hudStat: {
    ...GLASS_CARD,
    flex: 1,
    borderRadius: RADIUS.lg,
    paddingVertical: 10,
    alignItems: 'center',
  },
  hudVal: { color: COLORS.textPrimary, fontSize: 17, fontWeight: '800' },
  hudLbl: { color: COLORS.textMuted, fontSize: 11 },
  pauseBtn: {
    ...GLASS_CARD,
    borderRadius: RADIUS.lg,
    padding: 14,
  },
  pauseText: { fontSize: 18, color: COLORS.textPrimary },
  boardGlass: { padding: 12, width: '100%', alignItems: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center' },
  restartBtn: {
    backgroundColor: COLORS.glass,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.pill,
    paddingVertical: 10,
    paddingHorizontal: 20,
  },
  restartText: { color: COLORS.textSecondary, fontWeight: '700', fontSize: 13 },
  pauseOverlay: {
    flex: 1,
    backgroundColor: 'rgba(5, 8, 20, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 28,
    ...WEB_BLUR,
  },
  pauseBox: { width: '100%', maxWidth: 360, alignItems: 'center', padding: 24 },
  pauseEmoji: { fontSize: 40, marginBottom: 8 },
  pauseTitle: { color: COLORS.textPrimary, fontSize: 22, fontWeight: '800', marginBottom: 18 },
  pauseBtns: { flexDirection: 'row', gap: 12, width: '100%' },
  pBtn: { flex: 1, paddingVertical: 14, borderRadius: RADIUS.pill, alignItems: 'center' },
  pBtnPrimary: { backgroundColor: COLORS.primary },
  pBtnSecondary: { backgroundColor: COLORS.glassStrong, borderWidth: 1, borderColor: COLORS.border },
  pBtnText: { color: COLORS.textPrimary, fontWeight: '700' },
});

export default GameScreen;
