import React, { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { Dropdown } from 'react-native-element-dropdown';
import DateTimePicker from '@react-native-community/datetimepicker';
import { uiStyles } from '../style/theme';
import { getPaymentModeFields, localDate } from '../utils/usePaymentForm';

export default function PaymentModeFields({ form, update, saving = false }) {
  const [showDate, setShowDate] = useState(false);
  console.log('PaymentModeFields form:', form);

  return getPaymentModeFields(form.paymentMode).map(field => {
    const value = form[field.name];
    const change = next => update(field.name, next);

    return (
      <View key={field.name} style={{ marginTop: 10 }}>
        <Text style={uiStyles.label}>{field.label}{field.optional ? '' : ' *'}</Text>
        {field.type === 'select' ? (
          <Dropdown
            style={uiStyles.input}
            data={field.options.map(option => ({ label: option, value: option }))}
            labelField="label"
            valueField="value"
            disable={saving}
            value={value}
            onChange={item => change(item.value)}
          />
        ) : field.type === 'date' ? (
          <>
            <Pressable accessibilityRole="button" accessibilityLabel={field.label}
              disabled={saving} onPress={() => setShowDate(true)}
              style={[uiStyles.input, { justifyContent: 'center' }]}>
              <Text style={uiStyles.text}>{value ? localDate(value) : 'Select a date'}</Text>
            </Pressable>
            {showDate && (
              <DateTimePicker mode="date" value={value || new Date()}
                maximumDate={field.max === 'today' ? new Date() : undefined}
                onChange={(event, date) => {
                  setShowDate(false);
                  if (event.type === 'set' && date) change(date);
                }}
              />
            )}
          </>
        ) : (
          <TextInput
            style={uiStyles.input}
            accessibilityLabel={field.label}
            placeholder={field.placeholder}
            value={value ?? ''}
            editable={!saving}
            maxLength={field.maxLength ?? 255}
            keyboardType={field.inputMode === 'numeric' ? 'number-pad' : 'default'}
            onChangeText={change}
          />
        )}
      </View>
    );
  });
}
