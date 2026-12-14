import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Modal,
  useWindowDimensions,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import Card from '../components/Card';
import GlassCard from '../components/GlassCard';
import { COLORS, CONTENT_MAX_WIDTH, GLASS_CARD, RADIUS, WEB_BLUR } from '../theme';
import { CardItem } from '../hooks/useGame';
import { soundEngine } from '../utils/soundEngine';

const MultiplayerArenaScreen: React.FC = () => {
  const { user, addToast } = useAuth();
  const { connected, getSocket } = useSocket();
  const route = useRoute<any>();
  const navigation = useNavigation<any>();
  const { width } = useWindowDimensions();

  const [room, setRoom] = useState<any>(route.params?.room || null);
  const [board, setBoard] = useState<CardItem[]>([]);
  const [myScore, setMyScore] = useState(0);
  const [oppScore, setOppScore] = useState(0);
  const [myMoves, setMyMoves] = useState(0);
  const [oppMoves, setOppMoves] = useState(0);
  const [currentTurn, setCurrentTurn] = useState<string | null>(null);
  const [gameStatus, setGameStatus] = useState<'lobby' | 'playing' | 'gameover'>('lobby');
  const [winner, setWinner] = useState<string | null>(null);
  const [didWin, setDidWin] = useState(false);
  const [chat, setChat] = useState<Array<{ sender: string; message: string }>>([]);
  const [chatMsg, setChatMsg] = useState('');
  const [opponentFocusIdx, setOpponentFocusIdx] = useState<number | null>(null);
  const [staticInterference, setStaticInterference] = useState<string | null>(null);

  const roomRef = useRef<any>(room);
  const gameStatusRef = useRef(gameStatus);

  useEffect(() => {
    roomRef.current = room;
  }, [room]);

  useEffect(() => {
    gameStatusRef.current = gameStatus;
  }, [gameStatus]);

  const mySocketId = getSocket()?.id || null;

  useEffect(() => {
    const s = getSocket();
    if (!roomRef.current || !s) {
      navigation.goBack();
      return;
    }

    const syncStats = (scoreHost?: number, scoreGuest?: number, movesHost?: number, movesGuest?: number) => {
      const isHost = roomRef.current?.host?.id === s.id;
      if (scoreHost !== undefined && scoreGuest !== undefined) {
        setMyScore(isHost ? scoreHost : scoreGuest);
        setOppScore(isHost ? scoreGuest : scoreHost);
      }
      if (movesHost !== undefined && movesGuest !== undefined) {
        setMyMoves(isHost ? movesHost : movesGuest);
        setOppMoves(isHost ? movesGuest : movesHost);
      }
    };

    const onRoomReady = (updatedRoom: any) => setRoom(updatedRoom);

    const onGameStarted = ({ board: serverBoard, turn, room: updatedRoom }: any) => {
      setBoard(
        serverBoard.map((_: any, idx: number) => ({
          id: idx,
          value: null,
          isFlipped: false,
          isMatched: false,
        })),
      );
      setCurrentTurn(turn);
      setRoom(updatedRoom);
      setGameStatus('playing');
    };

    const onCardRevealed = ({ cardIndex, value }: any) => {
      setBoard(prev => prev.map((c, idx) => (idx === cardIndex ? { ...c, isFlipped: true, value } : c)));
    };

    const onMatchSuccess = ({ matchIndices, scoreHost, scoreGuest, movesHost, movesGuest }: any) => {
      setBoard(prev => prev.map((c, idx) => (matchIndices.includes(idx) ? { ...c, isMatched: true } : c)));
      syncStats(scoreHost, scoreGuest, movesHost, movesGuest);
    };

    const onMatchFailed = ({ flipBackIndices, nextTurn, movesHost, movesGuest }: any) => {
      syncStats(undefined, undefined, movesHost, movesGuest);
      setTimeout(() => {
        setBoard(prev =>
          prev.map((c, idx) => (flipBackIndices.includes(idx) ? { ...c, isFlipped: false, value: null } : c)),
        );
        setCurrentTurn(nextTurn);
      }, 800);
    };

    const onFlipError = (msg: string) => addToast(msg, 'warning');

    const onGameOver = ({ winner: w, room: finalRoom }: any) => {
      setGameStatus('gameover');
      setWinner(w);
      const isHost = finalRoom.host?.id === s.id;
      const won = (w === 'host' && isHost) || (w === 'guest' && !isHost);
      setDidWin(won);
      addToast(
        won ? '🏆 You won the match!' : w === 'draw' ? "🤝 It's a draw!" : 'Better luck next time!',
        won ? 'success' : 'info',
      );
    };

    const onOpponentLeft = ({ message }: any) => {
      addToast(message, 'error');
      setTimeout(() => navigation.goBack(), 1500);
    };

    const onReceiveChat = (msg: any) => setChat(prev => [...prev, msg]);

    const onOpponentFocus = ({ cardIndex }: any) => {
      setOpponentFocusIdx(cardIndex);
    };

    const onStreakInterference = ({ targetSocketId, attackerUsername, streak }: any) => {
      if (targetSocketId === s.id) {
        soundEngine.playMismatch();
        setStaticInterference(`⚡ ${attackerUsername} hit ${streak}x Streak — Static Interference!`);
        setTimeout(() => setStaticInterference(null), 2600);
      }
    };

    const onPowerActivated = ({ powerId, byUsername, targetSocketId }: any) => {
      soundEngine.playRelic(powerId);
      if (targetSocketId === s.id && (powerId === 'static_interference' || powerId === 'phase_shift')) {
        setStaticInterference(`⚡ ${byUsername} triggered ${powerId.replace('_', ' ')}!`);
        setTimeout(() => setStaticInterference(null), 2400);
      } else {
        addToast(`${byUsername} activated ${powerId.replace('_', ' ')}!`, 'info');
      }
    };

    const onPowerBlocked = ({ powerId, blockedBy }: any) => {
      addToast(`🛡️ ${blockedBy} blocked ${powerId.replace('_', ' ')}!`, 'success');
    };

    const onQuantumRevealResult = ({ cardIndex, value }: any) => {
      addToast(`👁️ Quantum Reveal: Tile #${cardIndex + 1} is ${value}`, 'info', 3500);
    };

    s.on('room_ready', onRoomReady);
    s.on('game_started', onGameStarted);
    s.on('card_revealed', onCardRevealed);
    s.on('match_success', onMatchSuccess);
    s.on('match_failed', onMatchFailed);
    s.on('flip_error', onFlipError);
    s.on('game_over', onGameOver);
    s.on('opponent_left', onOpponentLeft);
    s.on('receive_chat', onReceiveChat);
    s.on('opponent_focus', onOpponentFocus);
    s.on('streak_interference', onStreakInterference);
    s.on('power_activated', onPowerActivated);
    s.on('power_blocked', onPowerBlocked);
    s.on('quantum_reveal_result', onQuantumRevealResult);

    return () => {
      s.off('room_ready', onRoomReady);
      s.off('game_started', onGameStarted);
      s.off('card_revealed', onCardRevealed);
      s.off('match_success', onMatchSuccess);
      s.off('match_failed', onMatchFailed);
      s.off('flip_error', onFlipError);
      s.off('game_over', onGameOver);
      s.off('opponent_left', onOpponentLeft);
      s.off('receive_chat', onReceiveChat);
      s.off('opponent_focus', onOpponentFocus);
      s.off('streak_interference', onStreakInterference);
      s.off('power_activated', onPowerActivated);
      s.off('power_blocked', onPowerBlocked);
      s.off('quantum_reveal_result', onQuantumRevealResult);
      if (roomRef.current?.code && gameStatusRef.current !== 'gameover') {
        s.emit('leave_room', { roomCode: roomRef.current.code });
      }
    };
  }, [connected, getSocket, addToast, navigation]);

  if (!room) {
    return null;
  }

  const isHost = room.host?.id === mySocketId;
  const isMyTurn = currentTurn === mySocketId;
  const opponentName = isHost ? room.guest?.username : room.host?.username;
  const cardSize = Math.max(54, Math.floor((Math.min(width, 460) - 96) / 4));
  const gridWidth = (cardSize + 8) * 4;

  const handleStartGame = () => {
    getSocket()?.emit('start_game', { roomCode: room.code });
  };

  const handleFlipCard = (cardIndex: number) => {
    const s = getSocket();
    if (!s || currentTurn !== s.id) {
      return;
    }
    soundEngine.playFlip();
    s.emit('flip_card', { roomCode: room.code, cardIndex });
  };

  const handleHoverCard = (cardIndex: number) => {
    const s = getSocket();
    if (!s) {
      return;
    }
    s.emit('hover_card', { roomCode: room.code, cardIndex });
  };

  const handleUsePower = (powerId: string) => {
    const s = getSocket();
    if (!s) {
      return;
    }
    s.emit('use_power', { roomCode: room.code, powerId });
  };

  const handleSendChat = () => {
    const s = getSocket();
    if (!chatMsg.trim() || !s || !user) {
      return;
    }
    s.emit('send_chat', { roomCode: room.code, message: chatMsg, username: user.username });
    setChatMsg('');
  };

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.scroll}>
      <View style={styles.container}>
        <Text style={styles.title}>⚔️ Live Arena</Text>
        <View style={styles.badges}>
          <Text style={styles.badge}>Room: {room.code}</Text>
          <Text style={[styles.badge, { color: COLORS.cyan }]}>{room.difficulty?.toUpperCase()}</Text>
          {gameStatus === 'playing' && (
            <Text style={[styles.badge, { color: isMyTurn ? COLORS.success : COLORS.gold }]}>
              {isMyTurn ? '✅ Your Turn' : "⏳ Opponent's Turn"}
            </Text>
          )}
        </View>

        {gameStatus === 'lobby' && (
          <GlassCard style={styles.lobbyCard}>
            <Text style={styles.lobbyEmoji}>🏠</Text>
            <View style={styles.vsRow}>
              <View style={styles.playerBox}>
                <Text style={styles.playerName}>👤 {room.host?.username}</Text>
                <Text style={styles.playerRole}>Host</Text>
              </View>
              <Text style={styles.vsText}>VS</Text>
              <View style={styles.playerBox}>
                <Text style={styles.playerName}>{room.guest ? `👤 ${room.guest.username}` : '⌛ Waiting…'}</Text>
                <Text style={styles.playerRole}>Guest</Text>
              </View>
            </View>
            {room.guest && isHost && (
              <TouchableOpacity style={styles.startBtn} onPress={handleStartGame}>
                <Text style={styles.startText}>🎮 Start Match</Text>
              </TouchableOpacity>
            )}
            {room.guest && !isHost && (
              <Text style={styles.waitHost}>Waiting for host to start the match…</Text>
            )}
          </GlassCard>
        )}

        {gameStatus === 'playing' && (
          <>
            <View style={styles.scoreRow}>
              <View style={[styles.scoreCard, isMyTurn && styles.activeTurn]}>
                <Text style={styles.scoreName}>You ({user?.username})</Text>
                <Text style={styles.scoreVal}>{myScore}</Text>
                <Text style={styles.scoreMoves}>{myMoves} moves</Text>
              </View>
              <View style={[styles.scoreCard, !isMyTurn && styles.activeTurn]}>
                <Text style={styles.scoreName}>{opponentName || 'Opponent'}</Text>
                <Text style={styles.scoreVal}>{oppScore}</Text>
                <Text style={styles.scoreMoves}>{oppMoves} moves</Text>
              </View>
            </View>

            {staticInterference && (
              <View style={styles.interferenceBanner}>
                <Text style={styles.interferenceText}>{staticInterference}</Text>
              </View>
            )}

            <View style={styles.powerBar}>
              <TouchableOpacity style={styles.powerBtn} onPress={() => handleUsePower('static_interference')}>
                <Text style={styles.powerText}>⚡ Interference</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.powerBtn} onPress={() => handleUsePower('memory_shield')}>
                <Text style={styles.powerText}>🛡️ Shield</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.powerBtn} onPress={() => handleUsePower('quantum_reveal')}>
                <Text style={styles.powerText}>👁️ Reveal</Text>
              </TouchableOpacity>
            </View>

            <GlassCard style={[styles.boardGlass, staticInterference && styles.interferenceBorder]}>
              <View style={[styles.grid, { width: gridWidth }, !isMyTurn && styles.dimmed]}>
                {board.map((card, idx) => (
                  <Card
                    key={idx}
                    card={card}
                    size={cardSize}
                    isOpponentFocused={opponentFocusIdx === idx}
                    onHover={() => handleHoverCard(idx)}
                    onPress={() => handleFlipCard(idx)}
                  />
                ))}
              </View>
            </GlassCard>

            <GlassCard style={styles.chatCard}>
              <Text style={styles.chatTitle}>💬 Match Chat</Text>
              {chat.length === 0 ? (
                <Text style={styles.chatEmpty}>No messages yet…</Text>
              ) : (
                chat.slice(-6).map((m, i) => (
                  <Text key={i} style={styles.chatLine}>
                    <Text style={styles.chatSender}>{m.sender}: </Text>
                    {m.message}
                  </Text>
                ))
              )}
              <View style={styles.chatInputRow}>
                <TextInput
                  style={styles.chatInput}
                  placeholder="Say something…"
                  placeholderTextColor={COLORS.textMuted}
                  value={chatMsg}
                  onChangeText={setChatMsg}
                  onSubmitEditing={handleSendChat}
                  returnKeyType="send"
                />
                <TouchableOpacity style={styles.sendBtn} onPress={handleSendChat}>
                  <Text style={styles.sendText}>Send</Text>
                </TouchableOpacity>
              </View>
            </GlassCard>
          </>
        )}
      </View>

      <Modal visible={gameStatus === 'gameover'} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <GlassCard style={styles.modalBox}>
            <Text style={styles.modalEmoji}>
              {winner === 'draw' ? '🤝' : didWin ? '🏆' : '😔'}
            </Text>
            <Text style={styles.modalTitle}>
              {winner === 'draw' ? "It's a Draw!" : didWin ? 'You Won!' : 'You Lost'}
            </Text>
            <View style={styles.scoreRow}>
              <View style={styles.scoreCard}>
                <Text style={styles.scoreVal}>{myScore}</Text>
                <Text style={styles.scoreMoves}>Your Score</Text>
              </View>
              <View style={styles.scoreCard}>
                <Text style={styles.scoreVal}>{oppScore}</Text>
                <Text style={styles.scoreMoves}>{opponentName || 'Opponent'}</Text>
              </View>
            </View>
            <TouchableOpacity style={styles.startBtn} onPress={() => navigation.goBack()}>
              <Text style={styles.startText}>🔄 Play Again</Text>
            </TouchableOpacity>
          </GlassCard>
        </View>
      </Modal>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { padding: 16, paddingBottom: 40 },
  container: { width: '100%', maxWidth: CONTENT_MAX_WIDTH, alignSelf: 'center', gap: 14 },
  title: { fontSize: 26, fontWeight: '900', color: COLORS.textPrimary, textAlign: 'center' },
  badges: { flexDirection: 'row', justifyContent: 'center', gap: 10, flexWrap: 'wrap' },
  badge: {
    ...GLASS_CARD,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 12,
    paddingVertical: 5,
    color: COLORS.textPrimary,
    fontSize: 12,
    fontWeight: '700',
  },
  lobbyCard: { alignItems: 'center', gap: 16, padding: 22 },
  lobbyEmoji: { fontSize: 42 },
  vsRow: { flexDirection: 'row', alignItems: 'center', gap: 10, width: '100%' },
  playerBox: {
    flex: 1,
    backgroundColor: COLORS.glass,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
    padding: 14,
    alignItems: 'center',
  },
  playerName: { color: COLORS.textPrimary, fontWeight: '700', fontSize: 13 },
  playerRole: { color: COLORS.textMuted, fontSize: 11, marginTop: 2 },
  vsText: { color: COLORS.textMuted, fontWeight: '900', fontSize: 16 },
  startBtn: {
    backgroundColor: COLORS.primary,
    borderWidth: 1,
    borderColor: 'rgba(196, 181, 253, 0.45)',
    borderRadius: RADIUS.pill,
    paddingVertical: 15,
    paddingHorizontal: 28,
    width: '100%',
    alignItems: 'center',
  },
  startText: { color: COLORS.textPrimary, fontWeight: '800', fontSize: 15 },
  waitHost: { color: COLORS.textSecondary, fontSize: 13 },
  scoreRow: { flexDirection: 'row', gap: 10, width: '100%' },
  scoreCard: {
    ...GLASS_CARD,
    flex: 1,
    borderRadius: RADIUS.lg,
    padding: 14,
    alignItems: 'center',
  },
  activeTurn: { borderColor: COLORS.cyan, backgroundColor: 'rgba(6, 182, 212, 0.16)' },
  scoreName: { color: COLORS.textSecondary, fontSize: 12, fontWeight: '600' },
  scoreVal: { color: COLORS.textPrimary, fontSize: 24, fontWeight: '900', marginVertical: 2 },
  scoreMoves: { color: COLORS.textMuted, fontSize: 11 },
  boardGlass: { padding: 12, alignItems: 'center' },
  interferenceBorder: {
    borderColor: COLORS.pink,
    borderWidth: 2.5,
    backgroundColor: 'rgba(236, 72, 153, 0.12)',
  },
  interferenceBanner: {
    backgroundColor: 'rgba(236, 72, 153, 0.24)',
    borderWidth: 1,
    borderColor: COLORS.pink,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 16,
    paddingVertical: 8,
    alignItems: 'center',
  },
  interferenceText: { color: '#fbcfe8', fontSize: 12, fontWeight: '900' },
  powerBar: { flexDirection: 'row', gap: 8, justifyContent: 'center', flexWrap: 'wrap' },
  powerBtn: {
    backgroundColor: 'rgba(0, 229, 255, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(0, 229, 255, 0.45)',
    borderRadius: RADIUS.pill,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  powerText: { color: COLORS.cyan, fontSize: 12, fontWeight: '800' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center' },
  dimmed: { opacity: 0.7 },
  chatCard: { gap: 8, padding: 16 },
  chatTitle: { color: COLORS.textPrimary, fontWeight: '700', fontSize: 14 },
  chatEmpty: { color: COLORS.textMuted, fontSize: 12 },
  chatLine: { color: COLORS.textPrimary, fontSize: 13 },
  chatSender: { color: COLORS.cyan, fontWeight: '700' },
  chatInputRow: { flexDirection: 'row', gap: 8, marginTop: 4 },
  chatInput: {
    flex: 1,
    backgroundColor: COLORS.glass,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 14,
    paddingVertical: 10,
    color: COLORS.textPrimary,
  },
  sendBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 18,
    justifyContent: 'center',
  },
  sendText: { color: COLORS.textPrimary, fontWeight: '700' },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(5, 8, 20, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    ...WEB_BLUR,
  },
  modalBox: { width: '100%', maxWidth: 420, alignItems: 'center', gap: 14, padding: 24 },
  modalEmoji: { fontSize: 48 },
  modalTitle: { color: COLORS.textPrimary, fontSize: 24, fontWeight: '900' },
});

export default MultiplayerArenaScreen;
