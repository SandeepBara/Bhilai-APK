import { useState } from 'react';
import { Alert } from 'react-native';

export const types = [
  { label: 'Full', value: 'FULL' },
  { label: 'Partial', value: 'PART' },
];
export const localDate = date => [
  date.getFullYear(),
  String(date.getMonth() + 1).padStart(2, '0'),
  String(date.getDate()).padStart(2, '0'),
].join('-');

export const modes = [
  { value: "CASH", label: "Cash" },
  { value: "UPI", label: "UPI" },
  { value: "CARD", label: "Card (Debit / Credit)" },
  { value: "CHEQUE", label: "Cheque" },
  { value: "DD", label: "DD" },
  { value: "NEFT", label: "NEFT" },
  { value: "RTGS", label: "RTGS" },
];

export const CARD_TYPES = ["DEBIT", "CREDIT"];

// Field list per mode. `optional` fields are not validated.
const FIELDS = {
  CHEQUE: [
    { name: "chequeNo", label: "Cheque No", type: "text" },
    { name: "chequeDate", label: "Cheque Date", type: "date" },
    { name: "bankName", label: "Bank Name", type: "text" },
    { name: "branchName", label: "Branch Name", type: "text" },
  ],
  DD: [
    { name: "chequeNo", label: "DD No", type: "text" },
    { name: "chequeDate", label: "DD Date", type: "date" },
    { name: "bankName", label: "Bank Name", type: "text" },
    { name: "branchName", label: "Branch Name", type: "text" },
  ],
  NEFT: [
    { name: "chequeNo", label: "UTR / Reference No", type: "text" },
    { name: "chequeDate", label: "Transfer Date", type: "date" },
    { name: "bankName", label: "Bank Name", type: "text" },
    { name: "branchName", label: "Branch Name", type: "text" },
  ],
  RTGS: [
    { name: "chequeNo", label: "UTR / Reference No", type: "text" },
    { name: "chequeDate", label: "Transfer Date", type: "date" },
    { name: "bankName", label: "Bank Name", type: "text" },
    { name: "branchName", label: "Branch Name", type: "text" },
  ],
  UPI: [
    { name: "chequeNo", label: "UPI Transaction ID / UTR", type: "text", placeholder: "e.g. 412345678901" },
    { name: "chequeDate", label: "Transaction Date", type: "date", max: "today" },
    { name: "bankName", label: "UPI App / Bank (optional)", type: "text", placeholder: "e.g. PhonePe, GPay, SBI", optional: true },
  ],
  CARD: [
    { name: "cardType", label: "Card Type", type: "select", options: CARD_TYPES },
    { name: "cardLast4", label: "Card Last 4 Digits", type: "text", placeholder: "1234", maxLength: 4, inputMode: "numeric" },
    { name: "chequeNo", label: "Approval / Transaction No", type: "text" },
    { name: "chequeDate", label: "Transaction Date", type: "date", max: "today" },
    { name: "bankName", label: "Issuing Bank", type: "text" },
  ],
};

export const getPaymentModeFields = (mode) => FIELDS[mode] || [];

export const isNonCashMode = (mode) => Boolean(mode) && !["CASH", "ONLINE"].includes(mode);

// Defaults to fill when a mode is picked (UPI and card are paid on the spot).
export const getPaymentModeDefaults = (mode) =>
  mode === "UPI" || mode === "CARD"
    ? { chequeDate: new Date(), ...(mode === "CARD" ? { cardType: "DEBIT" } : {}) }
    : {};

// Returns an error message, or null when the details are complete.
export const getPaymentModeError = (mode, details = {}) => {
  const missing = getPaymentModeFields(mode).find(
    (field) => !field.optional && !String(details[field.name] ?? "").trim()
  );
  if (missing) return `Please enter ${missing.label}.`;

  if (mode === "UPI" && !/^[A-Za-z0-9]{6,35}$/.test(String(details.chequeNo).trim())) {
    return "UPI Transaction ID / UTR should be 6 to 35 letters or digits.";
  }
  if (mode === "CARD" && !/^\d{4}$/.test(String(details.cardLast4).trim())) {
    return "Card Last 4 Digits must be exactly 4 digits.";
  }
  if ((mode === "UPI" || mode === "CARD") && localDate(details.chequeDate) > localDate(new Date())) {
    return "Transaction Date cannot be in the future.";
  }
  return null;
};

// The keys the payment APIs expect. Empty object for cash.
export const buildPaymentModeDetails = (mode, details = {}) => {
  if (!isNonCashMode(mode)) return {};
  const trim = (value) => String(value ?? "").trim();
  const payload = {
    chequeNo: trim(details.chequeNo),
    chequeDate: localDate(details.chequeDate),
    bankName: trim(details.bankName),
    branchName: trim(details.branchName),
  };
  if (mode === "UPI") payload.branchName = "";
  if (mode === "CARD") {
    payload.branchName = `${details.cardType || "DEBIT"} CARD XXXX${trim(details.cardLast4)}`;
  }
  return payload;
};


export function usePaymentMode() {
  const [form, setForm] = useState({ paymentType: 'FULL', paymentMode: '', amount: '' });

  const update = (key, value) => {
    if (key === 'paymentMode') {
      setForm(({ paymentType, amount }) => ({
        paymentType, amount, paymentMode: value, ...getPaymentModeDefaults(value),
      }));
      return;
    }
    setForm(previous => ({ ...previous, [key]: value }));
  };

  return { form, update };
}

export default function usePaymentForm({ payable, saving, onSubmit, disabled }) {
  const { form, update } = usePaymentMode();
  const partial = form.paymentType === 'PART';
  const unavailable = disabled || !Number.isFinite(payable) || payable <= 0;

  const confirm = () => {
    if (unavailable || saving) return;
    if (!form.paymentMode) {
      Alert.alert('Payment Mode', 'Select a payment mode.');
      return;
    }
    const amount = partial ? Number(form.amount) : payable;
    if (!Number.isFinite(amount) || amount < 0.01 || amount > payable) {
      Alert.alert('Invalid Amount', 'The payment amount must be between Rs. 0.01 and Rs. ' + payable.toFixed(2) + '.');
      return;
    }
    const error = getPaymentModeError(form.paymentMode, form);
    if (error) {
      Alert.alert('Payment Details', error);
      return;
    }

    const payment = {
      paymentType: form.paymentType,
      paymentMode: form.paymentMode,
      amount,
      ...buildPaymentModeDetails(form.paymentMode, form),
    };
    Alert.alert('Confirm Payment', 'Amount to collect: Rs. ' + amount.toFixed(2), [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Proceed', onPress: () => onSubmit(payment) },
    ]);
  };

  return { form, partial, unavailable, update, confirm };
}
