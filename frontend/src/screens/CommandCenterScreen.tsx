import React, { useState, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Platform, useWindowDimensions, Animated } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { useOdyssey } from '../context/OdysseyContext';
import StoryCinematicModal from '../components/StoryCinematicModal';
import MonolithPanel from '../components/MonolithPanel';
import NeuralGlyph from '../components/NeuralGlyph';
import { COLORS, CONTENT_MAX_WIDTH, RADIUS, TYPE } from '../theme';
import { soundEngine } from '../utils/soundEngine';

const ATLAS_NODES = [
  { code: '01', id: 'neon_cortex', name: 'Neon Cortex', meta: '4 Pairs · Easy · Memory & Logic', sym: '🧠', accent: '#0EA5E9' },
  { code: '02', id: 'astral_drift', name: 'Astral Drift', meta: '8 Pairs · Medium · Spatial Lab', sym: '🌀', accent: '#8B5CF6' },
  { code: '03', id: 'quantum_sanctum', name: 'Quantum Sanctum', meta: '12 Pairs · Hard · Number & Circuits', sym: '💎', accent: '#F59E0B' },
  { code: '04', id: 'the_singularity', name: 'The Singularity', meta: '16 Pairs · Boss · Strategy Gauntlet', sym: '⚡', accent: '#F43F5E' },
];

const CommandCenterScreen: React.FC = () => {
  const { user } = useAuth();
  const { odysseyState, neuralShards, catalogs, worldEvents, brainLab, advanceStory, claimMission, claimSeasonReward } = useOdyssey();
  const navigation = useNavigation<any>();
  const { width } = useWindowDimensions();
  const isWide = Platform.OS === 'web' && width >= 840;
  const [storyOpen, setStoryOpen] = useState(false);
  const [selectedAtlasIdx, setSelectedAtlasIdx] = useState(0);
  const corePulse = useRef(new Animated.Value(1)).current;

  const selectWorld = (idx: number) => {
    setSelectedAtlasIdx(idx);
    soundEngine.playButton();
    corePulse.setValue(0.95);
    Animated.spring(corePulse, { toValue: 1, friction: 5, tension: 140, useNativeDriver: true }).start();
  };

  const selectedNode = ATLAS_NODES[selectedAtlasIdx] || ATLAS_NODES[0];
  const level = odysseyState?.level || 1;
  const xp = odysseyState?.xp || 0;
  const xpInLevel = xp % 250;
  const xpPct = Math.round((xpInLevel / 250) * 100);
  const seasonXp = odysseyState?.season_xp || 0;
  const seasonLevel = odysseyState?.season_level || 1;
  const activeTitle = odysseyState?.active_title || 'Neural Initiate';
  const rankedTier = odysseyState?.ranked_tier || 'Bronze';

  const chapters = catalogs?.storyChapters || [];
  const currentChapterIdx = odysseyState?.story_chapter || 0;
  const activeChapter = chapters[currentChapterIdx] || chapters[0] || null;
  const showIntroAuto = Boolean(odysseyState && !odysseyState.intro_seen && activeChapter);

  const missions = catalogs?.missions || [];
  const missionsProgress = odysseyState?.missions_progress || {};
  const claimedMissions = odysseyState?.claimed_missions || [];
  const seasonRewards = catalogs?.seasonRewards || [];
  const claimedSeason = odysseyState?.claimed_season_rewards || [];
  const bosses = catalogs?.bosses || [];
  const activeEvent = worldEvents?.[0] || null;
  const dailyChallenges = brainLab?.dailyChallenges || [];
  const dailyCompleted = brainLab?.dailyCompleted || [];

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.scroll}>
      <View style={styles.container}>
        {/* Welcome & Player Stats Header */}
        <View style={styles.topBanner}>
          <View style={styles.identityCol}>
            <View style={styles.badgePill}>
              <View style={styles.liveDot} />
              <Text style={styles.badgeText}>{activeTitle} · {rankedTier} League</Text>
            </View>
            <Text style={styles.heroTitle}>Welcome back, {user?.username || 'Explorer'}</Text>
            <Text style={styles.heroSub}>Train across 35 interactive brain games, 4 adventure worlds, and live 1v1 duels.</Text>
          </View>

          <View style={styles.statPills}>
            <View style={styles.statChip}>
              <Text style={styles.statChipLabel}>LEVEL</Text>
              <Text style={styles.statChipVal}>{level}</Text>
            </View>
            <View style={styles.statChip}>
              <Text style={styles.statChipLabel}>SHARDS</Text>
              <Text style={[styles.statChipVal, { color: COLORS.volt }]}>{neuralShards}</Text>
            </View>
            <View style={styles.xpChip}>
              <View style={styles.xpHeader}>
                <Text style={styles.statChipLabel}>XP</Text>
                <Text style={styles.xpMono}>{xpInLevel}/250</Text>
              </View>
              <View style={styles.xpTrack}>
                <View style={[styles.xpFill, { width: `${xpPct}%` }]} />
              </View>
            </View>
          </View>
        </View>

        {/* Primary Split: Interactive World Explorer + Daily Workout & Bosses */}
        <View style={[styles.splitHero, isWide && styles.splitHeroWide]}>
          <MonolithPanel style={[styles.worldCard, isWide && styles.heroLeftWide]} accentColor={selectedNode.accent}>
            <View style={styles.cardHeader}>
              <View>
                <Text style={[TYPE.micro, { color: selectedNode.accent }]}>ADVENTURE WORLDS</Text>
                <Text style={styles.cardHeading}>Choose Your Training Sector</Text>
              </View>
              <TouchableOpacity
                style={styles.storyBtn}
                onPress={() => {
                  soundEngine.playButton();
                  setStoryOpen(true);
                }}>
                <Text style={styles.storyBtnText}>Story</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.worldGrid}>
              {ATLAS_NODES.map((node, idx) => {
                const active = idx === selectedAtlasIdx;
                return (
                  <TouchableOpacity
                    key={node.code}
                    activeOpacity={0.85}
                    onPress={() => selectWorld(idx)}
                    style={[
                      styles.worldTile,
                      active && { borderColor: node.accent, backgroundColor: '#F8FAFC' },
                    ]}>
                    <View style={[styles.worldIconBox, { backgroundColor: `${node.accent}18` }]}>
                      <NeuralGlyph symbol={node.sym} size={22} color={node.accent} />
                    </View>
                    <View style={styles.flex1}>
                      <Text style={[styles.worldCode, { color: node.accent }]}>SECTOR {node.code}</Text>
                      <Text style={styles.worldName}>{node.name}</Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Animated.View style={[styles.launchBox, { transform: [{ scale: corePulse }] }]}>
              <View style={styles.flex1}>
                <Text style={[styles.previewTitle, { color: selectedNode.accent }]}>{selectedNode.name}</Text>
                <Text style={styles.previewMeta}>{selectedNode.meta}</Text>
              </View>
              <TouchableOpacity
                style={[styles.primaryCta, { backgroundColor: selectedNode.accent }]}
                onPress={() => {
                  soundEngine.playButton();
                  navigation.navigate('Expedition');
                }}>
                <Text style={styles.primaryCtaText}>Play Sector →</Text>
              </TouchableOpacity>
            </Animated.View>

            <View style={styles.quickRow}>
              <TouchableOpacity
                style={styles.indigoCta}
                onPress={() => {
                  soundEngine.playButton();
                  navigation.navigate('MiniGames');
                }}>
                <Text style={styles.indigoCtaText}>Open 35 Brain Games</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.outlineCta}
                onPress={() => {
                  soundEngine.playButton();
                  navigation.navigate('CyberArena');
                }}>
                <Text style={styles.outlineCtaText}>1v1 Cyber Arena</Text>
              </TouchableOpacity>
            </View>
          </MonolithPanel>

          <View style={[styles.heroRight, isWide && styles.heroRightWide]}>
            {activeEvent && (
              <MonolithPanel accentColor={COLORS.volt} style={styles.eventCard}>
                <Text style={[TYPE.micro, { color: COLORS.volt }]}>
                  LIVE EVENT · {activeEvent.reward_multiplier}X REWARDS
                </Text>
                <Text style={styles.eventTitle}>{activeEvent.title}</Text>
                <Text style={styles.eventDesc}>{activeEvent.description}</Text>
              </MonolithPanel>
            )}

            <MonolithPanel accentColor={COLORS.danger} style={styles.bossPanel}>
              <View style={styles.blockHeader}>
                <Text style={[TYPE.micro, { color: COLORS.danger }]}>5-PHASE THINKING BOSSES</Text>
                <Text style={styles.blockCount}>4 Guardians</Text>
              </View>
              <View style={styles.bossList}>
                {bosses.map((b: any, i: number) => (
                  <TouchableOpacity
                    key={b.id}
                    activeOpacity={0.85}
                    onPress={() => {
                      soundEngine.playButton();
                      navigation.navigate('BossArena', { boss: b });
                    }}
                    style={styles.bossRow}>
                    <View style={styles.bossNumBadge}>
                      <Text style={styles.bossNumText}>{i + 1}</Text>
                    </View>
                    <View style={styles.flex1}>
                      <Text style={styles.bossName}>{b.name}</Text>
                      <Text style={styles.bossSub}>{b.title} · {b.maxHp} HP</Text>
                    </View>
                    <Text style={styles.fightTag}>Battle →</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </MonolithPanel>
          </View>
        </View>

        {/* Daily Brain Challenges Strip */}
        {dailyChallenges.length > 0 && (
          <MonolithPanel accentColor={COLORS.success} style={styles.dailyPanel}>
            <View style={styles.blockHeader}>
              <Text style={[TYPE.micro, { color: COLORS.success }]}>TODAY'S BRAIN WORKOUT</Text>
              <Text style={styles.blockCount}>{dailyCompleted.length}/{dailyChallenges.length} Done</Text>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.dailyScroll}>
              {dailyChallenges.map((dc: any) => {
                const done = dailyCompleted.includes(dc.dailyId);
                return (
                  <TouchableOpacity
                    key={dc.dailyId}
                    onPress={() => navigation.navigate('MiniGames', { gameId: dc.gameId, level: dc.targetLevel, dailyId: dc.dailyId })}
                    style={[styles.dailyItem, done && styles.dailyItemDone]}>
                    <Text style={styles.dailyCat}>{dc.category.toUpperCase()} · LVL {dc.targetLevel}</Text>
                    <Text style={styles.dailyName}>{dc.name}</Text>
                    <Text style={styles.dailyBonus}>{done ? '✓ Completed' : `+${dc.bonusXp} XP · +${dc.bonusShards} Shards`}</Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </MonolithPanel>
        )}

        {/* Missions & Season Pass */}
        <View style={[styles.lowerGrid, isWide && styles.lowerGridWide]}>
          <MonolithPanel style={styles.lowerCol} accentColor={COLORS.cyan}>
            <View style={styles.blockHeader}>
              <Text style={[TYPE.micro, { color: COLORS.cyan }]}>DAILY & WEEKLY MISSIONS</Text>
              <Text style={styles.blockCount}>{missions.length} Active</Text>
            </View>
            {missions.map((m: any) => {
              const prog = Math.min(m.target, missionsProgress[m.metric] || 0);
              const pct = Math.min(100, Math.round((prog / Math.max(1, m.target)) * 100));
              const done = prog >= m.target;
              const claimed = claimedMissions.includes(m.id);
              return (
                <View key={m.id} style={styles.missionRow}>
                  <View style={styles.missionTop}>
                    <View style={styles.flex1}>
                      <Text style={styles.missionTitle}>{m.title}</Text>
                      <Text style={styles.missionMeta}>+{m.xpReward} XP · +{m.shardReward} Shards</Text>
                    </View>
                    {claimed ? (
                      <Text style={styles.claimedTag}>Done ✓</Text>
                    ) : (
                      <TouchableOpacity
                        disabled={!done}
                        onPress={() => claimMission(m.id)}
                        style={[styles.claimBtn, !done && styles.claimBtnDisabled]}>
                        <Text style={[styles.claimText, !done && styles.claimTextDisabled]}>
                          {done ? 'Claim' : `${prog}/${m.target}`}
                        </Text>
                      </TouchableOpacity>
                    )}
                  </View>
                  <View style={styles.missionTrack}>
                    <View style={[styles.missionFill, { width: `${pct}%` }]} />
                  </View>
                </View>
              );
            })}
          </MonolithPanel>

          <MonolithPanel style={styles.lowerCol} accentColor={COLORS.pink}>
            <View style={styles.blockHeader}>
              <Text style={[TYPE.micro, { color: COLORS.pink }]}>SEASON PASS · TIER {seasonLevel}</Text>
              <Text style={styles.blockCount}>{seasonXp} XP</Text>
            </View>
            {seasonRewards.map((sr: any) => {
              const unlocked = seasonXp >= sr.xpRequired;
              const claimed = claimedSeason.includes(sr.level);
              return (
                <View key={sr.level} style={styles.missionRow}>
                  <View style={styles.missionTop}>
                    <View style={styles.tierBadge}>
                      <Text style={styles.tierText}>T{sr.level}</Text>
                    </View>
                    <View style={styles.flex1}>
                      <Text style={styles.missionTitle}>{sr.title}</Text>
                      <Text style={styles.missionMeta}>{sr.xpRequired} XP · +{sr.shardReward} Shards</Text>
                    </View>
                    {claimed ? (
                      <Text style={styles.claimedTag}>Claimed ✓</Text>
                    ) : (
                      <TouchableOpacity
                        disabled={!unlocked}
                        onPress={() => claimSeasonReward(sr.level)}
                        style={[styles.claimBtn, !unlocked && styles.claimBtnDisabled]}>
                        <Text style={[styles.claimText, !unlocked && styles.claimTextDisabled]}>
                          {unlocked ? 'Claim' : 'Locked'}
                        </Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              );
            })}
          </MonolithPanel>
        </View>
      </View>

      <StoryCinematicModal
        visible={storyOpen || showIntroAuto}
        chapter={activeChapter}
        onContinue={() => {
          setStoryOpen(false);
          advanceStory(currentChapterIdx, true);
        }}
        onSkip={() => {
          setStoryOpen(false);
          advanceStory(currentChapterIdx, true);
        }}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { padding: 18, paddingBottom: 48 },
  container: { width: '100%', maxWidth: CONTENT_MAX_WIDTH, alignSelf: 'center', gap: 18 },
  flex1: { flex: 1 },
  topBanner: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    gap: 16,
  },
  identityCol: { flex: 1, minWidth: 260, gap: 6 },
  badgePill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: '#EEF2FF',
    borderRadius: RADIUS.pill,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  liveDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.success },
  badgeText: { fontSize: 11, fontWeight: '800', color: COLORS.primary },
  heroTitle: { fontSize: 30, fontWeight: '900', letterSpacing: -0.7, color: COLORS.textPrimary },
  heroSub: { color: COLORS.textSecondary, fontSize: 14, lineHeight: 20 },
  statPills: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, alignItems: 'center' },
  statChip: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderBottomWidth: 3,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: 14,
    paddingVertical: 8,
    alignItems: 'center',
  },
  statChipLabel: { ...TYPE.micro, fontSize: 9, color: COLORS.textMuted },
  statChipVal: { ...TYPE.mono, fontSize: 20, fontWeight: '900', color: COLORS.textPrimary },
  xpChip: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderBottomWidth: 3,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: 14,
    paddingVertical: 8,
    minWidth: 130,
    gap: 6,
  },
  xpHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  xpMono: { ...TYPE.mono, fontSize: 10, color: COLORS.primary, fontWeight: '800' },
  xpTrack: { height: 7, borderRadius: 4, backgroundColor: '#E2E8F0', overflow: 'hidden' },
  xpFill: { height: '100%', backgroundColor: COLORS.primary, borderRadius: 4 },
  splitHero: { gap: 18 },
  splitHeroWide: { flexDirection: 'row', alignItems: 'stretch', gap: 18 },
  heroLeftWide: { flex: 1.35 },
  heroRight: { gap: 16 },
  heroRightWide: { flex: 1 },
  worldCard: { gap: 14 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
  cardHeading: { ...TYPE.heading, fontSize: 20, marginTop: 2 },
  storyBtn: {
    backgroundColor: '#EEF2FF',
    borderRadius: RADIUS.pill,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  storyBtnText: { fontSize: 12, fontWeight: '800', color: COLORS.primary },
  worldGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  worldTile: {
    flex: 1,
    minWidth: 190,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderBottomWidth: 3,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: 10,
  },
  worldIconBox: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  worldCode: { ...TYPE.micro, fontSize: 9 },
  worldName: { color: COLORS.textPrimary, fontSize: 14, fontWeight: '800' },
  launchBox: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    backgroundColor: COLORS.bg,
    borderRadius: RADIUS.md,
    padding: 14,
  },
  previewTitle: { fontSize: 16, fontWeight: '900' },
  previewMeta: { color: COLORS.textSecondary, fontSize: 12, marginTop: 2 },
  primaryCta: { borderRadius: RADIUS.pill, paddingHorizontal: 20, paddingVertical: 12 },
  primaryCtaText: { color: '#FFFFFF', fontSize: 13, fontWeight: '900' },
  quickRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  indigoCta: {
    flex: 1,
    minWidth: 160,
    backgroundColor: COLORS.primary,
    borderBottomWidth: 4,
    borderBottomColor: '#3730A3',
    borderRadius: RADIUS.pill,
    paddingVertical: 13,
    alignItems: 'center',
  },
  indigoCtaText: { color: '#FFFFFF', fontSize: 13, fontWeight: '900' },
  outlineCta: {
    flex: 1,
    minWidth: 150,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderBottomWidth: 4,
    borderColor: COLORS.border,
    borderBottomColor: '#CBD5E1',
    borderRadius: RADIUS.pill,
    paddingVertical: 13,
    alignItems: 'center',
  },
  outlineCtaText: { color: COLORS.textPrimary, fontSize: 13, fontWeight: '800' },
  eventCard: { gap: 4 },
  eventTitle: { color: COLORS.textPrimary, fontSize: 16, fontWeight: '900' },
  eventDesc: { color: COLORS.textSecondary, fontSize: 12, lineHeight: 17 },
  bossPanel: { flex: 1, gap: 10 },
  blockHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  blockCount: { ...TYPE.mono, fontSize: 11, fontWeight: '800', color: COLORS.textSecondary },
  bossList: { gap: 8 },
  bossRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.bg,
    borderRadius: RADIUS.md,
    padding: 10,
  },
  bossNumBadge: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#FFE4E6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bossNumText: { color: COLORS.danger, fontWeight: '900', fontSize: 12 },
  bossName: { color: COLORS.textPrimary, fontSize: 13, fontWeight: '800' },
  bossSub: { color: COLORS.textSecondary, fontSize: 11 },
  fightTag: { color: COLORS.danger, fontSize: 12, fontWeight: '800' },
  dailyPanel: { gap: 10 },
  dailyScroll: { gap: 10 },
  dailyItem: {
    width: 200,
    backgroundColor: COLORS.bg,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: 12,
    gap: 4,
  },
  dailyItemDone: { borderColor: COLORS.success, backgroundColor: '#ECFDF5' },
  dailyCat: { ...TYPE.micro, fontSize: 9, color: COLORS.primary },
  dailyName: { color: COLORS.textPrimary, fontSize: 14, fontWeight: '800' },
  dailyBonus: { ...TYPE.mono, fontSize: 10, color: COLORS.success, fontWeight: '800' },
  lowerGrid: { gap: 18 },
  lowerGridWide: { flexDirection: 'row', gap: 18 },
  lowerCol: { flex: 1, gap: 10 },
  missionRow: { backgroundColor: COLORS.bg, borderRadius: RADIUS.md, padding: 12, gap: 8 },
  missionTop: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  missionTitle: { color: COLORS.textPrimary, fontSize: 13, fontWeight: '800' },
  missionMeta: { color: COLORS.textSecondary, fontSize: 11, marginTop: 2 },
  missionTrack: { height: 6, borderRadius: 3, backgroundColor: '#E2E8F0', overflow: 'hidden' },
  missionFill: { height: '100%', backgroundColor: COLORS.cyan, borderRadius: 3 },
  tierBadge: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#EDE9FE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tierText: { color: COLORS.pink, fontSize: 11, fontWeight: '900' },
  claimBtn: { backgroundColor: COLORS.primary, borderRadius: RADIUS.pill, paddingHorizontal: 14, paddingVertical: 7 },
  claimBtnDisabled: { backgroundColor: '#E2E8F0' },
  claimText: { color: '#FFFFFF', fontSize: 11, fontWeight: '800' },
  claimTextDisabled: { color: COLORS.textSecondary },
  claimedTag: { color: COLORS.success, fontSize: 11, fontWeight: '800' },
});

export default CommandCenterScreen;
