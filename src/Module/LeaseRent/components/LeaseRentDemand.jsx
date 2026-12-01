import React, { useMemo, useState } from 'react';
import { Text } from 'react-native';
import Button from '../../../Components/AppButton';
import PageSizePicker from '../../../Components/PageSizePicker';
import { Panel, RentPagination, RentTable, Result, Values } from '../../../Components/RentUI';
import { LEASE_RENT_DUE_API } from '../../../api/apiRoutes';
import { list, useRentData } from '../../../utils/rentRequests';
import LeaseRentPayment from './LeaseRentPayment';
import LeaseRentPopup from './LeaseRentPopup';
import { demandFields, dueFields } from '../leaseRentFields';

const columns = [['#', 'serial'], ...demandFields];
const taxFields = [['Additional Charge', 'taxType'], ['Amount', 'amount']];
const mainDemandFields = [
  ...dueFields.slice(0, 2), ['Other Penalty', 'otherPenalty'],
  ...dueFields.slice(2, -1),
];

export default function LeaseRentDemand({ id, payment = false, onClose, onPaid, onReceipt }) {
  const [showPayment, setShowPayment] = useState(false);
  const [saving, setSaving] = useState(false);
  const [requestedPage, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [revision, setRevision] = useState(0);
  const query = useMemo(() => ({ id }), [id]);
  const result = useRentData(LEASE_RENT_DUE_API, query, revision);

  const close = () => {
    if (saving) return;
    if (showPayment) setShowPayment(false);
    else onClose();
  };

  return (
    <LeaseRentPopup title={showPayment ? 'Make Payment' : 'View Demand'} onClose={close}
      contentKey={showPayment ? 'payment' : 'demand'}
      headerAction={!showPayment && result?.data && <Button title="Print Demand" onPress={onReceipt} />}>
      <Result result={result} onRetry={() => setRevision(value => value + 1)}>{due => {
        if (showPayment) {
          return (
            <LeaseRentPayment id={id} due={due} saving={saving} onSavingChange={setSaving}
              onClose={close} onPaid={onPaid} />
          );
        }
        const demands = list(due.demandList);
        const taxes = list(due.additionalTaxList);
        const total = demands.length;
        const lastPage = Math.max(1, Math.ceil(total / pageSize));
        const page = Math.min(requestedPage, lastPage);
        const offset = (page - 1) * pageSize;
        const pageRows = demands.slice(offset, offset + pageSize)
          .map((demand, index) => ({ ...demand, serial: offset + index + 1 }));
        const pending = [false, 0, '0', 'false'].includes(due.lastPaymentClear);

        return (
          <>
            <Panel title="Demand Records">
              {total ? (
                <>
                  <PageSizePicker value={pageSize} onChange={size => {
                      setPageSize(size);
                      setPage(1);
                    }} />
                  <RentTable columns={columns} rows={pageRows} />
                  <RentPagination data={{ lastPage, total }} page={page} setPage={setPage} />
                </>
              ) : <Text selectable>No demand found.</Text>}
            </Panel>
            <Panel title="Main Demand" plain>
              <Values data={{ ...due, gst: due.gst ?? due.gST ?? due.GST }} fields={mainDemandFields} />
            </Panel>
            {taxes.length > 0 && (
              <Panel title="Additional Charges">
                <RentTable columns={taxFields} rows={taxes} />
              </Panel>
            )}
            <Panel title="Total" plain>
              <Values data={due} fields={[[ 'Total Payable Amount', 'payableAmount' ]]} />
              {payment && pending && <Text selectable>Wait for the previous payment to clear.</Text>}
              {payment && !pending && Number(due.payableAmount) > 0 && (
                <Button title="Pay Now" onPress={() => setShowPayment(true)} />
              )}
            </Panel>
          </>
        );
      }}</Result>
      {!showPayment && <Panel><Button title="Close" onPress={close} /></Panel>}
    </LeaseRentPopup>
  );
}
