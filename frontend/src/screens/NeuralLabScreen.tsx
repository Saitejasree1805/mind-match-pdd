import React, { useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useOdyssey } from '../context/OdysseyContext';
import { API_BASE } from '../config';
import GlassCard from '../components/GlassCard';
import CognitiveProfile from '../components/CognitiveProfile';
import { COLORS, CONTENT_MAX_WIDTH, GLASS_CARD, RADIUS } from '../theme';
import { Difficulty } from '../hooks/useGame';

const AVATAR_COLORS = ['#00E5FF', '#9B5CFF', '#C026FF', '#27F5A5', '#f59e0b'];

const NeuralLabScreen: React.FC = () => {
  const { authHeaders, addToast } = useAuth();
  const {
    odysseyState,
    neuralShards,
    catalogs,
    updateAvatar,
    companionAction,
    unlockSkillNode,
    upgradePower,
  } = useOdyssey();
  const navigation = useNavigation<any>();

  const [tab, setTab] = useState<'intelligence' | 'avatar' | 'companions' | 'armory'>('intelligence');
  const [statsData, setStatsData] = useState<any>(null);

  const fetchStats = useCallback(async () => {
    try {
      const { data } = await axios.get(`${API_BASE}/game/stats`, authHeaders());
      if (data.success) setStatsData(data);
    } catch {
      // ignore
    }
  }, [authHeaders]);

  useFocusEffect(
    useCallback(() => {
      fetchStats();
    }, [fetchStats]),
  );

  const cognitiveProfile = statsData?.cognitiveProfile || {
    spatialAccuracy: 75,
    recallSpeed: 72,
    retention: 78,
    attentionFocus: 80,
    stressResilience: 74,
  };

  const cosmetics = catalogs?.cosmetics || [];
  const unlockedCosmetics = odysseyState?.unlocked_cosmetics || [];
  const avatar = odysseyState?.avatar || {};
  const companions = catalogs?.companions || [];
  const compState = odysseyState?.companions || {};
  const equippedComp = odysseyState?.equipped_companion;
  const powers = catalogs?.powers || [];
  const powerLevels = odysseyState?.power_levels || {};
  const skillTree = catalogs?.skillTree || [];
  const unlockedSkills = odysseyState?.skill_tree || [];

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.scroll}>
      <View style={styles.container}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.title}>🧬 Neural Lab</Text>
            <Text style={styles.subtitle}>AI Analytics · Avatar · Companions · Armory</Text>
          </View>
          <View style={styles.shardsPill}>
            <Text style={styles.shardsVal}>💠 {neuralShards}</Text>
          </View>
        </View>

        <View style={styles.tabs}>
          {([
            { id: 'intelligence', label: '🧠 AI Lab' },
            { id: 'avatar', label: '👤 Avatar' },
            { id: 'companions', label: '🤖 Allies' },
            { id: 'armory', label: '⚡ Armory' },
          ] as const).map(t => (
            <TouchableOpacity
              key={t.id}
              style={[styles.tab, tab === t.id && styles.tabActive]}
              onPress={() => setTab(t.id)}>
              <Text style={[styles.tabText, tab === t.id && styles.tabTextActive]}>{t.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {tab === 'intelligence' && (
          <View style={styles.stack}>
            <CognitiveProfile
              profile={cognitiveProfile}
              calibration={statsData?.calibration || null}
              frictionMap={statsData?.latestFrictionMap || {}}
              onStartCalibration={(diff: Difficulty) => {
                addToast('Starting 60s Neural Calibration!', 'info');
                navigation.navigate('Expedition', { calibrationDifficulty: diff });
              }}
            />
            <TouchableOpacity
              style={styles.miniBtn}
              onPress={() => navigation.navigate('MiniGames')}>
              <Text style={styles.miniBtnText}>🧪 Open 6 Cognitive Mini-Games ▶</Text>
            </TouchableOpacity>
          </View>
        )}

        {tab === 'avatar' && (
          <View style={styles.stack}>
            <GlassCard style={styles.avatarPreview}>
              <View style={[styles.avatarOrb, { borderColor: avatar.color || COLORS.cyan }]}>
                <Text style={styles.avatarEmoji}>{avatar.gender === 'cyber-m' ? '🧑‍🚀' : '👩‍🚀'}</Text>
              </View>
              <Text style={styles.previewTitle}>{odysseyState?.active_title || 'Neural Initiate'}</Text>
              <View style={styles.genderRow}>
                {(['cyber-f', 'cyber-m'] as const).map(g => (
                  <TouchableOpacity
                    key={g}
                    style={[styles.pillBtn, avatar.gender === g && styles.pillActive]}
                    onPress={() => updateAvatar({ equip: { gender: g } })}>
                    <Text style={styles.pillText}>{g === 'cyber-f' ? '👩‍🚀 Cyber-F' : '🧑‍🚀 Cyber-M'}</Text>
                  </TouchableOpacity>
                ))}
              </View>
              <View style={styles.colorRow}>
                {AVATAR_COLORS.map(c => (
                  <TouchableOpacity
                    key={c}
                    onPress={() => updateAvatar({ equip: { color: c } })}
                    style={[styles.colorDot, { backgroundColor: c }, avatar.color === c && styles.colorActive]}
                  />
                ))}
              </View>
            </GlassCard>

            <View style={styles.grid}>
              {cosmetics.map((c: any) => {
                const owned = unlockedCosmetics.includes(c.id);
                const equipped =
                  avatar[c.category] === c.id || odysseyState?.active_title === c.id;
                return (
                  <GlassCard key={c.id} style={styles.itemCard}>
                    <Text style={styles.itemIcon}>{c.icon}</Text>
                    <Text style={styles.itemName}>{c.name}</Text>
                    <Text style={styles.itemRarity}>{c.rarity} · {c.category}</Text>
                    {equipped ? (
                      <Text style={styles.equippedTag}>✓ EQUIPPED</Text>
                    ) : owned ? (
                      <TouchableOpacity
                        style={styles.actionBtn}
                        onPress={() => updateAvatar({ equip: { [c.category]: c.id } })}>
                        <Text style={styles.actionText}>Equip</Text>
                      </TouchableOpacity>
                    ) : (
                      <TouchableOpacity
                        style={styles.buyBtn}
                        onPress={() => updateAvatar({ buyCosmeticId: c.id, equip: { [c.category]: c.id } })}>
                        <Text style={styles.actionText}>💠 {c.cost}</Text>
                      </TouchableOpacity>
                    )}
                  </GlassCard>
                );
              })}
            </View>
          </View>
        )}

        {tab === 'companions' && (
          <View style={styles.stack}>
            {companions.map((comp: any) => {
              const info = compState[comp.id];
              const unlocked = Boolean(info?.unlocked);
              const isEquipped = equippedComp === comp.id;
              const upgradeCost = (info?.level || 1) * 35;
              return (
                <GlassCard key={comp.id} style={styles.compRow}>
                  <Text style={styles.compIcon}>{comp.icon}</Text>
                  <View style={styles.flex1}>
                    <Text style={styles.itemName}>
                      {comp.name} {unlocked ? `· Lv.${info.level}` : ''}
                    </Text>
                    <Text style={styles.compAbility}>{comp.rarity} · {comp.ability}</Text>
                  </View>
                  <View style={styles.compActions}>
                    {!unlocked ? (
                      <TouchableOpacity
                        style={styles.buyBtn}
                        onPress={() => companionAction(comp.id, 'unlock')}>
                        <Text style={styles.actionText}>Unlock 💠 {comp.unlockCost}</Text>
                      </TouchableOpacity>
                    ) : (
                      <>
                        <TouchableOpacity
                          style={[styles.actionBtn, isEquipped && styles.equippedBtn]}
                          onPress={() => companionAction(comp.id, isEquipped ? 'unequip' : 'equip')}>
                          <Text style={styles.actionText}>{isEquipped ? 'Unequip' : 'Equip'}</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={styles.buyBtn}
                          onPress={() => companionAction(comp.id, 'upgrade')}>
                          <Text style={styles.actionText}>↑ 💠 {upgradeCost}</Text>
                        </TouchableOpacity>
                      </>
                    )}
                  </View>
                </GlassCard>
              );
            })}
          </View>
        )}

        {tab === 'armory' && (
          <View style={styles.stack}>
            <Text style={styles.sectionTitle}>⚡ Neural Powers & Relics</Text>
            <View style={styles.grid}>
              {powers.map((p: any) => {
                const lvl = powerLevels[p.id] || 0;
                const cost = p.baseCost + lvl * 25;
                return (
                  <GlassCard key={p.id} style={styles.itemCard}>
                    <Text style={styles.itemIcon}>{p.icon}</Text>
                    <Text style={styles.itemName}>{p.name}</Text>
                    <Text style={styles.itemRarity}>Lv.{lvl} · {p.energyCost} Energy</Text>
                    <Text style={styles.powerDesc}>{p.desc}</Text>
                    <TouchableOpacity style={styles.buyBtn} onPress={() => upgradePower(p.id)}>
                      <Text style={styles.actionText}>{lvl === 0 ? 'Unlock' : 'Upgrade'} 💠 {cost}</Text>
                    </TouchableOpacity>
                  </GlassCard>
                );
              })}
            </View>

            <Text style={styles.sectionTitle}>🌳 Neural Skill Tree</Text>
            {skillTree.map((sk: any) => {
              const active = unlockedSkills.includes(sk.id);
              return (
                <GlassCard key={sk.id} style={styles.compRow}>
                  <Text style={styles.compIcon}>{sk.icon}</Text>
                  <View style={styles.flex1}>
                    <Text style={styles.itemName}>{sk.name}</Text>
                    <Text style={styles.compAbility}>{sk.effect}</Text>
                  </View>
                  {active ? (
                    <Text style={styles.equippedTag}>✓ ACTIVE</Text>
                  ) : (
                    <TouchableOpacity style={styles.buyBtn} onPress={() => unlockSkillNode(sk.id)}>
                      <Text style={styles.actionText}>💠 {sk.cost}</Text>
                    </TouchableOpacity>
                  )}
                </GlassCard>
              );
            })}
          </View>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { padding: 16, paddingBottom: 32 },
  container: { width: '100%', maxWidth: CONTENT_MAX_WIDTH, alignSelf: 'center', gap: 14 },
  flex1: { flex: 1 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 26, fontWeight: '900', color: COLORS.textPrimary },
  subtitle: { fontSize: 12, color: COLORS.textSecondary },
  shardsPill: {
    backgroundColor: 'rgba(0, 229, 255, 0.14)',
    borderWidth: 1,
    borderColor: COLORS.cyan,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  shardsVal: { color: COLORS.cyan, fontWeight: '900', fontSize: 14 },
  tabs: { ...GLASS_CARD, flexDirection: 'row', borderRadius: RADIUS.pill, padding: 5 },
  tab: { flex: 1, paddingVertical: 10, borderRadius: RADIUS.pill, alignItems: 'center' },
  tabActive: { backgroundColor: COLORS.primary },
  tabText: { color: COLORS.textSecondary, fontWeight: '700', fontSize: 12 },
  tabTextActive: { color: COLORS.textPrimary },
  stack: { gap: 12 },
  miniBtn: {
    backgroundColor: COLORS.cyan,
    borderRadius: RADIUS.pill,
    paddingVertical: 14,
    alignItems: 'center',
  },
  miniBtnText: { color: '#050711', fontWeight: '900', fontSize: 14 },
  avatarPreview: { alignItems: 'center', gap: 12 },
  avatarOrb: {
    width: 82,
    height: 82,
    borderRadius: 41,
    borderWidth: 2.5,
    backgroundColor: 'rgba(155, 92, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarEmoji: { fontSize: 40 },
  previewTitle: { color: COLORS.cyan, fontSize: 14, fontWeight: '800' },
  genderRow: { flexDirection: 'row', gap: 8 },
  pillBtn: {
    backgroundColor: COLORS.glass,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  pillActive: { borderColor: COLORS.cyan, backgroundColor: 'rgba(0, 229, 255, 0.18)' },
  pillText: { color: COLORS.textPrimary, fontSize: 12, fontWeight: '700' },
  colorRow: { flexDirection: 'row', gap: 10 },
  colorDot: { width: 26, height: 26, borderRadius: 13 },
  colorActive: { borderWidth: 2.5, borderColor: '#fff' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  itemCard: { flexBasis: '47%', flexGrow: 1, minWidth: 155, alignItems: 'center', gap: 6 },
  itemIcon: { fontSize: 28 },
  itemName: { color: COLORS.textPrimary, fontWeight: '800', fontSize: 14, textAlign: 'center' },
  itemRarity: { color: COLORS.textSecondary, fontSize: 11 },
  powerDesc: { color: COLORS.textSecondary, fontSize: 11, textAlign: 'center' },
  equippedTag: { color: COLORS.success, fontWeight: '900', fontSize: 11 },
  actionBtn: {
    backgroundColor: COLORS.cyan,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  equippedBtn: { backgroundColor: COLORS.glassStrong },
  buyBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  actionText: { color: '#fff', fontWeight: '800', fontSize: 12 },
  compRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  compIcon: { fontSize: 30 },
  compAbility: { color: COLORS.textSecondary, fontSize: 12, marginTop: 2 },
  compActions: { gap: 6, alignItems: 'flex-end' },
  sectionTitle: { color: COLORS.textPrimary, fontSize: 16, fontWeight: '900', marginTop: 4 },
});

export default NeuralLabScreen;
