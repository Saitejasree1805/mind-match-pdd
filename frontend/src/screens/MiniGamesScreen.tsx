import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import GlassCard from '../components/GlassCard';
import { useOdyssey } from '../context/OdysseyContext';
import { COLORS, CONTENT_MAX_WIDTH, RADIUS } from '../theme';
import { soundEngine } from '../utils/soundEngine';

type MiniMode =
  | 'sequence_recall'
  | 'spatial_matrix'
  | 'pattern_breaker'
  | 'cognitive_rush'
  | 'neural_maze'
  | 'focus_tracker';

const MODES: Array<{ id: MiniMode; icon: string; name: string; desc: string }> = [
  { id: 'sequence_recall', icon: '🔢', name: 'Sequence Recall', desc: 'Memorize and reproduce the symbol order.' },
  { id: 'spatial_matrix', icon: '🟦', name: 'Spatial Matrix', desc: 'Reconstruct the highlighted grid cells.' },
  { id: 'pattern_breaker', icon: '🧩', name: 'Pattern Breaker', desc: 'Spot the anomaly symbol in the matrix.' },
  { id: 'cognitive_rush', icon: '⚡', name: 'Cognitive Rush', desc: 'Rapid-fire matching under 15s pressure.' },
  { id: 'neural_maze', icon: '🧭', name: 'Neural Maze', desc: 'Trace the vanished glowing path.' },
  { id: 'focus_tracker', icon: '🎯', name: 'Focus Tracker', desc: 'Track the target orb among distractors.' },
];

const SYMS = ['🧠', '⚡', '🔮', '💎', '🌀', '🧬'];

const MiniGamesScreen: React.FC = () => {
  const { completeMiniGame } = useOdyssey();
  const [activeMode, setActiveMode] = useState<MiniMode | null>(null);
  const [stage, setStage] = useState<'ready' | 'memorize' | 'play' | 'done'>('ready');
  const [score, setScore] = useState(0);
  const [round, setRound] = useState(1);
  const [targetCells, setTargetCells] = useState<number[]>([]);
  const [pickedCells, setPickedCells] = useState<number[]>([]);
  const [seq, setSeq] = useState<string[]>([]);
  const [seqInput, setSeqInput] = useState<string[]>([]);
  const [rushTarget, setRushTarget] = useState('🧠');
  const [rushTime, setRushTime] = useState(15);
  const [oddIdx, setOddIdx] = useState(0);
  const [oddSyms, setOddSyms] = useState<string[]>([]);
  const [resultMsg, setResultMsg] = useState('');
  const startRef = useRef(Date.now());
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const finishGame = async (mode: MiniMode, finalScore: number, accuracy: number) => {
    if (timerRef.current) clearInterval(timerRef.current);
    setStage('done');
    soundEngine.playVictory();
    try {
      const res = await completeMiniGame({
        mode,
        score: finalScore,
        accuracy,
        timeMs: Date.now() - startRef.current,
      });
      setResultMsg(`Score ${finalScore} · +${res.xpEarned} XP · 💠 +${res.shardsEarned} Shards`);
    } catch {
      setResultMsg(`Score ${finalScore} recorded!`);
    }
  };

  const launchMode = (mode: MiniMode) => {
    soundEngine.playButton();
    setActiveMode(mode);
    setScore(0);
    setRound(1);
    setResultMsg('');
    startRef.current = Date.now();

    if (mode === 'sequence_recall') {
      const next = Array.from({ length: 4 }, () => SYMS[Math.floor(Math.random() * SYMS.length)]);
      setSeq(next);
      setSeqInput([]);
      setStage('memorize');
      setTimeout(() => setStage('play'), 1800);
    } else if (mode === 'spatial_matrix' || mode === 'neural_maze' || mode === 'focus_tracker') {
      const count = mode === 'focus_tracker' ? 3 : mode === 'neural_maze' ? 5 : 4;
      const cells = new Set<number>();
      while (cells.size < count) {
        cells.add(Math.floor(Math.random() * 16));
      }
      setTargetCells(Array.from(cells));
      setPickedCells([]);
      setStage('memorize');
      setTimeout(() => setStage('play'), 1600);
    } else if (mode === 'pattern_breaker') {
      const base = SYMS[Math.floor(Math.random() * SYMS.length)];
      const odd = SYMS.find(s => s !== base) || '⚡';
      const idx = Math.floor(Math.random() * 9);
      setOddIdx(idx);
      setOddSyms(Array.from({ length: 9 }, (_, i) => (i === idx ? odd : base)));
      setStage('play');
    } else if (mode === 'cognitive_rush') {
      setRushTarget(SYMS[Math.floor(Math.random() * SYMS.length)]);
      setRushTime(15);
      setStage('play');
      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = setInterval(() => {
        setRushTime(t => {
          if (t <= 1) {
            if (timerRef.current) clearInterval(timerRef.current);
            return 0;
          }
          return t - 1;
        });
      }, 1000);
    }
  };

  useEffect(() => {
    if (activeMode === 'cognitive_rush' && stage === 'play' && rushTime === 0) {
      finishGame('cognitive_rush', score, 85);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rushTime]);

  useEffect(() => () => {
    if (timerRef.current) clearInterval(timerRef.current);
  }, []);

  const handleGridTap = (idx: number) => {
    if (stage !== 'play' || !activeMode) return;
    if (pickedCells.includes(idx)) return;

    if (targetCells.includes(idx)) {
      soundEngine.playMatch(2);
      const next = [...pickedCells, idx];
      setPickedCells(next);
      const nextScore = score + 100;
      setScore(nextScore);
      if (next.length === targetCells.length) {
        finishGame(activeMode, nextScore + 150, 100);
      }
    } else {
      soundEngine.playMismatch();
      finishGame(activeMode, Math.max(50, score), Math.round((pickedCells.length / targetCells.length) * 100));
    }
  };

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.scroll}>
      <View style={styles.container}>
        <Text style={styles.title}>🧪 Cognitive Training Lab</Text>
        <Text style={styles.subtitle}>6 specialized mini-games to sharpen distinct neural axes</Text>

        {!activeMode ? (
          <View style={styles.gridList}>
            {MODES.map(m => (
              <GlassCard key={m.id} style={styles.modeCard}>
                <Text style={styles.modeIcon}>{m.icon}</Text>
                <Text style={styles.modeName}>{m.name}</Text>
                <Text style={styles.modeDesc}>{m.desc}</Text>
                <TouchableOpacity style={styles.playBtn} onPress={() => launchMode(m.id)}>
                  <Text style={styles.playText}>Launch ▶</Text>
                </TouchableOpacity>
              </GlassCard>
            ))}
          </View>
        ) : (
          <GlassCard style={styles.arenaCard}>
            <View style={styles.arenaHeader}>
              <Text style={styles.arenaTitle}>{MODES.find(m => m.id === activeMode)?.name}</Text>
              <Text style={styles.arenaScore}>Score: {score}</Text>
            </View>

            {activeMode === 'sequence_recall' && stage !== 'done' && (
              <>
                <Text style={styles.hint}>
                  {stage === 'memorize' ? 'Memorize this sequence…' : `Tap in order (${seqInput.length}/${seq.length})`}
                </Text>
                <View style={styles.seqRow}>
                  {(stage === 'memorize' ? seq : seq.map((_, i) => seqInput[i] || '▫️')).map((s, i) => (
                    <Text key={i} style={styles.seqChar}>{s}</Text>
                  ))}
                </View>
                <View style={styles.symPad}>
                  {SYMS.map(s => (
                    <TouchableOpacity
                      key={s}
                      disabled={stage !== 'play'}
                      style={styles.symBtn}
                      onPress={() => {
                        const expected = seq[seqInput.length];
                        if (s === expected) {
                          soundEngine.playMatch(2);
                          const next = [...seqInput, s];
                          setSeqInput(next);
                          setScore(sc => sc + 80);
                          if (next.length === seq.length) {
                            finishGame('sequence_recall', score + 180, 100);
                          }
                        } else {
                          soundEngine.playMismatch();
                          finishGame('sequence_recall', Math.max(40, score), Math.round((seqInput.length / seq.length) * 100));
                        }
                      }}>
                      <Text style={styles.symText}>{s}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </>
            )}

            {(activeMode === 'spatial_matrix' || activeMode === 'neural_maze' || activeMode === 'focus_tracker') && stage !== 'done' && (
              <>
                <Text style={styles.hint}>
                  {stage === 'memorize' ? 'Memorize the cyan nodes…' : `Select all ${targetCells.length} target nodes`}
                </Text>
                <View style={styles.matrix4x4}>
                  {Array.from({ length: 16 }, (_, idx) => {
                    const isTarget = targetCells.includes(idx);
                    const isPicked = pickedCells.includes(idx);
                    const lit = (stage === 'memorize' && isTarget) || isPicked;
                    return (
                      <TouchableOpacity
                        key={idx}
                        disabled={stage !== 'play'}
                        onPress={() => handleGridTap(idx)}
                        style={[styles.cell, lit && styles.cellLit]}>
                        <Text style={styles.cellText}>{lit ? '💠' : ''}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </>
            )}

            {activeMode === 'pattern_breaker' && stage !== 'done' && (
              <>
                <Text style={styles.hint}>Round {round}/3 · Tap the anomaly symbol!</Text>
                <View style={styles.matrix3x3}>
                  {oddSyms.map((s, idx) => (
                    <TouchableOpacity
                      key={idx}
                      style={styles.cell3}
                      onPress={() => {
                        if (idx === oddIdx) {
                          soundEngine.playMatch(round);
                          const nextScore = score + 120;
                          setScore(nextScore);
                          if (round >= 3) {
                            finishGame('pattern_breaker', nextScore, 100);
                          } else {
                            setRound(r => r + 1);
                            const base = SYMS[Math.floor(Math.random() * SYMS.length)];
                            const odd = SYMS.find(x => x !== base) || '⚡';
                            const ni = Math.floor(Math.random() * 9);
                            setOddIdx(ni);
                            setOddSyms(Array.from({ length: 9 }, (_, i) => (i === ni ? odd : base)));
                          }
                        } else {
                          soundEngine.playMismatch();
                          finishGame('pattern_breaker', Math.max(40, score), 65);
                        }
                      }}>
                      <Text style={styles.symText}>{s}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </>
            )}

            {activeMode === 'cognitive_rush' && stage !== 'done' && (
              <>
                <Text style={styles.hint}>⏱️ {rushTime}s · Tap matching target: {rushTarget}</Text>
                <View style={styles.symPad}>
                  {SYMS.map(s => (
                    <TouchableOpacity
                      key={s}
                      style={styles.symBtn}
                      onPress={() => {
                        if (s === rushTarget) {
                          soundEngine.playMatch(2);
                          setScore(sc => sc + 60);
                          setRushTarget(SYMS[Math.floor(Math.random() * SYMS.length)]);
                        } else {
                          soundEngine.playMismatch();
                        }
                      }}>
                      <Text style={styles.symText}>{s}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </>
            )}

            {stage === 'done' && (
              <View style={styles.doneBox}>
                <Text style={styles.doneEmoji}>🏆</Text>
                <Text style={styles.doneText}>{resultMsg}</Text>
                <View style={styles.btnRow}>
                  <TouchableOpacity style={styles.playBtn} onPress={() => launchMode(activeMode)}>
                    <Text style={styles.playText}>🔄 Replay</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.backBtn} onPress={() => setActiveMode(null)}>
                    <Text style={styles.playText}>← All Modes</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </GlassCard>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { padding: 16, paddingBottom: 40 },
  container: { width: '100%', maxWidth: CONTENT_MAX_WIDTH, alignSelf: 'center', gap: 14 },
  title: { fontSize: 26, fontWeight: '900', color: COLORS.textPrimary, textAlign: 'center' },
  subtitle: { fontSize: 13, color: COLORS.textSecondary, textAlign: 'center' },
  gridList: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  modeCard: { flexBasis: '47%', flexGrow: 1, minWidth: 160, alignItems: 'center', gap: 8 },
  modeIcon: { fontSize: 30 },
  modeName: { color: COLORS.textPrimary, fontWeight: '800', fontSize: 15, textAlign: 'center' },
  modeDesc: { color: COLORS.textSecondary, fontSize: 12, textAlign: 'center' },
  playBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 18,
    paddingVertical: 9,
    marginTop: 4,
  },
  backBtn: {
    backgroundColor: COLORS.glassStrong,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 18,
    paddingVertical: 9,
    marginTop: 4,
  },
  playText: { color: COLORS.textPrimary, fontWeight: '800', fontSize: 13 },
  arenaCard: { alignItems: 'center', gap: 16, padding: 22 },
  arenaHeader: { flexDirection: 'row', justifyContent: 'space-between', width: '100%', alignItems: 'center' },
  arenaTitle: { color: COLORS.textPrimary, fontSize: 18, fontWeight: '900' },
  arenaScore: { color: COLORS.cyan, fontSize: 16, fontWeight: '800' },
  hint: { color: COLORS.textSecondary, fontSize: 13, fontWeight: '600' },
  seqRow: { flexDirection: 'row', gap: 12, padding: 12, backgroundColor: COLORS.glass, borderRadius: RADIUS.lg },
  seqChar: { fontSize: 26 },
  symPad: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center', maxWidth: 260 },
  symBtn: {
    width: 72,
    height: 64,
    backgroundColor: COLORS.glassStrong,
    borderWidth: 1,
    borderColor: COLORS.borderHighlight,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  symText: { fontSize: 26 },
  matrix4x4: { flexDirection: 'row', flexWrap: 'wrap', width: 256, gap: 8, justifyContent: 'center' },
  cell: {
    width: 56,
    height: 56,
    backgroundColor: COLORS.glass,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cellLit: { backgroundColor: 'rgba(0, 229, 255, 0.25)', borderColor: COLORS.cyan },
  cellText: { fontSize: 22 },
  matrix3x3: { flexDirection: 'row', flexWrap: 'wrap', width: 228, gap: 8, justifyContent: 'center' },
  cell3: {
    width: 68,
    height: 68,
    backgroundColor: COLORS.glassStrong,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doneBox: { alignItems: 'center', gap: 12 },
  doneEmoji: { fontSize: 44 },
  doneText: { color: COLORS.cyan, fontSize: 15, fontWeight: '800', textAlign: 'center' },
  btnRow: { flexDirection: 'row', gap: 10 },
});

export default MiniGamesScreen;
