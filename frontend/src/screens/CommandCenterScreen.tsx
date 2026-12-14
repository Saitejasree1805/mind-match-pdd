import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { useOdyssey } from '../context/OdysseyContext';
import GlassCard from '../components/GlassCard';
import StoryCinematicModal from '../components/StoryCinematicModal';
import { COLORS, CONTENT_MAX_WIDTH, RADIUS } from '../theme';
import { soundEngine } from '../utils/soundEngine';

const CommandCenterScreen: React.FC = () => {
  const { user } = useAuth();
  const { odysseyState, neuralShards, catalogs, worldEvents, advanceStory, claimMission, claimSeasonReward } = useOdyssey();
  const navigation = useNavigation<any>();
  const [storyOpen, setStoryOpen] = useState(false);

  const level = odysseyState?.level || 1;
  const xp = odysseyState?.xp || 0;
  const xpInLevel = xp % 250;
  const xpPct = Math.round((xpInLevel / 250) * 100);
  const seasonXp = odysseyState?.season_xp || 0;
  const seasonLevel = odysseyState?.season_level || 1;
  const activeTitle = odysseyState?.active_title || 'Neural Initiate';
  const rankedTier = odysseyState?.ranked_tier || 'Bronze';
  const equippedComp = odysseyState?.equipped_companion || 'ECHO';
  const avatarColor = odysseyState?.avatar?.color || COLORS.cyan;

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

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.scroll}>
      <View style={styles.container}>
        {/* Hero Identity Card */}
        <GlassCard style={styles.heroCard}>
          <View style={styles.heroTop}>
            <View style={[styles.avatarRing, { borderColor: avatarColor }]}>
              <Text style={styles.avatarEmoji}>
                {odysseyState?.avatar?.gender === 'cyber-m' ? '🧑‍🚀' : '👩‍🚀'}
              </Text>
            </View>
            <View style={styles.flex1}>
              <Text style={styles.tag}>NEURAL COMMAND · LV.{level}</Text>
              <Text style={styles.username}>{user?.username}</Text>
              <Text style={styles.titleText}>🎖️ {activeTitle} · 🛡️ {rankedTier} · 🤖 {equippedComp}</Text>
            </View>
            <View style={styles.shardsPill}>
              <Text style={styles.shardsVal}>💠 {neuralShards}</Text>
            </View>
          </View>

          <View style={styles.xpWrap}>
            <View style={styles.xpRow}>
              <Text style={styles.xpLabel}>Neural XP: {xp}</Text>
              <Text style={styles.xpLabel}>{xpInLevel}/250 to Lv.{level + 1}</Text>
            </View>
            <View style={styles.xpTrack}>
              <View style={[styles.xpFill, { width: `${xpPct}%` }]} />
            </View>
          </View>

          <View style={styles.quickRow}>
            <TouchableOpacity
              style={styles.quickBtnPrimary}
              onPress={() => {
                soundEngine.playButton();
                navigation.navigate('Expedition');
              }}>
              <Text style={styles.quickText}>🌌 Expeditions</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.quickBtnCyan}
              onPress={() => {
                soundEngine.playButton();
                navigation.navigate('MiniGames');
              }}>
              <Text style={styles.quickTextDark}>🧪 6 Mini-Games</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.quickBtnGlass}
              onPress={() => {
                soundEngine.playButton();
                setStoryOpen(true);
              }}>
              <Text style={styles.quickText}>📡 Story</Text>
            </TouchableOpacity>
          </View>
        </GlassCard>

        {/* Active World Event */}
        {activeEvent && (
          <GlassCard style={styles.eventBanner}>
            <View style={styles.eventHeader}>
              <Text style={styles.eventTag}>🌍 ACTIVE WORLD EVENT · {activeEvent.reward_multiplier}x REWARDS</Text>
            </View>
            <Text style={styles.eventTitle}>{activeEvent.title}</Text>
            <Text style={styles.eventDesc}>{activeEvent.description}</Text>
          </GlassCard>
        )}

        {/* Boss Encounters */}
        <Text style={styles.sectionTitle}>👾 Guardian Boss Battles</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.bossRow}>
          {bosses.map((b: any) => (
            <TouchableOpacity
              key={b.id}
              activeOpacity={0.85}
              onPress={() => {
                soundEngine.playButton();
                navigation.navigate('BossArena', { boss: b });
              }}>
              <GlassCard style={[styles.bossCard, { borderColor: b.accent }]}>
                <Text style={[styles.bossTag, { color: b.accent }]}>HP {b.maxHp}</Text>
                <Text style={styles.bossName}>{b.name}</Text>
                <Text style={styles.bossSub}>{b.title}</Text>
                <View style={[styles.fightPill, { backgroundColor: b.accent }]}>
                  <Text style={styles.fightText}>⚔️ Challenge</Text>
                </View>
              </GlassCard>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Daily & Weekly Missions */}
        <Text style={styles.sectionTitle}>📋 Daily & Weekly Missions</Text>
        {missions.map((m: any) => {
          const prog = Math.min(m.target, missionsProgress[m.metric] || 0);
          const done = prog >= m.target;
          const claimed = claimedMissions.includes(m.id);
          return (
            <GlassCard key={m.id} style={styles.missionRow}>
              <View style={styles.flex1}>
                <Text style={styles.missionPeriod}>{m.period.toUpperCase()} MISSION</Text>
                <Text style={styles.missionTitle}>{m.title}</Text>
                <Text style={styles.missionMeta}>
                  Progress: {prog}/{m.target} · +{m.xpReward} XP · 💠 +{m.shardReward}
                </Text>
              </View>
              {claimed ? (
                <View style={styles.claimedPill}>
                  <Text style={styles.claimedText}>✓ Claimed</Text>
                </View>
              ) : (
                <TouchableOpacity
                  disabled={!done}
                  onPress={() => claimMission(m.id)}
                  style={[styles.claimBtn, !done && styles.disabled]}>
                  <Text style={styles.claimText}>{done ? 'Claim' : `${prog}/${m.target}`}</Text>
                </TouchableOpacity>
              )}
            </GlassCard>
          );
        })}

        {/* Season Pass Track */}
        <Text style={styles.sectionTitle}>🏆 Season Pass · Tier {seasonLevel} ({seasonXp} XP)</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.bossRow}>
          {seasonRewards.map((sr: any) => {
            const unlocked = seasonXp >= sr.xpRequired;
            const claimed = claimedSeason.includes(sr.level);
            return (
              <GlassCard key={sr.level} style={[styles.seasonCard, unlocked && styles.seasonUnlocked]}>
                <Text style={styles.seasonLvl}>TIER {sr.level}</Text>
                <Text style={styles.seasonTitle}>{sr.title}</Text>
                <Text style={styles.seasonMeta}>{sr.xpRequired} XP · 💠 +{sr.shardReward}</Text>
                {claimed ? (
                  <Text style={styles.claimedText}>✓ Claimed</Text>
                ) : (
                  <TouchableOpacity
                    disabled={!unlocked}
                    onPress={() => claimSeasonReward(sr.level)}
                    style={[styles.claimBtn, !unlocked && styles.disabled]}>
                    <Text style={styles.claimText}>{unlocked ? 'Claim' : 'Locked'}</Text>
                  </TouchableOpacity>
                )}
              </GlassCard>
            );
          })}
        </ScrollView>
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
  scroll: { padding: 16, paddingBottom: 32 },
  container: { width: '100%', maxWidth: CONTENT_MAX_WIDTH, alignSelf: 'center', gap: 14 },
  flex1: { flex: 1 },
  heroCard: { gap: 14 },
  heroTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatarRing: {
    width: 58,
    height: 58,
    borderRadius: 29,
    borderWidth: 2,
    backgroundColor: 'rgba(0, 229, 255, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarEmoji: { fontSize: 28 },
  tag: { color: COLORS.cyan, fontSize: 10, fontWeight: '900', letterSpacing: 1 },
  username: { color: COLORS.textPrimary, fontSize: 20, fontWeight: '900' },
  titleText: { color: COLORS.textSecondary, fontSize: 12, marginTop: 2 },
  shardsPill: {
    backgroundColor: 'rgba(0, 229, 255, 0.14)',
    borderWidth: 1,
    borderColor: COLORS.cyan,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  shardsVal: { color: COLORS.cyan, fontWeight: '900', fontSize: 13 },
  xpWrap: { gap: 5 },
  xpRow: { flexDirection: 'row', justifyContent: 'space-between' },
  xpLabel: { color: COLORS.textSecondary, fontSize: 11, fontWeight: '700' },
  xpTrack: { height: 8, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 4, overflow: 'hidden' },
  xpFill: { height: '100%', backgroundColor: COLORS.primary, borderRadius: 4 },
  quickRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  quickBtnPrimary: {
    flex: 1,
    minWidth: 110,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.pill,
    paddingVertical: 11,
    alignItems: 'center',
  },
  quickBtnCyan: {
    flex: 1,
    minWidth: 110,
    backgroundColor: COLORS.cyan,
    borderRadius: RADIUS.pill,
    paddingVertical: 11,
    alignItems: 'center',
  },
  quickBtnGlass: {
    backgroundColor: COLORS.glassStrong,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 16,
    paddingVertical: 11,
    alignItems: 'center',
  },
  quickText: { color: COLORS.textPrimary, fontWeight: '800', fontSize: 13 },
  quickTextDark: { color: '#050711', fontWeight: '900', fontSize: 13 },
  eventBanner: {
    borderLeftWidth: 4,
    borderLeftColor: COLORS.pink,
    backgroundColor: 'rgba(192, 38, 255, 0.1)',
    gap: 4,
  },
  eventHeader: { flexDirection: 'row', justifyContent: 'space-between' },
  eventTag: { color: COLORS.pink, fontSize: 10, fontWeight: '900', letterSpacing: 0.8 },
  eventTitle: { color: COLORS.textPrimary, fontSize: 15, fontWeight: '800' },
  eventDesc: { color: COLORS.textSecondary, fontSize: 12 },
  sectionTitle: { color: COLORS.textPrimary, fontSize: 17, fontWeight: '900', marginTop: 4 },
  bossRow: { gap: 10, paddingRight: 8 },
  bossCard: { width: 205, gap: 6 },
  bossTag: { fontSize: 10, fontWeight: '900', letterSpacing: 0.8 },
  bossName: { color: COLORS.textPrimary, fontSize: 15, fontWeight: '900' },
  bossSub: { color: COLORS.textSecondary, fontSize: 11 },
  fightPill: { borderRadius: RADIUS.pill, paddingVertical: 7, alignItems: 'center', marginTop: 4 },
  fightText: { color: '#050711', fontWeight: '900', fontSize: 12 },
  missionRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  missionPeriod: { color: COLORS.cyan, fontSize: 10, fontWeight: '900' },
  missionTitle: { color: COLORS.textPrimary, fontSize: 14, fontWeight: '700', marginTop: 2 },
  missionMeta: { color: COLORS.textSecondary, fontSize: 11, marginTop: 3 },
  claimBtn: {
    backgroundColor: COLORS.success,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  claimText: { color: '#050711', fontWeight: '900', fontSize: 12 },
  claimedPill: {
    backgroundColor: 'rgba(39, 245, 165, 0.14)',
    borderRadius: RADIUS.pill,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  claimedText: { color: COLORS.success, fontWeight: '800', fontSize: 11 },
  seasonCard: { width: 175, gap: 6, alignItems: 'center' },
  seasonUnlocked: { borderColor: COLORS.cyan },
  seasonLvl: { color: COLORS.cyan, fontSize: 10, fontWeight: '900' },
  seasonTitle: { color: COLORS.textPrimary, fontSize: 13, fontWeight: '800', textAlign: 'center' },
  seasonMeta: { color: COLORS.textSecondary, fontSize: 11 },
  disabled: { opacity: 0.4 },
});

export default CommandCenterScreen;
