import React, { useState } from 'react';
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
import ResultModal from '../components/ResultModal';
import { COLORS, RADIUS } from '../theme';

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

  const cardSize = Math.floor((Math.min(width, 480) - 64) / 4);
  const formatTime = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.scroll}>
      {gameStatus === 'idle' && (
        <View style={styles.setupWrap}>
          <Text style={styles.title}>{challenge ? '🎯 Daily Challenge' : '🧠 Solo Challenge'}</Text>
          <Text style={styles.subtitle}>
            {challenge ? challenge.title : 'Choose your difficulty and card theme'}
          </Text>

          {challenge && (
            <View style={styles.challengeBanner}>
              <Text style={styles.challengeTag}>CHALLENGE TARGETS</Text>
              <Text style={styles.challengeTitle}>{challenge.title}</Text>
              <Text style={styles.challengeMeta}>
                ⏱️ &lt;= {challenge.targetTime}s  ·  🖱️ &lt;= {challenge.targetMoves} moves  ·  💎 +{challenge.pointsReward} pts
              </Text>
            </View>
          )}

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
                  style={[styles.diffBtn, active && styles.diffBtnActive, locked && { opacity: 0.35 }]}>
                  <Text style={styles.diffIcon}>{d.icon}</Text>
                  <Text style={styles.diffLabel}>{d.label}</Text>
                  <Text style={styles.diffGrid}>{d.grid}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={styles.sectionTitle}>Card Theme</Text>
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

          <TouchableOpacity style={styles.startBtn} onPress={startGame}>
            <Text style={styles.startText}>🧠 Start Game</Text>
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

          <View style={styles.grid}>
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

          <TouchableOpacity style={styles.restartBtn} onPress={resetGame}>
            <Text style={styles.restartText}>↩ Restart / Change Mode</Text>
          </TouchableOpacity>
        </View>
      )}

      <Modal visible={gameStatus === 'paused'} transparent animationType="fade">
        <View style={styles.pauseOverlay}>
          <View style={styles.pauseBox}>
            <Text style={{ fontSize: 40, marginBottom: 8 }}>⏸</Text>
            <Text style={styles.pauseTitle}>Game Paused</Text>
            <View style={styles.pauseBtns}>
              <TouchableOpacity style={[styles.pBtn, { backgroundColor: COLORS.primary }]} onPress={pauseGame}>
                <Text style={styles.pBtnText}>▶ Resume</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.pBtn, { backgroundColor: COLORS.surfaceLight }]} onPress={resetGame}>
                <Text style={styles.pBtnText}>🏠 Exit</Text>
              </TouchableOpacity>
            </View>
          </View>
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
  root: { flex: 1, backgroundColor: COLORS.bg },
  scroll: { flexGrow: 1, padding: 16, paddingTop: 20 },
  setupWrap: { gap: 16 },
  title: { fontSize: 26, fontWeight: '900', color: COLORS.textPrimary, textAlign: 'center' },
  subtitle: { fontSize: 14, color: COLORS.textSecondary, textAlign: 'center', marginBottom: 4 },
  challengeBanner: {
    backgroundColor: 'rgba(245, 158, 11, 0.08)',
    borderLeftWidth: 4,
    borderLeftColor: COLORS.gold,
    borderRadius: RADIUS.md,
    padding: 14,
  },
  challengeTag: { color: COLORS.gold, fontSize: 11, fontWeight: '800' },
  challengeTitle: { color: COLORS.textPrimary, fontSize: 16, fontWeight: '700', marginVertical: 4 },
  challengeMeta: { color: COLORS.textSecondary, fontSize: 12 },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: COLORS.textSecondary, marginTop: 4 },
  diffRow: { flexDirection: 'row', gap: 10 },
  diffBtn: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
    paddingVertical: 14,
    alignItems: 'center',
    gap: 4,
  },
  diffBtnActive: { borderColor: COLORS.primary, backgroundColor: 'rgba(124, 58, 237, 0.18)' },
  diffIcon: { fontSize: 22 },
  diffLabel: { color: COLORS.textPrimary, fontWeight: '700', fontSize: 14 },
  diffGrid: { color: COLORS.textMuted, fontSize: 11 },
  themeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  themeBtn: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingVertical: 12,
    alignItems: 'center',
  },
  themeBtnActive: { borderColor: COLORS.cyan, backgroundColor: 'rgba(6, 182, 212, 0.16)' },
  themeText: { color: COLORS.textPrimary, fontWeight: '600', fontSize: 13 },
  startBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.lg,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  startText: { color: COLORS.textPrimary, fontSize: 17, fontWeight: '800' },
  boardWrap: { alignItems: 'center', gap: 16 },
  hud: { flexDirection: 'row', gap: 8, width: '100%', alignItems: 'center' },
  hudStat: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingVertical: 10,
    alignItems: 'center',
  },
  hudVal: { color: COLORS.textPrimary, fontSize: 17, fontWeight: '800' },
  hudLbl: { color: COLORS.textMuted, fontSize: 11 },
  pauseBtn: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: 14,
  },
  pauseText: { fontSize: 18, color: COLORS.textPrimary },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center' },
  restartBtn: { paddingVertical: 10, paddingHorizontal: 18 },
  restartText: { color: COLORS.textSecondary, fontWeight: '600', fontSize: 13 },
  pauseOverlay: {
    flex: 1,
    backgroundColor: 'rgba(7, 9, 19, 0.85)',
    justifyContent: 'center',
    padding: 28,
  },
  pauseBox: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 24,
    alignItems: 'center',
  },
  pauseTitle: { color: COLORS.textPrimary, fontSize: 22, fontWeight: '800', marginBottom: 18 },
  pauseBtns: { flexDirection: 'row', gap: 12, width: '100%' },
  pBtn: { flex: 1, paddingVertical: 14, borderRadius: RADIUS.md, alignItems: 'center' },
  pBtnText: { color: COLORS.textPrimary, fontWeight: '700' },
});

export default GameScreen;
