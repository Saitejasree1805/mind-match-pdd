import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
  Platform,
} from 'react-native';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { API_BASE } from '../config';
import { COLORS, RADIUS } from '../theme';
import { Difficulty } from '../hooks/useGame';

const AdminScreen: React.FC = () => {
  const { authHeaders, addToast } = useAuth();
  const [tab, setTab] = useState<'overview' | 'users'>('overview');
  const [metrics, setMetrics] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [diff, setDiff] = useState<Difficulty>('medium');
  const [targetTime, setTargetTime] = useState('45');
  const [targetMoves, setTargetMoves] = useState('25');
  const [reward, setReward] = useState('150');
  const [publishing, setPublishing] = useState(false);

  const fetchAll = useCallback(async () => {
    try {
      const [ov, us] = await Promise.all([
        axios.get(`${API_BASE}/admin/overview`, authHeaders()),
        axios.get(`${API_BASE}/admin/users`, authHeaders()),
      ]);
      if (ov.data.success) setMetrics(ov.data.metrics);
      if (us.data.success) setUsers(us.data.users || []);
    } catch {
      addToast('Failed to load admin data.', 'error');
    } finally {
      setLoading(false);
    }
  }, [authHeaders, addToast]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const handlePublish = async () => {
    if (!title || !desc) {
      addToast('Please enter title and description.', 'warning');
      return;
    }
    setPublishing(true);
    try {
      const { data } = await axios.post(
        `${API_BASE}/admin/challenges`,
        {
          title,
          description: desc,
          difficulty: diff,
          targetTime: parseInt(targetTime, 10) || 45,
          targetMoves: parseInt(targetMoves, 10) || 25,
          pointsReward: parseInt(reward, 10) || 150,
        },
        authHeaders(),
      );
      if (data.success) {
        addToast('Challenge published!', 'success');
        setTitle('');
        setDesc('');
      }
    } catch (err: any) {
      addToast(err.response?.data?.message || 'Failed to publish challenge.', 'error');
    } finally {
      setPublishing(false);
    }
  };

  const handleDeleteUser = (id: string, username: string) => {
    const performDelete = async () => {
      try {
        const { data } = await axios.delete(`${API_BASE}/admin/users/${id}`, authHeaders());
        if (data.success) {
          setUsers(prev => prev.filter(u => u._id !== id));
          addToast(`Purged ${username}`, 'success');
        }
      } catch {
        addToast('Failed to purge user.', 'error');
      }
    };

    if (Platform.OS === 'web') {
      if ((globalThis as any).confirm?.(`Delete "${username}" permanently?`)) {
        performDelete();
      }
      return;
    }

    Alert.alert('Purge User', `Delete "${username}" permanently?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Purge', style: 'destructive', onPress: performDelete },
    ]);
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.scroll}>
      <Text style={styles.title}>⚙️ Admin Command Center</Text>

      {metrics && (
        <View style={styles.metricsRow}>
          <View style={styles.metricBox}>
            <Text style={styles.metricVal}>{metrics.totalUsers}</Text>
            <Text style={styles.metricLbl}>Users</Text>
          </View>
          <View style={styles.metricBox}>
            <Text style={styles.metricVal}>{metrics.totalGuests}</Text>
            <Text style={styles.metricLbl}>Guests</Text>
          </View>
          <View style={styles.metricBox}>
            <Text style={styles.metricVal}>{metrics.totalGames}</Text>
            <Text style={styles.metricLbl}>Games</Text>
          </View>
          <View style={styles.metricBox}>
            <Text style={styles.metricVal}>{metrics.avgAccuracy}%</Text>
            <Text style={styles.metricLbl}>Accuracy</Text>
          </View>
        </View>
      )}

      <View style={styles.tabs}>
        <TouchableOpacity style={[styles.tab, tab === 'overview' && styles.tabActive]} onPress={() => setTab('overview')}>
          <Text style={styles.tabText}>🎯 Publish Challenge</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.tab, tab === 'users' && styles.tabActive]} onPress={() => setTab('users')}>
          <Text style={styles.tabText}>👥 Users ({users.length})</Text>
        </TouchableOpacity>
      </View>

      {tab === 'overview' ? (
        <View style={styles.card}>
          <TextInput
            style={styles.input}
            placeholder="Challenge Title"
            placeholderTextColor={COLORS.textMuted}
            value={title}
            onChangeText={setTitle}
          />
          <TextInput
            style={[styles.input, { minHeight: 72 }]}
            placeholder="Description"
            placeholderTextColor={COLORS.textMuted}
            value={desc}
            onChangeText={setDesc}
            multiline
          />
          <View style={styles.diffRow}>
            {(['easy', 'medium', 'hard'] as Difficulty[]).map(d => (
              <TouchableOpacity
                key={d}
                style={[styles.diffBtn, diff === d && styles.diffActive]}
                onPress={() => setDiff(d)}>
                <Text style={styles.tabText}>{d.toUpperCase()}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <View style={styles.diffRow}>
            <TextInput style={[styles.input, { flex: 1 }]} value={targetTime} onChangeText={setTargetTime} keyboardType="numeric" placeholder="Time (s)" placeholderTextColor={COLORS.textMuted} />
            <TextInput style={[styles.input, { flex: 1 }]} value={targetMoves} onChangeText={setTargetMoves} keyboardType="numeric" placeholder="Moves" placeholderTextColor={COLORS.textMuted} />
            <TextInput style={[styles.input, { flex: 1 }]} value={reward} onChangeText={setReward} keyboardType="numeric" placeholder="Reward" placeholderTextColor={COLORS.textMuted} />
          </View>
          <TouchableOpacity style={styles.btnPrimary} onPress={handlePublish} disabled={publishing}>
            <Text style={styles.tabText}>{publishing ? 'Publishing…' : '🚀 Publish Challenge'}</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={{ gap: 10 }}>
          {users.map(u => (
            <View key={u._id} style={styles.userRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.userName}>{u.username} ({u.role})</Text>
                <Text style={styles.userMeta}>{u.email || 'Guest'} · 🎮 {u.gamesPlayed || 0} · 💎 {u.points || 0}</Text>
              </View>
              {u.role !== 'admin' && (
                <TouchableOpacity style={styles.purgeBtn} onPress={() => handleDeleteUser(u._id, u.username)}>
                  <Text style={styles.purgeText}>Purge</Text>
                </TouchableOpacity>
              )}
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  scroll: { padding: 16, gap: 14, paddingBottom: 32 },
  center: { flex: 1, backgroundColor: COLORS.bg, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 24, fontWeight: '900', color: COLORS.textPrimary, textAlign: 'center' },
  metricsRow: { flexDirection: 'row', gap: 8 },
  metricBox: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingVertical: 12,
    alignItems: 'center',
  },
  metricVal: { color: COLORS.textPrimary, fontSize: 18, fontWeight: '800' },
  metricLbl: { color: COLORS.textMuted, fontSize: 11 },
  tabs: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    padding: 4,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  tab: { flex: 1, paddingVertical: 10, borderRadius: RADIUS.sm, alignItems: 'center' },
  tabActive: { backgroundColor: COLORS.primary },
  tabText: { color: COLORS.textPrimary, fontWeight: '700', fontSize: 13 },
  card: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
    padding: 16,
    gap: 12,
  },
  input: {
    backgroundColor: COLORS.surfaceLight,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: COLORS.textPrimary,
  },
  diffRow: { flexDirection: 'row', gap: 8 },
  diffBtn: {
    flex: 1,
    backgroundColor: COLORS.surfaceLight,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.sm,
    paddingVertical: 10,
    alignItems: 'center',
  },
  diffActive: { borderColor: COLORS.primary, backgroundColor: 'rgba(124, 58, 237, 0.2)' },
  btnPrimary: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    paddingVertical: 14,
    alignItems: 'center',
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: 12,
    gap: 10,
  },
  userName: { color: COLORS.textPrimary, fontWeight: '700', fontSize: 14 },
  userMeta: { color: COLORS.textMuted, fontSize: 12, marginTop: 2 },
  purgeBtn: {
    backgroundColor: 'rgba(239, 68, 68, 0.16)',
    borderRadius: RADIUS.sm,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  purgeText: { color: COLORS.danger, fontWeight: '700', fontSize: 12 },
});

export default AdminScreen;
