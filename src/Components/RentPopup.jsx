import React from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import Modal from './ActivityModal';
import { SafeAreaView } from 'react-native-safe-area-context';
import { uiColors } from '../style/theme';

export default function RentPopup({ onClose, contentKey, children }) {
  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <SafeAreaView style={styles.overlay}>
        <ScrollView key={contentKey} style={styles.popup} keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 12,
    backgroundColor: 'rgba(0, 0, 0, 0.48)',
  },
  popup: {
    flexGrow: 0,
    width: '100%',
    maxWidth: 520,
    maxHeight: '92%',
    backgroundColor: uiColors.surface,
    borderRadius: 10,
  },
});
