import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  useWindowDimensions,
  Platform,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { API_BASE } from '../config';
import GlassCard from '../components/GlassCard';
import { COLORS, CONTENT_MAX_WIDTH, GLASS_CARD, RADIUS } from '../theme';

const DashboardScreen: React.FC = () => {
  const { user, authHeaders, addToast, logout } = useAuth();
  const navigation = useNavigation<any>();
  const { width } = useWindowDimensions();
  const isDesktopWeb = Platform.OS === 'web' && width >= 768;
  const [statsData, setStatsData] = useState<any>(null);
  const [challenges, setChallenges] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      const [statsRes, challengesRes] = await Promise.all([
        axios.get(`${API_BASE}/game/stats`, authHeaders()),
        axios.get(`${API_BASE}/challenges`, authHeaders()),
      ]);
      if (statsRes.data.success) {
        setStatsData(statsRes.data);
      }
      if (challengesRes.data.success) {
        setChallenges(challengesRes.data.challenges || []);
      }
    } catch {
      addToast('Failed to load dashboard data.', 'error');
    } finally {
      setLoading(false);
    }
  }, [authHeaders, addToast]);

  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [fetchData]),
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.cyan} />
      </View>
    );
  }

  const summaryStats = statsData?.summaryStats || user?.stats || {};
  const unlockedAchievements = statsData?.unlockedAchievements || [];
  const allAchievements = statsData?.allAchievements || [];
  const cognitiveTrend = statsData?.cognitiveTrend || [];
  const streak = statsData?.streak || { count: 0 };

  const avgAccuracy =
    cognitiveTrend.length > 0
      ? Math.round(cognitiveTrend.reduce((s: number, i: any) => s + (i.spatialAccuracy || 75), 0) / cognitiveTrend.length)
      : 75;
  const avgAttention =
    cognitiveTrend.length > 0
      ? Math.round(cognitiveTrend.reduce((s: number, i: any) => s + (i.attentionScore || 80), 0) / cognitiveTrend.length)
      : 80;

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.scroll}>
      <View style={styles.container}>
        <GlassCard style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarEmoji}>🧠</Text>
          </View>
          <View style={styles.flex1}>
            <Text style={styles.username}>{user?.username}</Text>
            <Text style={styles.roleTag}>
              {user?.role === 'admin' ? '🛡️ Admin' : user?.isGuest ? '👤 Guest Mode' : '⭐ Neural Cadet'}
            </Text>
            <View style={styles.miniStats}>
              <View style={styles.pillGold}>
                <Text style={styles.streak}>🔥 {streak?.count || 0}d streak</Text>
              </View>
              <View style={styles.pillCyan}>
                <Text style={styles.points}>💎 {summaryStats.points || 0} pts</Text>
              </View>
            </View>
          </View>
          <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </GlassCard>

        <GlassCard style={styles.card}>
          <Text style={styles.cardTitle}>🧠 Cognitive Index (Last {cognitiveTrend.length} Games)</Text>
          <View style={styles.barRow}>
            <Text style={styles.barLabel}>Spatial Accuracy</Text>
            <View style={styles.barTrack}>
              <View style={[styles.barFill, { width: `${avgAccuracy}%`, backgroundColor: COLORS.success }]} />
            </View>
            <Text style={styles.barVal}>{avgAccuracy}%</Text>
          </View>
          <View style={styles.barRow}>
            <Text style={styles.barLabel}>Attention Focus</Text>
            <View style={styles.barTrack}>
              <View style={[styles.barFill, { width: `${avgAttention}%`, backgroundColor: COLORS.cyan }]} />
            </View>
            <Text style={styles.barVal}>{avgAttention}%</Text>
          </View>
        </GlassCard>

        <View style={styles.metricsGrid}>
          {[
            { icon: '👑', val: summaryStats.bestScore || 0, lbl: 'Best Score' },
            { icon: '🎮', val: summaryStats.gamesPlayed || 0, lbl: 'Games' },
            { icon: '⚡', val: `${summaryStats.avgCompletionTime || 0}s`, lbl: 'Avg Time' },
            { icon: '🖱', val: summaryStats.totalMoves || 0, lbl: 'Total Moves' },
          ].map((m, idx) => (
            <View key={idx} style={[styles.metricBox, isDesktopWeb && styles.metricBoxDesktop]}>
              <Text style={styles.metricIcon}>{m.icon}</Text>
              <Text style={styles.metricVal}>{m.val}</Text>
              <Text style={styles.metricLbl}>{m.lbl}</Text>
            </View>
          ))}
        </View>

        <Text style={styles.sectionTitle}>🎯 Daily Challenges</Text>
        {challenges.length === 0 ? (
          <GlassCard>
            <Text style={styles.emptyText}>No active challenges today.</Text>
          </GlassCard>
        ) : (
          challenges.map(ch => (
            <GlassCard key={ch._id} style={styles.challengeCard}>
              <View style={styles.flex1}>
                <Text style={styles.chTitle}>{ch.title} · {ch.difficulty.toUpperCase()}</Text>
                <Text style={styles.chDesc}>{ch.description}</Text>
                <Text style={styles.chMeta}>
                  ⏱️ &lt;= {ch.targetTime}s · 🖱️ &lt;= {ch.targetMoves} · 💎 +{ch.pointsReward}
                </Text>
              </View>
              <TouchableOpacity
                style={styles.chBtn}
                onPress={() => {
                  addToast(`Starting ${ch.title}! 🎯`, 'info');
                  navigation.navigate('Solo', { challenge: ch });
                }}>
                <Text style={styles.chBtnText}>⚡ Play</Text>
              </TouchableOpacity>
            </GlassCard>
          ))
        )}

        <Text style={styles.sectionTitle}>🏆 Neural Achievements</Text>
        {allAchievements.map((ach: any) => {
          const unlocked = unlockedAchievements.some((u: any) => u.id === ach.id);
          return (
            <View key={ach.id} style={[styles.achRow, !unlocked && styles.achLocked]}>
              <Text style={styles.achIcon}>{ach.badgeUrl}</Text>
              <View style={styles.flex1}>
                <Text style={styles.achName}>{ach.name}</Text>
                <Text style={styles.achDesc}>{ach.description}</Text>
              </View>
              {unlocked && <Text style={styles.unlockedTag}>UNLOCKED</Text>}
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { padding: 16, paddingBottom: 28 },
  container: { width: '100%', maxWidth: CONTENT_MAX_WIDTH, alignSelf: 'center', gap: 14 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  flex1: { flex: 1 },
  profileCard: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(124, 58, 237, 0.22)',
    borderWidth: 1,
    borderColor: 'rgba(196, 181, 253, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarEmoji: { fontSize: 28 },
  username: { color: COLORS.textPrimary, fontSize: 18, fontWeight: '800' },
  roleTag: { color: COLORS.primaryLight, fontSize: 12, marginTop: 2 },
  miniStats: { flexDirection: 'row', gap: 8, marginTop: 6, flexWrap: 'wrap' },
  pillGold: {
    backgroundColor: 'rgba(245, 158, 11, 0.14)',
    borderRadius: RADIUS.pill,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  pillCyan: {
    backgroundColor: 'rgba(6, 182, 212, 0.14)',
    borderRadius: RADIUS.pill,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  streak: { color: COLORS.gold, fontWeight: '700', fontSize: 11 },
  points: { color: COLORS.cyan, fontWeight: '700', fontSize: 11 },
  logoutBtn: {
    backgroundColor: 'rgba(239, 68, 68, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.4)',
    borderRadius: RADIUS.pill,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  logoutText: { color: '#fca5a5', fontWeight: '700', fontSize: 12 },
  card: { gap: 10 },
  cardTitle: { color: COLORS.textPrimary, fontWeight: '700', fontSize: 14 },
  barRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  barLabel: { width: 105, color: COLORS.textSecondary, fontSize: 12 },
  barTrack: { flex: 1, height: 8, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 4, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 4 },
  barVal: { width: 38, color: COLORS.textPrimary, fontWeight: '700', fontSize: 12, textAlign: 'right' },
  metricsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  metricBox: {
    ...GLASS_CARD,
    flexBasis: '46%',
    flexGrow: 1,
    minWidth: 140,
    borderRadius: RADIUS.lg,
    padding: 16,
    alignItems: 'center',
    gap: 4,
  },
  metricBoxDesktop: {
    flexBasis: '22%',
    minWidth: 120,
  },
  metricIcon: { fontSize: 20 },
  metricVal: { color: COLORS.textPrimary, fontSize: 20, fontWeight: '800' },
  metricLbl: { color: COLORS.textMuted, fontSize: 12 },
  sectionTitle: { color: COLORS.textPrimary, fontSize: 17, fontWeight: '800', marginTop: 6 },
  emptyText: { color: COLORS.textMuted, fontSize: 13 },
  challengeCard: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  chTitle: { color: COLORS.textPrimary, fontWeight: '700', fontSize: 14 },
  chDesc: { color: COLORS.textSecondary, fontSize: 12, marginTop: 2 },
  chMeta: { color: COLORS.textMuted, fontSize: 11, marginTop: 6 },
  chBtn: {
    backgroundColor: COLORS.gold,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  chBtnText: { color: '#050814', fontWeight: '900', fontSize: 12 },
  achRow: {
    ...GLASS_CARD,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: RADIUS.lg,
    padding: 14,
    gap: 12,
  },
  achLocked: { opacity: 0.42 },
  achIcon: { fontSize: 24 },
  achName: { color: COLORS.textPrimary, fontWeight: '700', fontSize: 14 },
  achDesc: { color: COLORS.textSecondary, fontSize: 12 },
  unlockedTag: { color: COLORS.gold, fontSize: 10, fontWeight: '800' },
});

export default DashboardScreen;
