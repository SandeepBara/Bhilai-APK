export const receiptFields = (receipt, { money, date }) => [
  ['Consumer No.', receipt.consumerNo ?? receipt.consumer_no],
  ['Holding No.', receipt.holdingNo ?? receipt.holding_no],
  ['Name', receipt.ownerName], ['Address', receipt.address],
  ['Dues From', date(receipt.fromDate)], ['Dues Upto', date(receipt.uptoDate)],
  ['Waste Charges', money(receipt.monthlyDemandAmount)], ['Balance Due', money(receipt.dueAmount)],
];
