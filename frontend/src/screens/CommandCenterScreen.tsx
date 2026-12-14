import React, { useState, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Platform, useWindowDimensions, Animated } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { useOdyssey } from '../context/OdysseyContext';
import StoryCinematicModal from '../components/StoryCinematicModal';
import NeuralGlyph from '../components/NeuralGlyph';
import { COLORS, CONTENT_MAX_WIDTH, RADIUS, TYPE } from '../theme';
import { soundEngine } from '../utils/soundEngine';

const ATLAS_NODES = [
  { code: '01', id: 'neon_cortex', name: 'NEON CORTEX', meta: '4 PAIRS · EASY · CYBER GRID', sym: '🧠', accent: COLORS.cyan },
  { code: '02', id: 'astral_drift', name: 'ASTRAL DRIFT', meta: '8 PAIRS · MEDIUM · ZERO-G', sym: '🌀', accent: COLORS.textPrimary },
  { code: '03', id: 'quantum_sanctum', name: 'QUANTUM SANCTUM', meta: '12 PAIRS · HARD · HOLO-RUNES', sym: '💎', accent: COLORS.volt },
  { code: '04', id: 'the_singularity', name: 'THE SINGULARITY', meta: '16 PAIRS · BOSS · GLITCH TILES', sym: '⚡', accent: COLORS.primary },
];

const CommandCenterScreen: React.FC = () => {
  const { user } = useAuth();
  const { odysseyState, neuralShards, catalogs, worldEvents, advanceStory, claimMission, claimSeasonReward } = useOdyssey();
  const navigation = useNavigation<any>();
  const { width } = useWindowDimensions();
  const isWide = Platform.OS === 'web' && width >= 820;
  const [storyOpen, setStoryOpen] = useState(false);
  const [selectedAtlasIdx, setSelectedAtlasIdx] = useState(0);
  const [pulseCount, setPulseCount] = useState(0);
  const atlasPulse = useRef(new Animated.Value(0)).current;

  const triggerAtlasPulse = (idx?: number) => {
    if (typeof idx === 'number') {
      setSelectedAtlasIdx(idx);
    }
    setPulseCount(c => c + 1);
    soundEngine.playMatch(2);
    atlasPulse.setValue(0);
    Animated.timing(atlasPulse, {
      toValue: 1,
      duration: 520,
      useNativeDriver: true,
    }).start();
  };

  const selectedNode = ATLAS_NODES[selectedAtlasIdx] || ATLAS_NODES[0];
  const pulseScale = atlasPulse.interpolate({ inputRange: [0, 1], outputRange: [0.95, 1.03] });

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
        {/* Asymmetric Split Hero */}
        <View style={[styles.splitHero, isWide && styles.splitHeroWide]}>
          {/* Left: Monolith Play Focal Point & Neural Atlas */}
          <View style={[styles.heroLeft, isWide && styles.heroLeftWide]}>
            <View style={styles.eyebrowRow}>
              <View style={styles.liveDot} />
              <Text style={TYPE.micro}>NEURAL ODYSSEY // EXPLORER {user?.username?.toUpperCase()}</Text>
            </View>

            <Text style={styles.heroTitle}>YOUR MIND IS THE{'\n'}ULTIMATE WEAPON.</Text>
            <Text style={styles.heroSub}>
              {activeTitle} · {rankedTier} Tier · Companion {equippedComp}
            </Text>

            {/* Interactive Neural Atlas Diagram */}
            <Animated.View style={[styles.atlasBox, { transform: [{ scale: pulseScale }] }]}>
              <View style={styles.atlasTopRow}>
                <Text style={styles.atlasLabel}>SYNAPSE TOPOLOGY // SELECT SECTOR</Text>
                <TouchableOpacity onPress={() => triggerAtlasPulse()} style={styles.pulseBtn}>
                  <Text style={styles.pulseBtnText}>PING {pulseCount > 0 ? `[${pulseCount}]` : 'SYNAPSE'}</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.atlasRow}>
                {ATLAS_NODES.map((node, idx) => {
                  const active = idx === selectedAtlasIdx;
                  return (
                    <React.Fragment key={node.code}>
                      <TouchableOpacity
                        activeOpacity={0.8}
                        onPress={() => triggerAtlasPulse(idx)}
                        style={styles.atlasNode}>
                        <View
                          style={[
                            styles.atlasCircle,
                            { borderColor: active ? node.accent : COLORS.borderHighlight },
                            active && { backgroundColor: COLORS.surfaceElevated },
                          ]}>
                          <NeuralGlyph symbol={node.sym} size={18} color={active ? node.accent : COLORS.textSecondary} />
                        </View>
                        <Text style={[styles.atlasCode, active && { color: node.accent }]}>{node.code}</Text>
                      </TouchableOpacity>
                      {idx < ATLAS_NODES.length - 1 && (
                        <View style={[styles.atlasLink, idx < selectedAtlasIdx && { backgroundColor: selectedNode.accent }]} />
                      )}
                    </React.Fragment>
                  );
                })}
              </View>
              <View style={styles.atlasPreviewRow}>
                <View style={styles.flex1}>
                  <Text style={[styles.atlasPreviewName, { color: selectedNode.accent }]}>
                    SECTOR {selectedNode.code} · {selectedNode.name}
                  </Text>
                  <Text style={styles.atlasPreviewMeta}>{selectedNode.meta}</Text>
                </View>
                <TouchableOpacity
                  style={[styles.atlasDeployBtn, { borderColor: selectedNode.accent }]}
                  onPress={() => {
                    soundEngine.playButton();
                    navigation.navigate('Expedition');
                  }}>
                  <Text style={[styles.atlasDeployText, { color: selectedNode.accent }]}>DEPLOY →</Text>
                </TouchableOpacity>
              </View>
            </Animated.View>

            {/* Primary Monolith Play CTA */}
            <View style={styles.ctaRow}>
              <TouchableOpacity
                activeOpacity={0.88}
                style={styles.playMonolith}
                onPress={() => {
                  soundEngine.playButton();
                  navigation.navigate('Expedition');
                }}>
                <Text style={styles.playMonolithText}>ENTER EXPEDITION</Text>
                <Text style={styles.playArrow}>→</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.secondaryAction}
                onPress={() => {
                  soundEngine.playButton();
                  navigation.navigate('MiniGames');
                }}>
                <Text style={styles.secondaryText}>6 DRILLS</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.secondaryAction}
                onPress={() => {
                  soundEngine.playButton();
                  setStoryOpen(true);
                }}>
                <Text style={styles.secondaryText}>STORY</Text>
              </TouchableOpacity>
            </View>

            {/* Telemetry Ruler */}
            <View style={styles.ruler}>
              <View style={styles.rulerStat}>
                <Text style={styles.rulerNum}>{String(level).padStart(2, '0')}</Text>
                <Text style={TYPE.micro}>LEVEL</Text>
              </View>
              <View style={styles.rulerDivider} />
              <View style={styles.rulerStat}>
                <Text style={[styles.rulerNum, { color: COLORS.volt }]}>{neuralShards}</Text>
                <Text style={TYPE.micro}>SHARDS</Text>
              </View>
              <View style={styles.rulerDivider} />
              <View style={styles.xpCol}>
                <View style={styles.xpHeader}>
                  <Text style={TYPE.micro}>XP PROGRESS</Text>
                  <Text style={styles.xpMono}>{xpInLevel}/250</Text>
                </View>
                <View style={styles.xpTrack}>
                  <View style={[styles.xpFill, { width: `${xpPct}%` }]} />
                </View>
              </View>
            </View>
          </View>

          {/* Right: Editorial Ticker — World Event + Guardian Threats */}
          <View style={[styles.heroRight, isWide && styles.heroRightWide]}>
            {activeEvent && (
              <View style={styles.eventStrip}>
                <Text style={styles.eventTag}>ACTIVE ANOMALY · {activeEvent.reward_multiplier}X SHARDS</Text>
                <Text style={styles.eventTitle}>{activeEvent.title}</Text>
                <Text style={styles.eventDesc}>{activeEvent.description}</Text>
              </View>
            )}

            <View style={styles.blockHeader}>
              <Text style={TYPE.micro}>GUARDIAN THREATS</Text>
              <Text style={styles.blockCount}>04</Text>
            </View>

            {bosses.map((b: any, i: number) => (
              <TouchableOpacity
                key={b.id}
                activeOpacity={0.82}
                onPress={() => {
                  soundEngine.playButton();
                  navigation.navigate('BossArena', { boss: b });
                }}
                style={styles.bossRowItem}>
                <Text style={styles.bossIndex}>0{i + 1}</Text>
                <View style={styles.flex1}>
                  <Text style={styles.bossName}>{b.name}</Text>
                  <Text style={styles.bossSub}>{b.title} · {b.maxHp} HP</Text>
                </View>
                <Text style={[styles.bossAction, { color: b.accent }]}>ENGAGE →</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Directives & Season Progression */}
        <View style={[styles.lowerGrid, isWide && styles.lowerGridWide]}>
          <View style={styles.lowerCol}>
            <View style={styles.blockHeader}>
              <Text style={TYPE.micro}>ACTIVE DIRECTIVES</Text>
              <Text style={styles.blockCount}>{missions.length}</Text>
            </View>
            {missions.map((m: any) => {
              const prog = Math.min(m.target, missionsProgress[m.metric] || 0);
              const done = prog >= m.target;
              const claimed = claimedMissions.includes(m.id);
              return (
                <View key={m.id} style={styles.directiveRow}>
                  <View style={styles.flex1}>
                    <Text style={styles.directivePeriod}>{`${m.period.toUpperCase()} // +${m.xpReward} XP · +${m.shardReward} SHARDS`}</Text>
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
              );
            })}
          </View>

          <View style={styles.lowerCol}>
            <View style={styles.blockHeader}>
              <Text style={TYPE.micro}>SEASON PASS · TIER {seasonLevel}</Text>
              <Text style={styles.blockCount}>{seasonXp} XP</Text>
            </View>
            {seasonRewards.map((sr: any) => {
              const unlocked = seasonXp >= sr.xpRequired;
              const claimed = claimedSeason.includes(sr.level);
              return (
                <View key={sr.level} style={styles.directiveRow}>
                  <Text style={styles.bossIndex}>T{sr.level}</Text>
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
              );
            })}
          </View>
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
  scroll: { padding: 20, paddingBottom: 48 },
  container: { width: '100%', maxWidth: CONTENT_MAX_WIDTH, alignSelf: 'center', gap: 28 },
  flex1: { flex: 1 },
  splitHero: { gap: 24 },
  splitHeroWide: { flexDirection: 'row', alignItems: 'flex-start', gap: 32 },
  heroLeft: { gap: 18 },
  heroLeftWide: { flex: 1.35 },
  heroRight: {
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 18,
    gap: 10,
  },
  heroRightWide: {
    flex: 1,
    borderTopWidth: 0,
    borderLeftWidth: 1,
    borderLeftColor: COLORS.border,
    paddingTop: 0,
    paddingLeft: 24,
  },
  eyebrowRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  liveDot: { width: 7, height: 7, backgroundColor: COLORS.primary },
  heroTitle: {
    fontSize: 34,
    fontWeight: '900',
    letterSpacing: -1.1,
    lineHeight: 38,
    color: COLORS.textPrimary,
  },
  heroSub: { color: COLORS.textSecondary, fontSize: 13, fontWeight: '600' },
  atlasBox: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.sm,
    padding: 16,
    gap: 12,
  },
  atlasTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  atlasLabel: { ...TYPE.micro, color: COLORS.textMuted },
  pulseBtn: {
    borderWidth: 1,
    borderColor: COLORS.borderHighlight,
    borderRadius: RADIUS.xs,
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: COLORS.surfaceSolid,
  },
  pulseBtnText: { ...TYPE.micro, fontSize: 9, color: COLORS.cyan },
  atlasPreviewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  atlasPreviewName: { ...TYPE.micro, fontWeight: '800', fontSize: 11 },
  atlasPreviewMeta: { ...TYPE.mono, color: COLORS.textSecondary, fontSize: 10, marginTop: 2 },
  atlasDeployBtn: {
    borderWidth: 1,
    borderRadius: RADIUS.xs,
    paddingHorizontal: 10,
    paddingVertical: 7,
    backgroundColor: COLORS.surfaceSolid,
  },
  atlasDeployText: { ...TYPE.micro, fontWeight: '800', fontSize: 10 },
  atlasRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  atlasNode: { alignItems: 'center', gap: 6 },
  atlasCircle: {
    width: 44,
    height: 44,
    borderRadius: 2,
    borderWidth: 1.5,
    backgroundColor: COLORS.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  atlasCode: { ...TYPE.mono, color: COLORS.textSecondary, fontSize: 10, fontWeight: '700' },
  atlasLink: { flex: 1, height: 1, backgroundColor: COLORS.borderHighlight, marginHorizontal: 6, marginBottom: 16 },
  ctaRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  playMonolith: {
    flex: 1,
    minWidth: 190,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.xs,
    paddingHorizontal: 20,
    paddingVertical: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  playMonolithText: { color: '#090A0F', fontSize: 13, fontWeight: '900', letterSpacing: 1.6 },
  playArrow: { color: '#090A0F', fontSize: 18, fontWeight: '900' },
  secondaryAction: {
    borderWidth: 1,
    borderColor: COLORS.borderHighlight,
    borderRadius: RADIUS.xs,
    paddingHorizontal: 14,
    paddingVertical: 15,
    justifyContent: 'center',
  },
  secondaryText: { color: COLORS.textPrimary, fontSize: 11, fontWeight: '800', letterSpacing: 1.4 },
  ruler: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 12,
    gap: 14,
  },
  rulerStat: { gap: 2 },
  rulerNum: { ...TYPE.mono, fontSize: 22, fontWeight: '900', color: COLORS.textPrimary },
  rulerDivider: { width: 1, height: 32, backgroundColor: COLORS.border },
  xpCol: { flex: 1, gap: 6 },
  xpHeader: { flexDirection: 'row', justifyContent: 'space-between' },
  xpMono: { ...TYPE.mono, color: COLORS.textSecondary, fontSize: 10 },
  xpTrack: { height: 4, backgroundColor: 'rgba(242, 239, 233, 0.1)' },
  xpFill: { height: '100%', backgroundColor: COLORS.volt },
  eventStrip: {
    borderLeftWidth: 3,
    borderLeftColor: COLORS.volt,
    backgroundColor: COLORS.surface,
    padding: 14,
    gap: 4,
    marginBottom: 8,
  },
  eventTag: { ...TYPE.micro, color: COLORS.volt },
  eventTitle: { color: COLORS.textPrimary, fontSize: 15, fontWeight: '800' },
  eventDesc: { color: COLORS.textSecondary, fontSize: 12 },
  blockHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingBottom: 8,
    marginBottom: 4,
  },
  blockCount: { ...TYPE.mono, color: COLORS.textMuted, fontSize: 11 },
  bossRowItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(242, 239, 233, 0.06)',
  },
  bossIndex: { ...TYPE.mono, color: COLORS.textMuted, fontSize: 12, width: 24 },
  bossName: { color: COLORS.textPrimary, fontSize: 13, fontWeight: '800', letterSpacing: 0.4 },
  bossSub: { color: COLORS.textSecondary, fontSize: 11, marginTop: 2 },
  bossAction: { ...TYPE.mono, fontSize: 11, fontWeight: '800' },
  lowerGrid: { gap: 24 },
  lowerGridWide: { flexDirection: 'row', gap: 32 },
  lowerCol: { flex: 1, gap: 6 },
  directiveRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(242, 239, 233, 0.06)',
  },
  directivePeriod: { ...TYPE.mono, color: COLORS.textMuted, fontSize: 10 },
  directiveTitle: { color: COLORS.textPrimary, fontSize: 13, fontWeight: '700', marginTop: 2 },
  claimBtn: {
    backgroundColor: COLORS.volt,
    borderRadius: RADIUS.xs,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  claimBtnPending: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  claimText: { ...TYPE.mono, color: '#090A0F', fontSize: 10, fontWeight: '900' },
  claimTextPending: { color: COLORS.textMuted },
  claimedText: { ...TYPE.mono, color: COLORS.success, fontSize: 10, fontWeight: '800' },
});

export default CommandCenterScreen;
