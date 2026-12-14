import React, { useState, useEffect, useCallback } from 'react';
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
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { API_BASE } from '../config';
import { useGame, Difficulty } from '../hooks/useGame';
import Card from '../components/Card';
import GlassCard from '../components/GlassCard';
import NeuralHUD from '../components/NeuralHUD';
import SectorMap, { SectorItem, RelicItem } from '../components/SectorMap';
import ResultModal from '../components/ResultModal';
import { COLORS, CONTENT_MAX_WIDTH, GLASS_CARD, RADIUS, WEB_BLUR } from '../theme';

const DIFFICULTIES: Array<{ key: Difficulty; icon: string; grid: string; label: string }> = [
  { key: 'easy', icon: '🟢', grid: '8 cards', label: 'Easy' },
  { key: 'medium', icon: '🟡', grid: '16 cards', label: 'Medium' },
  { key: 'hard', icon: '🔴', grid: '24 cards', label: 'Hard' },
  { key: 'singularity', icon: '👾', grid: '32 cards', label: 'Boss' },
];

const THEMES = [
  { key: 'neon-brain', label: '⚡ Neon' },
  { key: 'space-nebula', label: '🌌 Space' },
  { key: 'magic-runes', label: '🌿 Runes' },
  { key: 'retro-pixel', label: '🎮 Glitch' },
];

const GameScreen: React.FC = () => {
  const route = useRoute<any>();
  const navigation = useNavigation<any>();
  const { width } = useWindowDimensions();
  const { authHeaders, addToast } = useAuth();

  const challenge = route.params?.challenge || null;
  const calibrationDiff: Difficulty | null = route.params?.calibrationDifficulty || null;
  const initialDiff: Difficulty = challenge?.difficulty || calibrationDiff || 'medium';

  const [modeTab, setModeTab] = useState<'expeditions' | 'quick'>(challenge || calibrationDiff ? 'quick' : 'expeditions');
  const [difficulty, setDifficulty] = useState<Difficulty>(initialDiff);
  const [cardTheme, setCardTheme] = useState('neon-brain');
  const [activeSector, setActiveSector] = useState<SectorItem | null>(null);

  const [sectors, setSectors] = useState<SectorItem[]>([]);
  const [relics, setRelics] = useState<RelicItem[]>([]);
  const [neuralShards, setNeuralShards] = useState(0);
  const [unlockedRelics, setUnlockedRelics] = useState<string[]>([]);

  const loadExpeditions = useCallback(async () => {
    try {
      const { data } = await axios.get(`${API_BASE}/expeditions`, authHeaders());
      if (data.success) {
        setSectors(data.sectors || []);
        setRelics(data.relics || []);
        setNeuralShards(data.neuralShards || 0);
        setUnlockedRelics(data.unlockedRelics || []);
      }
    } catch {
      // ignore
    }
  }, [authHeaders]);

  useEffect(() => {
    loadExpeditions();
  }, [loadExpeditions]);

  const {
    cards,
    moves,
    matchesFound,
    time,
    elapsedMs,
    score,
    gameStatus,
    flipLog,
    pairs,
    combo,
    multiplier,
    mismatchIndices,
    sonarIndices,
    sonarUsed,
    chronoUsed,
    chronoActive,
    distortionActive,
    startGame,
    pauseGame,
    flipCard,
    resetGame,
    triggerSonarPulse,
    triggerChronoAnchor,
  } = useGame(difficulty);

  useEffect(() => {
    if (challenge?.difficulty) {
      setModeTab('quick');
      setActiveSector(null);
      setDifficulty(challenge.difficulty);
      resetGame();
    } else if (calibrationDiff) {
      setModeTab('quick');
      setActiveSector(null);
      setDifficulty(calibrationDiff);
      resetGame();
    }
  }, [challenge?._id, challenge?.difficulty, calibrationDiff, resetGame]);

  const handleSelectSector = (sec: SectorItem) => {
    setActiveSector(sec);
    setDifficulty(sec.difficulty);
    setCardTheme(sec.theme);
    setTimeout(() => {
      startGame();
    }, 60);
  };

  const handleUnlockRelic = async (relicId: string) => {
    try {
      const { data } = await axios.post(`${API_BASE}/expeditions/unlock-relic`, { relicId }, authHeaders());
      if (data.success) {
        setNeuralShards(data.neuralShards);
        setUnlockedRelics(data.unlockedRelics);
        addToast(data.message, 'success');
      }
    } catch (err: any) {
      addToast(err.response?.data?.message || 'Could not unlock relic', 'error');
    }
  };

  const cardSize = Math.max(52, Math.floor((Math.min(width, 460) - 96) / 4));
  const gridWidth = (cardSize + 8) * 4;

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.scroll}>
      <View style={styles.container}>
        {gameStatus === 'idle' && (
          <View style={styles.setupWrap}>
            <Text style={styles.title}>{challenge ? '🎯 Daily Challenge' : 'Neural Arena'}</Text>
            <Text style={styles.subtitle}>
              {challenge ? challenge.title : 'Conquer futuristic sectors or launch a quick cognitive drill'}
            </Text>

            {!challenge && (
              <View style={styles.tabs}>
                <TouchableOpacity
                  style={[styles.tab, modeTab === 'expeditions' && styles.tabActive]}
                  onPress={() => setModeTab('expeditions')}>
                  <Text style={[styles.tabText, modeTab === 'expeditions' && styles.tabTextActive]}>
                    ✨ Sector Map
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.tab, modeTab === 'quick' && styles.tabActive]}
                  onPress={() => {
                    setActiveSector(null);
                    setModeTab('quick');
                  }}>
                  <Text style={[styles.tabText, modeTab === 'quick' && styles.tabTextActive]}>
                    ⚡ Quick Play
                  </Text>
                </TouchableOpacity>
              </View>
            )}

            {challenge && (
              <GlassCard style={styles.challengeBanner}>
                <Text style={styles.challengeTag}>CHALLENGE TARGETS</Text>
                <Text style={styles.challengeTitle}>{challenge.title}</Text>
                <Text style={styles.challengeMeta}>
                  ⏱️ &lt;= {challenge.targetTime}s · 🖱️ &lt;= {challenge.targetMoves} moves · 💎 +{challenge.pointsReward} pts
                </Text>
              </GlassCard>
            )}

            {modeTab === 'expeditions' && !challenge ? (
              <SectorMap
                sectors={sectors}
                relics={relics}
                neuralShards={neuralShards}
                unlockedRelics={unlockedRelics}
                onSelectSector={handleSelectSector}
                onUnlockRelic={handleUnlockRelic}
              />
            ) : (
              <>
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
              </>
            )}
          </View>
        )}

        {(gameStatus === 'playing' || gameStatus === 'paused') && (
          <View style={styles.boardWrap}>
            {activeSector && (
              <View style={styles.sectorPill}>
                <Text style={styles.sectorPillText}>
                  SEC {activeSector.code} · {activeSector.name}
                </Text>
              </View>
            )}

            <NeuralHUD
              time={time}
              moves={moves}
              matchesFound={matchesFound}
              pairs={pairs}
              multiplier={multiplier}
              combo={combo}
              gameStatus={gameStatus}
              unlockedRelics={unlockedRelics}
              sonarUsed={sonarUsed}
              chronoUsed={chronoUsed}
              chronoActive={chronoActive}
              distortionActive={distortionActive}
              onSonar={triggerSonarPulse}
              onChrono={triggerChronoAnchor}
              onPause={pauseGame}
            />

            <GlassCard style={[styles.boardGlass, distortionActive && styles.distortionBorder]}>
              <View style={[styles.grid, { width: gridWidth }]}>
                {cards.map(card => (
                  <Card
                    key={card.id}
                    card={card}
                    cardTheme={cardTheme}
                    size={cardSize}
                    isMismatched={mismatchIndices.includes(card.id)}
                    isSonarTarget={sonarIndices.includes(card.id)}
                    onPress={() => flipCard(card.id)}
                  />
                ))}
              </View>
            </GlassCard>

            <TouchableOpacity
              style={styles.restartBtn}
              onPress={() => {
                setActiveSector(null);
                resetGame();
              }}>
              <Text style={styles.restartText}>↩ Back to Arena</Text>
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
              <TouchableOpacity
                style={[styles.pBtn, styles.pBtnSecondary]}
                onPress={() => {
                  setActiveSector(null);
                  resetGame();
                }}>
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
        elapsedMs={elapsedMs}
        difficulty={difficulty}
        flipLog={flipLog}
        challengeId={challenge?._id || null}
        sectorId={activeSector?.id || null}
        sectorName={activeSector?.name || null}
        onPlayAgain={() => {
          resetGame();
          setTimeout(startGame, 100);
        }}
        onExit={() => {
          setActiveSector(null);
          resetGame();
          loadExpeditions();
          navigation.setParams({ challenge: undefined, calibrationDifficulty: undefined });
        }}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { flexGrow: 1, padding: 16, paddingTop: 20, paddingBottom: 28 },
  container: { width: '100%', maxWidth: CONTENT_MAX_WIDTH, alignSelf: 'center' },
  setupWrap: { gap: 14 },
  title: { fontSize: 28, fontWeight: '900', color: COLORS.textPrimary, textAlign: 'center' },
  subtitle: { fontSize: 13, color: COLORS.textSecondary, textAlign: 'center', marginBottom: 4 },
  tabs: {
    ...GLASS_CARD,
    flexDirection: 'row',
    borderRadius: RADIUS.pill,
    padding: 5,
  },
  tab: { flex: 1, paddingVertical: 10, borderRadius: RADIUS.pill, alignItems: 'center' },
  tabActive: {
    backgroundColor: 'rgba(124, 58, 237, 0.78)',
    borderWidth: 1,
    borderColor: 'rgba(196, 181, 253, 0.45)',
  },
  tabText: { color: COLORS.textSecondary, fontWeight: '700', fontSize: 13 },
  tabTextActive: { color: COLORS.textPrimary },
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
  diffRow: { flexDirection: 'row', gap: 8 },
  diffBtn: {
    flex: 1,
    backgroundColor: COLORS.glass,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
    paddingVertical: 12,
    alignItems: 'center',
    gap: 3,
  },
  diffBtnActive: {
    borderColor: COLORS.primaryLight,
    backgroundColor: 'rgba(124, 58, 237, 0.28)',
  },
  locked: { opacity: 0.35 },
  diffIcon: { fontSize: 20 },
  diffLabel: { color: COLORS.textPrimary, fontWeight: '800', fontSize: 13 },
  diffGrid: { color: COLORS.textMuted, fontSize: 10 },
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
  },
  startText: { color: COLORS.textPrimary, fontSize: 17, fontWeight: '800' },
  boardWrap: { alignItems: 'center', gap: 12 },
  sectorPill: {
    backgroundColor: 'rgba(124, 58, 237, 0.22)',
    borderWidth: 1,
    borderColor: 'rgba(196, 181, 253, 0.4)',
    borderRadius: RADIUS.pill,
    paddingHorizontal: 14,
    paddingVertical: 5,
  },
  sectorPillText: { color: COLORS.primaryLight, fontSize: 12, fontWeight: '800', letterSpacing: 0.6 },
  boardGlass: { padding: 12, width: '100%', alignItems: 'center' },
  distortionBorder: { borderColor: COLORS.pink, borderWidth: 2 },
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
