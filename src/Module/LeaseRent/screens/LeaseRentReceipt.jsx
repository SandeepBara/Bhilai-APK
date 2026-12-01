import React, { useMemo, useState } from 'react';
import Button from '../../../Components/AppButton';
import { BluetoothReceiptModal } from '../../../Components/BluetoothReceiptModal';
import { RentPage, Result } from '../../../Components/RentUI';
import { LEASE_RENT_DUE_API, LEASE_RENT_RECEIPT_API } from '../../../api/apiRoutes';
import { list, useRentData } from '../../../utils/rentRequests';
import { isTrue } from '../leaseRentFields';

const demandReceiptFields = (receipt, { money }) => [
  ['Consumer No.', receipt.consumerNo ?? receipt.leaseDtl?.leaseNo],
  ['Lease Reg. No.', receipt.leaseRegNo],
  ['Owner Name', receipt.ownerName],
  ['Mobile No.', receipt.mobileNo],
  ['Address', receipt.address],
  ['Dues From', receipt.demandFromFyear],
  ['Dues Upto', receipt.demandUptoFyear],
  ['Lease Demand', money(receipt.demandAmount)],
  ['Penalty', money(receipt.latePenalty)],
  ['GST', money(receipt.gst ?? receipt.gST ?? receipt.GST)],
  ['Extra Charges', money(receipt.additionalTax)],
  ['Advance', money(receipt.advanceAmount)],
  ['Amount in Words', receipt.payableAmountInWord],
];

const paymentReceiptFields = (receipt, { money }) => [
  ['Consumer No.', receipt.consumerNo ?? receipt.consumer_no],
  ['Lease Reg. No.', receipt.leaseRegNo],
  ['Owner Name', receipt.ownerName],
  ['Address', receipt.address],
  ['Dues From', receipt.fromYear],
  ['Dues Upto', receipt.uptoYear],
  ['Lease Demand', money(receipt.monthlyDemandAmount ?? receipt.tranDtl?.demandAmt)],
  ['Penalty', money(receipt.tranDtl?.penaltyAmt)],
  ...list(receipt.fineRebate).map(item => [
    item.headName || 'Adjustment',
    money(isTrue(item.isRebate) && item.amount != null ? -Math.abs(Number(item.amount)) : item.amount),
  ]),
  ...(receipt.tranDtl?.prevGst ? [['Previous GST', money(receipt.tranDtl.prevGst)]] : []),
  ...(receipt.chequeNo ? [['Payment Ref.', receipt.chequeNo]] : []),
];

export default function LeaseRentReceipt({ route, navigation }) {
  const { id, demand } = route.params;
  const query = useMemo(() => ({ id }), [id]);
  const [revision, setRevision] = useState(0);
  const result = useRentData(demand ? LEASE_RENT_DUE_API : LEASE_RENT_RECEIPT_API, query, revision);
  const title = demand ? 'Lease Rent Demand Receipt' : 'Lease Rent Payment Receipt';

  if (result?.data) {
    return (
      <BluetoothReceiptModal visible onClose={() => navigation.goBack()}
        paymentDtls={result.data} receiptTitle={title} previewTitle={title} demand={Boolean(demand)}
        getFields={demand ? demandReceiptFields : paymentReceiptFields} />
    );
  }
  return (
    <RentPage>
      <Result result={result} onRetry={() => setRevision(value => value + 1)}>{() => null}</Result>
      <Button title="Close" onPress={() => navigation.goBack()} />
    </RentPage>
  );
}
