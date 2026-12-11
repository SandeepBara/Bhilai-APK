import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import Icon from 'react-native-vector-icons/Feather';

export default function CompactAction({ icon, label, accessibilityLabel = label, disabled, onPress }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: Boolean(disabled) }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.pickerAction,
        disabled && styles.pickerActionDisabled,
        pressed && styles.pickerActionPressed,
      ]}
    >
      <Icon name={icon} size={17} color="#1e3a8a" />
      <Text style={styles.pickerActionLabel}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pickerAction: {
    alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 6,
    minHeight: 44, paddingHorizontal: 8, borderRadius: 6,
  },
  pickerActionDisabled: { opacity: 0.45 },
  pickerActionPressed: { backgroundColor: '#dbeafe' },
  pickerActionLabel: { color: '#1e3a8a', fontSize: 13, fontWeight: '600' },
});
