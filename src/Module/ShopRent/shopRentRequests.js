import { useEffect, useState } from 'react';
import axios from 'axios';
import { getToken } from '../../utils/auth';

export const list = value => Array.isArray(value) ? value : Object.values(value ?? {});
export const errorMessage = error => {
  const data = error.response?.data;
  return Object.values(data?.errors ?? {}).flat().join('\n') || data?.message || error.message;
};

export async function shopRentRequest(url, body, signal) {
  const token = await getToken();
  if (!token) throw new Error('Please sign in again.');
  const headers = { Authorization: `Bearer ${token}` };
  if (body instanceof FormData) headers['Content-Type'] = 'multipart/form-data';
  const { data } = await axios.post(url, body, { headers, signal });
  if (!data?.status) {
    throw new Error(Object.values(data?.errors ?? {}).flat().join('\n') ||
      data?.message || 'The Shop Rent request failed.');
  }
  return data.data;
}

export function useShopRentData(url, body, revision = 0, keepPreviousData = false) {
  const [result, setResult] = useState(null);
  useEffect(() => {
    if (!body) return;
    const controller = new AbortController();
    shopRentRequest(url, body, controller.signal).then(data => {
      if (!controller.signal.aborted) setResult({ url, body, revision, data });
    }).catch(error => {
      if (!controller.signal.aborted) {
        setResult(previous => {
          const sameRequest = previous?.url === url && previous?.body === body;
          const data = keepPreviousData && sameRequest ? previous.data : undefined;
          return { url, body, revision, data, error: errorMessage(error) };
        });
      }
    });
    return () => controller.abort();
  }, [url, body, revision, keepPreviousData]);
  if (result?.url !== url || result.body !== body) return null;
  if (result.revision === revision) return result;
  if (keepPreviousData && result.data) return { data: result.data, refreshing: true };
  return null;
}
