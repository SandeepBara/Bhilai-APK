import React, { createContext, useContext } from 'react';
import { Modal, StyleSheet, View } from 'react-native';

export const IdleActivityContext = createContext(undefined);

export default function ActivityModal({ children, ...props }) {
  const recordActivity = useContext(IdleActivityContext);

  return (
    <Modal {...props}>
      <View style={styles.content} onTouchStart={recordActivity} onTouchEnd={recordActivity}>
        {children}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  content: { flex: 1 },
});
