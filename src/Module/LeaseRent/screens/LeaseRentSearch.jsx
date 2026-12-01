import React, { useMemo, useState } from 'react';
import { Text } from 'react-native';
import { MultiSelect } from 'react-native-element-dropdown';
import Button from '../../../Components/AppButton';
import { Choice, Field, Panel, RentPage, RentPagination, Result, Values } from '../../../Components/RentUI';
import { LEASE_RENT_MASTER_API, LEASE_RENT_SEARCH_API } from '../../../api/apiRoutes';
import { uiStyles } from '../../../style/theme';
import { list, useRentData } from '../../../utils/rentRequests';

const emptyRequest = {};
const fields = [
  ['Ward', 'wardNo'], ['Nigam Lease No.', 'leaseRegNo'], ['Owner', 'ownerName'],
  ['Mobile', 'mobileNo'], ['Lease Area', 'areaName'], ['Use of Land', 'usageType'],
  ['Yearly Rate', 'yearlyRate'], ['Lease Start', 'leaseDate'], ['Lease End', 'leaseEndDate'],
  ['Address', 'address'], ['Status', 'statusType'],
];

export default function LeaseRentSearch({ navigation }) {
  const [wardId, setWards] = useState([]);
  const [areaId, setArea] = useState('');
  const [keyword, setKeyword] = useState('');
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState(null);
  const [masterRevision, retryMaster] = useState(0);
  const [searchRevision, retrySearch] = useState(0);
  const master = useRentData(LEASE_RENT_MASTER_API, emptyRequest, masterRevision);
  const query = useMemo(() => filters && { ...filters, page, perPage: 10 }, [filters, page]);
  const result = useRentData(LEASE_RENT_SEARCH_API, query, searchRevision);

  const search = () => {
    setPage(1);
    setFilters({ wardId, areaId: areaId || null, keyWord: keyword.trim() || null });
  };

  return (
    <RentPage>
      <Panel title="Search Lease Holder">
        <Result result={master} onRetry={() => retryMaster(value => value + 1)}>{data => (
          <>
            <Text selectable style={uiStyles.label}>Ward No.</Text>
            <MultiSelect accessibilityLabel="Ward No." style={uiStyles.input}
              data={list(data?.wardList).map(ward => ({ label: String(ward.wardNo), value: ward.id }))}
              labelField="label" valueField="value" value={wardId} onChange={setWards}
              placeholder="All wards" />
            <Choice label="Lease Area" items={[{ id: '', areaName: 'All areas' }, ...list(data?.areaType)]}
              labelKey="areaName" value={areaId} onChange={setArea} />
          </>
        )}</Result>
        <Field label="Enter Keywords" placeholder="Lease number, owner name or mobile"
          value={keyword} onChangeText={setKeyword} returnKeyType="search" onSubmitEditing={search} />
        <Button title="Search" onPress={search} />
      </Panel>
      {query && (
        <Result result={result} onRetry={() => retrySearch(value => value + 1)}>{data => (
          <>
            {list(data.data).map(lease => (
              <Panel key={lease.id} title={String(lease.leaseNo ?? 'Lease')}>
                <Values data={{ ...lease, leaseRegNo: lease.leaseRegNo ?? lease.nigamLeaseNo ?? lease.regNo }} fields={fields} />
                <Button title="View Lease" onPress={() => navigation.navigate('LeaseRentDetails', { id: lease.id })} />
              </Panel>
            ))}
            {!list(data.data).length && <Text selectable>No lease holders found.</Text>}
            <RentPagination data={data} page={page} setPage={setPage} />
          </>
        )}</Result>
      )}
    </RentPage>
  );
}
