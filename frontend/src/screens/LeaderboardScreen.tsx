import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { API_BASE } from '../config';
import { COLORS, CONTENT_MAX_WIDTH, GLASS_CARD, RADIUS } from '../theme';
import { Difficulty } from '../hooks/useGame';

const DIFFICULTIES: Difficulty[] = ['easy', 'medium', 'hard'];

const LeaderboardScreen: React.FC = () => {
  const { authHeaders, addToast } = useAuth();
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [leaders, setLeaders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchLeaderboard = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await axios.get(`${API_BASE}/game/leaderboard?difficulty=${difficulty}`, authHeaders());
      if (data.success) {
        setLeaders(data.leaderboard || []);
      }
    } catch {
      addToast('Failed to load leaderboard.', 'error');
    } finally {
      setLoading(false);
    }
  }, [difficulty, authHeaders, addToast]);

  useEffect(() => {
    fetchLeaderboard();
  }, [fetchLeaderboard]);

  const formatTime = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  return (
    <View style={styles.root}>
      <View style={styles.container}>
        <Text style={styles.title}>🏆 Global Leaderboard</Text>
        <Text style={styles.subtitle}>Top cognitive performers</Text>

        <View style={styles.tabs}>
          {DIFFICULTIES.map(d => (
            <TouchableOpacity
              key={d}
              style={[styles.tab, difficulty === d && styles.tabActive]}
              onPress={() => setDifficulty(d)}>
              <Text style={[styles.tabText, difficulty === d && styles.tabTextActive]}>
                {d.charAt(0).toUpperCase() + d.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color={COLORS.cyan} />
          </View>
        ) : leaders.length === 0 ? (
          <View style={styles.center}>
            <Text style={styles.emptyEmoji}>👑</Text>
            <Text style={styles.emptyText}>No highscores on {difficulty} yet.</Text>
          </View>
        ) : (
          <FlatList
            data={leaders}
            keyExtractor={item => item._id}
            contentContainerStyle={styles.listContent}
            renderItem={({ item, index }) => {
              const rank = index + 1;
              const rankBadge = rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : `${rank}`;
              return (
                <View style={[styles.row, rank <= 3 && styles.topRow]}>
                  <Text style={styles.rank}>{rankBadge}</Text>
                  <View style={styles.rowInfo}>
                    <Text style={styles.username}>{item.username}</Text>
                    <Text style={styles.meta}>⏱️ {formatTime(item.timeSpent)} · 🖱️ {item.moves} moves</Text>
                  </View>
                  <View style={styles.scorePill}>
                    <Text style={styles.score}>💎 {item.score.toLocaleString()}</Text>
                  </View>
                </View>
              );
            }}
          />
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, padding: 16 },
  container: { flex: 1, width: '100%', maxWidth: CONTENT_MAX_WIDTH, alignSelf: 'center' },
  title: { fontSize: 26, fontWeight: '900', color: COLORS.textPrimary, textAlign: 'center' },
  subtitle: { fontSize: 13, color: COLORS.textSecondary, textAlign: 'center', marginTop: 4, marginBottom: 16 },
  tabs: {
    ...GLASS_CARD,
    flexDirection: 'row',
    borderRadius: RADIUS.pill,
    padding: 5,
    marginBottom: 16,
  },
  tab: { flex: 1, paddingVertical: 10, borderRadius: RADIUS.pill, alignItems: 'center' },
  tabActive: {
    backgroundColor: 'rgba(124, 58, 237, 0.78)',
    borderWidth: 1,
    borderColor: 'rgba(196, 181, 253, 0.45)',
  },
  tabText: { color: COLORS.textSecondary, fontWeight: '700' },
  tabTextActive: { color: COLORS.textPrimary },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyEmoji: { fontSize: 44, marginBottom: 8 },
  emptyText: { color: COLORS.textMuted, fontSize: 14 },
  listContent: { gap: 10, paddingBottom: 96 },
  row: {
    ...GLASS_CARD,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: RADIUS.lg,
    padding: 14,
    gap: 12,
  },
  topRow: { borderColor: 'rgba(245, 158, 11, 0.5)', backgroundColor: 'rgba(245, 158, 11, 0.08)' },
  rank: { fontSize: 20, width: 32, textAlign: 'center', color: COLORS.textPrimary, fontWeight: '800' },
  rowInfo: { flex: 1 },
  username: { color: COLORS.textPrimary, fontWeight: '700', fontSize: 15 },
  meta: { color: COLORS.textMuted, fontSize: 12, marginTop: 2 },
  scorePill: {
    backgroundColor: 'rgba(6, 182, 212, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(6, 182, 212, 0.35)',
    borderRadius: RADIUS.pill,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  score: { color: COLORS.cyan, fontWeight: '800', fontSize: 14 },
});

export default LeaderboardScreen;
