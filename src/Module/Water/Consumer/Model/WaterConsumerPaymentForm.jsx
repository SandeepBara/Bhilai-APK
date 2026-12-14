import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Dropdown } from 'react-native-element-dropdown';
import PaymentModeFields from '../../../../Components/PaymentModeFields';
import Button from '../../../../Components/AppButton';
import { WATER_CONSUMER_DUE_API } from '../../../../api/apiRoutes';
import { uiColors, uiStyles } from '../../../../style/theme';
import usePaymentForm, { modes } from '../../../../utils/usePaymentForm';
import usePaymentPeriod from '../../../../utils/usePaymentPeriod';

const periodLabel = 'Payment Upto';
const monthYear = new Intl.DateTimeFormat('en-IN', {
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

export default function WaterConsumerPaymentForm({ id, due, saving, onCancel, onSubmit }) {
  const { payable, options, period, pending, selectPeriod, loading, error, retry } = usePaymentPeriod({
    id, due, dueUrl: WATER_CONSUMER_DUE_API, periodField: 'demandUpto',
  });
  const { form, unavailable, update, confirm } = usePaymentForm({
    payable, saving, disabled: pending || loading || Boolean(error),
    onSubmit: payment => onSubmit({ ...payment, ...(period ? { demandUpto: period } : {}) }),
  });
  const proceedDisabled = saving || unavailable || !form.paymentMode;
  const months = options.map(option => {
    const date = new Date(option.value);
    return Number.isNaN(date.getTime()) ? option : { ...option, label: monthYear.format(date) };
  });

  return (
    <View style={styles.form}>
      {months.length > 0 && (
        <>
          <Text selectable style={uiStyles.label}>{periodLabel}</Text>
          <Dropdown accessibilityLabel={periodLabel} style={uiStyles.input} data={months}
            labelField="label" valueField="value" value={period} disable={saving} placeholder="Select month"
            mode="default" dropdownPosition="bottom" maxHeight={220}
            autoScroll={false} inverted={false}
            flatListProps={{ nestedScrollEnabled: true }}
            showsVerticalScrollIndicator
            onChange={item => selectPeriod(item.value)} />
        </>
      )}
      <Text selectable style={styles.label}>Payment Mode</Text>
      <Dropdown accessibilityLabel="Payment Mode" style={styles.input} data={modes}
        labelField="label" valueField="value" value={form.paymentMode} placeholder="Select Mode"
        disable={saving} onChange={item => update('paymentMode', item.value)} />
      <Text selectable style={styles.label}>Amount</Text>
      <TextInput accessibilityLabel="Amount" style={[styles.input, styles.readOnly]}
        editable={false} value={Number.isFinite(payable) ? payable.toFixed(2) : ''} />
      {loading && <ActivityIndicator color={uiColors.primary} accessibilityLabel="Updating payable amount" />}
      {error && (
        <>
          <Text selectable accessibilityRole="alert" style={uiStyles.errorText}>{error}</Text>
          <Button title="Retry" onPress={retry} />
        </>
      )}
      {pending && <Text selectable>Wait for the previous payment to clear.</Text>}
      <PaymentModeFields form={form} update={update} saving={saving} />
      <View style={styles.actions}>
        <Pressable accessibilityRole="button" accessibilityState={{ disabled: saving }}
          disabled={saving} onPress={onCancel}
          style={[uiStyles.secondaryButton, styles.actionButton, saving && uiStyles.disabledButton]}>
          <Text style={uiStyles.secondaryButtonText}>Cancel</Text>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityState={{ disabled: proceedDisabled, busy: saving }}
          disabled={proceedDisabled} onPress={confirm}
          style={[uiStyles.primaryButton, styles.actionButton, proceedDisabled && uiStyles.disabledButton]}>
          <Text style={uiStyles.primaryButtonText}>{saving ? 'Processing…' : 'Proceed to Payment'}</Text>
        </Pressable>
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
  readOnly: { backgroundColor: uiColors.page },
  dateInput: { justifyContent: 'center' },
  actions: { flexDirection: 'row', gap: 10, marginTop: 12 },
  actionButton: { flex: 1, minHeight: 44, paddingHorizontal: 8 },
});
