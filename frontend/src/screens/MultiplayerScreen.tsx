import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { COLORS, RADIUS } from '../theme';
import { Difficulty } from '../hooks/useGame';

const MultiplayerScreen: React.FC = () => {
  const { user, addToast } = useAuth();
  const { connected, getSocket } = useSocket();
  const navigation = useNavigation<any>();

  const [tab, setTab] = useState<'create' | 'join' | 'quick'>('create');
  const [joinCode, setJoinCode] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [waiting, setWaiting] = useState(false);
  const [createdRoom, setCreatedRoom] = useState<any>(null);

  const createdRoomRef = useRef<any>(null);
  const navigatingToArenaRef = useRef(false);

  useEffect(() => {
    const s = getSocket();
    if (!s) return;

    const onRoomCreated = (room: any) => {
      createdRoomRef.current = room;
      setCreatedRoom(room);
      setWaiting(true);
      addToast(`Room ${room.code} created! Waiting for opponent…`, 'info');
    };

    const onRoomReady = (room: any) => {
      navigatingToArenaRef.current = true;
      setWaiting(false);
      addToast('Opponent joined! Starting…', 'success');
      navigation.navigate('MultiplayerArena', { room });
    };

    const onJoinError = (msg: string) => {
      addToast(msg, 'error');
      setWaiting(false);
    };

    s.on('room_created', onRoomCreated);
    s.on('room_ready', onRoomReady);
    s.on('join_error', onJoinError);

    return () => {
      s.off('room_created', onRoomCreated);
      s.off('room_ready', onRoomReady);
      s.off('join_error', onJoinError);
      if (createdRoomRef.current && !navigatingToArenaRef.current) {
        s.emit('leave_room', { roomCode: createdRoomRef.current.code });
      }
    };
  }, [connected, getSocket, addToast, navigation]);

  const handleCreateRoom = () => {
    const s = getSocket();
    if (!s || !s.connected || !user) {
      addToast('Connecting to multiplayer server…', 'warning');
      return;
    }
    navigatingToArenaRef.current = false;
    s.emit('create_room', { username: user.username, difficulty });
  };

  const handleJoinRoom = () => {
    const s = getSocket();
    if (!s || !s.connected || !joinCode.trim() || !user) return;
    navigatingToArenaRef.current = false;
    s.emit('join_room', { username: user.username, roomCode: joinCode.trim().toUpperCase() });
  };

  const handleQuickMatch = () => {
    const s = getSocket();
    if (!s || !s.connected || !user) {
      addToast('Connecting to multiplayer server…', 'warning');
      return;
    }
    navigatingToArenaRef.current = false;
    setWaiting(true);
    addToast('Finding a match…', 'info');
    s.emit('quick_match', { username: user.username });
  };

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.scroll}>
      <Text style={styles.title}>⚔️ Multiplayer</Text>
      <Text style={styles.subtitle}>Challenge a friend or find a random opponent</Text>

      <View style={styles.tabs}>
        {(['create', 'join', 'quick'] as const).map(t => (
          <TouchableOpacity
            key={t}
            style={[styles.tab, tab === t && styles.tabActive]}
            onPress={() => setTab(t)}>
            <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>
              {t === 'create' ? 'Create' : t === 'join' ? 'Join' : 'Quick Match'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.card}>
        {tab === 'create' && !waiting && (
          <>
            <Text style={styles.label}>Difficulty</Text>
            <View style={styles.diffRow}>
              {(['easy', 'medium', 'hard'] as Difficulty[]).map(d => (
                <TouchableOpacity
                  key={d}
                  style={[styles.diffBtn, difficulty === d && styles.diffBtnActive]}
                  onPress={() => setDifficulty(d)}>
                  <Text style={styles.diffText}>
                    {d === 'easy' ? '🟢' : d === 'medium' ? '🟡' : '🔴'} {d.toUpperCase()}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity
              style={[styles.btnPrimary, !connected && styles.disabled]}
              onPress={handleCreateRoom}
              disabled={!connected}>
              <Text style={styles.btnText}>{connected ? '🏠 Create Room' : '⏳ Connecting…'}</Text>
            </TouchableOpacity>
          </>
        )}

        {tab === 'create' && waiting && createdRoom && (
          <View style={styles.waitBox}>
            <Text style={styles.label}>Your Room Code</Text>
            <Text style={styles.roomCode}>{createdRoom.code}</Text>
            <ActivityIndicator size="small" color={COLORS.cyan} style={{ marginVertical: 10 }} />
            <Text style={styles.waitText}>Share this code with a friend. Waiting for opponent…</Text>
          </View>
        )}

        {tab === 'join' && (
          <>
            <Text style={styles.label}>Room Code</Text>
            <TextInput
              style={styles.codeInput}
              placeholder="MM-4829"
              placeholderTextColor={COLORS.textMuted}
              value={joinCode}
              onChangeText={t => setJoinCode(t.toUpperCase())}
              autoCapitalize="characters"
            />
            <TouchableOpacity
              style={[styles.btnPrimary, (!connected || !joinCode.trim()) && styles.disabled]}
              onPress={handleJoinRoom}
              disabled={!connected || !joinCode.trim()}>
              <Text style={styles.btnText}>{connected ? '🚪 Join Room' : '⏳ Connecting…'}</Text>
            </TouchableOpacity>
          </>
        )}

        {tab === 'quick' && (
          <View style={styles.waitBox}>
            <Text style={{ fontSize: 44, marginBottom: 8 }}>⚡</Text>
            <Text style={styles.quickTitle}>Quick Match</Text>
            <Text style={styles.waitText}>
              We'll pair you with an available player or open a room for you.
            </Text>
            {waiting ? (
              <ActivityIndicator size="large" color={COLORS.gold} style={{ marginTop: 14 }} />
            ) : (
              <TouchableOpacity
                style={[styles.btnGold, !connected && styles.disabled]}
                onPress={handleQuickMatch}
                disabled={!connected}>
                <Text style={styles.btnText}>{connected ? '⚡ Find Match' : '⏳ Connecting…'}</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  scroll: { padding: 16, paddingTop: 20 },
  title: { fontSize: 26, fontWeight: '900', color: COLORS.textPrimary, textAlign: 'center' },
  subtitle: { fontSize: 13, color: COLORS.textSecondary, textAlign: 'center', marginTop: 4, marginBottom: 18 },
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
  tabText: { color: COLORS.textSecondary, fontWeight: '700', fontSize: 13 },
  tabTextActive: { color: COLORS.textPrimary },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 14,
  },
  label: { color: COLORS.textSecondary, fontSize: 13, fontWeight: '600' },
  diffRow: { flexDirection: 'row', gap: 8 },
  diffBtn: {
    flex: 1,
    backgroundColor: COLORS.surfaceLight,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingVertical: 12,
    alignItems: 'center',
  },
  diffBtnActive: { borderColor: COLORS.primary, backgroundColor: 'rgba(124, 58, 237, 0.2)' },
  diffText: { color: COLORS.textPrimary, fontWeight: '700', fontSize: 12 },
  btnPrimary: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  btnGold: {
    backgroundColor: COLORS.gold,
    borderRadius: RADIUS.md,
    paddingVertical: 14,
    paddingHorizontal: 28,
    alignItems: 'center',
    marginTop: 14,
  },
  btnText: { color: COLORS.textPrimary, fontWeight: '800', fontSize: 15 },
  codeInput: {
    backgroundColor: COLORS.surfaceLight,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingVertical: 14,
    color: COLORS.textPrimary,
    fontSize: 22,
    fontWeight: '800',
    textAlign: 'center',
    letterSpacing: 3,
  },
  waitBox: { alignItems: 'center', paddingVertical: 12 },
  roomCode: {
    fontSize: 32,
    fontWeight: '900',
    color: COLORS.cyan,
    letterSpacing: 4,
    marginVertical: 8,
  },
  quickTitle: { color: COLORS.textPrimary, fontSize: 18, fontWeight: '800', marginBottom: 6 },
  waitText: { color: COLORS.textSecondary, fontSize: 13, textAlign: 'center' },
  disabled: { opacity: 0.5 },
});

export default MultiplayerScreen;
