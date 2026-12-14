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
import GlassCard from '../components/GlassCard';
import { COLORS, GLASS_CARD, RADIUS } from '../theme';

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
          <View style={styles.logoOrb}>
            <Text style={styles.logo}>🧠</Text>
          </View>
          <Text style={styles.title}>Mind Match</Text>
          <Text style={styles.subtitle}>
            {mode === 'login' ? 'Welcome back, challenger' : 'Enter the cognitive arena'}
          </Text>

          <View style={styles.tabs}>
            <TouchableOpacity
              style={[styles.tab, mode === 'login' && styles.tabActive]}
              onPress={() => {
                setMode('login');
                setError('');
              }}>
              <Text style={[styles.tabText, mode === 'login' && styles.tabTextActive]}>Login</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tab, mode === 'register' && styles.tabActive]}
              onPress={() => {
                setMode('register');
                setError('');
              }}>
              <Text style={[styles.tabText, mode === 'register' && styles.tabTextActive]}>Register</Text>
            </TouchableOpacity>
          </View>

          <GlassCard style={styles.card}>
            {mode === 'register' && (
              <View style={styles.field}>
                <Text style={styles.label}>Username</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Your gamer tag…"
                  placeholderTextColor={COLORS.textMuted}
                  value={username}
                  onChangeText={setUsername}
                  autoCapitalize="none"
                />
              </View>
            )}

            <View style={styles.field}>
              <Text style={styles.label}>Email</Text>
              <TextInput
                style={styles.input}
                placeholder="your@email.com"
                placeholderTextColor={COLORS.textMuted}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Password</Text>
              <TextInput
                style={styles.input}
                placeholder={mode === 'register' ? 'Min. 6 characters' : 'Your password'}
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
                <Text style={styles.errorText}>⚠️ {error}</Text>
              </View>
            )}

            <TouchableOpacity
              style={[styles.btnPrimary, loading && styles.disabled]}
              onPress={handleSubmit}
              disabled={loading}>
              <Text style={styles.btnText}>
                {loading ? '⏳ Please wait…' : mode === 'login' ? '🚀 Login' : '✨ Create Account'}
              </Text>
            </TouchableOpacity>

            <View style={styles.divider} />

            <TouchableOpacity
              style={[styles.btnSecondary, loading && styles.disabled]}
              onPress={handleGuest}
              disabled={loading}>
              <Text style={styles.btnText}>👤 Continue as Guest</Text>
            </TouchableOpacity>
            <Text style={styles.guestNote}>Instant access · Cross-platform sync</Text>
          </GlassCard>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  inner: { width: '100%', maxWidth: 440, alignSelf: 'center' },
  logoOrb: {
    width: 82,
    height: 82,
    borderRadius: 41,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    ...GLASS_CARD,
    backgroundColor: 'rgba(124, 58, 237, 0.22)',
    borderColor: 'rgba(196, 181, 253, 0.4)',
  },
  logo: { fontSize: 42 },
  title: { fontSize: 30, fontWeight: '900', color: COLORS.textPrimary, textAlign: 'center', letterSpacing: 0.5 },
  subtitle: { fontSize: 14, color: COLORS.textSecondary, textAlign: 'center', marginTop: 4, marginBottom: 22 },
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
  tabText: { color: COLORS.textSecondary, fontWeight: '700' },
  tabTextActive: { color: COLORS.textPrimary },
  card: { gap: 14, padding: 22 },
  field: { gap: 6 },
  label: { color: COLORS.textSecondary, fontSize: 12, fontWeight: '700', letterSpacing: 0.4 },
  input: {
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: 14,
    paddingVertical: 13,
    color: COLORS.textPrimary,
    fontSize: 15,
  },
  errorBox: {
    backgroundColor: 'rgba(239, 68, 68, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.45)',
    borderRadius: RADIUS.md,
    padding: 12,
  },
  errorText: { color: '#fca5a5', fontSize: 13, fontWeight: '600' },
  btnPrimary: {
    backgroundColor: COLORS.primary,
    borderWidth: 1,
    borderColor: 'rgba(196, 181, 253, 0.45)',
    borderRadius: RADIUS.pill,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 4,
    shadowColor: COLORS.primary,
    shadowOpacity: 0.45,
    shadowRadius: 14,
    elevation: 6,
  },
  btnSecondary: {
    backgroundColor: COLORS.glassStrong,
    borderWidth: 1,
    borderColor: COLORS.borderHighlight,
    borderRadius: RADIUS.pill,
    paddingVertical: 14,
    alignItems: 'center',
  },
  btnText: { color: COLORS.textPrimary, fontWeight: '800', fontSize: 15 },
  divider: { height: 1, backgroundColor: COLORS.border, marginVertical: 2 },
  guestNote: { color: COLORS.textMuted, fontSize: 11, textAlign: 'center' },
  disabled: { opacity: 0.6 },
});

export default AuthScreen;
