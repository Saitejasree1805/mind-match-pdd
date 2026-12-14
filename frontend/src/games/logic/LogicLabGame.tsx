import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import NeuralGlyph from '../../components/NeuralGlyph';
import { COLORS, RADIUS, TYPE } from '../../theme';
import { soundEngine } from '../../utils/soundEngine';
import { LabPlayProps } from '../memory/MemoryLabGame';

const GLYPHS = ['🧠', '⚡', '🔮', '💎', '🌀', '🧬'];

const LogicLabGame: React.FC<LabPlayProps> = ({
  gameId,
  level,
  hintSignal,
  onScoreDelta,
  onMistake,
  onHintText,
  onFeedback,
  onComplete,
}) => {
  const [round, setRound] = useState(1);
  const totalRounds = gameId === 'logic_circuit' || gameId === 'truth_machine' ? 2 : 3;

  // Pattern Detective
  const [patternSeq, setPatternSeq] = useState<string[]>([]);
  const [patternAns, setPatternAns] = useState('');
  const [patternChoices, setPatternChoices] = useState<string[]>([]);
  const [patternHint, setPatternHint] = useState('');

  // Missing Piece (3x3 Latin Square)
  const [matrix, setMatrix] = useState<string[]>([]);
  const [missingIdx, setMissingIdx] = useState(8);
  const [missingAns, setMissingAns] = useState('');
  const [matrixChoices, setMatrixChoices] = useState<string[]>([]);

  // Logic Circuit
  const [switches, setSwitches] = useState<boolean[]>([false, false, false, false]);
  const [circuitSpec, setCircuitSpec] = useState<{
    gates: Array<{ label: string; evalFn: (s: boolean[]) => boolean }>;
    hint: string;
  } | null>(null);

  // Truth Machine
  const [truthVals, setTruthVals] = useState<boolean[]>([false, false, false]);
  const [truthRules, setTruthRules] = useState<Array<{ label: string; check: (v: boolean[]) => boolean }>>([]);
  const [truthHint, setTruthHint] = useState('');

  // Rule Breaker
  const [ruleItems, setRuleItems] = useState<Array<{ label: string; isOutlier: boolean }>>([]);
  const [ruleHint, setRuleHint] = useState('');

  const mistakesRef = useRef(0);

  const setupRound = (r: number) => {
    const seed = level * 17 + r * 7;

    if (gameId === 'pattern_detective') {
      const mode = (level + r) % 3;
      if (mode === 0) {
        const start = 2 + (seed % 7);
        const step = 2 + ((level + r) % 6);
        const seq = [0, 1, 2, 3].map(i => String(start + i * step));
        const ans = String(start + 4 * step);
        const choices = [ans, String(Number(ans) + 2), String(Number(ans) - 1), String(Number(ans) + step)].sort(
          () => Math.random() - 0.5,
        );
        setPatternSeq(seq);
        setPatternAns(ans);
        setPatternChoices(choices);
        setPatternHint(`Constant step +${step} between consecutive terms.`);
      } else if (mode === 1) {
        const a = 2 + (seed % 4);
        const b = 3 + (seed % 5);
        const c = a + b;
        const d = b + c;
        const ans = String(c + d);
        setPatternSeq([String(a), String(b), String(c), String(d)]);
        setPatternAns(ans);
        setPatternChoices([ans, String(Number(ans) + 3), String(Number(ans) - 2), String(d * 2)].sort(() => Math.random() - 0.5));
        setPatternHint('Each term is the sum of the previous two terms.');
      } else {
        const base = 2 + (seed % 3);
        const seq = [0, 1, 2, 3].map(i => String(base * Math.pow(2, i)));
        const ans = String(base * 16);
        setPatternSeq(seq);
        setPatternAns(ans);
        setPatternChoices([ans, String(base * 12), String(base * 18), String(base * 8)].sort(() => Math.random() - 0.5));
        setPatternHint('Each number doubles (×2) from the previous.');
      }
    } else if (gameId === 'missing_piece') {
      const trio = [...GLYPHS].sort(() => Math.random() - 0.5).slice(0, 3);
      const full = [
        trio[0], trio[1], trio[2],
        trio[1], trio[2], trio[0],
        trio[2], trio[0], trio[1],
      ];
      const hole = Math.floor(Math.random() * 9);
      const ans = full[hole];
      setMatrix(full.map((v, i) => (i === hole ? '?' : v)));
      setMissingIdx(hole);
      setMissingAns(ans);
      setMatrixChoices([...trio, GLYPHS.find(g => !trio.includes(g)) || '⚡'].sort(() => Math.random() - 0.5));
    } else if (gameId === 'logic_circuit') {
      setSwitches([false, false, false, false]);
      const variant = (level + r) % 3;
      if (variant === 0) {
        setCircuitSpec({
          gates: [
            { label: 'G1: A AND B', evalFn: s => s[0] && s[1] },
            { label: 'G2: C XOR D', evalFn: s => s[2] !== s[3] },
            { label: 'OUT: G1 AND G2', evalFn: s => s[0] && s[1] && s[2] !== s[3] },
          ],
          hint: 'Activate both A and B, and make C different from D.',
        });
      } else if (variant === 1) {
        setCircuitSpec({
          gates: [
            { label: 'G1: (NOT A) AND B', evalFn: s => !s[0] && s[1] },
            { label: 'G2: C AND D', evalFn: s => s[2] && s[3] },
            { label: 'OUT: G1 AND G2', evalFn: s => !s[0] && s[1] && s[2] && s[3] },
          ],
          hint: 'Keep A OFF (0), and turn B, C, D ON (1).',
        });
      } else {
        setCircuitSpec({
          gates: [
            { label: 'G1: A XOR B', evalFn: s => s[0] !== s[1] },
            { label: 'G2: (NOT C) AND D', evalFn: s => !s[2] && s[3] },
            { label: 'OUT: G1 AND G2', evalFn: s => s[0] !== s[1] && !s[2] && s[3] },
          ],
          hint: 'Make A differ from B, keep C OFF, and turn D ON.',
        });
      }
    } else if (gameId === 'truth_machine') {
      setTruthVals([false, false, false]);
      const variant = (level + r) % 2;
      if (variant === 0) {
        setTruthRules([
          { label: 'Node P must be TRUE', check: v => v[0] },
          { label: 'P and Q cannot both be TRUE', check: v => !(v[0] && v[1]) },
          { label: 'Either Q or R must be TRUE', check: v => v[1] || v[2] },
        ]);
        setTruthHint('Try P = TRUE, Q = FALSE, R = TRUE.');
      } else {
        setTruthRules([
          { label: 'If P is TRUE, then Q must be TRUE', check: v => !v[0] || v[1] },
          { label: 'Node Q and Node R must match', check: v => v[1] === v[2] },
          { label: 'At least two nodes must be FALSE', check: v => v.filter(Boolean).length <= 1 },
        ]);
        setTruthHint('All three FALSE satisfies every constraint!');
      }
    } else if (gameId === 'rule_breaker') {
      const variant = (level + r) % 3;
      if (variant === 0) {
        const mult = 3 + (level % 4);
        const valids = [1, 2, 3, 4].map(k => ({ label: String(mult * k), isOutlier: false }));
        const outlier = { label: String(mult * 2 + 1), isOutlier: true };
        setRuleItems([...valids, outlier].sort(() => Math.random() - 0.5));
        setRuleHint(`All valid numbers are multiples of ${mult}.`);
      } else if (variant === 1) {
        const valids = ['4', '9', '16', '25'].map(x => ({ label: x, isOutlier: false }));
        const outlier = { label: '18', isOutlier: true };
        setRuleItems([...valids, outlier].sort(() => Math.random() - 0.5));
        setRuleHint('Valid numbers are perfect squares.');
      } else {
        const valids = ['3', '5', '7', '11'].map(x => ({ label: x, isOutlier: false }));
        const outlier = { label: '9', isOutlier: true };
        setRuleItems([...valids, outlier].sort(() => Math.random() - 0.5));
        setRuleHint('Valid numbers are prime numbers.');
      }
    }
  };

  useEffect(() => {
    mistakesRef.current = 0;
    setRound(1);
    setupRound(1);
  }, [gameId, level]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (hintSignal === 0) return;
    if (gameId === 'pattern_detective') onHintText(patternHint);
    else if (gameId === 'missing_piece') onHintText('Each row and column must contain all 3 unique glyphs.');
    else if (gameId === 'logic_circuit' && circuitSpec) onHintText(circuitSpec.hint);
    else if (gameId === 'truth_machine') onHintText(truthHint);
    else if (gameId === 'rule_breaker') onHintText(ruleHint);
  }, [hintSignal]); // eslint-disable-line react-hooks/exhaustive-deps

  const advanceOrFinish = () => {
    if (round >= totalRounds) {
      const acc = Math.max(45, Math.round((totalRounds / (totalRounds + mistakesRef.current)) * 100));
      onComplete(acc);
    } else {
      const next = round + 1;
      setRound(next);
      setupRound(next);
    }
  };

  if (gameId === 'pattern_detective') {
    return (
      <View style={styles.center}>
        <Text style={styles.prompt}>ROUND {round}/{totalRounds} · PREDICT NEXT ELEMENT</Text>
        <View style={styles.seqRow}>
          {patternSeq.map((item, idx) => (
            <View key={idx} style={styles.numBox}>
              <Text style={styles.numText}>{item}</Text>
            </View>
          ))}
          <View style={[styles.numBox, styles.numBoxTarget]}>
            <Text style={styles.numTargetText}>?</Text>
          </View>
        </View>
        <View style={styles.choiceRow}>
          {patternChoices.map((ch, idx) => (
            <TouchableOpacity
              key={idx}
              style={styles.choiceBtn}
              onPress={() => {
                if (ch === patternAns) {
                  soundEngine.playMatch(round);
                  onScoreDelta(120 + level * 5);
                  onFeedback('PATTERN VERIFIED', true);
                  advanceOrFinish();
                } else {
                  soundEngine.playMismatch();
                  mistakesRef.current += 1;
                  onMistake();
                  onFeedback('RULE MISMATCH — REANALYZE', false);
                }
              }}>
              <Text style={styles.choiceText}>{ch}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    );
  }

  if (gameId === 'missing_piece') {
    return (
      <View style={styles.center}>
        <Text style={styles.prompt}>ROUND {round}/{totalRounds} · COMPLETE THE 3×3 LOGIC MATRIX</Text>
        <View style={styles.matrix3x3}>
          {matrix.map((cell, idx) => (
            <View key={idx} style={[styles.matrixCell, idx === missingIdx && styles.numBoxTarget]}>
              {cell === '?' ? (
                <Text style={styles.numTargetText}>?</Text>
              ) : (
                <NeuralGlyph symbol={cell} size={28} color={COLORS.pink} />
              )}
            </View>
          ))}
        </View>
        <View style={styles.choiceRow}>
          {matrixChoices.map((ch, idx) => (
            <TouchableOpacity
              key={idx}
              style={styles.choiceBtn}
              onPress={() => {
                if (ch === missingAns) {
                  soundEngine.playMatch(round);
                  onScoreDelta(130);
                  onFeedback('MATRIX COMPLETED', true);
                  advanceOrFinish();
                } else {
                  soundEngine.playMismatch();
                  mistakesRef.current += 1;
                  onMistake();
                  onFeedback('DUPLICATE IN ROW OR COLUMN', false);
                }
              }}>
              <NeuralGlyph symbol={ch} size={28} color={COLORS.textPrimary} />
            </TouchableOpacity>
          ))}
        </View>
      </View>
    );
  }

  if (gameId === 'logic_circuit' && circuitSpec) {
    const outActive = circuitSpec.gates[circuitSpec.gates.length - 1].evalFn(switches);
    return (
      <View style={styles.center}>
        <Text style={styles.prompt}>CIRCUIT {round}/{totalRounds} · ENERGIZE OUTPUT GATE (1)</Text>
        <View style={styles.switchRow}>
          {['A', 'B', 'C', 'D'].map((label, idx) => {
            const on = switches[idx];
            return (
              <TouchableOpacity
                key={label}
                style={[styles.switchBtn, on && styles.switchOn]}
                onPress={() => {
                  soundEngine.playFlip();
                  const next = switches.map((v, i) => (i === idx ? !v : v));
                  setSwitches(next);
                  const solved = circuitSpec.gates[circuitSpec.gates.length - 1].evalFn(next);
                  if (solved) {
                    soundEngine.playMatch(3);
                    onScoreDelta(160 + level * 6);
                    onFeedback('CIRCUIT ENERGIZED!', true);
                    setTimeout(advanceOrFinish, 450);
                  }
                }}>
                <Text style={styles.switchLbl}>{label}</Text>
                <Text style={[styles.switchVal, { color: on ? COLORS.primary : COLORS.textMuted }]}>
                  {on ? '1' : '0'}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
        <View style={styles.gateList}>
          {circuitSpec.gates.map((g, idx) => {
            const ok = g.evalFn(switches);
            return (
              <View key={idx} style={[styles.gateRow, ok && styles.gateRowOk]}>
                <Text style={styles.gateLabel}>{g.label}</Text>
                <Text style={[styles.gateStatus, { color: ok ? COLORS.primary : COLORS.danger }]}>
                  {ok ? 'ACTIVE (1)' : 'LOW (0)'}
                </Text>
              </View>
            );
          })}
        </View>
        <Text style={[TYPE.micro, { color: outActive ? COLORS.primary : COLORS.textMuted }]}>
          {outActive ? 'CIRCUIT LOCKED' : 'TOGGLE SWITCHES TO SOLVE'}
        </Text>
      </View>
    );
  }

  if (gameId === 'truth_machine') {
    const allPass = truthRules.every(r => r.check(truthVals));
    return (
      <View style={styles.center}>
        <Text style={styles.prompt}>DEDUCTION {round}/{totalRounds} · SATISFY ALL CONSTRAINTS</Text>
        <View style={styles.switchRow}>
          {['P', 'Q', 'R'].map((lbl, idx) => {
            const val = truthVals[idx];
            return (
              <TouchableOpacity
                key={lbl}
                style={[styles.switchBtn, val && styles.switchOn]}
                onPress={() => {
                  soundEngine.playFlip();
                  const next = truthVals.map((v, i) => (i === idx ? !v : v));
                  setTruthVals(next);
                }}>
                <Text style={styles.switchLbl}>NODE {lbl}</Text>
                <Text style={[styles.switchVal, { color: val ? COLORS.primary : COLORS.danger }]}>
                  {val ? 'TRUE' : 'FALSE'}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
        <View style={styles.gateList}>
          {truthRules.map((rule, idx) => {
            const ok = rule.check(truthVals);
            return (
              <View key={idx} style={[styles.gateRow, ok && styles.gateRowOk]}>
                <Text style={styles.gateLabel}>{rule.label}</Text>
                <Text style={[styles.gateStatus, { color: ok ? COLORS.primary : COLORS.danger }]}>
                  {ok ? 'PASS' : 'FAIL'}
                </Text>
              </View>
            );
          })}
        </View>
        <TouchableOpacity
          style={styles.verifyBtn}
          onPress={() => {
            if (allPass) {
              soundEngine.playMatch(3);
              onScoreDelta(170);
              onFeedback('LOGIC VERIFIED', true);
              advanceOrFinish();
            } else {
              soundEngine.playMismatch();
              mistakesRef.current += 1;
              onMistake();
              onFeedback('CONSTRAINTS NOT YET SATISFIED', false);
            }
          }}>
          <Text style={styles.verifyText}>VERIFY TRUTH TABLE →</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Rule Breaker
  return (
    <View style={styles.center}>
      <Text style={styles.prompt}>ROUND {round}/{totalRounds} · TAP THE RULE VIOLATOR</Text>
      <View style={styles.choiceRow}>
        {ruleItems.map((item, idx) => (
          <TouchableOpacity
            key={idx}
            style={styles.choiceBtn}
            onPress={() => {
              if (item.isOutlier) {
                soundEngine.playMatch(round);
                onScoreDelta(125);
                onFeedback('ANOMALY ISOLATED', true);
                advanceOrFinish();
              } else {
                soundEngine.playMismatch();
                mistakesRef.current += 1;
                onMistake();
                onFeedback('THAT ITEM FOLLOWS THE RULE', false);
              }
            }}>
            <Text style={styles.choiceText}>{item.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  center: { alignItems: 'center', gap: 16, width: '100%' },
  prompt: { ...TYPE.micro, color: COLORS.pink, textAlign: 'center', fontSize: 12 },
  seqRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center' },
  numBox: {
    width: 56,
    height: 56,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surfaceSolid,
    alignItems: 'center',
    justifyContent: 'center',
  },
  numBoxTarget: { borderColor: COLORS.pink, backgroundColor: 'rgba(168, 85, 247, 0.16)' },
  numText: { ...TYPE.mono, color: COLORS.textPrimary, fontSize: 20, fontWeight: '900' },
  numTargetText: { ...TYPE.mono, color: COLORS.pink, fontSize: 22, fontWeight: '900' },
  choiceRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center' },
  choiceBtn: {
    minWidth: 74,
    height: 64,
    paddingHorizontal: 14,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.borderHighlight,
    backgroundColor: COLORS.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  choiceText: { ...TYPE.mono, color: COLORS.textPrimary, fontSize: 18, fontWeight: '900' },
  matrix3x3: { flexDirection: 'row', flexWrap: 'wrap', width: 228, gap: 9 },
  matrixCell: {
    width: 70,
    height: 70,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surfaceSolid,
    alignItems: 'center',
    justifyContent: 'center',
  },
  switchRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center' },
  switchBtn: {
    width: 78,
    paddingVertical: 12,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surfaceSolid,
    alignItems: 'center',
    gap: 4,
  },
  switchOn: { borderColor: COLORS.primary, backgroundColor: 'rgba(0, 255, 163, 0.12)' },
  switchLbl: { ...TYPE.micro, fontSize: 10, color: COLORS.textSecondary },
  switchVal: { ...TYPE.mono, fontSize: 14, fontWeight: '900' },
  gateList: { width: '100%', maxWidth: 420, gap: 8 },
  gateRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: 'COLORS.bg',
  },
  gateRowOk: { borderColor: COLORS.primary },
  gateLabel: { color: COLORS.textPrimary, fontSize: 12, fontWeight: '700', flex: 1 },
  gateStatus: { ...TYPE.mono, fontSize: 11, fontWeight: '900' },
  verifyBtn: {
    backgroundColor: COLORS.pink,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  verifyText: { color: '#FFFFFF', fontSize: 12, fontWeight: '900', letterSpacing: 1 },
});

export default LogicLabGame;
