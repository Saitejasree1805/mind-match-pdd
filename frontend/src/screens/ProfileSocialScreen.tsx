import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useOdyssey } from '../context/OdysseyContext';
import { API_BASE } from '../config';
import GlassCard from '../components/GlassCard';
import { COLORS, CONTENT_MAX_WIDTH, GLASS_CARD, RADIUS } from '../theme';
import { soundEngine } from '../utils/soundEngine';

const ProfileSocialScreen: React.FC = () => {
  const { user, isAdmin, authHeaders, addToast, logout } = useAuth();
  const { odysseyState, neuralShards, updateSettings } = useOdyssey();
  const navigation = useNavigation<any>();

  const [tab, setTab] = useState<'profile' | 'clans' | 'friends' | 'ranks'>('profile');
  const [clans, setClans] = useState<any[]>([]);
  const [myClanId, setMyClanId] = useState<string | null>(null);
  const [clanName, setClanName] = useState('');
  const [clanTag, setClanTag] = useState('');
  const [friends, setFriends] = useState<any[]>([]);
  const [searchQ, setSearchQ] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [leaders, setLeaders] = useState<any[]>([]);
  const [muted, setMuted] = useState(soundEngine.isMuted());

  const loadSocial = useCallback(async () => {
    try {
      const [clRes, frRes, lbRes] = await Promise.all([
        axios.get(`${API_BASE}/social/clans`, authHeaders()),
        axios.get(`${API_BASE}/social/friends`, authHeaders()),
        axios.get(`${API_BASE}/game/leaderboard?difficulty=medium`, authHeaders()),
      ]);
      if (clRes.data.success) {
        setClans(clRes.data.clans || []);
        setMyClanId(clRes.data.myClanId || null);
      }
      if (frRes.data.success) setFriends(frRes.data.friends || []);
      if (lbRes.data.success) setLeaders(lbRes.data.leaderboard || []);
    } catch {
      // ignore
    }
  }, [authHeaders]);

  useEffect(() => {
    loadSocial();
  }, [loadSocial]);

  const handleCreateClan = async () => {
    if (!clanName.trim() || !clanTag.trim()) return;
    try {
      const { data } = await axios.post(`${API_BASE}/social/clans`, { name: clanName, tag: clanTag }, authHeaders());
      if (data.success) {
        addToast('Clan created!', 'success');
        setClanName('');
        setClanTag('');
        loadSocial();
      }
    } catch (err: any) {
      addToast(err.response?.data?.message || 'Could not create clan', 'error');
    }
  };

  const handleJoinClan = async (clanId: string) => {
    try {
      const { data } = await axios.post(`${API_BASE}/social/clans/join`, { clanId }, authHeaders());
      if (data.success) {
        addToast(data.message, 'success');
        loadSocial();
      }
    } catch {
      addToast('Failed to join clan', 'error');
    }
  };

  const handleSearch = async () => {
    if (!searchQ.trim()) return;
    try {
      const { data } = await axios.get(`${API_BASE}/social/search?q=${encodeURIComponent(searchQ)}`, authHeaders());
      if (data.success) setSearchResults(data.players || []);
    } catch {
      // ignore
    }
  };

  const handleAddFriend = async (p: any) => {
    try {
      const { data } = await axios.post(
        `${API_BASE}/social/friends/add`,
        { friendId: p._id, username: p.username, points: p.points },
        authHeaders(),
      );
      if (data.success) {
        addToast(`Added ${p.username}!`, 'success');
        loadSocial();
      }
    } catch {
      // ignore
    }
  };

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.scroll}>
      <View style={styles.container}>
        <View style={styles.tabs}>
          {([
            { id: 'profile', label: '👤 Profile' },
            { id: 'clans', label: '🏰 Clans' },
            { id: 'friends', label: '🤝 Friends' },
            { id: 'ranks', label: '🏆 Ranks' },
          ] as const).map(t => (
            <TouchableOpacity
              key={t.id}
              style={[styles.tab, tab === t.id && styles.tabActive]}
              onPress={() => setTab(t.id)}>
              <Text style={[styles.tabText, tab === t.id && styles.tabTextActive]}>{t.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {tab === 'profile' && (
          <View style={styles.stack}>
            <GlassCard style={styles.profileCard}>
              <Text style={styles.avatar}>🧠</Text>
              <View style={styles.flex1}>
                <Text style={styles.username}>{user?.username}</Text>
                <Text style={styles.sub}>
                  Lv.{odysseyState?.level || 1} · {odysseyState?.active_title || 'Neural Initiate'} · 💠 {neuralShards}
                </Text>
                <Text style={styles.sub}>
                  Rank: {odysseyState?.ranked_tier || 'Bronze'} ({odysseyState?.ranked_elo || 1000} ELO)
                </Text>
              </View>
            </GlassCard>

            <GlassCard style={styles.stack}>
              <Text style={styles.sectionTitle}>⚙️ Audio & Accessibility</Text>
              <View style={styles.settingRow}>
                <Text style={styles.settingLabel}>Sound Effects</Text>
                <TouchableOpacity
                  style={styles.toggleBtn}
                  onPress={() => {
                    const m = soundEngine.toggleMute();
                    setMuted(m);
                    updateSettings({ sfxVolume: m ? 0 : 1 });
                  }}>
                  <Text style={styles.toggleText}>{muted ? '🔇 Muted' : '🔊 Enabled'}</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.settingRow}>
                <Text style={styles.settingLabel}>Reduced Motion</Text>
                <TouchableOpacity
                  style={styles.toggleBtn}
                  onPress={() => updateSettings({ reducedMotion: !odysseyState?.settings?.reducedMotion })}>
                  <Text style={styles.toggleText}>
                    {odysseyState?.settings?.reducedMotion ? '✓ On' : 'Off'}
                  </Text>
                </TouchableOpacity>
              </View>
            </GlassCard>

            {isAdmin && (
              <TouchableOpacity
                style={styles.adminBtn}
                onPress={() => navigation.navigate('AdminPanel')}>
                <Text style={styles.adminText}>⚙️ Open Admin Command Center</Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
              <Text style={styles.logoutText}>👋 Logout</Text>
            </TouchableOpacity>
          </View>
        )}

        {tab === 'clans' && (
          <View style={styles.stack}>
            <GlassCard style={styles.stack}>
              <Text style={styles.sectionTitle}>🏰 Create a Clan</Text>
              <View style={styles.rowGap}>
                <TextInput
                  style={[styles.input, styles.flex1]}
                  placeholder="Clan Name"
                  placeholderTextColor={COLORS.textMuted}
                  value={clanName}
                  onChangeText={setClanName}
                />
                <TextInput
                  style={[styles.input, { width: 84 }]}
                  placeholder="TAG"
                  placeholderTextColor={COLORS.textMuted}
                  value={clanTag}
                  onChangeText={t => setClanTag(t.toUpperCase())}
                  maxLength={5}
                />
              </View>
              <TouchableOpacity style={styles.primaryBtn} onPress={handleCreateClan}>
                <Text style={styles.btnText}>Create Clan</Text>
              </TouchableOpacity>
            </GlassCard>

            <Text style={styles.sectionTitle}>🌐 Clan Headquarters</Text>
            {clans.map(c => (
              <GlassCard key={c.id} style={styles.listRow}>
                <View style={styles.flex1}>
                  <Text style={styles.username}>[{c.tag}] {c.name}</Text>
                  <Text style={styles.sub}>{c.description || 'Competitive Neural Squad'} · 💎 {c.total_points}</Text>
                </View>
                {myClanId === c.id ? (
                  <Text style={styles.joinedTag}>✓ Joined</Text>
                ) : (
                  <TouchableOpacity style={styles.actionBtn} onPress={() => handleJoinClan(c.id)}>
                    <Text style={styles.actionText}>Join</Text>
                  </TouchableOpacity>
                )}
              </GlassCard>
            ))}
          </View>
        )}

        {tab === 'friends' && (
          <View style={styles.stack}>
            <GlassCard style={styles.rowGap}>
              <TextInput
                style={[styles.input, styles.flex1]}
                placeholder="Search explorer username…"
                placeholderTextColor={COLORS.textMuted}
                value={searchQ}
                onChangeText={setSearchQ}
                onSubmitEditing={handleSearch}
              />
              <TouchableOpacity style={styles.actionBtn} onPress={handleSearch}>
                <Text style={styles.actionText}>Search</Text>
              </TouchableOpacity>
            </GlassCard>

            {searchResults.map(p => (
              <GlassCard key={p._id} style={styles.listRow}>
                <View style={styles.flex1}>
                  <Text style={styles.username}>{p.username}</Text>
                  <Text style={styles.sub}>💎 {p.points} pts</Text>
                </View>
                <TouchableOpacity style={styles.actionBtn} onPress={() => handleAddFriend(p)}>
                  <Text style={styles.actionText}>+ Add</Text>
                </TouchableOpacity>
              </GlassCard>
            ))}

            <Text style={styles.sectionTitle}>🤝 Friends ({friends.length})</Text>
            {friends.length === 0 ? (
              <GlassCard>
                <Text style={styles.sub}>No friends added yet. Search explorers above!</Text>
              </GlassCard>
            ) : (
              friends.map(f => (
                <GlassCard key={f._id} style={styles.listRow}>
                  <View style={styles.flex1}>
                    <Text style={styles.username}>🟢 {f.username}</Text>
                    <Text style={styles.sub}>💎 {f.points} pts</Text>
                  </View>
                  <TouchableOpacity
                    style={styles.actionBtn}
                    onPress={() => navigation.navigate('CyberArena')}>
                    <Text style={styles.actionText}>⚔️ Duel</Text>
                  </TouchableOpacity>
                </GlassCard>
              ))
            )}
          </View>
        )}

        {tab === 'ranks' && (
          <View style={styles.stack}>
            <Text style={styles.sectionTitle}>🏆 Global Leaderboard (Medium)</Text>
            {leaders.map((l, i) => (
              <GlassCard key={l._id} style={styles.listRow}>
                <Text style={styles.rankBadge}>#{i + 1}</Text>
                <View style={styles.flex1}>
                  <Text style={styles.username}>{l.username}</Text>
                  <Text style={styles.sub}>{l.timeSpent}s · {l.moves} moves</Text>
                </View>
                <Text style={styles.points}>💎 {l.score}</Text>
              </GlassCard>
            ))}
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
  tabs: { ...GLASS_CARD, flexDirection: 'row', borderRadius: RADIUS.pill, padding: 5 },
  tab: { flex: 1, paddingVertical: 10, borderRadius: RADIUS.pill, alignItems: 'center' },
  tabActive: { backgroundColor: COLORS.primary },
  tabText: { color: COLORS.textSecondary, fontWeight: '700', fontSize: 12 },
  tabTextActive: { color: COLORS.textPrimary },
  stack: { gap: 12 },
  profileCard: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  avatar: { fontSize: 38 },
  username: { color: COLORS.textPrimary, fontSize: 16, fontWeight: '800' },
  sub: { color: COLORS.textSecondary, fontSize: 12, marginTop: 2 },
  sectionTitle: { color: COLORS.textPrimary, fontSize: 16, fontWeight: '800' },
  settingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  settingLabel: { color: COLORS.textPrimary, fontSize: 14, fontWeight: '600' },
  toggleBtn: {
    backgroundColor: COLORS.glassStrong,
    borderWidth: 1,
    borderColor: COLORS.borderHighlight,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  toggleText: { color: COLORS.cyan, fontWeight: '800', fontSize: 12 },
  adminBtn: {
    backgroundColor: 'rgba(155, 92, 255, 0.2)',
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderRadius: RADIUS.pill,
    paddingVertical: 14,
    alignItems: 'center',
  },
  adminText: { color: COLORS.textPrimary, fontWeight: '800', fontSize: 14 },
  logoutBtn: {
    backgroundColor: 'rgba(255, 54, 93, 0.16)',
    borderWidth: 1,
    borderColor: COLORS.danger,
    borderRadius: RADIUS.pill,
    paddingVertical: 14,
    alignItems: 'center',
  },
  logoutText: { color: '#fda4af', fontWeight: '800', fontSize: 14 },
  rowGap: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  input: {
    backgroundColor: COLORS.glass,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: COLORS.textPrimary,
  },
  primaryBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.pill,
    paddingVertical: 12,
    alignItems: 'center',
  },
  btnText: { color: COLORS.textPrimary, fontWeight: '800' },
  listRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  actionBtn: {
    backgroundColor: COLORS.cyan,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  actionText: { color: '#050711', fontWeight: '900', fontSize: 12 },
  joinedTag: { color: COLORS.success, fontWeight: '800', fontSize: 12 },
  rankBadge: { color: COLORS.gold, fontWeight: '900', fontSize: 16, width: 36 },
  points: { color: COLORS.cyan, fontWeight: '800', fontSize: 14 },
});

export default ProfileSocialScreen;
