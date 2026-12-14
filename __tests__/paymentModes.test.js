import React from 'react';
import { act, create } from 'react-test-renderer';
import {
  usePaymentMode,
  buildPaymentModeDetails,
  getPaymentModeDefaults,
  getPaymentModeError,
} from '../src/utils/usePaymentForm';

const upi = { chequeNo: ' UTR123456 ', chequeDate: new Date(2026, 0, 2) };
const card = { ...upi, bankName: ' SBI ', cardType: 'DEBIT', cardLast4: '0123' };

test('UPI accepts an optional bank and clears branch details', () => {
  expect(getPaymentModeError('UPI', upi)).toBeNull();
  expect(buildPaymentModeDetails('UPI', { ...upi, branchName: 'Old' })).toEqual({
    chequeNo: 'UTR123456', chequeDate: '2026-01-02', bankName: '', branchName: '',
  });
});

test.each(['12345', '123-456', '1'.repeat(36)])('rejects invalid UPI ID %s', chequeNo => {
  expect(getPaymentModeError('UPI', { ...upi, chequeNo })).toBeTruthy();
});

test.each(['DEBIT', 'CREDIT'])('formats %s card reference', cardType => {
  const form = { ...card, cardType };
  expect(getPaymentModeError('CARD', form)).toBeNull();
  expect(buildPaymentModeDetails('CARD', form)).toEqual({
    chequeNo: 'UTR123456', chequeDate: '2026-01-02', bankName: 'SBI',
    branchName: cardType + ' CARD XXXX0123',
  });
});

test.each([{ cardLast4: '12a4' }, { cardLast4: '12345' }, { bankName: '' }, { chequeNo: '' }])(
  'rejects incomplete card details %j', change => {
    expect(getPaymentModeError('CARD', { ...card, ...change })).toBeTruthy();
  },
);

test.each(['UPI', 'CARD'])('%s defaults to today and rejects future dates', mode => {
  const date = getPaymentModeDefaults(mode).chequeDate;
  expect(date.toDateString()).toBe(new Date().toDateString());
  date.setDate(date.getDate() + 1);
  expect(getPaymentModeError(mode, { ...card, chequeDate: date })).toBeTruthy();
});

test('cash omits references and bank modes still require branch', () => {
  expect(buildPaymentModeDetails('CASH', card)).toEqual({});
  for (const mode of ['CHEQUE', 'DD', 'RTGS', 'NEFT']) {
    expect(getPaymentModeError(mode, card)).toBeTruthy();
    expect(getPaymentModeError(mode, { ...card, branchName: 'Main' })).toBeNull();
  }
});

test('switching from card to UPI clears payment details and preserves amount', () => {
  let state;
  function Form() {
    state = usePaymentMode();
    return null;
  }
  let renderer;
  act(() => { renderer = create(<Form />); });
  act(() => {
    state.update('amount', '200');
    state.update('paymentMode', 'CARD');
    state.update('cardLast4', '0123');
    state.update('chequeNo', 'ABC123');
  });
  expect(state.form.cardType).toBe('DEBIT');
  act(() => state.update('paymentMode', 'UPI'));
  expect(state.form).toEqual({
    amount: '200', paymentMode: 'UPI', paymentType: 'FULL', chequeDate: expect.any(Date),
  });
  act(() => renderer.unmount());
});
