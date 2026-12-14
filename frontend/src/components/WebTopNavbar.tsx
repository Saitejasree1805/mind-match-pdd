import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useAuth } from '../context/AuthContext';
import { COLORS, TYPE } from '../theme';
import { soundEngine } from '../utils/soundEngine';

const TAB_LABELS: Record<string, { num: string; label: string }> = {
  NeuralCommand: { num: '01', label: 'COMMAND' },
  Expedition: { num: '02', label: 'EXPEDITION' },
  CyberArena: { num: '03', label: 'ARENA' },
  NeuralLab: { num: '04', label: 'LAB' },
  Profile: { num: '05', label: 'PROFILE' },
};

const WebTopNavbar: React.FC<BottomTabBarProps> = ({ state, navigation }) => {
  const { user, logout } = useAuth();

  return (
    <View style={styles.bar}>
      <View style={styles.inner}>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => {
            soundEngine.playNav();
            navigation.navigate('NeuralCommand');
          }}
          style={styles.brand}>
          <View style={styles.brandMark} />
          <Text style={styles.brandText}>MIND MATCH</Text>
          <Text style={styles.brandSub}>{'// ODYSSEY'}</Text>
        </TouchableOpacity>

        <View style={styles.links}>
          {state.routes.map((route, index) => {
            const focused = state.index === index;
            const meta = TAB_LABELS[route.name] || { num: '00', label: route.name.toUpperCase() };
            return (
              <TouchableOpacity
                key={route.key}
                activeOpacity={0.8}
                onPress={() => {
                  soundEngine.playNav();
                  navigation.navigate(route.name);
                }}
                style={[styles.linkBtn, focused && styles.linkBtnActive]}>
                <Text style={[styles.linkNum, focused && styles.linkNumActive]}>{meta.num}</Text>
                <Text style={[styles.linkText, focused && styles.linkTextActive]}>{meta.label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.right}>
          <View style={styles.userBox}>
            <Text style={styles.userName}>{user?.username}</Text>
            <Text style={styles.userPts}>{user?.stats?.points || 0} PTS</Text>
          </View>
          <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
            <Text style={styles.logoutText}>EXIT</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  bar: {
    width: '100%',
    backgroundColor: COLORS.bg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingHorizontal: 24,
  },
  inner: {
    width: '100%',
    maxWidth: 1120,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 60,
    gap: 16,
  },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  brandMark: { width: 10, height: 10, backgroundColor: COLORS.primary },
  brandText: { color: COLORS.textPrimary, fontSize: 15, fontWeight: '900', letterSpacing: 2 },
  brandSub: { ...TYPE.mono, color: COLORS.textMuted, fontSize: 11 },
  links: { flexDirection: 'row', alignItems: 'center', gap: 4, height: '100%' },
  linkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    height: '100%',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  linkBtnActive: {
    borderBottomColor: COLORS.primary,
  },
  linkNum: { ...TYPE.mono, color: COLORS.textMuted, fontSize: 10 },
  linkNumActive: { color: COLORS.primary },
  linkText: { color: COLORS.textSecondary, fontSize: 11, fontWeight: '800', letterSpacing: 1.6 },
  linkTextActive: { color: COLORS.textPrimary },
  right: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  userBox: { alignItems: 'flex-end' },
  userName: { color: COLORS.textPrimary, fontSize: 12, fontWeight: '700' },
  userPts: { ...TYPE.mono, color: COLORS.volt, fontSize: 11, fontWeight: '700' },
  logoutBtn: {
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 2,
  },
  logoutText: { color: COLORS.textSecondary, fontSize: 10, fontWeight: '800', letterSpacing: 1.4 },
});

export default WebTopNavbar;
