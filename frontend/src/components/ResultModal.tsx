import React, { useEffect, useState, useMemo, useRef } from 'react';
import { Modal, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { API_BASE } from '../config';
import { COLORS, GLASS_CARD, RADIUS, WEB_BLUR } from '../theme';
import { Difficulty, FlipLogEntry } from '../hooks/useGame';

interface ResultModalProps {
  visible: boolean;
  score: number;
  moves: number;
  time: number;
  difficulty: Difficulty;
  flipLog: FlipLogEntry[];
  challengeId?: string | null;
  onPlayAgain: () => void;
  onExit: () => void;
}

const ResultModal: React.FC<ResultModalProps> = ({
  visible,
  score,
  moves,
  time,
  difficulty,
  flipLog,
  challengeId = null,
  onPlayAgain,
  onExit,
}) => {
  const { authHeaders, addToast, refreshProfile } = useAuth();
  const [serverAiStats, setServerAiStats] = useState<any>(null);
  const [saving, setSaving] = useState(true);
  const savedRef = useRef(false);

  const fallbackAiStats = useMemo(() => ({
    spatialAccuracy: Math.min(100, Math.max(30, Math.round(100 - (moves - flipLog.length / 4) * 5))),
    attentionFocusScore: Math.min(100, Math.max(30, Math.round(120 - time * 0.8))),
  }), [moves, time, flipLog.length]);

  const aiStats = serverAiStats || fallbackAiStats;

  useEffect(() => {
    if (!visible || savedRef.current) return;
    savedRef.current = true;

    const saveSession = async () => {
      try {
        const { data } = await axios.post(
          `${API_BASE}/game/session`,
          { difficulty, moves, timeSpent: time, score, flipLog },
          authHeaders(),
        );
        if (data.success) {
          if (data.session?.aiAnalytics) {
            setServerAiStats(data.session.aiAnalytics);
          }
          data.newAchievements?.forEach((a: any) => {
            if (a) addToast(`🏆 Achievement Unlocked: ${a.name}!`, 'achievement', 5000);
          });
          refreshProfile();
        }
      } catch (err: any) {
        console.warn('Could not save session:', err.message);
      }

      if (challengeId) {
        try {
          const { data } = await axios.post(
            `${API_BASE}/challenges/${challengeId}/complete`,
            { timeSpent: time, moves },
            authHeaders(),
          );
          addToast(data.message, data.success ? 'success' : 'warning', 5000);
          if (data.success) refreshProfile();
        } catch (err: any) {
          console.warn('Could not submit challenge completion:', err.message);
        }
      }
      setSaving(false);
    };

    saveSession();
  }, [visible, difficulty, moves, time, score, flipLog, challengeId, authHeaders, addToast, refreshProfile]);

  const getGrade = () => {
    if (score >= 1800) return { label: 'S', color: COLORS.gold };
    if (score >= 1200) return { label: 'A', color: COLORS.success };
    if (score >= 700) return { label: 'B', color: COLORS.cyan };
    if (score >= 300) return { label: 'C', color: COLORS.primaryLight };
    return { label: 'D', color: COLORS.textSecondary };
  };

  const grade = getGrade();
  const formatTime = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.box}>
          <Text style={styles.celebrate}>🎉</Text>
          <Text style={styles.title}>Puzzle Complete!</Text>
          <View style={styles.modePill}>
            <Text style={styles.subtitle}>{difficulty.toUpperCase()} MODE</Text>
          </View>

          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={styles.statVal}>{score}</Text>
              <Text style={styles.statLbl}>Score</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statVal}>{formatTime(time)}</Text>
              <Text style={styles.statLbl}>Time</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statVal}>{moves}</Text>
              <Text style={styles.statLbl}>Moves</Text>
            </View>
            <View style={[styles.statBox, { borderColor: grade.color }]}>
              <Text style={[styles.statVal, { color: grade.color }]}>{grade.label}</Text>
              <Text style={styles.statLbl}>Grade</Text>
            </View>
          </View>

          <View style={styles.aiBox}>
            <Text style={styles.aiTitle}>🧠 AI Cognitive Analysis</Text>
            <View style={styles.barRow}>
              <Text style={styles.barLabel}>Spatial Accuracy</Text>
              <View style={styles.barTrack}>
                <View style={[styles.barFill, { width: `${aiStats.spatialAccuracy}%`, backgroundColor: COLORS.success }]} />
              </View>
              <Text style={styles.barValue}>{aiStats.spatialAccuracy}%</Text>
            </View>
            <View style={styles.barRow}>
              <Text style={styles.barLabel}>Attention Focus</Text>
              <View style={styles.barTrack}>
                <View style={[styles.barFill, { width: `${aiStats.attentionFocusScore}%`, backgroundColor: COLORS.cyan }]} />
              </View>
              <Text style={styles.barValue}>{aiStats.attentionFocusScore}%</Text>
            </View>
          </View>

          <View style={styles.btnRow}>
            <TouchableOpacity style={[styles.btn, styles.btnPrimary]} onPress={onPlayAgain}>
              <Text style={styles.btnText}>🔄 Play Again</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.btn, styles.btnSecondary]} onPress={onExit}>
              <Text style={styles.btnText}>🏠 Exit</Text>
            </TouchableOpacity>
          </View>
          {saving && <Text style={styles.savingText}>Syncing with Supabase & leaderboard…</Text>}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(5, 8, 20, 0.78)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    ...WEB_BLUR,
  },
  box: {
    ...GLASS_CARD,
    backgroundColor: 'rgba(15, 23, 46, 0.85)',
    width: '100%',
    maxWidth: 460,
    padding: 24,
    alignItems: 'center',
  },
  celebrate: { fontSize: 44, marginBottom: 4 },
  title: { fontSize: 24, fontWeight: '900', color: COLORS.textPrimary },
  modePill: {
    backgroundColor: 'rgba(6, 182, 212, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(6, 182, 212, 0.35)',
    borderRadius: RADIUS.pill,
    paddingHorizontal: 12,
    paddingVertical: 4,
    marginTop: 6,
    marginBottom: 18,
  },
  subtitle: { fontSize: 11, fontWeight: '800', color: COLORS.cyan, letterSpacing: 1 },
  statsRow: { flexDirection: 'row', gap: 8, width: '100%', marginBottom: 16 },
  statBox: {
    flex: 1,
    backgroundColor: COLORS.glass,
    borderRadius: RADIUS.md,
    paddingVertical: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  statVal: { fontSize: 18, fontWeight: '800', color: COLORS.textPrimary },
  statLbl: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },
  aiBox: {
    width: '100%',
    backgroundColor: COLORS.glass,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
    padding: 16,
    marginBottom: 18,
    gap: 10,
  },
  aiTitle: { fontSize: 13, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 4 },
  barRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  barLabel: { width: 105, fontSize: 12, color: COLORS.textSecondary },
  barTrack: { flex: 1, height: 8, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 4, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 4 },
  barValue: { width: 38, fontSize: 12, fontWeight: '700', color: COLORS.textPrimary, textAlign: 'right' },
  btnRow: { flexDirection: 'row', gap: 10, width: '100%' },
  btn: { flex: 1, paddingVertical: 14, borderRadius: RADIUS.pill, alignItems: 'center' },
  btnPrimary: {
    backgroundColor: COLORS.primary,
    borderWidth: 1,
    borderColor: 'rgba(196, 181, 253, 0.4)',
  },
  btnSecondary: {
    backgroundColor: COLORS.glassStrong,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  btnText: { color: COLORS.textPrimary, fontWeight: '700', fontSize: 14 },
  savingText: { color: COLORS.textMuted, fontSize: 11, marginTop: 12 },
});

export default ResultModal;
