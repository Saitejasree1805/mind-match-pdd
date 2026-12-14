import React from 'react';
import { Modal, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import GlassCard from './GlassCard';
import { COLORS, RADIUS, WEB_BLUR } from '../theme';

interface StoryCinematicModalProps {
  visible: boolean;
  chapter: {
    id: number;
    title: string;
    speaker: string;
    dialogue: string;
  } | null;
  onContinue: () => void;
  onSkip: () => void;
}

const StoryCinematicModal: React.FC<StoryCinematicModalProps> = ({
  visible,
  chapter,
  onContinue,
  onSkip,
}) => {
  if (!chapter) {
    return null;
  }

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <GlassCard style={styles.box}>
          <View style={styles.topRow}>
            <Text style={styles.tag}>NEURAL ODYSSEY · TRANSMISSION</Text>
            <TouchableOpacity onPress={onSkip} style={styles.skipBtn}>
              <Text style={styles.skipText}>Skip ⏭</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.holoOrb}>
            <Text style={styles.orbEmoji}>🌌</Text>
          </View>

          <Text style={styles.title}>{chapter.title}</Text>
          <Text style={styles.speaker}>{chapter.speaker}</Text>

          <View style={styles.dialogueBox}>
            <Text style={styles.dialogue}>"{chapter.dialogue}"</Text>
          </View>

          <TouchableOpacity style={styles.ctaBtn} onPress={onContinue}>
            <Text style={styles.ctaText}>⚡ Acknowledge & Deploy</Text>
          </TouchableOpacity>
        </GlassCard>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(5, 7, 17, 0.88)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    ...WEB_BLUR,
  },
  box: {
    width: '100%',
    maxWidth: 480,
    backgroundColor: 'rgba(17, 26, 46, 0.94)',
    padding: 24,
    alignItems: 'center',
    gap: 14,
  },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', width: '100%' },
  tag: { color: COLORS.cyan, fontSize: 10, fontWeight: '900', letterSpacing: 1 },
  skipBtn: {
    backgroundColor: COLORS.glass,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  skipText: { color: COLORS.textSecondary, fontSize: 11, fontWeight: '700' },
  holoOrb: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(0, 229, 255, 0.14)',
    borderWidth: 1.5,
    borderColor: COLORS.cyan,
    alignItems: 'center',
    justifyContent: 'center',
  },
  orbEmoji: { fontSize: 34 },
  title: { color: COLORS.textPrimary, fontSize: 21, fontWeight: '900', textAlign: 'center' },
  speaker: { color: COLORS.primaryLight, fontSize: 12, fontWeight: '800', letterSpacing: 0.6 },
  dialogueBox: {
    width: '100%',
    backgroundColor: 'rgba(5, 7, 17, 0.55)',
    borderLeftWidth: 3,
    borderLeftColor: COLORS.cyan,
    borderRadius: RADIUS.md,
    padding: 14,
  },
  dialogue: { color: COLORS.textPrimary, fontSize: 14, lineHeight: 21, fontStyle: 'italic' },
  ctaBtn: {
    width: '100%',
    backgroundColor: COLORS.primary,
    borderWidth: 1,
    borderColor: COLORS.cyan,
    borderRadius: RADIUS.pill,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  ctaText: { color: COLORS.textPrimary, fontWeight: '800', fontSize: 14 },
});

export default StoryCinematicModal;
