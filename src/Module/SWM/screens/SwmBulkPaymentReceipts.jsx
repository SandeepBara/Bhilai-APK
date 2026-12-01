import React, { useState } from 'react';
import { Alert, Text } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { MultiSelect } from 'react-native-element-dropdown';
import Button from '../../../Components/AppButton';
import { BluetoothReceiptModal } from '../../../Components/BluetoothReceiptModal';
import { SWM_BULK_PAYMENT_RECEIPT_API, WARD_LIST_API } from '../../../api/apiRoutes';
import { Card, Fields, Page, PagedResults } from '../components/SwmUI';
import { rows, useData } from '../swmRequests';
import { receiptFields } from '../swmReceiptFields';
import { styles } from '../swmStyles';

const localDate = date => [
  date.getFullYear(),
  String(date.getMonth() + 1).padStart(2, '0'),
  String(date.getDate()).padStart(2, '0'),
].join('-');

export default function SwmBulkPaymentReceipts() {
  const [from, setFrom] = useState(() => new Date());
  const [through, setThrough] = useState(() => new Date());
  const [dateField, setDateField] = useState(null);
  const [wardId, setWardId] = useState([]);
  const [query, setQuery] = useState(undefined);
  const [receipt, setReceipt] = useState(null);
  const wards = useData(WARD_LIST_API, null);
  const result = useData(SWM_BULK_PAYMENT_RECEIPT_API, query);

  const search = () => {
    const fromDate = localDate(from);
    const uptoDate = localDate(through);
    if (fromDate > uptoDate) {
      Alert.alert('Invalid Date Range', 'The start date must be on or before the end date.');
      return;
    }
    setQuery({ fromDate, uptoDate, wardId, page: 1, perPage: 5 });
  };

  return (
    <Page>
      <Card title="SWM Bulk Payment Receipts">
        <Button title={'From ' + localDate(from)} onPress={() => setDateField('from')} />
        <Button title={'Through ' + localDate(through)} onPress={() => setDateField('through')} />
        {dateField && (
          <DateTimePicker mode="date" maximumDate={new Date()} value={dateField === 'from' ? from : through}
            onChange={(event, date) => {
              const field = dateField;
              setDateField(null);
              if (event.type !== 'set' || !date) return;
              if (field === 'from') setFrom(date);
              else setThrough(date);
            }} />
        )}
        <Text selectable style={styles.label}>Ward No.</Text>
        <MultiSelect style={styles.input} accessibilityLabel="Ward No."
          data={rows(wards?.data).map(ward => ({ label: String(ward.wardNo), value: ward.id }))}
          labelField="label" valueField="value" value={wardId} onChange={setWardId}
          placeholder="All Wards" />
        {wards?.error && <Text selectable accessibilityRole="alert">{wards.error}</Text>}
        <Button title="Search Receipts" onPress={search} />
      </Card>
      {query && (
        <PagedResults result={result} page={query.page}
          onPage={page => setQuery(current => ({ ...current, page }))}
          renderRow={item => (
            <Card key={item.id} title={item.receipt?.tranNo ?? 'Payment Receipt'}>
              <Fields fields={[
                ['Consumer No.', item.receipt?.consumerNo ?? item.receipt?.consumer_no],
                ['Owner', item.receipt?.ownerName], ['Date', item.receipt?.tranDate],
                ['Amount Paid', item.receipt?.amount],
              ]} />
              <Button title="View Receipt" disabled={!item.receipt} onPress={() => setReceipt(item.receipt)} />
            </Card>
          )} />
      )}
      {receipt && (
        <BluetoothReceiptModal visible onClose={() => setReceipt(null)} paymentDtls={receipt}
          receiptTitle="Solid Waste User Charge Receipt" previewTitle="SWM Payment Receipt"
          getFields={receiptFields} />
      )}
    </Page>
  );
}
