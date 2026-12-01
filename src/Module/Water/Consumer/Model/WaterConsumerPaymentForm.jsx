import React, { useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TextInput, View } from 'react-native';
import { Dropdown } from 'react-native-element-dropdown';
import DateTimePicker from '@react-native-community/datetimepicker';
import Button from '../../../../Components/AppButton';
import { WATER_CONSUMER_DUE_API } from '../../../../api/apiRoutes';
import { uiStyles } from '../../../../style/theme';
import usePaymentForm, { localDate, modes, types } from '../../../../utils/usePaymentForm';
import usePaymentPeriod from '../../../../utils/usePaymentPeriod';

const periodLabel = 'Payment Through Month';

export default function WaterConsumerPaymentForm({ id, due, saving, onCancel, onSubmit }) {
  const [showDate, setShowDate] = useState(false);
  const { payable, options, period, pending, selectPeriod, loading, error, retry } = usePaymentPeriod({
    id, due, dueUrl: WATER_CONSUMER_DUE_API, periodField: 'demandUpto',
  });
  const { form, nonCash, partial, unavailable, update, confirm } = usePaymentForm({
    payable, saving, disabled: pending,
    onSubmit: payment => onSubmit({ ...payment, ...(period ? { demandUpto: period } : {}) }),
  });

  return (
    <View style={styles.form}>
      {options.length > 0 && (
        <>
          <Text selectable style={uiStyles.label}>{periodLabel}</Text>
          <Dropdown accessibilityLabel={periodLabel} style={uiStyles.input} data={options}
            labelField="label" valueField="value" value={period} disable={saving}
            onChange={item => selectPeriod(item.value)} />
        </>
      )}
      {loading && <ActivityIndicator accessibilityLabel="Loading payable amount" />}
      {error && (
        <>
          <Text selectable accessibilityRole="alert" style={uiStyles.errorText}>{error}</Text>
          <Button title="Retry" onPress={retry} />
        </>
      )}
      {pending && <Text selectable>Wait for the previous payment to clear.</Text>}
      <Text selectable style={styles.label}>Payment Type</Text>
      <Dropdown accessibilityLabel="Payment Type" style={styles.input} data={types}
        labelField="label" valueField="value" value={form.paymentType}
        disable={saving} onChange={item => update('paymentType', item.value)} />
      <Text selectable style={styles.label}>Payment Mode</Text>
      <Dropdown accessibilityLabel="Payment Mode" style={styles.input} data={modes}
        labelField="label" valueField="value" value={form.paymentMode} placeholder="Select Mode"
        disable={saving} onChange={item => update('paymentMode', item.value)} />
      <Text selectable style={styles.label}>Amount</Text>
      <TextInput accessibilityLabel="Amount" style={[styles.input, !partial && styles.readOnly]}
        keyboardType="decimal-pad" editable={partial && !saving}
        value={partial ? form.amount : Number.isFinite(payable) ? payable.toFixed(2) : ''}
        onChangeText={value => update('amount', value)} />
      {nonCash && (
        <>
          <Text selectable style={styles.label}>Cheque/DD/Reference No.</Text>
          <TextInput accessibilityLabel="Cheque/DD/Reference No." style={styles.input} editable={!saving}
            value={form.chequeNo ?? ''} onChangeText={value => update('chequeNo', value)} />
          <Button title={form.chequeDate ? localDate(form.chequeDate) : 'Select Cheque/DD Date'}
            disabled={saving} onPress={() => setShowDate(true)} />
          {showDate && (
            <DateTimePicker mode="date" value={form.chequeDate ?? new Date()}
              onChange={(_, date) => {
                setShowDate(false);
                if (date) update('chequeDate', date);
              }} />
          )}
          <Text selectable style={styles.label}>Bank Name</Text>
          <TextInput accessibilityLabel="Bank Name" style={styles.input} editable={!saving}
            value={form.bankName ?? ''} onChangeText={value => update('bankName', value)} />
          <Text selectable style={styles.label}>Branch Name</Text>
          <TextInput accessibilityLabel="Branch Name" style={styles.input} editable={!saving}
            value={form.branchName ?? ''} onChangeText={value => update('branchName', value)} />
        </>
      )}
      <View style={styles.actions}>
        <Button title="Cancel" disabled={saving} onPress={onCancel} />
        <Button title={saving ? 'Processing…' : 'Proceed'} disabled={saving || unavailable} onPress={confirm} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: 8 },
  label: {
    ...uiStyles.label,
  },
  input: {
    ...uiStyles.input,
  },
  readOnly: { backgroundColor: '#f1f5f9' },
  actions: { flexDirection: 'row', justifyContent: 'space-between', gap: 10 },
});
