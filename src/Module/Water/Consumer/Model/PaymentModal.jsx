import React, { useRef } from 'react';
import { Alert } from 'react-native';
import axios from 'axios';
import WaterConsumerPaymentForm from './WaterConsumerPaymentForm';
import { WATER_CONSUMER_PAY_DUE_API } from '../../../../api/apiRoutes';
import { getToken } from '../../../../utils/auth';

export function PaymentForm({ id, due, submitting, onSubmittingChange, onCancel, onSuccess }) {
  const inFlight = useRef(false);

  const submit = async payment => {
    if (inFlight.current) return;
    inFlight.current = true;
    onSubmittingChange(true);
    try {
      const token = await getToken();
      if (!token) throw new Error('Please sign in again.');
      const { data } = await axios.post(WATER_CONSUMER_PAY_DUE_API, { id, ...payment, paymentType: 'FULL' }, {
        headers: { Authorization: 'Bearer ' + token },
      });
      if (data?.status !== true) throw new Error(data?.message || 'Please try again.');

      onSuccess(data.data?.tranId);
      if (data.data?.tranId == null) {
        Alert.alert('Payment successful', 'Open the receipt from Payment Details when it appears.');
      }
    } catch (error) {
      Alert.alert('Payment failed', error.response?.data?.message || error.message);
    } finally {
      inFlight.current = false;
      onSubmittingChange(false);
    }
  };

  return (
    <WaterConsumerPaymentForm id={id} due={due}
      saving={submitting} onCancel={onCancel} onSubmit={submit} />
  );
}
