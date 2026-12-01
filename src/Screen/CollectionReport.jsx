import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import Icon from 'react-native-vector-icons/Feather';
import Button from '../Components/AppButton';
import RentPopup from '../Components/RentPopup';
import { COLLECTION_REPORT_API } from '../api/apiRoutes';
import { uiColors, uiStyles } from '../style/theme';
import { getUserDetails } from '../utils/auth';
import { localDate } from '../utils/usePaymentForm';
import { list, useRentData } from '../utils/rentRequests';

const collectionFields = [
  ['Property', 'propertyAmount', '#eef2ff', '#3730a3'],
  ['Water', 'waterAmount', '#e0f2fe', '#075985'],
  ['SWM', 'swmAmount', '#dcfce7', '#166534'],
  ['Shop Rent', 'shopAmount', '#ffedd5', '#9a3412'],
  ['Lease Rent', 'leaseAmount', '#f3e8ff', '#6b21a8'],
];

function CollectionCard({ record }) {
  const verified = Number(record.totalAmount) === Number(record.totalVerifiedAmount);

  return (
    <View style={styles.record}>
      <Text selectable style={uiStyles.title}>{record.name ?? 'Collection'}</Text>
      <Text style={[styles.status, verified ? styles.verified : styles.pending]}>
        {verified ? 'Verified' : 'Pending / Mismatch'}
      </Text>
      <View style={styles.totals}>
        <View style={styles.total}>
          <Text style={styles.totalLabel}>Total Amount</Text>
          <Text selectable style={styles.totalValue}>{record.totalAmount ?? '—'}</Text>
        </View>
        <View style={styles.total}>
          <Text style={styles.totalLabel}>Verified Amount</Text>
          <Text selectable style={styles.totalValue}>{record.totalVerifiedAmount ?? '—'}</Text>
        </View>
      </View>
      <View style={styles.amounts}>
        {collectionFields.map(([label, key, backgroundColor, color]) => (
          <View key={key} style={[styles.amount, { backgroundColor }]}>
            <Text style={[uiStyles.label, { color }]}>{label}</Text>
            <Text selectable style={[styles.amountValue, { color }]}>{record[key] ?? '—'}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

function DateField({ label, date, disabled, onPress }) {
  const value = localDate(date);

  return (
    <View style={styles.dateField}>
      <Text style={uiStyles.label}>{label}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}, ${value}`}
        accessibilityHint="Opens the calendar"
        disabled={disabled}
        onPress={onPress}
        style={[uiStyles.input, styles.dateInput, disabled && styles.disabledInput]}
      >
        <Text style={uiStyles.text}>{value}</Text>
        <Icon name="calendar" size={17} color={uiColors.muted} />
      </Pressable>
    </View>
  );
}

export default function CollectionReport({ navigation }) {
  const [fromDate, setFromDate] = useState(() => new Date());
  const [uptoDate, setUptoDate] = useState(() => new Date());
  const [dateField, setDateField] = useState(null);
  const [userId, setUserId] = useState(null);
  const [userError, setUserError] = useState('');
  const [dateError, setDateError] = useState('');
  const [filters, setFilters] = useState(null);

  const report = useRentData(COLLECTION_REPORT_API, filters);
  const loading = (userId === null && !userError) || (filters !== null && report === null);
  const rows = list(report?.data?.data ?? report?.data);

  useEffect(() => {
    let active = true;

    async function loadOwnReport() {
      try {
        const user = await getUserDetails();
        const id = Number(user?.id);
        if (!Number.isSafeInteger(id) || id <= 0) throw new Error('Missing user ID');
        if (!active) return;

        const today = new Date();
        const date = localDate(today);
        setUserId(id);
        setFromDate(today);
        setUptoDate(today);
        setFilters({ fromDate: date, uptoDate: date, userId: id });
      } catch {
        if (active) {
          setUserError('Could not identify the signed-in user. Please sign in again.');
        }
      }
    }

    loadOwnReport();
    return () => {
      active = false;
    };
  }, []);

  function search() {
    if (userId === null) return;
    const from = localDate(fromDate);
    const upto = localDate(uptoDate);
    if (from > upto) {
      setDateError('From Date must be on or before Upto Date.');
      return;
    }

    setDateError('');
    setFilters({ fromDate: from, uptoDate: upto, userId });
  }

  function changeDate(event, date) {
    setDateField(null);
    if (event.type !== 'set' || !date) return;
    if (dateField === 'from') setFromDate(date);
    else setUptoDate(date);
    setDateError('');
  }

  function close() {
    navigation.goBack();
  }

  return (
    <RentPopup onClose={close}>
      <View style={styles.content}>
        <View style={styles.header}>
          <Text accessibilityRole="header" style={uiStyles.title}>Collection Report</Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Close collection report" onPress={close} hitSlop={8}>
            <Icon name="x" size={24} color={uiColors.text} />
          </Pressable>
        </View>
        <View style={styles.filters}>
          <DateField label="From Date" date={fromDate} onPress={() => setDateField('from')} disabled={userId === null} />
          <DateField label="Upto Date" date={uptoDate} onPress={() => setDateField('upto')} disabled={userId === null} />
          {dateField && (
            <DateTimePicker
              mode="date"
              value={dateField === 'from' ? fromDate : uptoDate}
              maximumDate={new Date()}
              onChange={changeDate}
            />
          )}
          {!!userError && <Text style={uiStyles.errorText}>{userError}</Text>}
          {!!dateError && <Text style={uiStyles.errorText}>{dateError}</Text>}
          <Button title="Search" onPress={search} disabled={loading || userId === null} />
        </View>
        {loading && <ActivityIndicator accessibilityLabel="Loading collection report" />}
        {!!report?.error && <Text style={uiStyles.errorText}>{report.error}</Text>}
        {report && !report.error && (
          rows.length > 0
            ? rows.map(record => <CollectionCard key={record.id} record={record} />)
            : <Text style={uiStyles.text}>No collections found for the selected filters.</Text>
        )}
      </View>
    </RentPopup>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 16 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  filters: { gap: 12 },
  dateField: { gap: 4 },
  dateInput: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  disabledInput: { opacity: 0.5 },
  record: { padding: 12, gap: 10, borderRadius: 10, borderWidth: 1, borderColor: uiColors.border },
  status: {
    alignSelf: 'flex-start',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
    fontSize: 12,
    fontWeight: '700',
  },
  verified: { backgroundColor: '#dcfce7', color: '#166534' },
  pending: { backgroundColor: '#fef3c7', color: '#92400e' },
  totals: { flexDirection: 'row', gap: 12, padding: 12, borderRadius: 8, backgroundColor: '#1e3a8a' },
  total: { flex: 1, gap: 4 },
  totalLabel: { color: '#dbeafe', fontSize: 12 },
  totalValue: { color: '#fff', fontSize: 17, fontWeight: '700' },
  amounts: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  amount: { flexBasis: '46%', flexGrow: 1, borderRadius: 8, padding: 10, gap: 4 },
  amountValue: { fontSize: 15, fontWeight: '700' },
});
