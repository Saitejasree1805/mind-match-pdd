import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { COLORS, RADIUS, TYPE } from '../theme';

const ToastOverlay: React.FC = () => {
  const { toasts, removeToast } = useAuth();

  if (toasts.length === 0) {
    return null;
  }

  const getAccent = (type: string) => {
    if (type === 'success') return COLORS.success;
    if (type === 'error') return COLORS.danger;
    if (type === 'warning' || type === 'achievement') return COLORS.volt;
    return COLORS.cyan;
  };

  return (
    <View style={styles.container} pointerEvents="box-none">
      {toasts.map(toast => (
        <TouchableOpacity
          key={toast.id}
          activeOpacity={0.85}
          onPress={() => removeToast(toast.id)}
          style={[styles.toast, { borderLeftColor: getAccent(toast.type) }]}>
          <Text style={styles.text}>{toast.message}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 66,
    left: 16,
    right: 16,
    alignItems: 'center',
    zIndex: 9999,
    gap: 8,
  },
  toast: {
    backgroundColor: COLORS.surfaceSolid,
    borderWidth: 1,
    borderColor: COLORS.borderHighlight,
    borderLeftWidth: 4,
    borderRadius: RADIUS.xs,
    paddingHorizontal: 16,
    paddingVertical: 11,
    maxWidth: 460,
    width: '100%',
  },
  text: {
    ...TYPE.mono,
    color: COLORS.textPrimary,
    fontSize: 12,
    fontWeight: '700',
  },
});

export default ToastOverlay;
