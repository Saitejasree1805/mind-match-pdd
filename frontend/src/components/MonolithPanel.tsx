import React from 'react';
import { View, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import { COLORS, RADIUS } from '../theme';

interface MonolithPanelProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  accentColor?: string;
}

const MonolithPanel: React.FC<MonolithPanelProps> = ({ children, style, accentColor }) => {
  return (
    <View style={[styles.panel, accentColor ? { borderColor: accentColor } : null, style]}>
      <View style={[styles.prismHighlight, accentColor ? { backgroundColor: accentColor } : null]} />
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  panel: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
    padding: 18,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.35,
    shadowRadius: 20,
    elevation: 8,
  },
  prismHighlight: {
    position: 'absolute',
    top: 0,
    left: 24,
    right: 24,
    height: 2,
    borderRadius: 2,
    backgroundColor: 'rgba(0, 229, 255, 0.35)',
  },
});

export default MonolithPanel;
