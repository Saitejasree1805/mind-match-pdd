import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { COLORS, GLASS_CARD, RADIUS } from '../theme';
import { soundEngine } from '../utils/soundEngine';

interface NeuralHUDProps {
  time: number;
  moves: number;
  matchesFound: number;
  pairs: number;
  multiplier: number;
  combo: number;
  gameStatus: string;
  unlockedRelics: string[];
  sonarUsed: boolean;
  chronoUsed: boolean;
  chronoActive: boolean;
  distortionActive: boolean;
  onSonar: () => void;
  onChrono: () => void;
  onPause: () => void;
}

const NeuralHUD: React.FC<NeuralHUDProps> = ({
  time,
  moves,
  matchesFound,
  pairs,
  multiplier,
  combo,
  gameStatus,
  unlockedRelics,
  sonarUsed,
  chronoUsed,
  chronoActive,
  distortionActive,
  onSonar,
  onChrono,
  onPause,
}) => {
  const [muted, setMuted] = useState(soundEngine.isMuted());
  const progressPct = pairs > 0 ? Math.round((matchesFound / pairs) * 100) : 0;
  const formatTime = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  const hasSonar = unlockedRelics.includes('sonar_pulse');
  const hasChrono = unlockedRelics.includes('chrono_anchor');

  const multColor = multiplier >= 4 ? COLORS.pink : multiplier >= 2 ? COLORS.gold : COLORS.cyan;

  return (
    <View style={styles.wrap}>
      <View style={styles.topRow}>
        {/* Circular-style Progress Pill */}
        <View style={styles.hudStat}>
          <View style={[styles.ringBadge, { borderColor: COLORS.cyan }]}>
            <Text style={styles.ringText}>{progressPct}%</Text>
          </View>
          <View>
            <Text style={styles.hudVal}>{matchesFound}/{pairs}</Text>
            <Text style={styles.hudLbl}>Pairs</Text>
          </View>
        </View>

        {/* Timer */}
        <View style={[styles.hudStat, chronoActive && styles.chronoBorder]}>
          <View>
            <Text style={[styles.hudVal, chronoActive && { color: COLORS.cyan }]}>
              {chronoActive ? '⏳ FREEZE' : formatTime(time)}
            </Text>
            <Text style={styles.hudLbl}>{moves} moves</Text>
          </View>
        </View>

        {/* Combo Multiplier */}
        <View style={[styles.hudStat, { borderColor: multColor }]}>
          <View>
            <Text style={[styles.hudVal, { color: multColor }]}>{multiplier}x</Text>
            <Text style={styles.hudLbl}>{combo >= 3 ? 'OVERDRIVE' : `Combo ${combo}`}</Text>
          </View>
        </View>

        {/* Audio & Pause Controls */}
        <View style={styles.controlsCol}>
          <TouchableOpacity
            style={styles.iconBtn}
            onPress={() => setMuted(soundEngine.toggleMute())}>
            <Text style={styles.iconText}>{muted ? '🔇' : '🔊'}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconBtn} onPress={onPause}>
            <Text style={styles.iconText}>{gameStatus === 'paused' ? '▶' : '⏸'}</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Relic Triggers & Distortion Alert */}
      {(hasSonar || hasChrono || distortionActive) && (
        <View style={styles.relicRow}>
          {hasSonar && (
            <TouchableOpacity
              disabled={sonarUsed}
              onPress={onSonar}
              style={[styles.relicBtn, sonarUsed && styles.relicUsed]}>
              <Text style={styles.relicText}>📡 Sonar Pulse {sonarUsed ? '(Used)' : ''}</Text>
            </TouchableOpacity>
          )}
          {hasChrono && (
            <TouchableOpacity
              disabled={chronoUsed}
              onPress={onChrono}
              style={[styles.relicBtn, chronoUsed && styles.relicUsed]}>
              <Text style={styles.relicText}>⏳ Chrono Anchor {chronoUsed ? '(Used)' : ''}</Text>
            </TouchableOpacity>
          )}
          {distortionActive && (
            <View style={styles.distortionPill}>
              <Text style={styles.distortionText}>⚡ GLITCH SCRAMBLE!</Text>
            </View>
          )}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: { width: '100%', gap: 8 },
  topRow: { flexDirection: 'row', gap: 8, width: '100%', alignItems: 'center' },
  hudStat: {
    ...GLASS_CARD,
    flex: 1,
    borderRadius: RADIUS.lg,
    paddingVertical: 10,
    paddingHorizontal: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  chronoBorder: {
    borderColor: COLORS.cyan,
    backgroundColor: 'rgba(6, 182, 212, 0.16)',
  },
  ringBadge: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(6, 182, 212, 0.12)',
  },
  ringText: { color: COLORS.textPrimary, fontSize: 10, fontWeight: '800' },
  hudVal: { color: COLORS.textPrimary, fontSize: 15, fontWeight: '800' },
  hudLbl: { color: COLORS.textMuted, fontSize: 10, fontWeight: '700' },
  controlsCol: { flexDirection: 'row', gap: 6 },
  iconBtn: {
    ...GLASS_CARD,
    borderRadius: RADIUS.lg,
    padding: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconText: { fontSize: 16, color: COLORS.textPrimary },
  relicRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap', justifyContent: 'center' },
  relicBtn: {
    backgroundColor: 'rgba(6, 182, 212, 0.18)',
    borderWidth: 1,
    borderColor: 'rgba(6, 182, 212, 0.5)',
    borderRadius: RADIUS.pill,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  relicUsed: { opacity: 0.4 },
  relicText: { color: COLORS.textPrimary, fontSize: 12, fontWeight: '700' },
  distortionPill: {
    backgroundColor: 'rgba(236, 72, 153, 0.22)',
    borderWidth: 1,
    borderColor: COLORS.pink,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  distortionText: { color: '#f9a8d4', fontSize: 11, fontWeight: '800' },
});

export default NeuralHUD;
