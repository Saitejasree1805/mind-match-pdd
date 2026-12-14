import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import GlassCard from './GlassCard';
import { COLORS, RADIUS } from '../theme';
import { Difficulty } from '../hooks/useGame';

export interface FiveAxisProfile {
  spatialAccuracy: number;
  recallSpeed: number;
  retention: number;
  attentionFocus: number;
  stressResilience: number;
}

export interface CalibrationPlan {
  weakestAxis: string;
  weakestScore: number;
  title: string;
  durationSeconds: number;
  drillMode: Difficulty;
  recommendedDifficulty: Difficulty;
  instruction: string;
}

interface CognitiveProfileProps {
  profile: FiveAxisProfile;
  calibration?: CalibrationPlan | null;
  frictionMap?: Record<string, { flips: number; backtracks: number; heat: number }>;
  onStartCalibration?: (difficulty: Difficulty) => void;
}

const AXIS_META: Array<{ key: keyof FiveAxisProfile; label: string; color: string }> = [
  { key: 'spatialAccuracy', label: 'Spatial Accuracy', color: COLORS.success },
  { key: 'recallSpeed', label: 'Recall Speed', color: COLORS.cyan },
  { key: 'retention', label: 'Memory Retention', color: COLORS.primaryLight },
  { key: 'attentionFocus', label: 'Attention Focus', color: COLORS.gold },
  { key: 'stressResilience', label: 'Stress Resilience', color: COLORS.pink },
];

const CognitiveProfile: React.FC<CognitiveProfileProps> = ({
  profile,
  calibration,
  frictionMap = {},
  onStartCalibration,
}) => {
  const frictionEntries = Object.entries(frictionMap);

  const getHeatColor = (heat: number) => {
    if (heat >= 0.65) {
      return 'rgba(236, 72, 153, 0.45)';
    }
    if (heat >= 0.3) {
      return 'rgba(245, 158, 11, 0.38)';
    }
    return 'rgba(6, 182, 212, 0.22)';
  };

  return (
    <View style={styles.wrap}>
      {/* 5-Axis Profile Card */}
      <GlassCard style={styles.card}>
        <Text style={styles.cardTitle}>🧬 5-Axis Cognitive Profile</Text>
        {AXIS_META.map(axis => {
          const val = profile[axis.key] ?? 75;
          return (
            <View key={axis.key} style={styles.barRow}>
              <Text style={styles.barLabel}>{axis.label}</Text>
              <View style={styles.barTrack}>
                <View style={[styles.barFill, { width: `${val}%`, backgroundColor: axis.color }]} />
              </View>
              <Text style={styles.barVal}>{val}%</Text>
            </View>
          );
        })}
      </GlassCard>

      {/* 1-Minute Prescriptive Neural Calibration */}
      {calibration && (
        <GlassCard style={styles.calibCard}>
          <View style={styles.calibHeader}>
            <Text style={styles.calibTag}>PRESCRIPTIVE 1-MIN CALIBRATION</Text>
            <Text style={styles.calibWeak}>{calibration.weakestScore}%</Text>
          </View>
          <Text style={styles.calibTitle}>🎯 {calibration.title}</Text>
          <Text style={styles.calibDesc}>{calibration.instruction}</Text>
          {onStartCalibration && (
            <TouchableOpacity
              style={styles.calibBtn}
              onPress={() => onStartCalibration(calibration.recommendedDifficulty)}>
              <Text style={styles.calibBtnText}>⚡ Start 60s Calibration ({calibration.recommendedDifficulty.toUpperCase()})</Text>
            </TouchableOpacity>
          )}
        </GlassCard>
      )}

      {/* Board Memory Friction Heat-Map */}
      {frictionEntries.length > 0 && (
        <GlassCard style={styles.card}>
          <View style={styles.heatHeader}>
            <Text style={styles.cardTitle}>🔥 Board Memory Friction Heat-Map</Text>
            <Text style={styles.heatLegend}>Cyan = Smooth · Pink = High Friction</Text>
          </View>
          <View style={styles.heatGrid}>
            {frictionEntries.slice(0, 32).map(([idx, cell]) => (
              <View
                key={idx}
                style={[styles.heatCell, { backgroundColor: getHeatColor(cell.heat) }]}>
                <Text style={styles.heatIdx}>#{Number(idx) + 1}</Text>
                <Text style={styles.heatSub}>{cell.flips}f</Text>
              </View>
            ))}
          </View>
        </GlassCard>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: { gap: 12 },
  card: { gap: 10 },
  cardTitle: { color: COLORS.textPrimary, fontWeight: '800', fontSize: 14 },
  barRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  barLabel: { width: 112, color: COLORS.textSecondary, fontSize: 12 },
  barTrack: { flex: 1, height: 8, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 4, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 4 },
  barVal: { width: 38, color: COLORS.textPrimary, fontWeight: '700', fontSize: 12, textAlign: 'right' },
  calibCard: {
    borderLeftWidth: 4,
    borderLeftColor: COLORS.cyan,
    backgroundColor: 'rgba(6, 182, 212, 0.08)',
    gap: 8,
  },
  calibHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  calibTag: { color: COLORS.cyan, fontSize: 10, fontWeight: '900', letterSpacing: 0.8 },
  calibWeak: { color: COLORS.gold, fontSize: 12, fontWeight: '800' },
  calibTitle: { color: COLORS.textPrimary, fontSize: 15, fontWeight: '800' },
  calibDesc: { color: COLORS.textSecondary, fontSize: 12, lineHeight: 17 },
  calibBtn: {
    backgroundColor: COLORS.cyan,
    borderRadius: RADIUS.pill,
    paddingVertical: 10,
    alignItems: 'center',
    marginTop: 4,
  },
  calibBtnText: { color: '#050814', fontSize: 12, fontWeight: '900' },
  heatHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 4 },
  heatLegend: { color: COLORS.textMuted, fontSize: 10 },
  heatGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  heatCell: {
    width: 44,
    height: 40,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heatIdx: { color: COLORS.textPrimary, fontSize: 10, fontWeight: '800' },
  heatSub: { color: COLORS.textSecondary, fontSize: 9 },
});

export default CognitiveProfile;
