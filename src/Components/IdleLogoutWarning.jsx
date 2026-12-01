import React from 'react';
import { Modal, StyleSheet, Text, View } from 'react-native';
import Button from './AppButton';

export default function IdleLogoutWarning({ secondsLeft, onStay }) {
  if (secondsLeft === null) return null;

  const stopwatchTime = `00:${String(secondsLeft).padStart(2, '0')}`;

  return (
    <Modal transparent animationType="fade" onRequestClose={onStay}>
      <View style={styles.backdrop} onTouchStart={onStay}>
        <View style={styles.dialog} accessibilityViewIsModal>
          <Text style={styles.title}>Still there?</Text>
          <View style={styles.stopwatch}>
            <Text
              style={styles.time}
              accessibilityLabel={`${secondsLeft} seconds remaining`}
            >
              {stopwatchTime}
            </Text>
          </View>
          <Text style={styles.message}>
            {secondsLeft > 0
              ? 'Tap anywhere to stay signed in.'
              : 'Signing out…'}
          </Text>
          <Button title="Stay signed in" onPress={onStay} disabled={secondsLeft === 0} />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
  },
  dialog: {
    width: '100%',
    maxWidth: 360,
    alignSelf: 'center',
    padding: 20,
    borderRadius: 16,
    backgroundColor: '#fff',
  },
  title: { fontSize: 20, fontWeight: '700', color: '#0f172a', textAlign: 'center' },
  stopwatch: {
    alignSelf: 'center',
    justifyContent: 'center',
    alignItems: 'center',
    width: 116,
    height: 116,
    marginTop: 16,
    borderWidth: 4,
    borderColor: '#1d4ed8',
    borderRadius: 58,
    backgroundColor: '#eff6ff',
  },
  time: {
    fontSize: 30,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
    color: '#0f172a',
  },
  message: {
    fontSize: 16,
    color: '#334155',
    textAlign: 'center',
    marginTop: 12,
    marginBottom: 16,
  },
});
