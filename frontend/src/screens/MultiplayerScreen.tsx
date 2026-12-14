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
import { useOdyssey } from '../context/OdysseyContext';
import { useSocket } from '../context/SocketContext';
import GlassCard from '../components/GlassCard';
import { COLORS, CONTENT_MAX_WIDTH, GLASS_CARD, RADIUS } from '../theme';
import { Difficulty } from '../hooks/useGame';

const MultiplayerScreen: React.FC = () => {
  const { user, addToast } = useAuth();
  const { odysseyState } = useOdyssey();
  const { connected, getSocket } = useSocket();
  const navigation = useNavigation<any>();

  const [tab, setTab] = useState<'create' | 'join' | 'quick' | 'ranked'>('create');
  const [joinCode, setJoinCode] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [waiting, setWaiting] = useState(false);
  const [createdRoom, setCreatedRoom] = useState<any>(null);

  const createdRoomRef = useRef<any>(null);
  const navigatingToArenaRef = useRef(false);

  useEffect(() => {
    const s = getSocket();
    if (!s) {
      return;
    }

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
    if (!s || !s.connected || !joinCode.trim() || !user) {
      return;
    }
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

  const handleRankedMatch = () => {
    const s = getSocket();
    if (!s || !s.connected || !user) {
      addToast('Connecting to Ranked Arena…', 'warning');
      return;
    }
    navigatingToArenaRef.current = false;
    setWaiting(true);
    addToast('Searching Ranked Cyber Arena…', 'info');
    s.emit('ranked_match', { username: user.username, elo: odysseyState?.ranked_elo || 1000 });
  };

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.scroll}>
      <View style={styles.container}>
        <Text style={styles.title}>⚔️ Cyber Arena</Text>
        <Text style={styles.subtitle}>
          Ranked Tier: {odysseyState?.ranked_tier || 'Bronze'} ({odysseyState?.ranked_elo || 1000} ELO)
        </Text>

        <View style={styles.tabs}>
          {(['create', 'join', 'quick', 'ranked'] as const).map(t => (
            <TouchableOpacity
              key={t}
              style={[styles.tab, tab === t && styles.tabActive]}
              onPress={() => {
                setTab(t);
                setWaiting(false);
              }}>
              <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>
                {t === 'create' ? 'Create' : t === 'join' ? 'Join' : t === 'quick' ? 'Quick' : 'Ranked'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <GlassCard style={styles.card}>
          {tab === 'create' && !waiting && (
            <>
              <Text style={styles.label}>DIFFICULTY</Text>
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
              <Text style={styles.label}>YOUR ROOM CODE</Text>
              <View style={styles.codePill}>
                <Text style={styles.roomCode}>{createdRoom.code}</Text>
              </View>
              <ActivityIndicator size="small" color={COLORS.cyan} style={styles.loader} />
              <Text style={styles.waitText}>Share this code with a friend. Waiting for opponent…</Text>
            </View>
          )}

          {tab === 'join' && (
            <>
              <Text style={styles.label}>ROOM CODE</Text>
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
              <Text style={styles.quickEmoji}>⚡</Text>
              <Text style={styles.quickTitle}>Quick Match</Text>
              <Text style={styles.waitText}>
                We'll pair you with an available player or open a room for you.
              </Text>
              {waiting ? (
                <ActivityIndicator size="large" color={COLORS.gold} style={styles.loader} />
              ) : (
                <TouchableOpacity
                  style={[styles.btnGold, !connected && styles.disabled]}
                  onPress={handleQuickMatch}
                  disabled={!connected}>
                  <Text style={styles.btnTextDark}>{connected ? '⚡ Find Match' : '⏳ Connecting…'}</Text>
                </TouchableOpacity>
              )}
            </View>
          )}

          {tab === 'ranked' && (
            <View style={styles.waitBox}>
              <Text style={styles.quickEmoji}>🏆</Text>
              <Text style={styles.quickTitle}>Ranked Cyber Duel</Text>
              <Text style={styles.waitText}>
                Competitive skill-matched 1v1 · {odysseyState?.ranked_tier || 'Bronze'} ({odysseyState?.ranked_elo || 1000} ELO)
              </Text>
              {waiting ? (
                <ActivityIndicator size="large" color={COLORS.cyan} style={styles.loader} />
              ) : (
                <TouchableOpacity
                  style={[styles.btnPrimary, { paddingHorizontal: 28 }, !connected && styles.disabled]}
                  onPress={handleRankedMatch}
                  disabled={!connected}>
                  <Text style={styles.btnText}>{connected ? '⚔️ Enter Ranked Queue' : '⏳ Connecting…'}</Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        </GlassCard>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { padding: 16, paddingTop: 20, paddingBottom: 28 },
  container: { width: '100%', maxWidth: CONTENT_MAX_WIDTH, alignSelf: 'center' },
  title: { fontSize: 28, fontWeight: '900', color: COLORS.textPrimary, textAlign: 'center' },
  subtitle: { fontSize: 13, color: COLORS.textSecondary, textAlign: 'center', marginTop: 4, marginBottom: 18 },
  tabs: {
    ...GLASS_CARD,
    flexDirection: 'row',
    borderRadius: RADIUS.pill,
    padding: 5,
    marginBottom: 16,
  },
  tab: { flex: 1, paddingVertical: 11, borderRadius: RADIUS.pill, alignItems: 'center' },
  tabActive: {
    backgroundColor: 'rgba(124, 58, 237, 0.78)',
    borderWidth: 1,
    borderColor: 'rgba(196, 181, 253, 0.45)',
  },
  tabText: { color: COLORS.textSecondary, fontWeight: '700', fontSize: 13 },
  tabTextActive: { color: COLORS.textPrimary },
  card: { gap: 14, padding: 20 },
  label: { color: COLORS.textSecondary, fontSize: 12, fontWeight: '700', letterSpacing: 0.8 },
  diffRow: { flexDirection: 'row', gap: 8 },
  diffBtn: {
    flex: 1,
    backgroundColor: COLORS.glass,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
    paddingVertical: 13,
    alignItems: 'center',
  },
  diffBtnActive: {
    borderColor: COLORS.primaryLight,
    backgroundColor: 'rgba(124, 58, 237, 0.28)',
  },
  diffText: { color: COLORS.textPrimary, fontWeight: '700', fontSize: 12 },
  btnPrimary: {
    backgroundColor: COLORS.primary,
    borderWidth: 1,
    borderColor: 'rgba(196, 181, 253, 0.45)',
    borderRadius: RADIUS.pill,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 4,
  },
  btnGold: {
    backgroundColor: COLORS.gold,
    borderRadius: RADIUS.pill,
    paddingVertical: 14,
    paddingHorizontal: 32,
    alignItems: 'center',
    marginTop: 14,
  },
  btnText: { color: COLORS.textPrimary, fontWeight: '800', fontSize: 15 },
  btnTextDark: { color: '#050814', fontWeight: '900', fontSize: 15 },
  codeInput: {
    backgroundColor: COLORS.glass,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
    paddingVertical: 14,
    color: COLORS.textPrimary,
    fontSize: 22,
    fontWeight: '900',
    textAlign: 'center',
    letterSpacing: 3,
  },
  waitBox: { alignItems: 'center', paddingVertical: 12 },
  codePill: {
    backgroundColor: 'rgba(6, 182, 212, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(6, 182, 212, 0.4)',
    borderRadius: RADIUS.lg,
    paddingHorizontal: 22,
    paddingVertical: 10,
    marginVertical: 10,
  },
  roomCode: {
    fontSize: 30,
    fontWeight: '900',
    color: COLORS.cyan,
    letterSpacing: 4,
  },
  loader: { marginVertical: 10 },
  quickEmoji: { fontSize: 44, marginBottom: 8 },
  quickTitle: { color: COLORS.textPrimary, fontSize: 18, fontWeight: '800', marginBottom: 6 },
  waitText: { color: COLORS.textSecondary, fontSize: 13, textAlign: 'center' },
  disabled: { opacity: 0.5 },
});

export default MultiplayerScreen;
