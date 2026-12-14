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
    <View
      style={[
        styles.panel,
        accentColor ? { borderTopColor: accentColor, borderTopWidth: 3 } : null,
        style,
      ]}>
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  panel: {
    backgroundColor: COLORS.surface,
    borderWidth: 1.5,
    borderBottomWidth: 4,
    borderColor: COLORS.border,
    borderBottomColor: '#CBD5E1',
    borderRadius: RADIUS.lg,
    padding: 18,
    overflow: 'hidden',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 3,
  },
});

export default MonolithPanel;
