import { useEffect, useState } from 'react';
import axios from 'axios';
import { getToken } from './auth';

const periodFields = {
  demandUpto: { list: 'demandUptoList', item: 'demandUpto', current: 'demandUpto' },
  fyear: { list: 'demandUptoFyearList', item: 'fyear', current: 'uptoFyear' },
};

export default function usePaymentPeriod({ id, due, dueUrl, periodField, includeSwm }) {
  const fields = periodFields[periodField];
  const defaultPeriod = due?.[fields.current] ?? (periodField === 'demandUpto' ? due?.uptoDate : '') ?? '';
  const [selection, setSelection] = useState(null);
  const [result, setResult] = useState(null);
  const [revision, setRevision] = useState(0);
  const period = selection ?? defaultPeriod;
  const changed = Boolean(selection && selection !== defaultPeriod);
  const values = due?.[fields.list] ?? [];
  const periods = Object.values(values).map(item => item[fields.item]).filter(Boolean);
  if (defaultPeriod && !periods.includes(defaultPeriod)) periods.unshift(defaultPeriod);
  const options = [...new Set(periods)].map(value => ({ label: value, value }));

  useEffect(() => {
    if (!changed) return;
    const controller = new AbortController();
    async function loadDue() {
      try {
        const token = await getToken();
        if (!token) throw new Error('Please sign in again.');
        const body = { id, [periodField]: period };
        if (typeof includeSwm === 'boolean') body.isSWMDemand = includeSwm;
        const { data } = await axios.post(dueUrl, body, {
          headers: { Authorization: 'Bearer ' + token },
          signal: controller.signal,
        });
        if (!data?.status || !data.data) throw new Error(data?.message || 'Unable to load the selected dues.');
        if (!controller.signal.aborted) setResult({ id, period, revision, due: data.data });
      } catch (error) {
        if (!controller.signal.aborted) {
          setResult({ id, period, revision, error: error.response?.data?.message || error.message });
        }
      }
    }
    loadDue();
    return () => controller.abort();
  }, [changed, dueUrl, id, period, periodField, revision, includeSwm]);

  const selected = result?.id === id && result?.period === period && result?.revision === revision ? result : null;
  const quote = changed ? selected?.due : due;
  const pending = [false, 0, '0', 'false'].includes(quote?.lastPaymentClear);
  const payable = typeof includeSwm === 'boolean'
    ? quote?.totalPayableAmount ?? quote?.payableAmount
    : quote?.payableAmount;

  const selectPeriod = value => {
    if (value === period) return;
    setResult(null);
    setSelection(value);
  };
  return {
    payable: Number(payable),
    options, period, pending, selectPeriod,
    loading: changed && !selected,
    error: changed ? selected?.error : undefined,
    retry: () => setRevision(value => value + 1),
  };
}
