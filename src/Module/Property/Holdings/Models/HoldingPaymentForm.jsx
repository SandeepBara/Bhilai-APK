import React, { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Dropdown } from 'react-native-element-dropdown';
import DateTimePicker from '@react-native-community/datetimepicker';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import Button from '../../../../Components/AppButton';
import { HOLDING_DEMAND_API } from '../../../../api/apiRoutes';
import { uiColors, uiStyles } from '../../../../style/theme';
import usePaymentForm, { localDate, modes } from '../../../../utils/usePaymentForm';
import usePaymentPeriod from '../../../../utils/usePaymentPeriod';

const YEAR_LABEL = 'Payment Upto';
const currency = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
});

export default function HoldingPaymentForm({ id, due, includeSwm, saving, onCancel, onSubmit }) {
  const [datePickerOpen, setDatePickerOpen] = useState(false);
  const quote = usePaymentPeriod({
    id,
    due,
    dueUrl: HOLDING_DEMAND_API,
    periodField: 'fyear',
    includeSwm,
  });

  const { form, nonCash, unavailable, update, confirm } = usePaymentForm({
    payable: quote.payable,
    saving,
    disabled: quote.pending || quote.loading || Boolean(quote.error),
    onSubmit: payment => onSubmit({
      ...payment,
      ...(quote.period ? { fyear: quote.period } : {}),
      isSWMDemand: includeSwm,
    }),
  });

  const method = modes.find(mode => mode.value === form.paymentMode)?.label;
  const proceedDisabled = saving || unavailable || !form.paymentMode;
  const referenceLabel = `${method ?? 'Payment'} reference number`;
  const dateLabel = `${method ?? 'Payment'} date`;
  const bankFields = [
    ['bankName', 'Bank name'],
    ['branchName', 'Branch name'],
  ];
  return (
    <View style={styles.form}>
      {quote.options.length > 0 && (
        <View style={styles.field}>
          <Text style={uiStyles.label}>{YEAR_LABEL}</Text>
          <Dropdown
            accessibilityLabel={YEAR_LABEL}
            style={uiStyles.input}
            data={quote.options}
            labelField="label"
            valueField="value"
            placeholder="Select a financial year"
            value={quote.period}
            disable={saving}
            onChange={item => quote.selectPeriod(item.value)}
          />
        </View>
      )}

      <View style={styles.field}>
        <Text style={uiStyles.label}>Payment Mode</Text>
        <Dropdown
          accessibilityLabel="Payment Mode"
          style={uiStyles.input}
          data={modes}
          labelField="label"
          valueField="value"
          placeholder="Select a payment mode"
          value={form.paymentMode}
          disable={saving}
          onChange={item => update('paymentMode', item.value)}
        />
      </View>

      <View style={styles.field}>
        <Text style={uiStyles.label}>Amount</Text>
        {quote.loading ? (
          <ActivityIndicator color={uiColors.primary} accessibilityLabel="Updating amount due" />
        ) : (
          <TextInput
            accessibilityLabel="Amount"
            style={[uiStyles.input, styles.readOnly]}
            editable={false}
            value={Number.isFinite(quote.payable) ? currency.format(quote.payable) : ''}
          />
        )}
        {quote.pending && (
          <Text style={uiStyles.text}>Wait for the previous payment to clear.</Text>
        )}
        {quote.error && (
          <>
            <Text selectable accessibilityRole="alert" style={uiStyles.errorText}>
              {quote.error}
            </Text>
            <Button title="Retry" onPress={quote.retry} />
          </>
        )}
      </View>

      {nonCash && (
        <View style={styles.bankDetails}>
          <Text accessibilityRole="header" style={styles.sectionTitle}>
            {method} details
          </Text>

          <View style={styles.field}>
            <Text style={uiStyles.label}>{referenceLabel}</Text>
            <TextInput
              accessibilityLabel={referenceLabel}
              style={uiStyles.input}
              editable={!saving}
              value={form.chequeNo ?? ''}
              onChangeText={value => update('chequeNo', value)}
            />
          </View>

          <View style={styles.field}>
            <Text style={uiStyles.label}>{dateLabel}</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={dateLabel}
              accessibilityState={{ disabled: saving }}
              disabled={saving}
              onPress={() => setDatePickerOpen(true)}
              style={[uiStyles.input, styles.dateInput]}
            >
              <Text style={uiStyles.text}>
                {form.chequeDate ? localDate(form.chequeDate) : 'Select a date'}
              </Text>
            </Pressable>
          </View>

          {datePickerOpen && (
            <DateTimePicker
              mode="date"
              value={form.chequeDate ?? new Date()}
              onChange={(event, date) => {
                setDatePickerOpen(false);
                if (event.type === 'set' && date) update('chequeDate', date);
              }}
            />
          )}

          {bankFields.map(([key, label]) => (
            <View key={key} style={styles.field}>
              <Text style={uiStyles.label}>{label}</Text>
              <TextInput
                accessibilityLabel={label}
                style={uiStyles.input}
                editable={!saving}
                value={form[key] ?? ''}
                onChangeText={value => update(key, value)}
              />
            </View>
          ))}
        </View>
      )}

      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: saving }}
          disabled={saving}
          onPress={onCancel}
          style={[uiStyles.secondaryButton, styles.actionButton, saving && uiStyles.disabledButton]}
        >
          <Text style={uiStyles.secondaryButtonText}>Cancel</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: proceedDisabled, busy: saving }}
          disabled={proceedDisabled}
          onPress={confirm}
          style={[uiStyles.primaryButton, styles.actionButton, proceedDisabled && uiStyles.disabledButton]}
        >
          {saving ? (
            <ActivityIndicator color={uiColors.surface} />
          ) : (
            <MaterialIcons name="payments" size={18} color={uiColors.surface} />
          )}
          <Text style={uiStyles.primaryButtonText}>
            {saving ? 'Processing…' : 'Proceed to Payment'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: 16, paddingTop: 12 },
  field: { gap: 6 },
  readOnly: { backgroundColor: uiColors.page },
  bankDetails: {
    gap: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: uiColors.border,
    borderRadius: 12,
    backgroundColor: uiColors.surface,
  },
  sectionTitle: { color: uiColors.text, fontSize: 16, fontWeight: '700' },
  dateInput: { justifyContent: 'center' },
  actions: { flexDirection: 'row', gap: 10, marginTop: 12 },
  actionButton: {
    flex: 1,
    minHeight: 44,
    paddingHorizontal: 8,
    flexDirection: 'row',
    gap: 6,
    borderRadius: 8,
  },
});
