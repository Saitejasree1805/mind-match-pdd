import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import NeuralGlyph from '../components/NeuralGlyph';
import { COLORS, RADIUS, TYPE } from '../theme';

const AuthScreen: React.FC = () => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { login, register, guestLogin } = useAuth();

  const handleSubmit = async () => {
    setError('');
    setLoading(true);
    try {
      if (mode === 'login') {
        const data = await login(email, password);
        if (!data.success) {
          throw new Error(data.message);
        }
      } else {
        if (password.length < 6) {
          throw new Error('Password must be at least 6 characters');
        }
        const data = await register(username, email, password);
        if (!data.success) {
          throw new Error(data.message);
        }
      }
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const handleGuest = async () => {
    setError('');
    setLoading(true);
    try {
      await guestLogin();
    } catch {
      setError('Could not start guest session. Make sure backend is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.inner}>
          <View style={styles.brandRow}>
            <View style={styles.emblem}>
              <NeuralGlyph symbol="🧠" size={26} color={COLORS.darkInk} />
            </View>
            <View>
              <Text style={styles.kicker}>COGNITIVE TRAINING STUDIO</Text>
              <Text style={styles.title}>Mind Match</Text>
            </View>
          </View>

          <View style={styles.tabs}>
            <TouchableOpacity
              style={[styles.tab, mode === 'login' && styles.tabActive]}
              onPress={() => {
                setMode('login');
                setError('');
              }}>
              <Text style={[styles.tabText, mode === 'login' && styles.tabTextActive]}>SIGN IN</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tab, mode === 'register' && styles.tabActive]}
              onPress={() => {
                setMode('register');
                setError('');
              }}>
              <Text style={[styles.tabText, mode === 'register' && styles.tabTextActive]}>REGISTER</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.panel}>
            {mode === 'register' && (
              <View style={styles.field}>
                <Text style={TYPE.micro}>USERNAME</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Choose a username"
                  placeholderTextColor={COLORS.textMuted}
                  value={username}
                  onChangeText={setUsername}
                  autoCapitalize="none"
                />
              </View>
            )}

            <View style={styles.field}>
              <Text style={TYPE.micro}>EMAIL</Text>
              <TextInput
                style={styles.input}
                placeholder="explorer@domain.com"
                placeholderTextColor={COLORS.textMuted}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            <View style={styles.field}>
              <Text style={TYPE.micro}>PASSWORD</Text>
              <TextInput
                style={styles.input}
                placeholder={mode === 'register' ? 'min. 6 characters' : '••••••••'}
                placeholderTextColor={COLORS.textMuted}
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                onSubmitEditing={handleSubmit}
                returnKeyType="go"
              />
            </View>

            {!!error && (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{error}</Text>
              </View>
            )}

            <TouchableOpacity
              style={[styles.btnPrimary, loading && styles.disabled]}
              onPress={handleSubmit}
              disabled={loading}>
              <Text style={styles.btnTextDark}>
                {loading ? 'AUTHENTICATING…' : mode === 'login' ? 'AUTHENTICATE →' : 'INITIALIZE ACCOUNT →'}
              </Text>
            </TouchableOpacity>

            <View style={styles.divider} />

            <TouchableOpacity
              style={[styles.btnSecondary, loading && styles.disabled]}
              onPress={handleGuest}
              disabled={loading}>
              <Text style={styles.btnTextLight}>DEPLOY AS GUEST</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  inner: {
    width: '100%',
    maxWidth: 440,
    alignSelf: 'center',
    gap: 18,
    backgroundColor: COLORS.glass,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.22)',
    borderRadius: RADIUS.xl,
    padding: 26,
    ...(Platform.OS === 'web'
      ? ({
          backdropFilter: 'blur(20px) saturate(1.25)',
          WebkitBackdropFilter: 'blur(20px) saturate(1.25)',
          boxShadow:
            'inset 0 1px 0 rgba(255,255,255,0.28), 0 24px 60px -24px rgba(30,28,20,0.5)',
        } as any)
      : {}),
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  emblem: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: COLORS.mint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  kicker: { ...TYPE.micro, fontSize: 10, color: COLORS.mint },
  title: { fontSize: 26, fontWeight: '800', color: COLORS.textPrimary, letterSpacing: -0.3 },
  tabs: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.09)',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.pill,
    padding: 4,
    gap: 4,
  },
  tab: { flex: 1, paddingVertical: 10, borderRadius: RADIUS.pill, alignItems: 'center' },
  tabActive: { backgroundColor: '#FFFFFF' },
  tabText: { ...TYPE.mono, color: COLORS.textSecondary, fontWeight: '800', fontSize: 11 },
  tabTextActive: { color: '#1b1d19' },
  panel: {
    backgroundColor: 'rgba(255, 255, 255, 0.075)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
    borderRadius: RADIUS.lg,
    padding: 20,
    gap: 14,
  },
  field: { gap: 6 },
  input: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: COLORS.textPrimary,
    fontSize: 14,
  },
  errorBox: {
    borderLeftWidth: 3,
    borderLeftColor: COLORS.danger,
    backgroundColor: 'rgba(255, 59, 92, 0.12)',
    padding: 10,
  },
  errorText: { color: '#fda4af', fontSize: 12, fontWeight: '700' },
  btnPrimary: {
    backgroundColor: COLORS.mint,
    borderRadius: RADIUS.pill,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 4,
  },
  btnSecondary: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: COLORS.borderHighlight,
    borderRadius: RADIUS.pill,
    paddingVertical: 14,
    alignItems: 'center',
  },
  btnTextDark: { ...TYPE.mono, color: COLORS.darkInk, fontWeight: '900', fontSize: 12, letterSpacing: 1.4 },
  btnTextLight: { ...TYPE.mono, color: COLORS.textPrimary, fontWeight: '800', fontSize: 12, letterSpacing: 1.2 },
  divider: { height: 1, backgroundColor: COLORS.border },
  disabled: { opacity: 0.5 },
});

export default AuthScreen;
