import React, { useMemo, useRef, useState } from 'react';
import { Alert, Modal, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Button from '../../../Components/AppButton';
import ShopRentPaymentForm from './ShopRentPaymentForm';
import { SHOP_RENT_DUE_API, SHOP_RENT_PAY_DUE_API } from '../../../api/apiRoutes';
import { Panel, Result } from './ShopRentUI';
import { errorMessage, shopRentRequest, useShopRentData } from '../shopRentRequests';

export default function ShopRentPayment({ id, onClose, onPaid }) {
  const body = useMemo(() => ({ id }), [id]);
  const [revision, setRevision] = useState(0);
  const [saving, setSaving] = useState(false);
  const inFlight = useRef(false);
  const result = useShopRentData(SHOP_RENT_DUE_API, body, revision);
  const close = () => {
    if (!inFlight.current) onClose();
  };

  const submit = async payment => {
    if (inFlight.current) return;
    inFlight.current = true;
    setSaving(true);
    try {
      const receipt = await shopRentRequest(SHOP_RENT_PAY_DUE_API, { id, ...payment });
      onPaid(receipt?.tranId);
    } catch (error) {
      Alert.alert('Payment failed', errorMessage(error));
      setRevision(value => value + 1);
    } finally {
      inFlight.current = false;
      setSaving(false);
    }
  };

  return (
    <Modal visible onRequestClose={close} animationType="slide">
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 12 }}>
          <Panel title="Make Shop Rent Payment">
            <Result result={result} onRetry={() => setRevision(value => value + 1)}>
              {due => <ShopRentPaymentForm id={id} due={due}
                saving={saving} onCancel={close} onSubmit={submit} />}
            </Result>
            {!result?.data && <Button title="Close" onPress={close} />}
          </Panel>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}
