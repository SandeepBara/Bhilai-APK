import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  StyleSheet,
} from 'react-native';
import Modal from '../../../../Components/ActivityModal';
import { CopyableTouchableOpacity } from '../../../../Components/CopyableControl';
import { uiStyles } from '../../../../style/theme';

const SubmissionModal = ({
  visible,
  onClose,
  remarks,
  onRemarksChange,
  onForward,
  onBackward,
  isULBUser,
}) => {
  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.modalContainer}>
        <View style={styles.modalContent}>
          <CopyableTouchableOpacity style={styles.closeButton} onPress={onClose}>
            <Text style={styles.closeButtonText}>✕</Text>
          </CopyableTouchableOpacity>

          <Text selectable style={styles.modalTitle}>Remarks</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your remarks"
            value={remarks}
            onChangeText={onRemarksChange}
            multiline
          />

          <View style={styles.buttonRow}>
            {isULBUser && (
              <CopyableTouchableOpacity
                style={[styles.actionButton, styles.backwardButton]}
                onPress={onBackward}
              >
                <Text style={styles.buttonText}>Backward</Text>
              </CopyableTouchableOpacity>
            )}

            <CopyableTouchableOpacity
              style={[styles.actionButton, styles.forwardButton]}
              onPress={onForward}
            >
              <Text style={styles.buttonText}>Forward</Text>
            </CopyableTouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 20,
    width: '80%',
    elevation: 5,
  },
  modalTitle: {
    ...uiStyles.title,
    marginBottom: 10,
  },
  input: {
    ...uiStyles.input,
    height: 100,
    textAlignVertical: 'top',
    marginBottom: 15,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
    ...uiStyles.primaryButton,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 3,
  },
  forwardButton: {
    backgroundColor: '#4CAF50',
  },
  backwardButton: {
    backgroundColor: '#F44336',
  },
  buttonText: {
    ...uiStyles.buttonText,
    color: '#fff',
  },
  closeButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    zIndex: 1,
    padding: 5,
  },
  closeButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
});

export default SubmissionModal;