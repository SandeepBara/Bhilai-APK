import React, { useMemo, useState } from 'react';
import { Text } from 'react-native';
import Button from '../../../Components/AppButton';
import PageSizePicker from '../../../Components/PageSizePicker';
import { Panel, RentPagination, RentTable, Result, Values } from '../../../Components/RentUI';
import { LEASE_RENT_HISTORY_API } from '../../../api/apiRoutes';
import { list, useRentData } from '../../../utils/rentRequests';
import { demandFields, isTrue } from '../leaseRentFields';
import LeaseRentPopup from './LeaseRentPopup';

const columns = [['#', 'serial'], ...demandFields, ['Status', 'paymentStatus']];

export default function LeaseRentHistory({ id, onClose, onReceipt }) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [revision, setRevision] = useState(0);
  const query = useMemo(() => ({ id, page, perPage: pageSize }), [id, page, pageSize]);
  const result = useRentData(LEASE_RENT_HISTORY_API, query, revision);
  return (
    <LeaseRentPopup title="Demand History" onClose={onClose}
      headerAction={Number(result?.data?.summary?.totalDue) > 0 && <Button title="Demand Receipt" onPress={onReceipt} />}>
      <Panel>
        <PageSizePicker value={pageSize} onChange={size => {
          setPageSize(size);
          setPage(1);
        }} />
      </Panel>
      <Result result={result} onRetry={() => setRevision(value => value + 1)}>{data => {
        const demands = list(data.data).map((item, index) => ({
          ...item,
          serial: (page - 1) * pageSize + index + 1,
          paymentStatus: isTrue(item.isFullPaid) ? 'Paid' : isTrue(item.paidStatus) ? 'Partially Paid' : 'Unpaid',
        }));
        return (
          <Panel title="Demand Records">
            {demands.length ? <RentTable columns={columns} rows={demands} /> : <Text selectable>No demands found.</Text>}
            <Panel plain><Values data={data.summary ?? {}} fields={[[ 'Total Due', 'totalDue' ]]} /></Panel>
            <RentPagination data={data} page={page} setPage={setPage} />
          </Panel>
        );
      }}</Result>
      <Panel><Button title="Close" onPress={onClose} /></Panel>
    </LeaseRentPopup>
  );
}
