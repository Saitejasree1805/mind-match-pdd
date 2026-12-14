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
import GlassCard from '../components/GlassCard';
import { COLORS, CONTENT_MAX_WIDTH, GLASS_CARD, RADIUS } from '../theme';
import { Difficulty } from '../hooks/useGame';

const AdminScreen: React.FC = () => {
  const { authHeaders, addToast } = useAuth();
  const [tab, setTab] = useState<'overview' | 'users' | 'events' | 'telemetry'>('overview');
  const [metrics, setMetrics] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [events, setEvents] = useState<any[]>([]);
  const [telemetry, setTelemetry] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const [eventType, setEventType] = useState('DOUBLE_SHARD_WEEKEND');
  const [eventTitle, setEventTitle] = useState('');
  const [eventDesc, setEventDesc] = useState('');

  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [diff, setDiff] = useState<Difficulty>('medium');
  const [targetTime, setTargetTime] = useState('45');
  const [targetMoves, setTargetMoves] = useState('25');
  const [reward, setReward] = useState('150');
  const [publishing, setPublishing] = useState(false);

  const fetchAll = useCallback(async () => {
    try {
      const [ov, us, ev, tel] = await Promise.all([
        axios.get(`${API_BASE}/admin/overview`, authHeaders()),
        axios.get(`${API_BASE}/admin/users`, authHeaders()),
        axios.get(`${API_BASE}/admin/events`, authHeaders()),
        axios.get(`${API_BASE}/admin/telemetry`, authHeaders()),
      ]);
      if (ov.data.success) {
        setMetrics(ov.data.metrics);
      }
      if (us.data.success) {
        setUsers(us.data.users || []);
      }
      if (ev.data.success) {
        setEvents(ev.data.events || []);
      }
      if (tel.data.success) {
        setTelemetry(tel.data);
      }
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

  const handlePublishEvent = async () => {
    if (!eventTitle || !eventDesc) {
      addToast('Enter event title and description', 'warning');
      return;
    }
    try {
      const { data } = await axios.post(
        `${API_BASE}/admin/events`,
        { eventType, title: eventTitle, description: eventDesc, rewardMultiplier: 1.5, durationHours: 48 },
        authHeaders(),
      );
      if (data.success) {
        addToast('World Event launched!', 'success');
        setEventTitle('');
        setEventDesc('');
        fetchAll();
      }
    } catch {
      addToast('Failed to publish world event', 'error');
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.cyan} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.scroll}>
      <View style={styles.container}>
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
            <Text style={styles.tabText}>🎯 Challenges</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.tab, tab === 'users' && styles.tabActive]} onPress={() => setTab('users')}>
            <Text style={styles.tabText}>👥 Users ({users.length})</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.tab, tab === 'events' && styles.tabActive]} onPress={() => setTab('events')}>
            <Text style={styles.tabText}>🌍 Events</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.tab, tab === 'telemetry' && styles.tabActive]} onPress={() => setTab('telemetry')}>
            <Text style={styles.tabText}>🛡️ Health</Text>
          </TouchableOpacity>
        </View>

        {tab === 'overview' && (
          <GlassCard style={styles.card}>
            <TextInput
              style={styles.input}
              placeholder="Challenge Title"
              placeholderTextColor={COLORS.textMuted}
              value={title}
              onChangeText={setTitle}
            />
            <TextInput
              style={[styles.input, styles.textArea]}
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
              <TextInput style={[styles.input, styles.flex1]} value={targetTime} onChangeText={setTargetTime} keyboardType="numeric" placeholder="Time (s)" placeholderTextColor={COLORS.textMuted} />
              <TextInput style={[styles.input, styles.flex1]} value={targetMoves} onChangeText={setTargetMoves} keyboardType="numeric" placeholder="Moves" placeholderTextColor={COLORS.textMuted} />
              <TextInput style={[styles.input, styles.flex1]} value={reward} onChangeText={setReward} keyboardType="numeric" placeholder="Reward" placeholderTextColor={COLORS.textMuted} />
            </View>
            <TouchableOpacity style={styles.btnPrimary} onPress={handlePublish} disabled={publishing}>
              <Text style={styles.tabText}>{publishing ? 'Publishing…' : '🚀 Publish Challenge'}</Text>
            </TouchableOpacity>
          </GlassCard>
        )}

        {tab === 'users' && (
          <View style={styles.usersList}>
            {users.map(u => (
              <View key={u._id} style={styles.userRow}>
                <View style={styles.flex1}>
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

        {tab === 'events' && (
          <View style={styles.usersList}>
            <GlassCard style={styles.card}>
              <Text style={styles.userName}>🌍 Launch Dynamic World Event</Text>
              <View style={styles.diffRow}>
                {['DOUBLE_SHARD_WEEKEND', 'NEURAL_STORM', 'MEMORY_ECLIPSE'].map(et => (
                  <TouchableOpacity
                    key={et}
                    style={[styles.diffBtn, eventType === et && styles.diffActive]}
                    onPress={() => setEventType(et)}>
                    <Text style={styles.userMeta}>{et.split('_')[0]}</Text>
                  </TouchableOpacity>
                ))}
              </View>
              <TextInput
                style={styles.input}
                placeholder="Event Title"
                placeholderTextColor={COLORS.textMuted}
                value={eventTitle}
                onChangeText={setEventTitle}
              />
              <TextInput
                style={styles.input}
                placeholder="Event Description"
                placeholderTextColor={COLORS.textMuted}
                value={eventDesc}
                onChangeText={setEventDesc}
              />
              <TouchableOpacity style={styles.btnPrimary} onPress={handlePublishEvent}>
                <Text style={styles.tabText}>🚀 Publish World Event</Text>
              </TouchableOpacity>
            </GlassCard>
            {events.map((ev, idx) => (
              <View key={ev.id || idx} style={styles.userRow}>
                <View style={styles.flex1}>
                  <Text style={styles.userName}>{ev.title}</Text>
                  <Text style={styles.userMeta}>{ev.event_type} · {ev.reward_multiplier}x Rewards</Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {tab === 'telemetry' && (
          <View style={styles.usersList}>
            <GlassCard style={styles.card}>
              <Text style={styles.userName}>System Status: {telemetry?.health?.status || 'NOMINAL'}</Text>
              <Text style={styles.userMeta}>
                Uptime: {telemetry?.health?.uptimeSec || 0}s · Memory: {telemetry?.health?.memoryMb || 0} MB · Odyssey Tables: {telemetry?.health?.odysseyMigrated ? 'Migrated' : 'Fallback'}
              </Text>
            </GlassCard>
            {(telemetry?.auditLogs || []).map((log: any, idx: number) => (
              <View key={log.id || idx} style={styles.userRow}>
                <View style={styles.flex1}>
                  <Text style={styles.userName}>{log.action}</Text>
                  <Text style={styles.userMeta}>{new Date(log.created_at).toLocaleString()}</Text>
                </View>
              </View>
            ))}
          </View>
        )}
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
  title: { fontSize: 24, fontWeight: '900', color: COLORS.textPrimary, textAlign: 'center' },
  metricsRow: { flexDirection: 'row', gap: 8 },
  metricBox: {
    ...GLASS_CARD,
    flex: 1,
    borderRadius: RADIUS.lg,
    paddingVertical: 14,
    alignItems: 'center',
  },
  metricVal: { color: COLORS.textPrimary, fontSize: 18, fontWeight: '800' },
  metricLbl: { color: COLORS.textMuted, fontSize: 11 },
  tabs: {
    ...GLASS_CARD,
    flexDirection: 'row',
    borderRadius: RADIUS.pill,
    padding: 5,
  },
  tab: { flex: 1, paddingVertical: 10, borderRadius: RADIUS.pill, alignItems: 'center' },
  tabActive: {
    backgroundColor: 'rgba(124, 58, 237, 0.78)',
    borderWidth: 1,
    borderColor: 'rgba(196, 181, 253, 0.45)',
  },
  tabText: { color: COLORS.textPrimary, fontWeight: '700', fontSize: 13 },
  card: { gap: 12 },
  input: {
    backgroundColor: COLORS.glass,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 11,
    color: COLORS.textPrimary,
  },
  textArea: { minHeight: 72 },
  diffRow: { flexDirection: 'row', gap: 8 },
  diffBtn: {
    flex: 1,
    backgroundColor: COLORS.glass,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.pill,
    paddingVertical: 10,
    alignItems: 'center',
  },
  diffActive: { borderColor: COLORS.primaryLight, backgroundColor: 'rgba(124, 58, 237, 0.28)' },
  btnPrimary: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.pill,
    paddingVertical: 14,
    alignItems: 'center',
  },
  usersList: { gap: 10 },
  userRow: {
    ...GLASS_CARD,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: RADIUS.lg,
    padding: 14,
    gap: 10,
  },
  userName: { color: COLORS.textPrimary, fontWeight: '700', fontSize: 14 },
  userMeta: { color: COLORS.textMuted, fontSize: 12, marginTop: 2 },
  purgeBtn: {
    backgroundColor: 'rgba(239, 68, 68, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.4)',
    borderRadius: RADIUS.pill,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  purgeText: { color: '#fca5a5', fontWeight: '700', fontSize: 12 },
});

export default AdminScreen;
