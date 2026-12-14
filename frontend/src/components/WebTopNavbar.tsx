import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useAuth } from '../context/AuthContext';
import { COLORS, RADIUS, TYPE } from '../theme';
import { soundEngine } from '../utils/soundEngine';
import NeuralGlyph from './NeuralGlyph';

const TAB_META: Record<string, { sym: string; label: string }> = {
  NeuralCommand: { sym: '🧠', label: 'Home' },
  Expedition: { sym: '🌀', label: 'Worlds' },
  CyberArena: { sym: '⚡', label: 'Arena' },
  NeuralLab: { sym: '💎', label: 'Brain Lab' },
  Profile: { sym: '🛡️', label: 'Profile' },
};

const WebTopNavbar: React.FC<BottomTabBarProps> = ({ state, navigation }) => {
  const { user, logout } = useAuth();

  return (
    <View style={styles.outer}>
      <View style={styles.capsule}>
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => {
            soundEngine.playNav();
            navigation.navigate('NeuralCommand');
          }}
          style={styles.brand}>
          <View style={styles.brandOrb}>
            <NeuralGlyph symbol="🧠" size={16} color="#FFFFFF" />
          </View>
          <View>
            <Text style={styles.brandText}>Mind Match</Text>
            <Text style={styles.brandSub}>Cognitive Studio</Text>
          </View>
        </TouchableOpacity>

        <View style={styles.links}>
          {state.routes.map((route, index) => {
            const focused = state.index === index;
            const meta = TAB_META[route.name] || { sym: '💠', label: route.name };
            return (
              <TouchableOpacity
                key={route.key}
                activeOpacity={0.85}
                onPress={() => {
                  soundEngine.playNav();
                  navigation.navigate(route.name);
                }}
                style={[styles.linkPill, focused && styles.linkPillActive]}>
                <NeuralGlyph
                  symbol={meta.sym}
                  size={14}
                  color={focused ? '#FFFFFF' : COLORS.textSecondary}
                />
                <Text style={[styles.linkText, focused && styles.linkTextActive]}>{meta.label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.right}>
          <View style={styles.userPill}>
            <Text style={styles.userName}>{user?.username}</Text>
            <Text style={styles.userPts}>{user?.stats?.points || 0} pts</Text>
          </View>
          <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
            <Text style={styles.logoutText}>Sign Out</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  outer: {
    width: '100%',
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 6,
  },
  capsule: {
    width: '100%',
    maxWidth: 1120,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderBottomWidth: 3,
    borderColor: COLORS.border,
    borderBottomColor: '#CBD5E1',
    borderRadius: RADIUS.pill,
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 14,
  },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  brandOrb: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandText: { color: COLORS.textPrimary, fontSize: 15, fontWeight: '900', letterSpacing: -0.3 },
  brandSub: { color: COLORS.textMuted, fontSize: 10, fontWeight: '700' },
  links: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.bg,
    borderRadius: RADIUS.pill,
    padding: 4,
  },
  linkPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
  },
  linkPillActive: {
    backgroundColor: COLORS.primary,
  },
  linkText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  linkTextActive: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  right: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  userPill: {
    alignItems: 'flex-end',
    paddingHorizontal: 8,
  },
  userName: { color: COLORS.textPrimary, fontSize: 12, fontWeight: '800' },
  userPts: { ...TYPE.mono, color: COLORS.primary, fontSize: 11, fontWeight: '800' },
  logoutBtn: {
    borderWidth: 1,
    borderColor: '#FECDD3',
    backgroundColor: '#FFF1F2',
    borderRadius: RADIUS.pill,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  logoutText: { color: COLORS.danger, fontSize: 11, fontWeight: '800' },
});

export default WebTopNavbar;
