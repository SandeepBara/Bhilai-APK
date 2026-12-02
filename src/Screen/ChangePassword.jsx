import React, { useRef, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Button from '../Components/AppButton';
import RentPopup from '../Components/RentPopup';
import { CHANGE_PASSWORD_API } from '../api/apiRoutes';
import { uiStyles } from '../style/theme';
import { errorMessage, rentRequest } from '../utils/rentRequests';
import { showToast } from '../utils/toast';

const passwordRule = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*#?&]).{6,255}$/;
const passwordHint =
  'Use 6–255 characters, including an uppercase letter, a lowercase letter, a number, and one of @$!%*#?&.';

function PasswordField({ label, value, onChangeText, disabled, autoComplete }) {
  return (
    <View style={styles.field}>
      <Text style={uiStyles.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        autoCapitalize="none"
        autoComplete={autoComplete}
        autoCorrect={false}
        editable={!disabled}
        secureTextEntry
        style={uiStyles.input}
        value={value}
        onChangeText={onChangeText}
      />
    </View>
  );
}

export default function ChangePassword({ navigation }) {
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const submitting = useRef(false);

  function close() {
    if (!submitting.current) navigation.goBack();
  }

  async function submit() {
    if (submitting.current) return;
    if (!oldPassword) {
      setError('Enter your current password.');
      return;
    }
    if (!passwordRule.test(newPassword)) {
      setError(passwordHint);
      return;
    }
    if (newPassword !== confirmation) {
      setError('The new passwords do not match.');
      return;
    }

    submitting.current = true;
    setSaving(true);
    setError('');

    try {
      await rentRequest(CHANGE_PASSWORD_API, {
        oldPassword,
        newPassword,
        conformPassword: confirmation,
      });
    } catch (requestError) {
      setError(errorMessage(requestError));
      submitting.current = false;
      setSaving(false);
      return;
    }

    try {
      await AsyncStorage.multiRemove(['token', 'userDetails', 'tokenExpiry']);
      showToast('success', 'Password changed. Please sign in again.');
    } catch {
      showToast('error', 'Password changed, but the saved session could not be cleared.');
    } finally {
      navigation.reset({ index: 0, routes: [{ name: 'LoginScreen' }] });
    }
  }

  return (
    <RentPopup onClose={close}>
      <View style={styles.content}>
        <Text accessibilityRole="header" style={uiStyles.title}>Change Password</Text>
        <PasswordField
          label="Current Password"
          value={oldPassword}
          onChangeText={setOldPassword}
          disabled={saving}
          autoComplete="current-password"
        />
        <PasswordField
          label="New Password"
          value={newPassword}
          onChangeText={setNewPassword}
          disabled={saving}
          autoComplete="new-password"
        />
        <Text style={uiStyles.label}>{passwordHint}</Text>
        <PasswordField
          label="Confirm New Password"
          value={confirmation}
          onChangeText={setConfirmation}
          disabled={saving}
          autoComplete="new-password"
        />
        {!!error && <Text accessibilityRole="alert" style={uiStyles.errorText}>{error}</Text>}
        <Button
          title={saving ? 'Changing password…' : 'Change Password'}
          onPress={submit}
          disabled={saving}
        />
        <Button title="Cancel" onPress={close} disabled={saving} />
      </View>
    </RentPopup>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 12 },
  field: { gap: 4 },
});
