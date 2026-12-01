import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { uiColors, uiStyles } from '../style/theme';

const pageSizes = [5, 10, 15, 50, 100, 500, 1000];

export default function PageSizePicker({ value, onChange }) {
  return (
    <View style={styles.row}>
      <Text selectable style={uiStyles.label}>Show</Text>
      <View style={styles.control}>
        <Picker
          accessibilityLabel="Items per page"
          mode="dropdown"
          style={styles.picker}
          selectedValue={value}
          onValueChange={size => {
            if (size !== value) onChange(size);
          }}
        >
          {pageSizes.map(size => <Picker.Item key={size} label={String(size)} value={size} />)}
        </Picker>
      </View>
      <Text selectable style={uiStyles.label}>items per page</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', height: 40 },
  control: {
    width: 80,
    height: 40,
    marginHorizontal: 5,
    borderWidth: 1,
    borderColor: uiColors.border,
    borderRadius: 6,
    justifyContent: 'center',
    overflow: 'hidden',
  },
  picker: { width: '100%', height: '100%' },
});
