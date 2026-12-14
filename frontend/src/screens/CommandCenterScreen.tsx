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
  { code: '01', id: 'neon_cortex', name: 'NEON CORTEX', meta: '4 Pairs · Easy · Cyber Grid', sym: '🧠', accent: COLORS.cyan },
  { code: '02', id: 'astral_drift', name: 'ASTRAL DRIFT', meta: '8 Pairs · Medium · Zero-G', sym: '🌀', accent: COLORS.pink },
  { code: '03', id: 'quantum_sanctum', name: 'QUANTUM SANCTUM', meta: '12 Pairs · Hard · Holo-Runes', sym: '💎', accent: COLORS.volt },
  { code: '04', id: 'the_singularity', name: 'THE SINGULARITY', meta: '16 Pairs · Boss · Glitch Tiles', sym: '⚡', accent: COLORS.danger },
];

const CommandCenterScreen: React.FC = () => {
  const { user } = useAuth();
  const { odysseyState, neuralShards, catalogs, worldEvents, advanceStory, claimMission, claimSeasonReward } = useOdyssey();
  const navigation = useNavigation<any>();
  const { width } = useWindowDimensions();
  const isWide = Platform.OS === 'web' && width >= 840;
  const [storyOpen, setStoryOpen] = useState(false);
  const [selectedAtlasIdx, setSelectedAtlasIdx] = useState(0);
  const [pulseCount, setPulseCount] = useState(0);
  const corePulse = useRef(new Animated.Value(0)).current;

  const triggerCorePulse = (idx?: number) => {
    if (typeof idx === 'number') {
      setSelectedAtlasIdx(idx);
    }
    setPulseCount(c => c + 1);
    soundEngine.playMatch(2);
    corePulse.setValue(0);
    Animated.timing(corePulse, {
      toValue: 1,
      duration: 560,
      useNativeDriver: true,
    }).start();
  };

  const selectedNode = ATLAS_NODES[selectedAtlasIdx] || ATLAS_NODES[0];
  const waveScale = corePulse.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1.55] });
  const waveOpacity = corePulse.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0.8, 0.55, 0] });

  const level = odysseyState?.level || 1;
  const xp = odysseyState?.xp || 0;
  const xpInLevel = xp % 250;
  const xpPct = Math.round((xpInLevel / 250) * 100);
  const seasonXp = odysseyState?.season_xp || 0;
  const seasonLevel = odysseyState?.season_level || 1;
  const activeTitle = odysseyState?.active_title || 'Neural Initiate';
  const rankedTier = odysseyState?.ranked_tier || 'Bronze';
  const equippedComp = odysseyState?.equipped_companion || 'ECHO';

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
        {/* Top Explorer Identity & Telemetry Bar */}
        <View style={styles.topBanner}>
          <View style={styles.identityCol}>
            <View style={styles.livePill}>
              <View style={styles.liveDot} />
              <Text style={styles.livePillText}>AETHERIUM LINK ACTIVE · {user?.username?.toUpperCase()}</Text>
            </View>
            <Text style={styles.heroTitle}>Your Mind Is The Ultimate Weapon.</Text>
            <Text style={styles.heroSub}>
              {activeTitle} · {rankedTier} Tier · Companion {equippedComp}
            </Text>
          </View>

          <View style={styles.statPills}>
            <View style={styles.statChip}>
              <Text style={styles.statChipLabel}>LEVEL</Text>
              <Text style={styles.statChipVal}>{String(level).padStart(2, '0')}</Text>
            </View>
            <View style={[styles.statChip, { borderColor: 'rgba(255, 184, 0, 0.35)' }]}>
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

        {/* Main Split: Orbital Reactor + Guardian Threats */}
        <View style={[styles.splitHero, isWide && styles.splitHeroWide]}>
          <MonolithPanel style={[styles.orbitalCard, isWide && styles.heroLeftWide]} accentColor={selectedNode.accent}>
            <View style={styles.orbitalHeader}>
              <View>
                <Text style={[TYPE.micro, { color: selectedNode.accent }]}>ORBITAL NEURAL CORE</Text>
                <Text style={styles.orbitalSub}>Tap core to pulse or select a sector satellite</Text>
              </View>
              <TouchableOpacity
                style={styles.storyChip}
                onPress={() => {
                  soundEngine.playButton();
                  setStoryOpen(true);
                }}>
                <Text style={styles.storyChipText}>STORY LOG</Text>
              </TouchableOpacity>
            </View>

            {/* Interactive Core + 4 Satellites */}
            <View style={styles.reactorStage}>
              <Animated.View
                pointerEvents="none"
                style={[
                  styles.shockwaveRing,
                  {
                    borderColor: selectedNode.accent,
                    opacity: waveOpacity,
                    transform: [{ scale: waveScale }],
                  },
                ]}
              />

              <TouchableOpacity
                activeOpacity={0.82}
                onPress={() => triggerCorePulse()}
                style={[styles.reactorCore, { borderColor: selectedNode.accent }]}>
                <NeuralGlyph symbol={selectedNode.sym} size={34} color={selectedNode.accent} />
                <Text style={styles.reactorLabel}>
                  {pulseCount > 0 ? `SYNC #${pulseCount}` : 'PULSE CORE'}
                </Text>
              </TouchableOpacity>

              <View style={styles.satelliteGrid}>
                {ATLAS_NODES.map((node, idx) => {
                  const active = idx === selectedAtlasIdx;
                  return (
                    <TouchableOpacity
                      key={node.code}
                      activeOpacity={0.85}
                      onPress={() => triggerCorePulse(idx)}
                      style={[
                        styles.satellitePill,
                        active && {
                          borderColor: node.accent,
                          backgroundColor: COLORS.surfaceElevated,
                        },
                      ]}>
                      <NeuralGlyph symbol={node.sym} size={18} color={active ? node.accent : COLORS.textSecondary} />
                      <View style={styles.flex1}>
                        <Text style={[styles.satCode, active && { color: node.accent }]}>SECTOR {node.code}</Text>
                        <Text style={styles.satName} numberOfLines={1}>{node.name}</Text>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Selected Sector Preview & Launch Bar */}
            <View style={styles.launchStrip}>
              <View style={styles.flex1}>
                <Text style={[styles.previewTitle, { color: selectedNode.accent }]}>
                  {selectedNode.code} · {selectedNode.name}
                </Text>
                <Text style={styles.previewMeta}>{selectedNode.meta}</Text>
              </View>
              <TouchableOpacity
                activeOpacity={0.88}
                style={styles.playPill}
                onPress={() => {
                  soundEngine.playButton();
                  navigation.navigate('Expedition');
                }}>
                <Text style={styles.playPillText}>LAUNCH EXPEDITION →</Text>
              </TouchableOpacity>
            </View>

            {/* Quick Mode Pills */}
            <View style={styles.quickRow}>
              <TouchableOpacity
                style={[styles.quickPill, { borderColor: 'rgba(0, 229, 255, 0.35)' }]}
                onPress={() => {
                  soundEngine.playButton();
                  navigation.navigate('MiniGames');
                }}>
                <Text style={[styles.quickText, { color: COLORS.cyan }]}>6 COGNITIVE DRILLS</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.quickPill, { borderColor: 'rgba(168, 85, 247, 0.38)' }]}
                onPress={() => {
                  soundEngine.playButton();
                  navigation.navigate('CyberArena');
                }}>
                <Text style={[styles.quickText, { color: COLORS.pink }]}>1V1 CYBER ARENA</Text>
              </TouchableOpacity>
            </View>
          </MonolithPanel>

          {/* Right Column: World Anomaly + Guardian Threats */}
          <View style={[styles.heroRight, isWide && styles.heroRightWide]}>
            {activeEvent && (
              <MonolithPanel style={styles.eventCard} accentColor={COLORS.volt}>
                <Text style={styles.eventTag}>ACTIVE WORLD EVENT · {activeEvent.reward_multiplier}X SHARDS</Text>
                <Text style={styles.eventTitle}>{activeEvent.title}</Text>
                <Text style={styles.eventDesc}>{activeEvent.description}</Text>
              </MonolithPanel>
            )}

            <MonolithPanel style={styles.bossPanel} accentColor={COLORS.danger}>
              <View style={styles.blockHeader}>
                <Text style={TYPE.micro}>GUARDIAN BOSS ARENA</Text>
                <Text style={styles.blockCount}>04</Text>
              </View>

              <View style={styles.bossList}>
                {bosses.map((b: any, i: number) => (
                  <TouchableOpacity
                    key={b.id}
                    activeOpacity={0.84}
                    onPress={() => {
                      soundEngine.playButton();
                      navigation.navigate('BossArena', { boss: b });
                    }}
                    style={styles.bossRowItem}>
                    <View style={[styles.bossBadge, { borderColor: b.accent || COLORS.danger }]}>
                      <Text style={[styles.bossIndex, { color: b.accent || COLORS.danger }]}>0{i + 1}</Text>
                    </View>
                    <View style={styles.flex1}>
                      <Text style={styles.bossName}>{b.name}</Text>
                      <Text style={styles.bossSub}>{b.title} · {b.maxHp} HP</Text>
                    </View>
                    <View style={[styles.engagePill, { borderColor: b.accent || COLORS.danger }]}>
                      <Text style={[styles.bossAction, { color: b.accent || COLORS.danger }]}>FIGHT</Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            </MonolithPanel>
          </View>
        </View>

        {/* Lower Grid: Daily Missions & Season Pass */}
        <View style={[styles.lowerGrid, isWide && styles.lowerGridWide]}>
          <MonolithPanel style={styles.lowerCol}>
            <View style={styles.blockHeader}>
              <Text style={TYPE.micro}>ACTIVE MISSIONS</Text>
              <Text style={styles.blockCount}>{missions.length}</Text>
            </View>
            {missions.map((m: any) => {
              const prog = Math.min(m.target, missionsProgress[m.metric] || 0);
              const pct = Math.min(100, Math.round((prog / Math.max(1, m.target)) * 100));
              const done = prog >= m.target;
              const claimed = claimedMissions.includes(m.id);
              return (
                <View key={m.id} style={styles.directiveCard}>
                  <View style={styles.directiveTop}>
                    <View style={styles.flex1}>
                      <Text style={styles.directivePeriod}>
                        {`${m.period.toUpperCase()} · +${m.xpReward} XP · +${m.shardReward} SHARDS`}
                      </Text>
                      <Text style={styles.directiveTitle}>{m.title}</Text>
                    </View>
                    {claimed ? (
                      <Text style={styles.claimedText}>DONE</Text>
                    ) : (
                      <TouchableOpacity
                        disabled={!done}
                        onPress={() => claimMission(m.id)}
                        style={[styles.claimBtn, !done && styles.claimBtnPending]}>
                        <Text style={[styles.claimText, !done && styles.claimTextPending]}>
                          {done ? 'CLAIM' : `${prog}/${m.target}`}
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
              <Text style={TYPE.micro}>SEASON PASS · TIER {seasonLevel}</Text>
              <Text style={[styles.blockCount, { color: COLORS.pink }]}>{seasonXp} XP</Text>
            </View>
            {seasonRewards.map((sr: any) => {
              const unlocked = seasonXp >= sr.xpRequired;
              const claimed = claimedSeason.includes(sr.level);
              return (
                <View key={sr.level} style={styles.directiveCard}>
                  <View style={styles.directiveTop}>
                    <View style={styles.tierBadge}>
                      <Text style={styles.tierText}>T{sr.level}</Text>
                    </View>
                    <View style={styles.flex1}>
                      <Text style={styles.directiveTitle}>{sr.title}</Text>
                      <Text style={styles.directivePeriod}>{sr.xpRequired} XP · +{sr.shardReward} SHARDS</Text>
                    </View>
                    {claimed ? (
                      <Text style={styles.claimedText}>CLAIMED</Text>
                    ) : (
                      <TouchableOpacity
                        disabled={!unlocked}
                        onPress={() => claimSeasonReward(sr.level)}
                        style={[styles.claimBtn, !unlocked && styles.claimBtnPending]}>
                        <Text style={[styles.claimText, !unlocked && styles.claimTextPending]}>
                          {unlocked ? 'CLAIM' : 'LOCKED'}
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
  container: { width: '100%', maxWidth: CONTENT_MAX_WIDTH, alignSelf: 'center', gap: 20 },
  flex1: { flex: 1 },
  topBanner: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    gap: 16,
  },
  identityCol: { flex: 1, minWidth: 260, gap: 6 },
  livePill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: 'rgba(0, 255, 163, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(0, 255, 163, 0.3)',
    borderRadius: RADIUS.pill,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  liveDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: COLORS.primary },
  livePillText: { ...TYPE.micro, fontSize: 10, color: COLORS.primary },
  heroTitle: {
    fontSize: 32,
    fontWeight: '900',
    letterSpacing: -0.9,
    lineHeight: 36,
    color: COLORS.textPrimary,
  },
  heroSub: { color: COLORS.textSecondary, fontSize: 13, fontWeight: '600' },
  statPills: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, alignItems: 'center' },
  statChip: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: 14,
    paddingVertical: 8,
    alignItems: 'center',
  },
  statChipLabel: { ...TYPE.micro, fontSize: 9, color: COLORS.textMuted },
  statChipVal: { ...TYPE.mono, fontSize: 20, fontWeight: '900', color: COLORS.textPrimary },
  xpChip: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: 14,
    paddingVertical: 8,
    minWidth: 130,
    gap: 6,
  },
  xpHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  xpMono: { ...TYPE.mono, fontSize: 10, color: COLORS.cyan, fontWeight: '800' },
  xpTrack: { height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.08)', overflow: 'hidden' },
  xpFill: { height: '100%', backgroundColor: COLORS.primary, borderRadius: 3 },
  splitHero: { gap: 18 },
  splitHeroWide: { flexDirection: 'row', alignItems: 'stretch', gap: 18 },
  heroLeftWide: { flex: 1.35 },
  heroRight: { gap: 16 },
  heroRightWide: { flex: 1 },
  orbitalCard: { gap: 16 },
  orbitalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 },
  orbitalSub: { color: COLORS.textSecondary, fontSize: 12, marginTop: 2 },
  storyChip: {
    borderWidth: 1,
    borderColor: COLORS.borderHighlight,
    backgroundColor: 'rgba(0, 255, 163, 0.08)',
    borderRadius: RADIUS.pill,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  storyChipText: { ...TYPE.micro, fontSize: 10, color: COLORS.primary },
  reactorStage: {
    alignItems: 'center',
    gap: 16,
    paddingVertical: 8,
    position: 'relative',
  },
  shockwaveRing: {
    position: 'absolute',
    top: 8,
    width: 112,
    height: 112,
    borderRadius: 56,
    borderWidth: 2,
  },
  reactorCore: {
    width: 112,
    height: 112,
    borderRadius: 56,
    borderWidth: 2,
    backgroundColor: COLORS.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  reactorLabel: { ...TYPE.micro, fontSize: 9, color: COLORS.textPrimary },
  satelliteGrid: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  satellitePill: {
    flex: 1,
    minWidth: 180,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(4, 6, 20, 0.55)',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  satCode: { ...TYPE.micro, fontSize: 9, color: COLORS.textMuted },
  satName: { color: COLORS.textPrimary, fontSize: 12, fontWeight: '800', marginTop: 1 },
  launchStrip: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    backgroundColor: 'rgba(4, 6, 20, 0.5)',
    borderRadius: RADIUS.md,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  previewTitle: { ...TYPE.micro, fontSize: 12, fontWeight: '900' },
  previewMeta: { color: COLORS.textSecondary, fontSize: 12, marginTop: 2 },
  playPill: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  playPillText: { color: '#040614', fontSize: 12, fontWeight: '900', letterSpacing: 1 },
  quickRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  quickPill: {
    flex: 1,
    minWidth: 140,
    borderWidth: 1,
    borderRadius: RADIUS.pill,
    paddingVertical: 10,
    alignItems: 'center',
    backgroundColor: 'rgba(4, 6, 20, 0.45)',
  },
  quickText: { ...TYPE.micro, fontSize: 11, fontWeight: '800' },
  eventCard: { gap: 4 },
  eventTag: { ...TYPE.micro, fontSize: 10, color: COLORS.volt },
  eventTitle: { color: COLORS.textPrimary, fontSize: 16, fontWeight: '900' },
  eventDesc: { color: COLORS.textSecondary, fontSize: 12, lineHeight: 17 },
  bossPanel: { flex: 1, gap: 12 },
  blockHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  blockCount: { ...TYPE.mono, color: COLORS.cyan, fontSize: 12, fontWeight: '900' },
  bossList: { gap: 10 },
  bossRowItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(4, 6, 20, 0.5)',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: 10,
  },
  bossBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.surfaceSolid,
  },
  bossIndex: { ...TYPE.mono, fontSize: 11, fontWeight: '900' },
  bossName: { color: COLORS.textPrimary, fontSize: 13, fontWeight: '800' },
  bossSub: { color: COLORS.textSecondary, fontSize: 11, marginTop: 1 },
  engagePill: {
    borderWidth: 1,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  bossAction: { ...TYPE.micro, fontSize: 9, fontWeight: '900' },
  lowerGrid: { gap: 18 },
  lowerGridWide: { flexDirection: 'row', gap: 18 },
  lowerCol: { flex: 1, gap: 10 },
  directiveCard: {
    backgroundColor: 'rgba(4, 6, 20, 0.5)',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: 12,
    gap: 8,
  },
  directiveTop: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  directivePeriod: { ...TYPE.mono, color: COLORS.textMuted, fontSize: 10 },
  directiveTitle: { color: COLORS.textPrimary, fontSize: 13, fontWeight: '700', marginTop: 2 },
  missionTrack: { height: 4, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.08)', overflow: 'hidden' },
  missionFill: { height: '100%', backgroundColor: COLORS.cyan, borderRadius: 2 },
  tierBadge: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(168, 85, 247, 0.2)',
    borderWidth: 1,
    borderColor: COLORS.pink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tierText: { ...TYPE.mono, color: COLORS.pink, fontSize: 11, fontWeight: '900' },
  claimBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  claimBtnPending: {
    backgroundColor: COLORS.surfaceSolid,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  claimText: { ...TYPE.micro, fontSize: 10, color: '#040614', fontWeight: '900' },
  claimTextPending: { color: COLORS.textMuted },
  claimedText: { ...TYPE.micro, fontSize: 10, color: COLORS.success },
});

export default CommandCenterScreen;
