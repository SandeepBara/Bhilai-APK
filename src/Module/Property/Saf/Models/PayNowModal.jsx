import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TextInput,
  Alert,
} from 'react-native';
import Modal from '../../../../Components/ActivityModal';
import {Dropdown} from 'react-native-element-dropdown';
import PaymentModeFields from '../../../../Components/PaymentModeFields';
import { modes, usePaymentMode, getPaymentModeError, buildPaymentModeDetails } from '../../../../utils/usePaymentForm';
import { CopyableTouchableOpacity } from '../../../../Components/CopyableControl';
import { uiStyles } from '../../../../style/theme';

export const PayNowModal = ({
  visible,
  onClose,
  paymentType,
  setPaymentType,
  amount,
  setAmount,
  onProceed,
}) => {
  const paymentTypeData = [{label: 'Full', value: 'Full'}];

  const { form, update } = usePaymentMode();
  const { paymentMode } = form;

  const handleProceed = () => {
    // Validate required fields
    if (!paymentType || !paymentMode) {
      Alert.alert('Validation Error', 'Please fill all required fields');
      return;
    }

    const error = getPaymentModeError(paymentMode, form);
    if (error) {
      Alert.alert('Validation Error', error);
      return;
    }

    onProceed({ paymentMode, ...buildPaymentModeDetails(paymentMode, form) });
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text selectable style={styles.modalTitle}>💳 Make Payment</Text>

          <ScrollView keyboardShouldPersistTaps="handled">
          <Text selectable style={styles.label}>Payment Type *</Text>
          <Dropdown
            style={styles.dropdown}
            data={paymentTypeData}
            labelField="label"
            valueField="value"
            placeholder="Select Payment Type"
            value={paymentType}
            onChange={item => setPaymentType(item.value)}
          />

          {/* Payment Mode Dropdown */}
          <Text selectable style={styles.label}>Payment Mode *</Text>
          <Dropdown
            style={styles.dropdown}
            data={modes}
            labelField="label"
            valueField="value"
            placeholder="Select Payment Mode"
            value={paymentMode}
            onChange={item => update('paymentMode', item.value)}
          />

          <PaymentModeFields form={form} update={update} />
          {/* Amount Input */}
          <Text selectable style={styles.label}>Amount *</Text>
          <TextInput
            style={styles.input}
            value={amount}
            onChangeText={setAmount}
            keyboardType="numeric"
            editable={false}
          />

          </ScrollView>
          <View style={styles.modalButtons}>
            <CopyableTouchableOpacity onPress={onClose} style={styles.cancelButton}>
              <Text style={uiStyles.secondaryButtonText}>Cancel</Text>
            </CopyableTouchableOpacity>

            <CopyableTouchableOpacity
              onPress={handleProceed}
              style={styles.confirmButton}
            >
              <Text style={uiStyles.primaryButtonText}>Proceed</Text>
            </CopyableTouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 10,
    width: '90%',
    maxHeight: '90%',
  },
  modalTitle: {
    ...uiStyles.title,
    marginBottom: 15,
    textAlign: 'center',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  cancelButton: {
    ...uiStyles.secondaryButton,
    flex: 1,
    marginRight: 10,
  },
  confirmButton: {
    ...uiStyles.primaryButton,
    flex: 1,
  },
  dropdown: {
    ...uiStyles.input,
    height: 45,
    marginBottom: 10,
  },
  label: {
    ...uiStyles.label,
    marginBottom: 5,
  },
  input: {
    ...uiStyles.input,
    marginBottom: 10,
  },
});
