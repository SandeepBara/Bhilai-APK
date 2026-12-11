import React, { useMemo, useState } from 'react';
import { Alert, Linking, Text } from 'react-native';
import Button from '../../../Components/AppButton';
import OwnerMobileCell from '../../../Components/OwnerMobileCell';
import { Panel, RentPage, RentPagination, RentTable, Result, Values } from '../../../Components/RentUI';
import { LEASE_RENT_DETAILS_API, LEASE_RENT_EDIT_OWNER_MOBILE_API } from '../../../api/apiRoutes';
import { uiStyles } from '../../../style/theme';
import { list, useRentData } from '../../../utils/rentRequests';
import { isTrue, leaseFields, ownerFields } from '../leaseRentFields';
import LeaseRentDemand from '../components/LeaseRentDemand';
import LeaseRentHistory from '../components/LeaseRentHistory';

const rentColumns = [
  ['Yearly Rate', 'yearlyRate'], ['Effective Date', 'effectiveDate'],
  ['Lease Start', 'leaseDate'], ['Lease End', 'leaseEndDate'],
  ['Status', rent => <Text selectable style={uiStyles.text}>{isTrue(rent.isCurrent) ? 'Current' : 'Old'}</Text>],
  ['Document', rent => /^https?:\/\//i.test(rent.docPath ?? '') ? (
    <Button title="View" onPress={() => Linking.openURL(rent.docPath).catch(() =>
      Alert.alert('Lease Document', 'Could not open the document.'))} />
  ) : <Text selectable style={uiStyles.text}>{rent.docPath ?? '—'}</Text>],
];

const transactionFields = [
  ['Transaction No.', 'tranNo'], ['Payment Mode', 'paymentMode'], ['Payment Date', 'tranDate'],
  ['Demand From', 'fromYear'], ['Demand Upto', 'uptoYear'], ['Demand Amount', 'demandAmt'],
  ['Penalty', 'penaltyAmt'], ['Paid Amount', 'payableAmt'],
];
const pageSize = 5;

function LeasePaymentHistory({ transactions, onReceipt }) {
  const [requestedPage, setPage] = useState(1);
  const total = transactions.length;
  const lastPage = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(requestedPage, lastPage);
  const offset = (page - 1) * pageSize;
  const columns = [...transactionFields, ['Receipt', transaction => transaction.id != null && (
    <Button title="View Receipt" onPress={() => onReceipt(transaction.id)} />
  )]];

  return (
    <Panel title="Payment History">
      {total ? (
        <>
          <RentTable columns={columns} rows={transactions.slice(offset, offset + pageSize)} />
          <RentPagination data={{ lastPage, total }} page={page} setPage={setPage} />
        </>
      ) : <Text selectable>No payments found.</Text>}
    </Panel>
  );
}

export default function LeaseRentDetails({ route, navigation }) {
  const { id } = route.params;
  const query = useMemo(() => ({ id }), [id]);
  const [revision, setRevision] = useState(0);
  const [popup, setPopup] = useState(null);
  const refresh = () => setRevision(value => value + 1);
  const result = useRentData(LEASE_RENT_DETAILS_API, query, revision, true);
  const closePopup = () => setPopup(null);
  const onPaid = transactionId => {
    closePopup();
    refresh();
    if (transactionId != null) {
      navigation.navigate('LeaseRentReceipt', { id: transactionId });
    } else {
      Alert.alert('Payment successful', 'Open the receipt from Payment History.');
    }
  };

  return (
    <RentPage>
      <Result result={result?.data ? { data: result.data } : result} onRetry={refresh}>{lease => {
        const owners = list(lease.owners).map(owner => ({
          ...owner,
          ownerAddress: owner.ownerAddress ?? owner.address ?? owner.Address,
        }));
        const rents = [...list(lease.leaseRents)].sort((a, b) =>
          String(b.effectiveDate ?? '').localeCompare(String(a.effectiveDate ?? '')));
        const canPay = isTrue(lease.userPermission?.canTakePayment) && !isTrue(lease.lockStatus);
        return (
          <>
            {result.error && (
              <Panel>
                <Text selectable accessibilityRole="alert" style={uiStyles.errorText}>{result.error}</Text>
                <Button title="Retry" onPress={refresh} />
              </Panel>
            )}
            <Panel title="Lease Details">
              {isTrue(lease.lockStatus) && <Text selectable style={uiStyles.errorText}>Lease deactivated</Text>}
              <Values data={{
                ...lease,
                totalArea: lease.width != null && lease.length != null ? Number(lease.width) * Number(lease.length) : null,
              }} fields={leaseFields} />
            </Panel>
            <Panel title="Owner Details">
              {owners.length ? (
                <RentTable columns={ownerFields.map(([label, field]) => [
                  label,
                  field === 'mobileNo'
                    ? owner => <OwnerMobileCell key={lease.id} owner={owner} record={lease} endpoint={LEASE_RENT_EDIT_OWNER_MOBILE_API} source="lease" />
                    : field,
                  field === 'mobileNo' ? { width: 150 } : undefined,
                ])} rows={owners} />
              ) : <Text selectable>No owners found.</Text>}
            </Panel>
            <Panel title="Yearly Rate Details">
              {rents.length ? <RentTable columns={rentColumns} rows={rents} /> : <Text selectable>No rent rates found.</Text>}
            </Panel>
            <LeasePaymentHistory transactions={list(lease.tranDtls)}
              onReceipt={transactionId => navigation.navigate('LeaseRentReceipt', { id: transactionId })} />
            <Panel>
              <Button title="View Demand" onPress={() => setPopup('demand')} />
              <Button title="Demand History" onPress={() => setPopup('history')} />
              {canPay && (
                <Button title="Make Payment" disabled={Boolean(result.refreshing || result.error)}
                  onPress={() => setPopup('payment')} />
              )}
            </Panel>
          </>
        );
      }}</Result>
      {popup === 'history' && (
        <LeaseRentHistory id={id} onClose={closePopup} onReceipt={() => {
          closePopup();
          navigation.navigate('LeaseRentReceipt', { id, demand: true });
        }} />
      )}
      {(popup === 'demand' || popup === 'payment') && (
        <LeaseRentDemand id={id} payment={popup === 'payment'} onClose={closePopup} onPaid={onPaid}
          onReceipt={() => {
            closePopup();
            navigation.navigate('LeaseRentReceipt', { id, demand: true });
          }} />
      )}
    </RentPage>
  );
}
