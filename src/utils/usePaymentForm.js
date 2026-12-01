import { useState } from 'react';
import { Alert } from 'react-native';

export const types = [
  { label: 'Full', value: 'FULL' },
  { label: 'Partial', value: 'PART' },
];
export const modes = [
  { label: 'Cash', value: 'CASH' }, { label: 'Cheque', value: 'CHEQUE' },
  { label: 'DD', value: 'DD' }, { label: 'NEFT', value: 'NEFT' },
  { label: 'RTGS', value: 'RTGS' },
];
export const localDate = date => [
  date.getFullYear(),
  String(date.getMonth() + 1).padStart(2, '0'),
  String(date.getDate()).padStart(2, '0'),
].join('-');

export default function usePaymentForm({ payable, saving, onSubmit, disabled }) {
  const [form, setForm] = useState({ paymentType: 'FULL', paymentMode: '', amount: '' });
  const nonCash = Boolean(form.paymentMode && form.paymentMode !== 'CASH');
  const partial = form.paymentType === 'PART';
  const unavailable = disabled || !Number.isFinite(payable) || payable <= 0;
  console.log("unavailable",unavailable);
  console.log("disabled",disabled);
  const update = (key, value) => setForm(previous => ({ ...previous, [key]: value }));

  const confirm = () => {
    if (unavailable || saving) return;
    if (!form.paymentMode) {
      Alert.alert('Payment Mode', 'Select a payment mode.');
      return;
    }
    const amount = partial ? Number(form.amount) : payable;
    if (!Number.isFinite(amount) || amount < 0.01 || amount > payable) {
      Alert.alert('Invalid Amount', 'The payment amount must be between Rs. 0.01 and Rs. ' + payable.toFixed(2) + '.');
      return;
    }
    const chequeNo = form.chequeNo?.trim();
    const bankName = form.bankName?.trim();
    const branchName = form.branchName?.trim();
    if (nonCash && (!chequeNo || !form.chequeDate || !bankName || !branchName)) {
      Alert.alert('Payment Details', 'Enter the reference number, date, bank name, and branch name.');
      return;
    }

    const payment = {
      paymentType: form.paymentType,
      paymentMode: form.paymentMode,
      amount,
      ...(nonCash && { chequeNo, chequeDate: localDate(form.chequeDate), bankName, branchName }),
    };
    Alert.alert('Confirm Payment', 'Amount to collect: Rs. ' + amount.toFixed(2), [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Proceed', onPress: () => onSubmit(payment) },
    ]);
  };

  return { form, nonCash, partial, unavailable, update, confirm };
}
