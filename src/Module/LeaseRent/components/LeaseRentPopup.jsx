import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import RentPopup from '../../../Components/RentPopup';
import { Panel } from '../../../Components/RentUI';
import { uiStyles } from '../../../style/theme';

export default function LeaseRentPopup({ title, onClose, headerAction, contentKey, children }) {
  return (
    <RentPopup onClose={onClose} contentKey={contentKey}>
      <Panel>
        <View style={[uiStyles.cardHeader, styles.header]}>
          <Text selectable accessibilityRole="header" style={[uiStyles.cardHeaderText, styles.title]}>{title}</Text>
          {headerAction}
        </View>
        {children}
      </Panel>
    </RentPopup>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 8, borderRadius: 6 },
  title: { flex: 1 },
});
