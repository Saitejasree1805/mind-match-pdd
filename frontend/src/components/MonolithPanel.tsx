import React from 'react';
import { View, Text, StyleSheet, ViewStyle, StyleProp } from 'react-native';
import { COLORS, RADIUS, TYPE } from '../theme';

interface MonolithPanelProps {
  children: React.ReactNode;
  indexTag?: string;
  accent?: string;
  style?: StyleProp<ViewStyle>;
}

const MonolithPanel: React.FC<MonolithPanelProps> = ({
  children,
  indexTag,
  accent,
  style,
}) => {
  return (
    <View
      style={[
        styles.panel,
        accent ? { borderTopColor: accent, borderTopWidth: 2 } : undefined,
        style,
      ]}>
      {indexTag && <Text style={styles.tag}>{indexTag}</Text>}
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  panel: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.sm,
    padding: 18,
  },
  tag: {
    ...TYPE.micro,
    color: COLORS.textMuted,
    marginBottom: 8,
  },
});

export default MonolithPanel;
