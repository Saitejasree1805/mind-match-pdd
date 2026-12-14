import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { COLORS, RADIUS, TYPE } from '../../theme';
import { soundEngine } from '../../utils/soundEngine';
import { LabPlayProps } from '../memory/MemoryLabGame';

const SOLVABLE_24_SETS = [
  { nums: [4, 6, 2, 1], hint: '(4 × 6) × (2 - 1) = 24' },
  { nums: [2, 3, 4, 8], hint: '(8 ÷ 2) × (4 + 2)... or (4 × 8) - (2 × 4)... try (8 - 2) × 4' },
  { nums: [6, 6, 6, 6], hint: '6 + 6 + 6 + 6 = 24' },
  { nums: [1, 3, 4, 6], hint: '6 ÷ (1 - 3 ÷ 4) = 24, or try 3 × 8!' },
  { nums: [3, 5, 7, 1], hint: '(7 - 1) × (5 - 1)... try (5 + 7) × (3 - 1) = 24' },
  { nums: [2, 4, 6, 8], hint: '(6 ÷ 2) × 8 = 24 (using 3 numbers) or (8 - 4) × 6 = 24' },
];

const NumberLabGame: React.FC<LabPlayProps> = ({
  gameId,
  level,
  hintSignal,
  onScoreDelta,
  onMistake,
  onHintText,
  onFeedback,
  onComplete,
}) => {
  const mistakesRef = useRef(0);
  const [round, setRound] = useState(1);

  // Number Reactor & Target 24
  const [targetNum, setTargetNum] = useState(24);
  const [pool, setPool] = useState<Array<{ id: number; val: number }>>([]);
  const [initialPool, setInitialPool] = useState<number[]>([]);
  const [pickA, setPickA] = useState<number | null>(null);
  const [op, setOp] = useState<'+' | '-' | '×' | '÷' | null>(null);
  const [reactorHint, setReactorHint] = useState('');

  // Equation Hacker & Number Sequence & Calculation Rush
  const [promptExpr, setPromptExpr] = useState('');
  const [expectedAns, setExpectedAns] = useState('');
  const [choices, setChoices] = useState<string[]>([]);
  const [mathHint, setMathHint] = useState('');

  const setupGame = (r: number) => {
    if (gameId === 'target_24') {
      const set = SOLVABLE_24_SETS[(level + r) % SOLVABLE_24_SETS.length];
      setTargetNum(24);
      setInitialPool(set.nums);
      setPool(set.nums.map((v, i) => ({ id: i, val: v })));
      setPickA(null);
      setOp(null);
      setReactorHint(set.hint);
    } else if (gameId === 'number_reactor') {
      const a = 3 + ((level + r) % 7);
      const b = 2 + ((level * 2 + r) % 6);
      const c = 4 + (level % 5);
      const t = a * b + c;
      const nums = [a, b, c, 2 + (r % 3)].sort(() => Math.random() - 0.5);
      setTargetNum(t);
      setInitialPool(nums);
      setPool(nums.map((v, i) => ({ id: i, val: v })));
      setPickA(null);
      setOp(null);
      setReactorHint(`Try (${a} × ${b}) + ${c} = ${t}`);
    } else if (gameId === 'equation_hacker') {
      const a = 4 + ((level + r) % 9);
      const b = 2 + ((level + r * 2) % 8);
      const c = 3 + (level % 5);
      const rhs = a * b + c;
      setPromptExpr(`${a} × [ ? ] + ${c} = ${rhs}`);
      setExpectedAns(String(b));
      setChoices([b, b + 1, b - 1, b + 2].map(String).sort(() => Math.random() - 0.5));
      setMathHint(`Subtract ${c} from ${rhs}, then divide by ${a}.`);
    } else if (gameId === 'number_sequence') {
      const a = 2 + (level % 5);
      const d = 2 + ((level + r) % 4);
      // Second-order difference: +d, +2d, +3d, +4d
      const t1 = a;
      const t2 = t1 + d;
      const t3 = t2 + 2 * d;
      const t4 = t3 + 3 * d;
      const ans = t4 + 4 * d;
      setPromptExpr(`${t1},  ${t2},  ${t3},  ${t4},  [ ? ]`);
      setExpectedAns(String(ans));
      setChoices([ans, ans + d, ans - d, ans + 2].map(String).sort(() => Math.random() - 0.5));
      setMathHint(`Differences grow by +${d} each step (+${d}, +${2 * d}, +${3 * d}, +${4 * d}).`);
    } else if (gameId === 'calculation_rush') {
      const x = 6 + ((level * 2 + r * 3) % 18);
      const y = 3 + ((level + r * 5) % 12);
      const isMult = r % 2 === 0;
      const ans = isMult ? x * (y % 9 + 2) : x + y * 2;
      const expr = isMult ? `${x} × ${y % 9 + 2}` : `${x} + ${y * 2}`;
      setPromptExpr(`${expr} = ?`);
      setExpectedAns(String(ans));
      setChoices([ans, ans + 4, ans - 2, ans + 10].map(String).sort(() => Math.random() - 0.5));
      setMathHint(`Compute ${expr} carefully.`);
    }
  };

  useEffect(() => {
    mistakesRef.current = 0;
    setRound(1);
    setupGame(1);
  }, [gameId, level]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (hintSignal === 0) return;
    if (gameId === 'number_reactor' || gameId === 'target_24') {
      onHintText(reactorHint);
    } else {
      onHintText(mathHint);
    }
  }, [hintSignal]); // eslint-disable-line react-hooks/exhaustive-deps

  const finish = (steps: number) => {
    const acc = Math.max(45, Math.round((steps / (steps + mistakesRef.current)) * 100));
    onComplete(acc);
  };

  if (gameId === 'number_reactor' || gameId === 'target_24') {
    const fuseNumbers = (secondId: number) => {
      if (pickA === null || op === null || pickA === secondId) return;
      const itemA = pool.find(p => p.id === pickA);
      const itemB = pool.find(p => p.id === secondId);
      if (!itemA || !itemB) return;

      let res: number | null = null;
      if (op === '+') res = itemA.val + itemB.val;
      if (op === '-') res = itemA.val - itemB.val;
      if (op === '×') res = itemA.val * itemB.val;
      if (op === '÷' && itemB.val !== 0 && itemA.val % itemB.val === 0) {
        res = itemA.val / itemB.val;
      }

      if (res === null) {
        soundEngine.playMismatch();
        onFeedback('INVALID DIVISION — MUST BE EXACT INTEGER', false);
        setPickA(null);
        setOp(null);
        return;
      }

      soundEngine.playFlip();
      const nextId = Math.max(...pool.map(p => p.id)) + 1;
      const nextPool = pool.filter(p => p.id !== pickA && p.id !== secondId).concat({ id: nextId, val: res });
      setPool(nextPool);
      setPickA(null);
      setOp(null);

      if (res === targetNum && (gameId === 'number_reactor' || nextPool.length === 1)) {
        soundEngine.playMatch(3);
        onScoreDelta(220 + level * 8);
        onFeedback(`TARGET ${targetNum} SYNTHESIZED!`, true);
        setTimeout(() => finish(3), 400);
      }
    };

    return (
      <View style={styles.center}>
        <Text style={styles.prompt}>
          {gameId === 'target_24'
            ? 'USE ALL 4 NUMBERS TO SYNTHESIZE EXACTLY 24'
            : `COMBINE NUMBERS TO HIT REACTOR TARGET: ${targetNum}`}
        </Text>
        <View style={styles.targetBox}>
          <Text style={styles.targetLabel}>TARGET</Text>
          <Text style={styles.targetVal}>{targetNum}</Text>
        </View>

        <View style={styles.poolRow}>
          {pool.map(item => {
            const selected = pickA === item.id;
            return (
              <TouchableOpacity
                key={item.id}
                style={[styles.numTile, selected && styles.numTileActive]}
                onPress={() => {
                  soundEngine.playButton();
                  if (pickA === null) {
                    setPickA(item.id);
                  } else if (op !== null && pickA !== item.id) {
                    fuseNumbers(item.id);
                  } else {
                    setPickA(item.id);
                  }
                }}>
                <Text style={styles.numTileText}>{item.val}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.opRow}>
          {(['+', '-', '×', '÷'] as const).map(symbol => (
            <TouchableOpacity
              key={symbol}
              disabled={pickA === null}
              style={[styles.opBtn, op === symbol && styles.opBtnActive, pickA === null && styles.disabled]}
              onPress={() => {
                soundEngine.playButton();
                setOp(symbol);
              }}>
              <Text style={styles.opText}>{symbol}</Text>
            </TouchableOpacity>
          ))}
          <TouchableOpacity
            style={styles.resetBtn}
            onPress={() => {
              soundEngine.playFlip();
              setPool(initialPool.map((v, i) => ({ id: i, val: v })));
              setPickA(null);
              setOp(null);
            }}>
            <Text style={styles.resetText}>RESET</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const totalRounds = gameId === 'calculation_rush' ? 5 : 3;
  return (
    <View style={styles.center}>
      <Text style={styles.prompt}>
        ROUND {round}/{totalRounds} · SOLVE EXPRESSION
      </Text>
      <View style={styles.exprCard}>
        <Text style={styles.exprText}>{promptExpr}</Text>
      </View>
      <View style={styles.poolRow}>
        {choices.map((ch, idx) => (
          <TouchableOpacity
            key={idx}
            style={styles.choiceBtn}
            onPress={() => {
              if (ch === expectedAns) {
                soundEngine.playMatch(round);
                onScoreDelta(110 + level * 5);
                onFeedback('CALCULATION VERIFIED', true);
                if (round >= totalRounds) {
                  finish(totalRounds);
                } else {
                  const nr = round + 1;
                  setRound(nr);
                  setupGame(nr);
                }
              } else {
                soundEngine.playMismatch();
                mistakesRef.current += 1;
                onMistake();
                onFeedback('INCORRECT VALUE', false);
              }
            }}>
            <Text style={styles.numTileText}>{ch}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  center: { alignItems: 'center', gap: 16, width: '100%' },
  prompt: { ...TYPE.micro, color: COLORS.volt, textAlign: 'center', fontSize: 12 },
  targetBox: {
    borderWidth: 2,
    borderColor: COLORS.volt,
    backgroundColor: 'rgba(255, 184, 0, 0.1)',
    borderRadius: RADIUS.lg,
    paddingHorizontal: 28,
    paddingVertical: 12,
    alignItems: 'center',
  },
  targetLabel: { ...TYPE.micro, fontSize: 9, color: COLORS.volt },
  targetVal: { ...TYPE.display, fontSize: 40, color: COLORS.textPrimary },
  poolRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center' },
  numTile: {
    minWidth: 66,
    height: 66,
    paddingHorizontal: 14,
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    borderColor: COLORS.borderHighlight,
    backgroundColor: COLORS.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  numTileActive: { borderColor: COLORS.volt, backgroundColor: 'rgba(255, 184, 0, 0.2)' },
  numTileText: { ...TYPE.mono, color: COLORS.textPrimary, fontSize: 22, fontWeight: '900' },
  opRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' },
  opBtn: {
    width: 52,
    height: 48,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surfaceSolid,
    alignItems: 'center',
    justifyContent: 'center',
  },
  opBtnActive: { borderColor: COLORS.primary, backgroundColor: 'rgba(0, 255, 163, 0.18)' },
  opText: { ...TYPE.mono, fontSize: 20, fontWeight: '900', color: COLORS.textPrimary },
  disabled: { opacity: 0.35 },
  resetBtn: {
    paddingHorizontal: 14,
    height: 48,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.danger,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resetText: { ...TYPE.micro, fontSize: 10, color: COLORS.danger },
  exprCard: {
    width: '100%',
    maxWidth: 420,
    padding: 20,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: 'COLORS.bg',
    alignItems: 'center',
  },
  exprText: { ...TYPE.mono, color: COLORS.textPrimary, fontSize: 22, fontWeight: '900', textAlign: 'center' },
  choiceBtn: {
    minWidth: 76,
    height: 64,
    paddingHorizontal: 16,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.borderHighlight,
    backgroundColor: COLORS.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default NumberLabGame;
