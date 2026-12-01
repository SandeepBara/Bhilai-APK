import React, { useMemo, useRef, useState } from 'react';
import { Alert, Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import ReactNativeBlobUtil from 'react-native-blob-util';
import RNFS from 'react-native-fs';
import { Buffer } from 'buffer';
import Button from '../../../Components/AppButton';
import { Choice, Field, Panel, Result, Values } from '../../../Components/RentUI';
import { LEASE_RENT_DUE_API, LEASE_RENT_PAY_API } from '../../../api/apiRoutes';
import { uiStyles } from '../../../style/theme';
import usePaymentForm, { localDate, modes } from '../../../utils/usePaymentForm';
import { errorMessage, list, rentRequest, useRentData } from '../../../utils/rentRequests';
import { dueFields } from '../leaseRentFields';

const bankFields = [
  ['bankName', 'Bank Name'], ['branchName', 'Branch Name'],
];
const yearFields = [['Dues From', 'demandFromFyear'], ...dueFields.slice(0, -1)];
const waiverDocumentTypes = [
  { signature: 'ffd8ff', label: 'JPG / JPEG', mime: 'image/jpeg', extension: 'jpg' },
  { signature: '89504e470d0a1a0a', label: 'PNG', mime: 'image/png', extension: 'png' },
  { signature: '255044462d', label: 'PDF', mime: 'application/pdf', extension: 'pdf' },
];
const maxWaiverDocumentSize = 5 * 1024 * 1024;

async function validateWaiverDocument(path) {
  const file = await ReactNativeBlobUtil.fs.stat(path);
  const size = Number(file.size);
  if (!Number.isFinite(size) || size <= 0 || size > maxWaiverDocumentSize) {
    throw new Error('Choose a non-empty document that is 5 MB or smaller.');
  }
  const header = await RNFS.read(path, 8, 0, 'base64');
  const signature = Buffer.from(header, 'base64').toString('hex');
  const type = waiverDocumentTypes.find(item => signature.startsWith(item.signature));
  if (!type) throw new Error('Choose a PDF, JPG, JPEG, or PNG file.');
  return type;
}

export default function LeaseRentPayment({ id, due, saving, onSavingChange, onClose, onPaid }) {
  const years = [...new Set(list(due.demandUptoList).map(item => item.fyear).filter(Boolean))].sort();
  const [year, setYear] = useState(() => due.demandUptoFyear || years[years.length - 1] || '');
  const [waiveGst, setWaiveGst] = useState(false);
  const [waiverDocument, setWaiverDocument] = useState(null);
  const [gstNo, setGstNo] = useState('N/A');
  const [previousGst, setPreviousGst] = useState('');
  const [remarks, setRemarks] = useState('');
  const [showDate, setShowDate] = useState(false);
  const [revision, setRevision] = useState(0);
  const inFlight = useRef(false);
  const query = useMemo(() => ({ id, ...(year ? { fyear: year } : {}), isGSTWeaveOff: waiveGst }),
    [id, year, waiveGst]);
  const quote = useRentData(LEASE_RENT_DUE_API, query, revision);
  const data = quote?.data;
  const rentDue = Number(data?.payableAmount);
  const gstValid = !previousGst.trim() || /^(?:\d+(?:\.\d{0,2})?|\.\d{1,2})$/.test(previousGst.trim());
  const gstAmount = Number(previousGst);
  const total = (Math.round(rentDue * 100) + Math.round(gstAmount * 100)) / 100;
  const waivedGst = Number(data?.cgstWeaveOff ?? 0) + Number(data?.sgstWeaveOff ?? 0);
  const hasTotal = Boolean(data) && gstValid && Number.isFinite(total);
  const paymentPending = [false, 0, '0', 'false'].includes(data?.lastPaymentClear);

  const chooseWaiverDocument = async () => {
    let temporaryPath;
    try {
      const uri = await ReactNativeBlobUtil.android.getContentIntent('*/*');
      if (!uri) return;

      temporaryPath = ReactNativeBlobUtil.fs.dirs.CacheDir + '/lease-gst-waiver-' + Date.now();
      await ReactNativeBlobUtil.MediaCollection.copyToInternal(uri, temporaryPath);
      const type = await validateWaiverDocument(temporaryPath);
      setWaiverDocument({ uri, label: type.label });
    } catch (error) {
      Alert.alert('GST Waiver Document', errorMessage(error));
    } finally {
      if (temporaryPath) ReactNativeBlobUtil.fs.unlink(temporaryPath).catch(() => {});
    }
  };

  const submit = async payment => {
    if (inFlight.current || (waiveGst && !waiverDocument)) return;
    inFlight.current = true;
    onSavingChange(true);
    let temporaryPath;
    try {
      const fields = {
        ...payment, id, amount: rentDue, paymentType: 'FULL', fyear: year,
        isGSTWeaveOff: waiveGst, prevGstAmt: gstAmount, gstNo: gstNo.trim() || 'N/A', remarks: remarks.trim(),
      };
      let payload = fields;
      if (waiveGst) {
        temporaryPath = ReactNativeBlobUtil.fs.dirs.CacheDir + '/lease-gst-upload-' + Date.now();
        await ReactNativeBlobUtil.MediaCollection.copyToInternal(waiverDocument.uri, temporaryPath);
        const type = await validateWaiverDocument(temporaryPath);
        payload = new FormData();
        for (const [key, value] of Object.entries(fields)) {
          if (value != null) payload.append(key, key === 'isGSTWeaveOff' ? '1' : String(value));
        }
        payload.append('GSTWeaveOffDoc', {
          uri: 'file://' + temporaryPath,
          type: type.mime,
          name: 'gst-waiver.' + type.extension,
        });
      }
      const receipt = await rentRequest(LEASE_RENT_PAY_API, payload);
      console.log("receipt", receipt);
      onPaid(receipt?.tranId);
    } catch (error) {
      Alert.alert('Payment failed', errorMessage(error));
      setRevision(value => value + 1);
    } finally {
      if (temporaryPath) ReactNativeBlobUtil.fs.unlink(temporaryPath).catch(() => {});
      inFlight.current = false;
      onSavingChange(false);
    }
  };

  const { form, nonCash, unavailable, update, confirm } = usePaymentForm({
    payable: total,
    saving,
    disabled: !data || rentDue <= 0 || !year || (waiveGst && !waiverDocument) || !gstValid || paymentPending,
    onSubmit: submit,
  });

  const close = () => {
    if (!inFlight.current) onClose();
  };
  const proceed = () => {
    if (!remarks.trim()) {
      Alert.alert('Payment Remarks', 'Enter remarks for this payment.');
      return;
    }
    confirm();
  };

  return (
    <Panel>
      <Choice label="Dues Upto" items={years.map(fyear => ({ id: fyear }))} labelKey="id"
        value={year} onChange={setYear} disabled={saving} />
      <Result result={quote} onRetry={() => setRevision(value => value + 1)}>{value => (
        <Values data={{
          ...value,
          gst: (Number(value.cgst ?? 0) + Number(value.sgst ?? 0)
            - Number(value.cgstWeaveOff ?? 0) - Number(value.sgstWeaveOff ?? 0)).toFixed(2),
        }} fields={yearFields} />
      )}</Result>
      <Field label="Previous GST Amount" value={previousGst} onChangeText={setPreviousGst}
        keyboardType="decimal-pad" editable={!saving} />
      {!gstValid && <Text selectable style={uiStyles.errorText}>Enter a positive amount with up to two decimal places, or zero.</Text>}
      <View style={styles.switchRow}>
        <Text selectable style={uiStyles.label}>GST Waive Off</Text>
        <Switch accessibilityLabel="GST Waive Off" value={waiveGst} onValueChange={setWaiveGst} disabled={saving} />
      </View>
      {waiveGst && hasTotal && (
        <Values data={{
          beforeWaiver: '₹ ' + (total + waivedGst).toFixed(2),
          waived: '− ₹ ' + waivedGst.toFixed(2),
        }} fields={[[ 'Before GST Waiver', 'beforeWaiver' ], [ 'GST Waived', 'waived' ]]} />
      )}
      <Values data={{ amount: hasTotal ? '₹ ' + total.toFixed(2) : '—' }}
        fields={[[ 'Payable Amount', 'amount' ]]} />
      {waiveGst && (
        <>
          <Text selectable style={uiStyles.label}>GST Waiver Document</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={waiverDocument ? 'Change GST waiver file' : 'Choose GST waiver file'}
            accessibilityState={{ disabled: saving }}
            disabled={saving}
            onPress={chooseWaiverDocument}
            style={[uiStyles.input, styles.fileInput]}
          >
            <Text style={[uiStyles.secondaryButton, uiStyles.secondaryButtonText, styles.fileAction]}>
              {waiverDocument ? 'Change file' : 'Choose file'}
            </Text>
            <Text style={[uiStyles.text, styles.fileStatus]} numberOfLines={1}>
              {waiverDocument ? waiverDocument.label + ' selected' : 'No file chosen'}
            </Text>
          </Pressable>
          <Text selectable style={uiStyles.label}>PDF, JPG, JPEG, or PNG. Maximum 5 MB.</Text>
          {!waiverDocument && (
            <Text selectable style={uiStyles.errorText}>Attach a document to proceed with the GST waiver.</Text>
          )}
        </>
      )}
      {paymentPending && <Text selectable>Wait for the previous payment to clear.</Text>}
      {data && rentDue <= 0 && <Text selectable>No lease dues are payable for this year.</Text>}
      <Field label="GST No." value={gstNo} onChangeText={setGstNo} maxLength={255} editable={!saving} />
      <Choice label="Transaction Mode" items={modes.map(mode => ({ id: mode.value, label: mode.label }))}
        labelKey="label" value={form.paymentMode} onChange={value => update('paymentMode', value)} disabled={saving} />

      {nonCash && (
        <>
          <Field label="Cheque/DD/Reference No." value={form.chequeNo ?? ''} maxLength={255}
            onChangeText={value => update('chequeNo', value)} editable={!saving} />
          <Text selectable style={uiStyles.label}>Cheque/DD/Reference Date</Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Cheque/DD/Reference Date"
            disabled={saving} onPress={() => setShowDate(true)} style={[uiStyles.input, styles.dateField]}>
            <Text style={uiStyles.text}>{form.chequeDate ? localDate(form.chequeDate) : 'Select a date'}</Text>
          </Pressable>
          {showDate && (
            <DateTimePicker mode="date" value={form.chequeDate ?? new Date()} onChange={(event, date) => {
              setShowDate(false);
              if (event.type === 'set' && date) update('chequeDate', date);
            }} />
          )}
          {bankFields.map(([key, label]) => (
            <Field key={key} label={label} value={form[key] ?? ''} maxLength={255}
              onChangeText={value => update(key, value)} editable={!saving} />
          ))}
        </>
      )}
      <Field label="Remarks" value={remarks} onChangeText={setRemarks} multiline maxLength={255} editable={!saving} />
      <View style={styles.actions}>
        <Pressable accessibilityRole="button" disabled={saving} onPress={close}
          style={[uiStyles.secondaryButton, styles.actionButton, saving && uiStyles.disabledButton]}>
          <Text style={uiStyles.secondaryButtonText}>Cancel</Text>
        </Pressable>
        <View style={styles.actionButton}>
          <Button title={saving ? 'Recording…' : 'Proceed to Pay'}
            disabled={saving || unavailable || !form.paymentMode} onPress={proceed} />
        </View>
      </View>
    </Panel>
  );
}

const styles = StyleSheet.create({
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  dateField: { justifyContent: 'center' },
  fileInput: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 6 },
  fileAction: { minHeight: 0, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4 },
  fileStatus: { flex: 1 },
  actions: { flexDirection: 'row', gap: 10 },
  actionButton: { flex: 1 },
});
