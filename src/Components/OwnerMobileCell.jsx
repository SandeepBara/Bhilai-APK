import React, { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import axios from 'axios';
import Icon from 'react-native-vector-icons/Feather';
import { getToken } from '../utils/auth';
import CompactAction from './CompactAction';

export function EditButton({ label, onPress }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={styles.edit}>
      <Icon name="edit-2" size={18} color="#1e3a8a" />
    </Pressable>
  );
}

export default function OwnerMobileCell({ owner, record, endpoint, source }) {
  const [saved, setSaved] = useState(null);
  const [draft, setDraft] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const inFlight = useRef(false);
  const ownerName = owner.ownerName || 'owner';
  const mobile = String((saved && saved.previous === owner.mobileNo ? saved.value : owner.mobileNo) ?? '');
  const locked = ['true', '1', 'yes'].includes(String(record?.lockStatus).toLowerCase());

  const saveMobile = async () => {
    if (inFlight.current) return;
    if (!/^[0-9]{10}$/.test(draft)) {
      setError('Enter a 10-digit mobile number.');
      return;
    }
    if (draft === mobile) {
      setDraft(null);
      return;
    }

    inFlight.current = true;
    setSaving(true);
    setError('');
    try {
      const token = await getToken();
      if (!token) throw new Error('Please sign in again.');

      const { data } = await axios.post(endpoint, {
        id: record.id, ownerId: owner.id, mobileNo: draft, source,
      }, { headers: { Authorization: 'Bearer ' + token, Accept: 'application/json' } });
      if (data?.status !== true) {
        throw new Error(Object.values(data?.errors ?? {}).flat()[0] || data?.message || 'Could not save the mobile number.');
      }
      setSaved({ previous: owner.mobileNo, value: draft });
      setDraft(null);
    } catch (requestError) {
      const response = requestError.response?.data;
      setError(Object.values(response?.errors ?? {}).flat()[0] || response?.message || requestError.message);
    } finally {
      inFlight.current = false;
      setSaving(false);
    }
  };

  if (!endpoint || !record?.id || !owner.id || locked) {
    return <Text selectable>{mobile || 'NA'}</Text>;
  }

  if (draft === null) {
    return (
      <View style={styles.mobileDisplay}>
        <Text selectable>{mobile || 'NA'}</Text>
        <EditButton label={`Edit mobile number for ${ownerName}`} onPress={() => {
          setError('');
          setDraft(mobile);
        }} />
      </View>
    );
  }

  return (
    <View style={styles.editor}>
      <TextInput
        accessibilityLabel={`Mobile number for ${ownerName}`}
        autoFocus
        keyboardType="number-pad"
        returnKeyType="done"
        maxLength={10}
        editable={!saving}
        value={draft}
        onChangeText={value => setDraft(value.replace(/[^0-9]/g, ''))}
        onSubmitEditing={saveMobile}
        style={styles.input}
      />
      <View style={styles.mobileActions}>
        <CompactAction
          icon="check"
          label={saving ? 'Saving…' : 'Save'}
          disabled={saving}
          onPress={saveMobile}
        />
        <CompactAction icon="x" label="Cancel" disabled={saving} onPress={() => setDraft(null)} />
      </View>
      {Boolean(error) && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  edit: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  error: { color: '#b91c1c' },
  editor: { gap: 6 },
  mobileDisplay: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  mobileActions: { flexDirection: 'row', flexWrap: 'wrap' },
  input: { borderWidth: 1, borderColor: '#767676', borderRadius: 4, padding: 10 },
});
