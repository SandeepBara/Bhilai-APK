export const isTrue = value => [true, 1, '1', 'true'].includes(value);

export const leaseFields = [
  ['Lease No.', 'leaseNo'], ['Ward No.', 'wardNo'], ['Nigam Lease No.', 'leaseRegNo'],
  ['Holding No.', 'holdingNo'], ['Use of Land', 'usageType'], ['Lease Area', 'areaName'],
  ['Lease Status', 'statusType'], ['Width (m)', 'width'], ['Length (m)', 'length'],
  ['Total Area (m²)', 'totalArea'], ['Pincode', 'pinCode'], ['Address', 'address'],
  ['Apply Date', 'applyDate'],
];

export const ownerFields = [
  ['Owner', 'ownerName'], ['Guardian', 'guardianName'], ['Relation', 'relationType'],
  ['Mobile', 'mobileNo'], ['Address', 'ownerAddress'],
];

export const demandFields = [
  ['Financial Year', 'fyear'], ['Demand Amount', 'amount'],
  ['Penalty', 'penalty'], ['Balance', 'balance'],
];

export const dueFields = [
  ['Demand', 'demandAmount'], ['Penalty', 'latePenalty'], ['GST', 'gst'],
  ['Additional Charges', 'additionalTax'], ['Advance', 'advanceAmount'],
  ['Total Payable', 'payableAmount'],
];
