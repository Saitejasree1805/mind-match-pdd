import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import GlassCard from '../components/GlassCard';
import { useOdyssey } from '../context/OdysseyContext';
import { COLORS, CONTENT_MAX_WIDTH, RADIUS } from '../theme';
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
    accent: '#C026FF',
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

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.scroll}>
      <View style={styles.container}>
        <GlassCard style={[styles.bossCard, { borderColor: boss.accent }]}>
          <Text style={styles.bossTag}>GUARDIAN ENCOUNTER · PHASE {phase}/3</Text>
          <Text style={styles.bossName}>{boss.name}</Text>
          <Text style={styles.bossTitle}>{boss.title}</Text>

          <View style={styles.hpWrap}>
            <Text style={styles.hpLabel}>Boss Integrity: {bossHp} / {boss.maxHp}</Text>
            <View style={styles.hpTrack}>
              <View style={[styles.hpFill, { width: `${hpPct}%`, backgroundColor: boss.accent }]} />
            </View>
          </View>

          <View style={styles.hpWrap}>
            <Text style={styles.hpLabel}>Explorer Shield: {playerHp}%</Text>
            <View style={styles.hpTrack}>
              <View style={[styles.hpFill, { width: `${playerHp}%`, backgroundColor: COLORS.success }]} />
            </View>
          </View>
        </GlassCard>

        {status === 'intro' && (
          <GlassCard style={styles.centerCard}>
            <Text style={styles.phaseTitle}>Multi-Phase Neural Duel</Text>
            <Text style={styles.desc}>
              Phase 1: Memory Attack · Phase 2: Neural Distortion · Phase 3: Final Synchronization.
              Memorize the guardian's sequence and strike back in exact order.
            </Text>
            <TouchableOpacity style={styles.primaryBtn} onPress={beginBattle}>
              <Text style={styles.btnText}>⚔️ Engage {boss.name}</Text>
            </TouchableOpacity>
          </GlassCard>
        )}

        {status === 'fighting' && (
          <GlassCard style={styles.centerCard}>
            <Text style={styles.phaseTitle}>
              {phase === 1 ? 'PHASE 1 · MEMORY ATTACK' : phase === 2 ? 'PHASE 2 · NEURAL DISTORTION' : 'PHASE 3 · FINAL SYNCHRONIZATION'}
            </Text>
            <Text style={styles.desc}>
              {showingSeq ? 'Memorize this neural sequence…' : `Reproduce sequence (${playerInput.length}/${sequence.length})`}
            </Text>

            <View style={[styles.seqBox, phase === 2 && !showingSeq && styles.distortionGlow]}>
              {showingSeq ? (
                sequence.map((s, idx) => (
                  <Text key={idx} style={styles.seqSymbol}>{s}</Text>
                ))
              ) : (
                sequence.map((_, idx) => (
                  <Text key={idx} style={styles.seqSymbol}>
                    {playerInput[idx] || '▫️'}
                  </Text>
                ))
              )}
            </View>

            <View style={styles.padGrid}>
              {SYMBOLS.map(sym => (
                <TouchableOpacity
                  key={sym}
                  disabled={showingSeq}
                  onPress={() => handleSymbolTap(sym)}
                  style={[styles.padBtn, showingSeq && styles.disabled]}>
                  <Text style={styles.padEmoji}>{sym}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </GlassCard>
        )}

        {(status === 'victory' || status === 'defeat') && (
          <GlassCard style={styles.centerCard}>
            <Text style={styles.resultEmoji}>{status === 'victory' ? '👑' : '💥'}</Text>
            <Text style={styles.phaseTitle}>
              {status === 'victory' ? `${boss.name} Defeated!` : 'Neural Link Severed'}
            </Text>
            {rewardInfo && (
              <Text style={styles.rewardText}>
                +{rewardInfo.xpEarned} XP · 💠 +{rewardInfo.shardsEarned} Shards
                {rewardInfo.rewardTitle ? ` · 🎖️ Title: ${rewardInfo.rewardTitle}` : ''}
              </Text>
            )}
            <View style={styles.btnRow}>
              <TouchableOpacity style={styles.primaryBtn} onPress={beginBattle}>
                <Text style={styles.btnText}>🔄 Rematch</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.secondaryBtn} onPress={() => navigation.goBack()}>
                <Text style={styles.btnText}>🏠 Return</Text>
              </TouchableOpacity>
            </View>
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
  bossCard: { gap: 10 },
  bossTag: { color: COLORS.cyan, fontSize: 11, fontWeight: '900', letterSpacing: 1 },
  bossName: { color: COLORS.textPrimary, fontSize: 24, fontWeight: '900' },
  bossTitle: { color: COLORS.textSecondary, fontSize: 13 },
  hpWrap: { gap: 4 },
  hpLabel: { color: COLORS.textSecondary, fontSize: 12, fontWeight: '700' },
  hpTrack: { height: 10, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 5, overflow: 'hidden' },
  hpFill: { height: '100%', borderRadius: 5 },
  centerCard: { alignItems: 'center', gap: 14, padding: 22 },
  phaseTitle: { color: COLORS.textPrimary, fontSize: 17, fontWeight: '900', textAlign: 'center' },
  desc: { color: COLORS.textSecondary, fontSize: 13, textAlign: 'center', lineHeight: 19 },
  seqBox: {
    flexDirection: 'row',
    gap: 10,
    backgroundColor: 'rgba(5, 7, 17, 0.7)',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
    paddingHorizontal: 18,
    paddingVertical: 14,
  },
  distortionGlow: { borderColor: COLORS.pink },
  seqSymbol: { fontSize: 26 },
  padGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center', maxWidth: 320 },
  padBtn: {
    width: 66,
    height: 62,
    backgroundColor: COLORS.glassStrong,
    borderWidth: 1,
    borderColor: COLORS.borderHighlight,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  padEmoji: { fontSize: 26 },
  disabled: { opacity: 0.4 },
  resultEmoji: { fontSize: 48 },
  rewardText: { color: COLORS.cyan, fontWeight: '800', fontSize: 14, textAlign: 'center' },
  btnRow: { flexDirection: 'row', gap: 10, width: '100%' },
  primaryBtn: {
    flex: 1,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.pill,
    paddingVertical: 14,
    paddingHorizontal: 22,
    alignItems: 'center',
  },
  secondaryBtn: {
    flex: 1,
    backgroundColor: COLORS.glassStrong,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.pill,
    paddingVertical: 14,
    alignItems: 'center',
  },
  btnText: { color: COLORS.textPrimary, fontWeight: '800', fontSize: 14 },
});

export default BossArenaScreen;
