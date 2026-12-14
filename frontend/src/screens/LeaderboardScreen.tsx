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
import { COLORS, RADIUS } from '../theme';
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
      if (data.success) setLeaders(data.leaderboard || []);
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
      <Text style={styles.title}>🏆 Global Leaderboard</Text>
      <Text style={styles.subtitle}>Compete with the sharpest minds</Text>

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
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : leaders.length === 0 ? (
        <View style={styles.center}>
          <Text style={{ fontSize: 40, marginBottom: 8 }}>👑</Text>
          <Text style={styles.emptyText}>No highscores on {difficulty} yet.</Text>
        </View>
      ) : (
        <FlatList
          data={leaders}
          keyExtractor={item => item._id}
          contentContainerStyle={{ gap: 10, paddingBottom: 24 }}
          renderItem={({ item, index }) => {
            const rank = index + 1;
            const rankBadge = rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : `${rank}`;
            return (
              <View style={[styles.row, rank <= 3 && styles.topRow]}>
                <Text style={styles.rank}>{rankBadge}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.username}>{item.username}</Text>
                  <Text style={styles.meta}>⏱️ {formatTime(item.timeSpent)} · 🖱️ {item.moves} moves</Text>
                </View>
                <Text style={styles.score}>💎 {item.score.toLocaleString()}</Text>
              </View>
            );
          }}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg, padding: 16 },
  title: { fontSize: 24, fontWeight: '900', color: COLORS.textPrimary, textAlign: 'center' },
  subtitle: { fontSize: 13, color: COLORS.textSecondary, textAlign: 'center', marginTop: 4, marginBottom: 16 },
  tabs: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    padding: 4,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  tab: { flex: 1, paddingVertical: 10, borderRadius: RADIUS.sm, alignItems: 'center' },
  tabActive: { backgroundColor: COLORS.primary },
  tabText: { color: COLORS.textSecondary, fontWeight: '700' },
  tabTextActive: { color: COLORS.textPrimary },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText: { color: COLORS.textMuted, fontSize: 14 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
    padding: 14,
    gap: 12,
  },
  topRow: { borderColor: 'rgba(245, 158, 11, 0.45)' },
  rank: { fontSize: 20, width: 32, textAlign: 'center', color: COLORS.textPrimary, fontWeight: '800' },
  username: { color: COLORS.textPrimary, fontWeight: '700', fontSize: 15 },
  meta: { color: COLORS.textMuted, fontSize: 12, marginTop: 2 },
  score: { color: COLORS.cyan, fontWeight: '800', fontSize: 15 },
});

export default LeaderboardScreen;
