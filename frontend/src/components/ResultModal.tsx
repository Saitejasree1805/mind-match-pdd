import React, { useEffect, useState, useMemo, useRef } from 'react';
import { Modal, View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { API_BASE } from '../config';
import CognitiveProfile from './CognitiveProfile';
import { COLORS, GLASS_CARD, RADIUS, WEB_BLUR } from '../theme';
import { Difficulty, FlipLogEntry } from '../hooks/useGame';

interface ResultModalProps {
  visible: boolean;
  score: number;
  moves: number;
  time: number;
  elapsedMs?: number;
  difficulty: Difficulty;
  flipLog: FlipLogEntry[];
  challengeId?: string | null;
  sectorId?: string | null;
  sectorName?: string | null;
  onPlayAgain: () => void;
  onExit: () => void;
}

const ResultModal: React.FC<ResultModalProps> = ({
  visible,
  score,
  moves,
  time,
  elapsedMs = 0,
  difficulty,
  flipLog,
  challengeId = null,
  sectorId = null,
  sectorName = null,
  onPlayAgain,
  onExit,
}) => {
  const { authHeaders, addToast, refreshProfile } = useAuth();
  const [serverAnalytics, setServerAnalytics] = useState<any>(null);
  const [sectorResult, setSectorResult] = useState<{ starsEarned: number; shardsEarned: number } | null>(null);
  const [saving, setSaving] = useState(true);
  const savedRef = useRef(false);

  const fallbackProfile = useMemo(() => ({
    spatialAccuracy: Math.min(100, Math.max(30, Math.round(100 - (moves - flipLog.length / 4) * 5))),
    recallSpeed: Math.min(100, Math.max(35, Math.round(105 - time * 0.7))),
    retention: Math.min(100, Math.max(35, Math.round(100 - (moves / Math.max(1, flipLog.length / 2)) * 12))),
    attentionFocus: Math.min(100, Math.max(30, Math.round(120 - time * 0.8))),
    stressResilience: Math.min(100, Math.max(40, 88 - Math.max(0, moves - flipLog.length / 2) * 3)),
  }), [moves, time, flipLog.length]);

  useEffect(() => {
    if (!visible) {
      savedRef.current = false;
      return;
    }
    if (savedRef.current) {
      return;
    }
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
            setServerAnalytics(data.session.aiAnalytics);
          }
          data.newAchievements?.forEach((a: any) => {
            if (a) {
              addToast(`🏆 Achievement Unlocked: ${a.name}!`, 'achievement', 5000);
            }
          });
          refreshProfile();
        }
      } catch (err: any) {
        console.warn('Could not save session:', err.message);
      }

      if (sectorId) {
        try {
          const { data } = await axios.post(
            `${API_BASE}/expeditions/complete`,
            { sectorId, timeMs: elapsedMs || time * 1000 },
            authHeaders(),
          );
          if (data.success) {
            setSectorResult({ starsEarned: data.starsEarned, shardsEarned: data.shardsEarned });
            addToast(`💠 +${data.shardsEarned} Neural Shards earned!`, 'success', 4500);
          }
        } catch (err: any) {
          console.warn('Could not save sector progress:', err.message);
        }
      }

      if (challengeId) {
        try {
          const { data } = await axios.post(
            `${API_BASE}/challenges/${challengeId}/complete`,
            { timeSpent: time, moves },
            authHeaders(),
          );
          addToast(data.message, data.success ? 'success' : 'warning', 5000);
          if (data.success) {
            refreshProfile();
          }
        } catch (err: any) {
          console.warn('Could not submit challenge completion:', err.message);
        }
      }
      setSaving(false);
    };

    saveSession();
  }, [visible, difficulty, moves, time, elapsedMs, score, flipLog, challengeId, sectorId, authHeaders, addToast, refreshProfile]);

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
        <ScrollView contentContainerStyle={styles.scrollCenter} style={styles.modalScroll}>
          <View style={styles.box}>
            <Text style={styles.celebrate}>🎉</Text>
            <Text style={styles.title}>{sectorName ? `${sectorName} Cleared!` : 'Puzzle Complete!'}</Text>
            <View style={styles.modePill}>
              <Text style={styles.subtitle}>{difficulty.toUpperCase()} MATRIX</Text>
            </View>

            {sectorResult && (
              <View style={styles.sectorBanner}>
                <Text style={styles.starsText}>
                  {'⭐'.repeat(sectorResult.starsEarned)}
                  {'☆'.repeat(3 - sectorResult.starsEarned)}
                </Text>
                <Text style={styles.shardsText}>💠 +{sectorResult.shardsEarned} Neural Shards</Text>
              </View>
            )}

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

            <View style={styles.profileWrap}>
              <CognitiveProfile
                profile={serverAnalytics?.cognitiveProfile || fallbackProfile}
                calibration={serverAnalytics?.calibration || null}
                frictionMap={serverAnalytics?.frictionMap || {}}
              />
            </View>

            <View style={styles.btnRow}>
              <TouchableOpacity style={[styles.btn, styles.btnPrimary]} onPress={onPlayAgain}>
                <Text style={styles.btnText}>🔄 Play Again</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.btn, styles.btnSecondary]} onPress={onExit}>
                <Text style={styles.btnText}>🏠 Continue</Text>
              </TouchableOpacity>
            </View>
            {saving && <Text style={styles.savingText}>Syncing telemetry with Supabase…</Text>}
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(5, 8, 20, 0.82)',
    ...WEB_BLUR,
  },
  modalScroll: { flex: 1 },
  scrollCenter: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 18,
  },
  box: {
    ...GLASS_CARD,
    backgroundColor: 'rgba(15, 23, 46, 0.9)',
    width: '100%',
    maxWidth: 500,
    padding: 22,
    alignItems: 'center',
    gap: 12,
  },
  celebrate: { fontSize: 40 },
  title: { fontSize: 22, fontWeight: '900', color: COLORS.textPrimary, textAlign: 'center' },
  modePill: {
    backgroundColor: 'rgba(6, 182, 212, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(6, 182, 212, 0.35)',
    borderRadius: RADIUS.pill,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  subtitle: { fontSize: 11, fontWeight: '800', color: COLORS.cyan, letterSpacing: 1 },
  sectorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: 'rgba(245, 158, 11, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.4)',
    borderRadius: RADIUS.pill,
    paddingHorizontal: 16,
    paddingVertical: 6,
  },
  starsText: { fontSize: 16 },
  shardsText: { color: COLORS.cyan, fontWeight: '800', fontSize: 13 },
  statsRow: { flexDirection: 'row', gap: 8, width: '100%' },
  statBox: {
    flex: 1,
    backgroundColor: COLORS.glass,
    borderRadius: RADIUS.md,
    paddingVertical: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  statVal: { fontSize: 17, fontWeight: '800', color: COLORS.textPrimary },
  statLbl: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },
  profileWrap: { width: '100%' },
  btnRow: { flexDirection: 'row', gap: 10, width: '100%', marginTop: 4 },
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
  savingText: { color: COLORS.textMuted, fontSize: 11 },
});

export default ResultModal;
