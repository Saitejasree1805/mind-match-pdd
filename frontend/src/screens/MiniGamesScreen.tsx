import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import MonolithPanel from '../components/MonolithPanel';
import NeuralGlyph from '../components/NeuralGlyph';
import { useOdyssey } from '../context/OdysseyContext';
import { COLORS, CONTENT_MAX_WIDTH, RADIUS, TYPE } from '../theme';
import { soundEngine } from '../utils/soundEngine';

type MiniMode =
  | 'sequence_recall'
  | 'spatial_matrix'
  | 'pattern_breaker'
  | 'cognitive_rush'
  | 'neural_maze'
  | 'focus_tracker';

const MODES: Array<{ id: MiniMode; code: string; glyph: string; name: string; desc: string }> = [
  { id: 'sequence_recall', code: '01', glyph: '🧬', name: 'SEQUENCE RECALL', desc: 'Memorize and reproduce the exact symbol order.' },
  { id: 'spatial_matrix', code: '02', glyph: '💠', name: 'SPATIAL MATRIX', desc: 'Reconstruct the highlighted grid coordinates.' },
  { id: 'pattern_breaker', code: '03', glyph: '👁️', name: 'PATTERN BREAKER', desc: 'Locate the anomaly glyph in the 3x3 matrix.' },
  { id: 'cognitive_rush', code: '04', glyph: '⚡', name: 'COGNITIVE RUSH', desc: 'Rapid-fire target matching under 15s pressure.' },
  { id: 'neural_maze', code: '05', glyph: '🌀', name: 'NEURAL MAZE', desc: 'Trace the vanished synaptic path nodes.' },
  { id: 'focus_tracker', code: '06', glyph: '🔮', name: 'FOCUS TRACKER', desc: 'Lock onto target nodes among distractors.' },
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
      setResultMsg(`SCORE ${finalScore} · +${res.xpEarned} XP · +${res.shardsEarned} SHARDS`);
    } catch {
      setResultMsg(`SCORE ${finalScore} RECORDED`);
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

  const activeMeta = MODES.find(m => m.id === activeMode);

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.scroll}>
      <View style={styles.container}>
        <View style={styles.headerBlock}>
          <Text style={styles.kicker}>CALIBRATION MODULES // 06 PROTOCOLS</Text>
          <Text style={styles.title}>Cognitive Training Lab</Text>
          <Text style={styles.subtitle}>
            Specialized micro-drills engineered to sharpen distinct neural axes.
          </Text>
        </View>

        {!activeMode ? (
          <View style={styles.gridList}>
            {MODES.map(m => (
              <MonolithPanel key={m.id} style={styles.modeCard}>
                <View style={styles.modeTop}>
                  <Text style={styles.modeCode}>MODULE {m.code}</Text>
                  <NeuralGlyph symbol={m.glyph} size={22} color={COLORS.cyan} />
                </View>
                <Text style={styles.modeName}>{m.name}</Text>
                <Text style={styles.modeDesc}>{m.desc}</Text>
                <TouchableOpacity style={styles.playBtn} onPress={() => launchMode(m.id)}>
                  <Text style={styles.playText}>INITIATE →</Text>
                </TouchableOpacity>
              </MonolithPanel>
            ))}
          </View>
        ) : (
          <MonolithPanel style={styles.arenaCard}>
            <View style={styles.arenaHeader}>
              <View>
                <Text style={styles.kicker}>MODULE {activeMeta?.code}</Text>
                <Text style={styles.arenaTitle}>{activeMeta?.name}</Text>
              </View>
              <View style={styles.scoreBadge}>
                <Text style={styles.scoreLabel}>SCORE</Text>
                <Text style={styles.arenaScore}>{score}</Text>
              </View>
            </View>

            {activeMode === 'sequence_recall' && stage !== 'done' && (
              <>
                <Text style={styles.hint}>
                  {stage === 'memorize'
                    ? 'OBSERVE AND ENCODE SEQUENCE…'
                    : `REPRODUCE IN ORDER [${seqInput.length}/${seq.length}]`}
                </Text>
                <View style={styles.seqRow}>
                  {(stage === 'memorize' ? seq : seq.map((_, i) => seqInput[i] || '')).map((s, i) => (
                    <View key={i} style={[styles.seqSlot, s ? styles.seqSlotActive : null]}>
                      {s ? (
                        <NeuralGlyph symbol={s} size={26} color={stage === 'memorize' ? COLORS.cyan : COLORS.volt} />
                      ) : (
                        <Text style={styles.seqPlaceholder}>—</Text>
                      )}
                    </View>
                  ))}
                </View>
                <View style={styles.symPad}>
                  {SYMS.map(s => (
                    <TouchableOpacity
                      key={s}
                      disabled={stage !== 'play'}
                      style={[styles.symBtn, stage !== 'play' && styles.disabled]}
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
                      <NeuralGlyph symbol={s} size={28} color={COLORS.textPrimary} />
                    </TouchableOpacity>
                  ))}
                </View>
              </>
            )}

            {(activeMode === 'spatial_matrix' || activeMode === 'neural_maze' || activeMode === 'focus_tracker') && stage !== 'done' && (
              <>
                <Text style={styles.hint}>
                  {stage === 'memorize'
                    ? 'MEMORIZE ILLUMINATED COORDINATES…'
                    : `SELECT ALL ${targetCells.length} TARGET NODES`}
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
                        {lit ? (
                          <NeuralGlyph symbol="💠" size={24} color={COLORS.cyan} />
                        ) : (
                          <Text style={styles.cellIdx}>{idx < 9 ? `0${idx + 1}` : `${idx + 1}`}</Text>
                        )}
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </>
            )}

            {activeMode === 'pattern_breaker' && stage !== 'done' && (
              <>
                <Text style={styles.hint}>ROUND 0{round}/03 · ISOLATE THE ANOMALY GLYPH</Text>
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
                      <NeuralGlyph symbol={s} size={30} color={COLORS.textPrimary} />
                    </TouchableOpacity>
                  ))}
                </View>
              </>
            )}

            {activeMode === 'cognitive_rush' && stage !== 'done' && (
              <>
                <View style={styles.rushTargetRow}>
                  <Text style={styles.hint}>T-{rushTime}S · MATCH TARGET:</Text>
                  <View style={styles.rushTargetBox}>
                    <NeuralGlyph symbol={rushTarget} size={28} color={COLORS.volt} />
                  </View>
                </View>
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
                      <NeuralGlyph symbol={s} size={28} color={COLORS.textPrimary} />
                    </TouchableOpacity>
                  ))}
                </View>
              </>
            )}

            {stage === 'done' && (
              <View style={styles.doneBox}>
                <Text style={styles.doneKicker}>CALIBRATION COMPLETE</Text>
                <Text style={styles.doneScore}>{score}</Text>
                <Text style={styles.doneText}>{resultMsg}</Text>
                <View style={styles.btnRow}>
                  <TouchableOpacity style={styles.playBtn} onPress={() => launchMode(activeMode)}>
                    <Text style={styles.playText}>REPLAY →</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.backBtn} onPress={() => setActiveMode(null)}>
                    <Text style={styles.backText}>ALL MODULES</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </MonolithPanel>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { padding: 16, paddingBottom: 40 },
  container: { width: '100%', maxWidth: CONTENT_MAX_WIDTH, alignSelf: 'center', gap: 16 },
  headerBlock: { gap: 4, borderBottomWidth: 1, borderBottomColor: COLORS.border, paddingBottom: 14 },
  kicker: { ...TYPE.micro, color: COLORS.primary },
  title: { ...TYPE.heading, color: COLORS.textPrimary, fontSize: 26 },
  subtitle: { color: COLORS.textSecondary, fontSize: 13 },
  gridList: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  modeCard: { minWidth: 270, flex: 1, gap: 10 },
  modeTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  modeCode: { ...TYPE.micro, color: COLORS.textMuted },
  modeName: { ...TYPE.heading, color: COLORS.textPrimary, fontSize: 16 },
  modeDesc: { color: COLORS.textSecondary, fontSize: 12, lineHeight: 18, minHeight: 36 },
  playBtn: {
    flex: 1,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.sm,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playText: { ...TYPE.micro, color: '#090A0F', fontWeight: '900', fontSize: 12 },
  backBtn: {
    flex: 1,
    backgroundColor: COLORS.surfaceSolid,
    borderWidth: 1,
    borderColor: COLORS.borderHighlight,
    borderRadius: RADIUS.sm,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backText: { ...TYPE.micro, color: COLORS.textPrimary, fontWeight: '800', fontSize: 12 },
  arenaCard: { gap: 18, alignItems: 'center', padding: 22 },
  arenaHeader: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingBottom: 12,
  },
  arenaTitle: { ...TYPE.heading, color: COLORS.textPrimary, fontSize: 18, marginTop: 2 },
  scoreBadge: {
    borderWidth: 1,
    borderColor: COLORS.borderHighlight,
    borderRadius: RADIUS.xs,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: COLORS.surfaceSolid,
    alignItems: 'flex-end',
  },
  scoreLabel: { ...TYPE.micro, fontSize: 9, color: COLORS.textMuted },
  arenaScore: { ...TYPE.mono, color: COLORS.volt, fontSize: 18, fontWeight: '900' },
  hint: { ...TYPE.micro, color: COLORS.cyan, fontSize: 11, textAlign: 'center' },
  seqRow: { flexDirection: 'row', gap: 10, flexWrap: 'wrap', justifyContent: 'center' },
  seqSlot: {
    width: 48,
    height: 48,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.xs,
    backgroundColor: COLORS.surfaceSolid,
    alignItems: 'center',
    justifyContent: 'center',
  },
  seqSlotActive: { borderColor: COLORS.cyan },
  seqPlaceholder: { ...TYPE.mono, color: COLORS.textMuted, fontSize: 16 },
  symPad: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center', maxWidth: 300 },
  symBtn: {
    width: 82,
    height: 68,
    backgroundColor: COLORS.surfaceSolid,
    borderWidth: 1,
    borderColor: COLORS.borderHighlight,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: { opacity: 0.4 },
  matrix4x4: { flexDirection: 'row', flexWrap: 'wrap', width: 276, gap: 8 },
  cell: {
    width: 63,
    height: 63,
    borderRadius: RADIUS.xs,
    backgroundColor: COLORS.surfaceSolid,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cellLit: {
    backgroundColor: 'rgba(56, 189, 248, 0.14)',
    borderColor: COLORS.cyan,
  },
  cellIdx: { ...TYPE.micro, fontSize: 9, color: COLORS.textMuted },
  matrix3x3: { flexDirection: 'row', flexWrap: 'wrap', width: 246, gap: 9 },
  cell3: {
    width: 76,
    height: 76,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.surfaceSolid,
    borderWidth: 1,
    borderColor: COLORS.borderHighlight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rushTargetRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  rushTargetBox: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.xs,
    borderWidth: 1,
    borderColor: COLORS.volt,
    backgroundColor: COLORS.surfaceSolid,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doneBox: { alignItems: 'center', gap: 12, width: '100%', paddingVertical: 8 },
  doneKicker: { ...TYPE.micro, color: COLORS.volt },
  doneScore: { ...TYPE.display, fontSize: 48, color: COLORS.textPrimary },
  doneText: { ...TYPE.mono, color: COLORS.cyan, fontSize: 13, fontWeight: '700', textAlign: 'center' },
  btnRow: { flexDirection: 'row', gap: 10, width: '100%', maxWidth: 380, marginTop: 6 },
});

export default MiniGamesScreen;
