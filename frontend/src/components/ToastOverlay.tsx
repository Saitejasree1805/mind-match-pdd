import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { COLORS, RADIUS } from '../theme';

const ToastOverlay: React.FC = () => {
  const { toasts, removeToast } = useAuth();

  if (toasts.length === 0) return null;

  const getBorderColor = (type: string) => {
    if (type === 'success') return COLORS.success;
    if (type === 'error') return COLORS.danger;
    if (type === 'warning' || type === 'achievement') return COLORS.gold;
    return COLORS.cyan;
  };

  return (
    <View style={styles.container} pointerEvents="box-none">
      {toasts.map(toast => (
        <TouchableOpacity
          key={toast.id}
          activeOpacity={0.85}
          onPress={() => removeToast(toast.id)}
          style={[styles.toast, { borderLeftColor: getBorderColor(toast.type) }]}>
          <Text style={styles.text}>{toast.message}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 56,
    left: 16,
    right: 16,
    zIndex: 9999,
    gap: 8,
  },
  toast: {
    backgroundColor: '#111936',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderLeftWidth: 4,
    borderRadius: RADIUS.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    shadowColor: '#000',
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 8,
  },
  text: {
    color: COLORS.textPrimary,
    fontSize: 13,
    fontWeight: '600',
  },
});

export default ToastOverlay;
