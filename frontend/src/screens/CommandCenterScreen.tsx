import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Platform, useWindowDimensions } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { useOdyssey } from '../context/OdysseyContext';
import StoryCinematicModal from '../components/StoryCinematicModal';
import MonolithPanel from '../components/MonolithPanel';
import NeuralGlyph from '../components/NeuralGlyph';
import { COLORS, CONTENT_MAX_WIDTH, RADIUS, TYPE } from '../theme';
import { soundEngine } from '../utils/soundEngine';

const QUICK_SKILLS = [
  { id: 'memory_matrix', label: 'Memory', sub: 'Pattern recall', sym: '🧠', color: '#0284C7' },
  { id: 'logic_circuit', label: 'Logic', sub: 'Circuit puzzles', sym: '⚡', color: '#7C3AED' },
  { id: 'cube_explorer', label: 'Spatial', sub: '3D rotation', sym: '💎', color: '#059669' },
  { id: 'number_reactor', label: 'Numbers', sub: 'Math synthesis', sym: '🔮', color: '#D97706' },
  { id: 'signal_hunter', label: 'Attention', sub: 'Focus tracking', sym: '👁️', color: '#E11D48' },
  { id: 'tower_architect', label: 'Strategy', sub: 'Tower & balance', sym: '🛡️', color: '#2563EB' },
];

const CommandCenterScreen: React.FC = () => {
  const { user } = useAuth();
  const { odysseyState, neuralShards, catalogs, worldEvents, brainLab, advanceStory, claimMission, claimSeasonReward } = useOdyssey();
  const navigation = useNavigation<any>();
  const { width } = useWindowDimensions();
  const isWide = Platform.OS === 'web' && width >= 840;
  const [storyOpen, setStoryOpen] = useState(false);
  const [bottomTab, setBottomTab] = useState<'missions' | 'worlds'>('missions');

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
        {/* 1. Friendly Welcome + Simple Progress Row */}
        <View style={styles.headerRow}>
          <View style={styles.headerLeft}>
            <Text style={styles.greeting}>Hi, {user?.username || 'Explorer'} 👋</Text>
            <Text style={styles.subGreeting}>
              {activeTitle} · {rankedTier} League
            </Text>
          </View>

          <View style={styles.statsRow}>
            <View style={styles.statPill}>
              <Text style={styles.statLbl}>LEVEL</Text>
              <Text style={styles.statVal}>{level}</Text>
            </View>
            <View style={styles.statPill}>
              <Text style={styles.statLbl}>SHARDS</Text>
              <Text style={[styles.statVal, { color: COLORS.volt }]}>{neuralShards}</Text>
            </View>
            <View style={styles.xpPill}>
              <View style={styles.xpTop}>
                <Text style={styles.statLbl}>NEXT LEVEL</Text>
                <Text style={styles.xpTxt}>{xpInLevel}/250 XP</Text>
              </View>
              <View style={styles.xpTrack}>
                <View style={[styles.xpFill, { width: `${xpPct}%` }]} />
              </View>
            </View>
          </View>
        </View>

        {/* Active Event Notice (compact & clear) */}
        {activeEvent && (
          <View style={styles.eventBanner}>
            <Text style={styles.eventBadge}>{activeEvent.reward_multiplier}X BONUS</Text>
            <Text style={styles.eventText} numberOfLines={1}>
              {activeEvent.title} — {activeEvent.description}
            </Text>
          </View>
        )}

        {/* 2. Quick Start Action Hub */}
        <MonolithPanel accentColor={COLORS.primary} style={styles.heroCard}>
          <View style={[styles.heroSplit, isWide && styles.heroSplitWide]}>
            <View style={styles.heroInfo}>
              <Text style={styles.heroKicker}>READY TO TRAIN?</Text>
              <Text style={styles.heroTitle}>Pick a mode and start playing</Text>
              <Text style={styles.heroDesc}>
                Choose from 35 interactive brain games, classic memory card worlds, or challenge a live opponent.
              </Text>
            </View>

            <View style={styles.heroActions}>
              <TouchableOpacity
                style={styles.primaryBtn}
                onPress={() => {
                  soundEngine.playButton();
                  navigation.navigate('MiniGames');
                }}>
                <Text style={styles.primaryBtnText}>Play Brain Games (35) →</Text>
              </TouchableOpacity>
              <View style={styles.secondaryRow}>
                <TouchableOpacity
                  style={styles.secondaryBtn}
                  onPress={() => {
                    soundEngine.playButton();
                    navigation.navigate('Expedition');
                  }}>
                  <Text style={styles.secondaryBtnText} numberOfLines={1}>Worlds</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.secondaryBtn}
                  onPress={() => {
                    soundEngine.playButton();
                    navigation.navigate('CyberArena');
                  }}>
                  <Text style={styles.secondaryBtnText} numberOfLines={1}>1v1 Arena</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.storyBtn}
                  onPress={() => {
                    soundEngine.playButton();
                    setStoryOpen(true);
                  }}>
                  <Text style={styles.storyBtnText} numberOfLines={1}>Story</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </MonolithPanel>

        {/* 3. Today's Daily Brain Workout */}
        {dailyChallenges.length > 0 && (
          <MonolithPanel accentColor={COLORS.success} style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <View>
                <Text style={styles.sectionTitle}>Today's Daily Workout</Text>
                <Text style={styles.sectionSub}>Complete daily picks for bonus XP & Shards</Text>
              </View>
              <View style={styles.progressBadge}>
                <Text style={styles.progressBadgeText}>
                  {dailyCompleted.length}/{dailyChallenges.length} Done
                </Text>
              </View>
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.dailyScroll}>
              {dailyChallenges.map((dc: any) => {
                const done = dailyCompleted.includes(dc.dailyId);
                return (
                  <TouchableOpacity
                    key={dc.dailyId}
                    activeOpacity={0.85}
                    onPress={() =>
                      navigation.navigate('MiniGames', {
                        gameId: dc.gameId,
                        level: dc.targetLevel,
                        dailyId: dc.dailyId,
                      })
                    }
                    style={[styles.dailyCard, done && styles.dailyCardDone]}>
                    <Text style={styles.dailyCat}>{dc.category.toUpperCase()} · LVL {dc.targetLevel}</Text>
                    <Text style={styles.dailyName}>{dc.name}</Text>
                    <Text style={styles.dailyReward}>
                      {done ? '✓ Completed' : `+${dc.bonusXp} XP · +${dc.bonusShards} Shards`}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </MonolithPanel>
        )}

        {/* 4. Train by Cognitive Skill (Clean 6-tile grid) */}
        <View style={styles.skillsSection}>
          <Text style={styles.sectionTitle}>Train by Skill</Text>
          <View style={styles.skillsGrid}>
            {QUICK_SKILLS.map(sk => (
              <TouchableOpacity
                key={sk.id}
                activeOpacity={0.85}
                style={[styles.skillTile, isWide ? styles.skillTileWide : styles.skillTileMobile]}
                onPress={() => {
                  soundEngine.playButton();
                  navigation.navigate('MiniGames', { gameId: sk.id });
                }}>
                <View style={[styles.skillIcon, { backgroundColor: `${sk.color}18` }]}>
                  <NeuralGlyph symbol={sk.sym} size={22} color={sk.color} />
                </View>
                <View style={styles.flex1}>
                  <Text style={styles.skillName}>{sk.label}</Text>
                  <Text style={styles.skillSub}>{sk.sub}</Text>
                </View>
                <Text style={[styles.skillArrow, { color: sk.color }]}>→</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* 5. Clean Tabbed Secondary Section (Missions & Rewards OR Boss Battles) */}
        <View style={styles.tabSwitchRow}>
          <TouchableOpacity
            style={[styles.tabBtn, bottomTab === 'missions' && styles.tabBtnActive]}
            onPress={() => setBottomTab('missions')}>
            <Text style={[styles.tabBtnText, bottomTab === 'missions' && styles.tabBtnTextActive]}>
              Missions & Season Pass
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tabBtn, bottomTab === 'worlds' && styles.tabBtnActive]}
            onPress={() => setBottomTab('worlds')}>
            <Text style={[styles.tabBtnText, bottomTab === 'worlds' && styles.tabBtnTextActive]}>
              5-Phase Boss Battles ({bosses.length})
            </Text>
          </TouchableOpacity>
        </View>

        {bottomTab === 'missions' ? (
          <View style={[styles.lowerGrid, isWide && styles.lowerGridWide]}>
            <MonolithPanel style={styles.lowerCol} accentColor={COLORS.cyan}>
              <Text style={styles.panelTitle}>Missions</Text>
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
              <View style={styles.sectionHeader}>
                <Text style={styles.panelTitle}>Season Pass · Tier {seasonLevel}</Text>
                <Text style={styles.seasonXp}>{seasonXp} XP</Text>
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
        ) : (
          <MonolithPanel accentColor={COLORS.danger} style={styles.sectionCard}>
            <Text style={styles.panelTitle}>Guardian Boss Arena</Text>
            <Text style={styles.sectionSub}>Outthink each guardian across 5 cognitive challenge phases</Text>
            <View style={styles.bossGrid}>
              {bosses.map((b: any, i: number) => (
                <TouchableOpacity
                  key={b.id}
                  activeOpacity={0.85}
                  style={styles.bossCard}
                  onPress={() => {
                    soundEngine.playButton();
                    navigation.navigate('BossArena', { boss: b });
                  }}>
                  <View style={styles.bossBadge}>
                    <Text style={styles.bossNum}>{i + 1}</Text>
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
        )}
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
  headerRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 14,
  },
  headerLeft: { gap: 2 },
  greeting: { fontSize: 28, fontWeight: '900', color: COLORS.textPrimary, letterSpacing: -0.6 },
  subGreeting: { fontSize: 13, fontWeight: '700', color: COLORS.textSecondary },
  statsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, alignItems: 'center' },
  statPill: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderBottomWidth: 3,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: 14,
    paddingVertical: 8,
    alignItems: 'center',
  },
  statLbl: { ...TYPE.micro, fontSize: 9, color: COLORS.textMuted },
  statVal: { ...TYPE.mono, fontSize: 18, fontWeight: '900', color: COLORS.textPrimary },
  xpPill: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderBottomWidth: 3,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: 14,
    paddingVertical: 8,
    minWidth: 145,
    gap: 5,
  },
  xpTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  xpTxt: { ...TYPE.mono, fontSize: 10, fontWeight: '800', color: COLORS.primary },
  xpTrack: { height: 6, borderRadius: 3, backgroundColor: '#E2E8F0', overflow: 'hidden' },
  xpFill: { height: '100%', backgroundColor: COLORS.primary, borderRadius: 3 },
  eventBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FFFBEB',
    borderWidth: 1,
    borderColor: '#FDE68A',
    borderRadius: RADIUS.pill,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  eventBadge: {
    backgroundColor: COLORS.volt,
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '900',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.pill,
    overflow: 'hidden',
  },
  eventText: { flex: 1, color: '#92400E', fontSize: 12, fontWeight: '700' },
  heroCard: { padding: 20 },
  heroSplit: { gap: 16 },
  heroSplitWide: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 24 },
  heroInfo: { flex: 1, gap: 6 },
  heroKicker: { ...TYPE.micro, fontSize: 10, color: COLORS.primary },
  heroTitle: { fontSize: 24, fontWeight: '900', color: COLORS.textPrimary, letterSpacing: -0.4 },
  heroDesc: { fontSize: 13, color: COLORS.textSecondary, lineHeight: 19 },
  heroActions: { gap: 10, minWidth: 270 },
  primaryBtn: {
    backgroundColor: COLORS.primary,
    borderBottomWidth: 4,
    borderBottomColor: '#3730A3',
    borderRadius: RADIUS.pill,
    paddingVertical: 14,
    paddingHorizontal: 22,
    alignItems: 'center',
  },
  primaryBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '900' },
  secondaryRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  secondaryBtn: {
    flex: 1,
    minWidth: 92,
    backgroundColor: COLORS.bg,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: RADIUS.pill,
    paddingVertical: 11,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnText: { color: COLORS.textPrimary, fontSize: 12, fontWeight: '800' },
  storyBtn: {
    backgroundColor: '#EEF2FF',
    borderRadius: RADIUS.pill,
    paddingVertical: 11,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  storyBtnText: { color: COLORS.primary, fontSize: 12, fontWeight: '800' },
  sectionCard: { gap: 12 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
  sectionTitle: { fontSize: 18, fontWeight: '900', color: COLORS.textPrimary },
  sectionSub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  progressBadge: {
    backgroundColor: '#ECFDF5',
    borderRadius: RADIUS.pill,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  progressBadgeText: { fontSize: 11, fontWeight: '800', color: COLORS.success },
  dailyScroll: { gap: 10 },
  dailyCard: {
    width: 195,
    backgroundColor: COLORS.bg,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: 12,
    gap: 4,
  },
  dailyCardDone: { borderColor: COLORS.success, backgroundColor: '#ECFDF5' },
  dailyCat: { ...TYPE.micro, fontSize: 9, color: COLORS.primary },
  dailyName: { color: COLORS.textPrimary, fontSize: 14, fontWeight: '800' },
  dailyReward: { ...TYPE.mono, fontSize: 10, color: COLORS.success, fontWeight: '800' },
  skillsSection: { gap: 10 },
  skillsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  skillTile: {
    flexGrow: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderBottomWidth: 3,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: 14,
  },
  skillTileWide: { flexBasis: '31.5%', minWidth: 220 },
  skillTileMobile: { flexBasis: '47%', minWidth: 150 },
  skillIcon: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  skillName: { fontSize: 14, fontWeight: '800', color: COLORS.textPrimary },
  skillSub: { fontSize: 11, color: COLORS.textSecondary },
  skillArrow: { fontSize: 16, fontWeight: '900' },
  tabSwitchRow: {
    flexDirection: 'row',
    backgroundColor: '#E2E8F0',
    borderRadius: RADIUS.pill,
    padding: 4,
    gap: 4,
  },
  tabBtn: { flex: 1, paddingVertical: 10, borderRadius: RADIUS.pill, alignItems: 'center' },
  tabBtnActive: { backgroundColor: '#FFFFFF' },
  tabBtnText: { fontSize: 12, fontWeight: '800', color: COLORS.textSecondary },
  tabBtnTextActive: { color: COLORS.primary },
  lowerGrid: { gap: 14 },
  lowerGridWide: { flexDirection: 'row', gap: 14 },
  lowerCol: { flex: 1, gap: 10 },
  panelTitle: { fontSize: 16, fontWeight: '900', color: COLORS.textPrimary },
  seasonXp: { ...TYPE.mono, fontSize: 12, fontWeight: '800', color: COLORS.pink },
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
  bossGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  bossCard: {
    flex: 1,
    minWidth: 240,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.bg,
    borderRadius: RADIUS.md,
    padding: 12,
  },
  bossBadge: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#FFE4E6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bossNum: { color: COLORS.danger, fontWeight: '900', fontSize: 12 },
  bossName: { color: COLORS.textPrimary, fontSize: 13, fontWeight: '800' },
  bossSub: { color: COLORS.textSecondary, fontSize: 11 },
  fightTag: { color: COLORS.danger, fontSize: 12, fontWeight: '800' },
});

export default CommandCenterScreen;
