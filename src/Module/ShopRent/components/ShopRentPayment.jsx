import React, { useMemo, useRef, useState } from 'react';
import { Alert, Modal, ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Button from '../../../Components/AppButton';
import ShopRentPaymentForm from './ShopRentPaymentForm';
import { SHOP_RENT_DUE_API, SHOP_RENT_PAY_DUE_API } from '../../../api/apiRoutes';
import { Panel, Result, ShopPagination, ShopTable, Values } from './ShopRentUI';
import { uiColors, uiStyles } from '../../../style/theme';
import { errorMessage, list, shopRentRequest, useShopRentData } from '../shopRentRequests';

const demandColumns = [
  ['Demand From', 'demandFrom'],
  ['Demand Upto', 'demandUpto'],
  ['Demand Amount', 'amount'],
  ['Penalty', 'penalty'],
  ['Balance', 'balance'],
];
const demandTotals = [
  ['Demand', 'demandAmount'],
  ['Penalty', 'latePenalty'],
  ['Advance', 'advanceAmount'],
  ['Total Payable', 'payableAmount'],
];
const pageSize = 5;

export default function ShopRentPayment({ id, onClose, onPaid }) {
  const body = useMemo(() => ({ id }), [id]);
  const [revision, setRevision] = useState(0);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [requestedPage, setPage] = useState(1);
  const inFlight = useRef(false);
  const result = useShopRentData(SHOP_RENT_DUE_API, body, revision);
  const close = () => {
    if (inFlight.current) return;
    if (showForm) setShowForm(false);
    else onClose();
  };

  const submit = async payment => {
    if (inFlight.current) return;
    inFlight.current = true;
    setSaving(true);
    try {
      const receipt = await shopRentRequest(SHOP_RENT_PAY_DUE_API, { id, ...payment, paymentType: 'FULL' });
      onPaid(receipt?.tranId);
    } catch (error) {
      Alert.alert('Payment failed', errorMessage(error));
      setShowForm(false);
      setRevision(value => value + 1);
    } finally {
      inFlight.current = false;
      setSaving(false);
    }
  };

  return (
    <Modal visible transparent onRequestClose={close} animationType="fade">
      <SafeAreaView style={styles.overlay}>
        <ScrollView style={styles.popup} keyboardShouldPersistTaps="handled">
          <Panel title={showForm ? 'Make Shop Rent Payment' : 'View Shop Rent Demand'}>
            <Result result={result} onRetry={() => setRevision(value => value + 1)}>
              {due => {
                if (showForm) {
                  return <ShopRentPaymentForm id={id} due={due} saving={saving} onCancel={close} onSubmit={submit} />;
                }
                const demands = list(due.demandList);
                const total = demands.length;
                const lastPage = Math.max(1, Math.ceil(total / pageSize));
                const page = Math.min(requestedPage, lastPage);
                const offset = (page - 1) * pageSize;
                const pending = [false, 0, '0', 'false'].includes(due.lastPaymentClear);
                return (
                  <>
                    {total > 0 && (
                      <>
                        <ShopTable columns={demandColumns} rows={demands.slice(offset, offset + pageSize)} />
                        <ShopPagination data={{ lastPage, total }} page={page} setPage={setPage} />
                      </>
                    )}
                    <Values data={due} fields={demandTotals} />
                    {pending && <Text selectable style={uiStyles.text}>Wait for the previous payment to clear.</Text>}
                    {!pending && Number(due.payableAmount) > 0 && (
                      <Button title="Pay Now" onPress={() => setShowForm(true)} />
                    )}
                  </>
                );
              }}
            </Result>
            {!showForm && <Button title="Close" onPress={close} />}
          </Panel>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 12,
    backgroundColor: 'rgba(0, 0, 0, 0.48)',
  },
  popup: { flexGrow: 0, width: '100%', maxWidth: 520, maxHeight: '92%', backgroundColor: uiColors.surface, borderRadius: 10 },
});
