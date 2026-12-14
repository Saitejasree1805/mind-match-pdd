import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import MonolithPanel from '../components/MonolithPanel';
import NeuralGlyph from '../components/NeuralGlyph';
import { useOdyssey } from '../context/OdysseyContext';
import { COLORS, CONTENT_MAX_WIDTH, RADIUS, TYPE } from '../theme';
import { soundEngine } from '../utils/soundEngine';

const SYMBOLS = ['🧠', '⚡', '🔮', '🧬', '👁️', '💠', '🌀', '🛡️'];

const BossArenaScreen: React.FC = () => {
  const route = useRoute<any>();
  const navigation = useNavigation<any>();
  const { completeBossBattle } = useOdyssey();

  const boss = route.params?.boss || {
    id: 'the_null',
    name: 'THE NULL',
    title: 'Corruptor of the Neural Network',
    maxHp: 900,
    accent: COLORS.primary,
  };

  const [phase, setPhase] = useState<1 | 2 | 3>(1);
  const [bossHp, setBossHp] = useState<number>(boss.maxHp);
  const [playerHp, setPlayerHp] = useState(100);
  const [sequence, setSequence] = useState<string[]>([]);
  const [playerInput, setPlayerInput] = useState<string[]>([]);
  const [showingSeq, setShowingSeq] = useState(true);
  const [status, setStatus] = useState<'intro' | 'fighting' | 'victory' | 'defeat'>('intro');
  const [rewardInfo, setRewardInfo] = useState<any>(null);
  const startTimeRef = useRef(Date.now());

  const startPhaseRound = (targetPhase: 1 | 2 | 3) => {
    const len = targetPhase === 1 ? 4 : targetPhase === 2 ? 5 : 6;
    const nextSeq = Array.from({ length: len }, () => SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)]);
    setSequence(nextSeq);
    setPlayerInput([]);
    setShowingSeq(true);
    setTimeout(() => {
      setShowingSeq(false);
    }, targetPhase === 3 ? 1800 : 2400);
  };

  const beginBattle = () => {
    soundEngine.playBossIntro();
    startTimeRef.current = Date.now();
    setBossHp(boss.maxHp);
    setPlayerHp(100);
    setPhase(1);
    setStatus('fighting');
    startPhaseRound(1);
  };

  const finishBattle = async (victory: boolean, phasesCleared: number) => {
    setStatus(victory ? 'victory' : 'defeat');
    if (victory) {
      soundEngine.playBossDefeat();
    } else {
      soundEngine.playDefeat();
    }
    const res = await completeBossBattle({
      bossId: boss.id,
      victory,
      damageDealt: boss.maxHp - bossHp,
      phasesCleared,
      timeMs: Date.now() - startTimeRef.current,
    });
    setRewardInfo(res);
  };

  const handleSymbolTap = (sym: string) => {
    if (showingSeq || status !== 'fighting') {
      return;
    }
    soundEngine.playFlip();
    const nextIdx = playerInput.length;
    const expected = sequence[nextIdx];

    if (sym === expected) {
      const updated = [...playerInput, sym];
      setPlayerInput(updated);
      if (updated.length === sequence.length) {
        const dmg = Math.ceil(boss.maxHp / 3);
        const nextHp = Math.max(0, bossHp - dmg);
        setBossHp(nextHp);
        soundEngine.playMatch(3);

        if (nextHp <= 0 || phase === 3) {
          finishBattle(true, 3);
        } else {
          const nextPhase = (phase + 1) as 1 | 2 | 3;
          setPhase(nextPhase);
          startPhaseRound(nextPhase);
        }
      }
    } else {
      soundEngine.playBossAttack();
      const nextPlayerHp = Math.max(0, playerHp - 25);
      setPlayerHp(nextPlayerHp);
      if (nextPlayerHp <= 0) {
        finishBattle(false, phase - 1);
      } else {
        startPhaseRound(phase);
      }
    }
  };

  useEffect(() => {
    if (status === 'intro') {
      soundEngine.playBossIntro();
    }
  }, [status]);

  const hpPct = Math.max(0, Math.round((bossHp / boss.maxHp) * 100));
  const bossAccent = boss.accent || COLORS.primary;

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.scroll}>
      <View style={styles.container}>
        <MonolithPanel style={styles.bossCard}>
          <View style={styles.headerRow}>
            <View style={styles.headerLeft}>
              <Text style={styles.bossTag}>GUARDIAN ENCOUNTER · PHASE 0{phase}/03</Text>
              <Text style={styles.bossName}>{boss.name}</Text>
              <Text style={styles.bossTitle}>{boss.title}</Text>
            </View>
            <View style={[styles.threatBadge, { borderColor: bossAccent }]}>
              <Text style={[styles.threatCode, { color: bossAccent }]}>
                {status === 'fighting' ? 'ACTIVE' : status.toUpperCase()}
              </Text>
            </View>
          </View>

          <View style={styles.telemetryGrid}>
            <View style={styles.hpWrap}>
              <View style={styles.hpLabelRow}>
                <Text style={styles.hpLabel}>GUARDIAN INTEGRITY</Text>
                <Text style={styles.hpValue}>{bossHp} / {boss.maxHp}</Text>
              </View>
              <View style={styles.hpTrack}>
                <View style={[styles.hpFill, { width: `${hpPct}%`, backgroundColor: bossAccent }]} />
              </View>
            </View>

            <View style={styles.hpWrap}>
              <View style={styles.hpLabelRow}>
                <Text style={styles.hpLabel}>EXPLORER SHIELD</Text>
                <Text style={[styles.hpValue, { color: playerHp <= 25 ? COLORS.danger : COLORS.success }]}>{playerHp}%</Text>
              </View>
              <View style={styles.hpTrack}>
                <View style={[styles.hpFill, { width: `${playerHp}%`, backgroundColor: playerHp <= 25 ? COLORS.danger : COLORS.success }]} />
              </View>
            </View>
          </View>
        </MonolithPanel>

        {status === 'intro' && (
          <MonolithPanel style={styles.centerCard}>
            <Text style={styles.kicker}>PROTOCOL // MULTI-PHASE NEURAL DUEL</Text>
            <Text style={styles.phaseTitle}>INITIATE COGNITIVE OVERRIDE</Text>
            <Text style={styles.desc}>
              PHASE 01: MEMORY ATTACK · PHASE 02: NEURAL DISTORTION · PHASE 03: FINAL SYNCHRONIZATION.
              Memorize the guardian's geometric sequence and strike back in exact order.
            </Text>
            <View style={styles.btnRow}>
              <TouchableOpacity style={styles.primaryBtn} onPress={beginBattle}>
                <Text style={styles.primaryBtnText}>ENGAGE {boss.name} →</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.secondaryBtn} onPress={() => navigation.goBack()}>
                <Text style={styles.secondaryBtnText}>ABORT</Text>
              </TouchableOpacity>
            </View>
          </MonolithPanel>
        )}

        {status === 'fighting' && (
          <MonolithPanel style={styles.centerCard}>
            <Text style={styles.kicker}>
              {phase === 1
                ? 'PHASE 01 // MEMORY ATTACK'
                : phase === 2
                  ? 'PHASE 02 // NEURAL DISTORTION'
                  : 'PHASE 03 // FINAL SYNCHRONIZATION'}
            </Text>
            <Text style={styles.desc}>
              {showingSeq
                ? 'OBSERVE AND ENCODE SEQUENCE…'
                : `REPRODUCE SEQUENCE [${playerInput.length}/${sequence.length}]`}
            </Text>

            <View style={[styles.seqBox, phase === 2 && !showingSeq && styles.distortionGlow]}>
              {showingSeq
                ? sequence.map((s, idx) => (
                    <View key={idx} style={styles.seqSlot}>
                      <NeuralGlyph symbol={s} size={28} color={bossAccent} />
                    </View>
                  ))
                : sequence.map((_, idx) => (
                    <View key={idx} style={[styles.seqSlot, playerInput[idx] ? styles.seqSlotFilled : null]}>
                      {playerInput[idx] ? (
                        <NeuralGlyph symbol={playerInput[idx]} size={28} color={COLORS.volt} />
                      ) : (
                        <Text style={styles.seqPlaceholder}>—</Text>
                      )}
                    </View>
                  ))}
            </View>

            <View style={styles.padGrid}>
              {SYMBOLS.map((sym, idx) => (
                <TouchableOpacity
                  key={sym}
                  disabled={showingSeq}
                  onPress={() => handleSymbolTap(sym)}
                  style={[styles.padBtn, showingSeq && styles.disabled]}>
                  <Text style={styles.padIndex}>0{idx + 1}</Text>
                  <NeuralGlyph symbol={sym} size={30} color={COLORS.textPrimary} />
                </TouchableOpacity>
              ))}
            </View>
          </MonolithPanel>
        )}

        {(status === 'victory' || status === 'defeat') && (
          <MonolithPanel style={styles.centerCard}>
            <Text style={[styles.kicker, { color: status === 'victory' ? COLORS.volt : COLORS.danger }]}>
              {status === 'victory' ? 'OVERRIDE COMPLETE' : 'SIGNAL LOST'}
            </Text>
            <Text style={styles.resultNumeral}>
              {status === 'victory' ? 'VICTORY' : 'SEVERED'}
            </Text>
            <Text style={styles.phaseTitle}>
              {status === 'victory' ? `${boss.name} Neutralized` : 'Neural Link Severed'}
            </Text>
            {rewardInfo && (
              <View style={styles.rewardBox}>
                <Text style={styles.rewardText}>
                  +{rewardInfo.xpEarned} XP · +{rewardInfo.shardsEarned} SHARDS
                  {rewardInfo.rewardTitle ? ` · TITLE: ${rewardInfo.rewardTitle}` : ''}
                </Text>
              </View>
            )}
            <View style={styles.btnRow}>
              <TouchableOpacity style={styles.primaryBtn} onPress={beginBattle}>
                <Text style={styles.primaryBtnText}>REMATCH →</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.secondaryBtn} onPress={() => navigation.goBack()}>
                <Text style={styles.secondaryBtnText}>RETURN TO BASE</Text>
              </TouchableOpacity>
            </View>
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
  bossCard: { gap: 14 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 },
  headerLeft: { flex: 1, gap: 4 },
  bossTag: { ...TYPE.micro, color: COLORS.cyan },
  bossName: { ...TYPE.heading, color: COLORS.textPrimary, fontSize: 26 },
  bossTitle: { color: COLORS.textSecondary, fontSize: 13 },
  threatBadge: {
    borderWidth: 1,
    borderRadius: RADIUS.xs,
    paddingHorizontal: 10,
    paddingVertical: 5,
    backgroundColor: COLORS.surfaceSolid,
  },
  threatCode: { ...TYPE.micro, fontWeight: '800' },
  telemetryGrid: { gap: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: COLORS.border },
  hpWrap: { gap: 5 },
  hpLabelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  hpLabel: { ...TYPE.micro, color: COLORS.textSecondary },
  hpValue: { ...TYPE.mono, color: COLORS.textPrimary, fontSize: 12, fontWeight: '800' },
  hpTrack: {
    height: 6,
    backgroundColor: COLORS.surfaceSolid,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.xs,
    overflow: 'hidden',
  },
  hpFill: { height: '100%' },
  centerCard: { alignItems: 'center', gap: 16, padding: 24 },
  kicker: { ...TYPE.micro, color: COLORS.primary },
  phaseTitle: { ...TYPE.heading, color: COLORS.textPrimary, fontSize: 18, textAlign: 'center' },
  desc: { color: COLORS.textSecondary, fontSize: 13, textAlign: 'center', lineHeight: 20, maxWidth: 520 },
  seqBox: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: COLORS.surfaceSolid,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  distortionGlow: { borderColor: COLORS.primary },
  seqSlot: {
    width: 44,
    height: 44,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.xs,
    backgroundColor: COLORS.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  seqSlotFilled: { borderColor: COLORS.volt },
  seqPlaceholder: { ...TYPE.mono, color: COLORS.textMuted, fontSize: 16 },
  padGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center', maxWidth: 340 },
  padBtn: {
    width: 74,
    height: 70,
    backgroundColor: COLORS.surfaceSolid,
    borderWidth: 1,
    borderColor: COLORS.borderHighlight,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  padIndex: {
    ...TYPE.micro,
    fontSize: 9,
    color: COLORS.textMuted,
    position: 'absolute',
    top: 4,
    left: 6,
  },
  disabled: { opacity: 0.35 },
  resultNumeral: { ...TYPE.display, fontSize: 38, color: COLORS.textPrimary, letterSpacing: 2 },
  rewardBox: {
    borderWidth: 1,
    borderColor: COLORS.volt,
    borderRadius: RADIUS.xs,
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: COLORS.surfaceSolid,
  },
  rewardText: { ...TYPE.mono, color: COLORS.volt, fontWeight: '800', fontSize: 13, textAlign: 'center' },
  btnRow: { flexDirection: 'row', gap: 10, width: '100%', maxWidth: 420 },
  primaryBtn: {
    flex: 1,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.sm,
    paddingVertical: 14,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  primaryBtnText: { ...TYPE.micro, color: '#090A0F', fontWeight: '900', fontSize: 12 },
  secondaryBtn: {
    flex: 1,
    backgroundColor: COLORS.surfaceSolid,
    borderWidth: 1,
    borderColor: COLORS.borderHighlight,
    borderRadius: RADIUS.sm,
    paddingVertical: 14,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  secondaryBtnText: { ...TYPE.micro, color: COLORS.textPrimary, fontWeight: '800', fontSize: 12 },
});

export default BossArenaScreen;
