import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useAuth } from '../context/AuthContext';
import { COLORS, GLASS_CARD, RADIUS } from '../theme';

const TAB_LABELS: Record<string, string> = {
  NeuralCommand: '🌌 Command',
  Expedition: '🗺️ Expedition',
  CyberArena: '⚔️ Arena',
  NeuralLab: '🧬 Neural Lab',
  Profile: '👤 Profile',
};

const WebTopNavbar: React.FC<BottomTabBarProps> = ({ state, navigation }) => {
  const { user, logout } = useAuth();

  return (
    <View style={styles.wrapper}>
      <View style={styles.bar}>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => navigation.navigate('NeuralCommand')}
          style={styles.brand}>
          <Text style={styles.brandIcon}>🧠</Text>
          <Text style={styles.brandText}>Mind Match</Text>
        </TouchableOpacity>

        <View style={styles.links}>
          {state.routes.map((route, index) => {
            const focused = state.index === index;
            return (
              <TouchableOpacity
                key={route.key}
                activeOpacity={0.8}
                onPress={() => navigation.navigate(route.name)}
                style={[styles.linkBtn, focused && styles.linkBtnActive]}>
                <Text style={[styles.linkText, focused && styles.linkTextActive]}>
                  {TAB_LABELS[route.name] || route.name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.right}>
          <View style={styles.userPill}>
            <Text style={styles.userName}>{user?.username}</Text>
            <Text style={styles.userPts}>💎 {user?.stats?.points || 0}</Text>
          </View>
          <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: 24,
    paddingTop: 14,
    paddingBottom: 6,
    width: '100%',
    alignItems: 'center',
  },
  bar: {
    ...GLASS_CARD,
    width: '100%',
    maxWidth: 1080,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 18,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
  },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  brandIcon: { fontSize: 22 },
  brandText: { color: COLORS.textPrimary, fontSize: 17, fontWeight: '900', letterSpacing: 0.3 },
  links: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap', justifyContent: 'center' },
  linkBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
  },
  linkBtnActive: {
    backgroundColor: 'rgba(124, 58, 237, 0.75)',
    borderWidth: 1,
    borderColor: 'rgba(196, 181, 253, 0.45)',
  },
  linkText: { color: COLORS.textSecondary, fontSize: 13, fontWeight: '700' },
  linkTextActive: { color: COLORS.textPrimary },
  right: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  userPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.glass,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  userName: { color: COLORS.textPrimary, fontSize: 12, fontWeight: '700' },
  userPts: { color: COLORS.cyan, fontSize: 12, fontWeight: '800' },
  logoutBtn: {
    backgroundColor: 'rgba(239, 68, 68, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.4)',
    borderRadius: RADIUS.pill,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  logoutText: { color: '#fca5a5', fontSize: 12, fontWeight: '700' },
});

export default WebTopNavbar;
