import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import GlassCard from './GlassCard';
import { COLORS, RADIUS } from '../theme';
import { Difficulty } from '../hooks/useGame';

export interface SectorItem {
  id: string;
  code: string;
  name: string;
  subtitle: string;
  difficulty: Difficulty;
  pairs: number;
  theme: string;
  shardReward: number;
  accent: string;
  isBoss?: boolean;
  description: string;
  starsEarned: number;
  bestTimeMs: number | null;
}

export interface RelicItem {
  id: string;
  name: string;
  icon: string;
  cost: number;
  description: string;
}

interface SectorMapProps {
  sectors: SectorItem[];
  relics: RelicItem[];
  neuralShards: number;
  unlockedRelics: string[];
  onSelectSector: (sector: SectorItem) => void;
  onUnlockRelic: (relicId: string) => void;
}

const SectorMap: React.FC<SectorMapProps> = ({
  sectors,
  relics,
  neuralShards,
  unlockedRelics,
  onSelectSector,
  onUnlockRelic,
}) => {
  const formatBest = (ms: number | null) => {
    if (!ms) {
      return 'No record';
    }
    return `${(ms / 1000).toFixed(1)}s`;
  };

  return (
    <View style={styles.wrap}>
      {/* Shards Banner */}
      <GlassCard style={styles.shardsBar}>
        <View>
          <Text style={styles.shardsTitle}>✨ Neural Expeditions</Text>
          <Text style={styles.shardsSub}>Conquer sectors to earn Stars & Neural Shards</Text>
        </View>
        <View style={styles.shardsPill}>
          <Text style={styles.shardsVal}>💠 {neuralShards}</Text>
        </View>
      </GlassCard>

      {/* 4 Sectors */}
      {sectors.map(sec => (
        <TouchableOpacity
          key={sec.id}
          activeOpacity={0.85}
          onPress={() => onSelectSector(sec)}>
          <GlassCard style={[styles.sectorCard, { borderLeftColor: sec.accent, borderLeftWidth: 4 }]}>
            <View style={styles.sectorTop}>
              <View style={[styles.codeBadge, { backgroundColor: `${sec.accent}28`, borderColor: sec.accent }]}>
                <Text style={[styles.codeText, { color: sec.accent }]}>
                  {sec.isBoss ? 'BOSS' : `SEC ${sec.code}`}
                </Text>
              </View>
              <View style={styles.flex1}>
                <Text style={styles.sectorName}>{sec.name}</Text>
                <Text style={styles.sectorSub}>{sec.subtitle} · {sec.pairs * 2} cards</Text>
              </View>
              <Text style={styles.stars}>
                {'⭐'.repeat(sec.starsEarned)}
                {'☆'.repeat(3 - sec.starsEarned)}
              </Text>
            </View>
            <Text style={styles.sectorDesc}>{sec.description}</Text>
            <View style={styles.sectorFooter}>
              <Text style={styles.meta}>⏱️ Best: {formatBest(sec.bestTimeMs)}</Text>
              <Text style={styles.meta}>💠 +{sec.shardReward} Shards</Text>
              <View style={[styles.launchPill, { backgroundColor: sec.accent }]}>
                <Text style={styles.launchText}>Deploy ▶</Text>
              </View>
            </View>
          </GlassCard>
        </TouchableOpacity>
      ))}

      {/* Neural Relics Armory */}
      <Text style={styles.armoryTitle}>🔮 Neural Relics Armory</Text>
      <View style={styles.relicGrid}>
        {relics.map(rel => {
          const owned = unlockedRelics.includes(rel.id);
          const canAfford = neuralShards >= rel.cost;
          return (
            <GlassCard key={rel.id} style={styles.relicCard}>
              <Text style={styles.relicIcon}>{rel.icon}</Text>
              <Text style={styles.relicName}>{rel.name}</Text>
              <Text style={styles.relicDesc}>{rel.description}</Text>
              {owned ? (
                <View style={styles.ownedBadge}>
                  <Text style={styles.ownedText}>✓ UNLOCKED</Text>
                </View>
              ) : (
                <TouchableOpacity
                  disabled={!canAfford}
                  onPress={() => onUnlockRelic(rel.id)}
                  style={[styles.unlockBtn, !canAfford && styles.disabled]}>
                  <Text style={styles.unlockText}>Unlock · 💠 {rel.cost}</Text>
                </TouchableOpacity>
              )}
            </GlassCard>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: { gap: 12 },
  flex1: { flex: 1 },
  shardsBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  shardsTitle: { color: COLORS.textPrimary, fontSize: 16, fontWeight: '800' },
  shardsSub: { color: COLORS.textSecondary, fontSize: 12, marginTop: 2 },
  shardsPill: {
    backgroundColor: 'rgba(6, 182, 212, 0.18)',
    borderWidth: 1,
    borderColor: 'rgba(6, 182, 212, 0.5)',
    borderRadius: RADIUS.pill,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  shardsVal: { color: COLORS.cyan, fontWeight: '900', fontSize: 14 },
  sectorCard: { gap: 10 },
  sectorTop: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  codeBadge: {
    borderWidth: 1,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  codeText: { fontSize: 10, fontWeight: '900', letterSpacing: 0.6 },
  sectorName: { color: COLORS.textPrimary, fontSize: 16, fontWeight: '800' },
  sectorSub: { color: COLORS.textSecondary, fontSize: 12 },
  stars: { fontSize: 14, color: COLORS.gold },
  sectorDesc: { color: COLORS.textSecondary, fontSize: 12, lineHeight: 17 },
  sectorFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 2 },
  meta: { color: COLORS.textMuted, fontSize: 11, fontWeight: '600' },
  launchPill: {
    borderRadius: RADIUS.pill,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  launchText: { color: '#fff', fontSize: 12, fontWeight: '800' },
  armoryTitle: { color: COLORS.textPrimary, fontSize: 16, fontWeight: '800', marginTop: 6 },
  relicGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  relicCard: { flexBasis: '47%', flexGrow: 1, minWidth: 150, alignItems: 'center', gap: 6 },
  relicIcon: { fontSize: 28 },
  relicName: { color: COLORS.textPrimary, fontWeight: '800', fontSize: 14 },
  relicDesc: { color: COLORS.textSecondary, fontSize: 11, textAlign: 'center', lineHeight: 15 },
  ownedBadge: {
    backgroundColor: 'rgba(16, 185, 129, 0.16)',
    borderWidth: 1,
    borderColor: COLORS.success,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 12,
    paddingVertical: 5,
    marginTop: 4,
  },
  ownedText: { color: COLORS.success, fontSize: 11, fontWeight: '800' },
  unlockBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 14,
    paddingVertical: 7,
    marginTop: 4,
  },
  unlockText: { color: COLORS.textPrimary, fontSize: 12, fontWeight: '800' },
  disabled: { opacity: 0.45 },
});

export default SectorMap;
