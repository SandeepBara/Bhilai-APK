import React, { useRef, useState } from 'react';
import {
  Alert, Image, Linking, Modal, PermissionsAndroid, ScrollView,
  StyleSheet, Text, View,
} from 'react-native';
import axios from 'axios';
import { Buffer } from 'buffer';
import { gps } from 'exifr/dist/mini.esm.mjs';
import Geolocation from '@react-native-community/geolocation';
import RNFS from 'react-native-fs';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import { WebView } from 'react-native-webview';
import AppButton from '../../../Components/AppButton';
import CompactAction from '../../../Components/CompactAction';
import { EditButton } from '../../../Components/OwnerMobileCell';
import {
  HOLDING_EDIT_PHOTO_LOCATION_API,
} from '../../../api/apiRoutes';

const photoOptions = { mediaType: 'photo', quality: 1 };
const maxPhotoBytes = 10 * 1024 * 1024;

async function readPhoneCoordinates() {
  const { ACCESS_FINE_LOCATION, ACCESS_COARSE_LOCATION } = PermissionsAndroid.PERMISSIONS;
  const permissions = await PermissionsAndroid.requestMultiple([
    ACCESS_FINE_LOCATION, ACCESS_COARSE_LOCATION,
  ]);
  if (permissions[ACCESS_FINE_LOCATION] !== PermissionsAndroid.RESULTS.GRANTED) {
    throw new Error('Allow precise location to update the property location.');
  }

  const requestPosition = maximumAge => new Promise((resolve, reject) => {
    Geolocation.getCurrentPosition(resolve, error => {
      const message = error.code === 3
        ? 'GPS timed out. Turn on Location, move to an open area at the property, and tap Retry GPS.'
        : 'Could not read GPS. Check that Location and precise app access are enabled, then tap Retry GPS.';
      reject(new Error(message));
    }, {
      enableHighAccuracy: true,
      maximumAge,
      timeout: 60000,
    });
  });
  let position = await requestPosition(15000);
  if (Date.now() - position.timestamp > 2000 && !(position.coords.accuracy <= 30)) {
    position = await requestPosition(0);
  }
  const { coords } = position;
  return { latitude: coords.latitude, longitude: coords.longitude };
}

function editError(error) {
  const response = error.response?.data;
  return Object.values(response?.errors ?? {}).flat()[0] || response?.message || error.message;
}

async function saveLocationEdit(token, payload) {
  const headers = { Authorization: `Bearer ${token}`, Accept: 'application/json' };
  headers['Content-Type'] = 'multipart/form-data';

  const { data } = await axios.post(HOLDING_EDIT_PHOTO_LOCATION_API, payload, { headers });
  if (data?.status !== true) {
    throw new Error(Object.values(data?.errors ?? {}).flat()[0] || data?.message || 'Please try again.');
  }
  return data.message;
}

function LocationMap({ latitude, longitude }) {
  const bounds = [
    Math.max(-180, longitude - 0.003),
    Math.max(-90, latitude - 0.002),
    Math.min(180, longitude + 0.003),
    Math.min(90, latitude + 0.002),
  ].join(',');
  const uri = `https://www.openstreetmap.org/export/embed.html?bbox=${bounds}&layer=mapnik&marker=${latitude},${longitude}`;

  return (
    <View style={styles.map}>
      <WebView source={{ uri }} accessibilityLabel="Property location map" />
    </View>
  );
}

export default function PropertyLocation({ holding, token, editable, onSaved }) {
  const [editing, setEditing] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [preview, setPreview] = useState(null);
  const [cameraPhoto, setCameraPhoto] = useState(null);
  const [readingGps, setReadingGps] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const inFlight = useRef(false);

  const run = async action => {
    if (inFlight.current) return;

    inFlight.current = true;
    setBusy(true);
    setError('');
    try {
      await action();
    } catch (requestError) {
      setError(editError(requestError));
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  };

  const locateCameraPhoto = async photo => {
    setReadingGps(true);
    try {
      const coordinates = await readPhoneCoordinates();
      if (
        !Number.isFinite(coordinates.latitude) || Math.abs(coordinates.latitude) > 90 ||
        !Number.isFinite(coordinates.longitude) || Math.abs(coordinates.longitude) > 180
      ) {
        throw new Error('GPS returned an invalid location. Tap Retry GPS.');
      }
      setPreview({ photo, ...coordinates });
      setCameraPhoto(null);
    } finally {
      setReadingGps(false);
    }
  };

  const preparePhoto = fromCamera => run(async () => {
    if (fromCamera) {
      const granted = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.CAMERA);
      if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
        throw new Error('Allow camera access to take a property photo.');
      }
    }

    const result = fromCamera
      ? await launchCamera(photoOptions)
      : await launchImageLibrary({ ...photoOptions, selectionLimit: 1, assetRepresentationMode: 'current' });
    if (result.didCancel) return;

    setPreview(null);
    setCameraPhoto(null);
    if (result.errorCode) {
      throw new Error(result.errorMessage || 'Could not open the photo.');
    }

    const photo = result.assets?.[0];
    if (!photo?.uri || photo.type !== 'image/jpeg') {
      throw new Error('Choose an original JPEG photo.');
    }

    const path = photo.uri.replace(/^file:\/\//, '');
    const size = photo.fileSize ?? Number((await RNFS.stat(path)).size);
    if (size > maxPhotoBytes) {
      throw new Error('Choose or take a JPEG that is 10 MB or less.');
    }

    if (fromCamera) {
      setCameraPhoto(photo);
      await locateCameraPhoto(photo);
      return;
    }

    const base64 = await RNFS.readFile(path, 'base64');
    const coordinates = await gps(Buffer.from(base64, 'base64')).catch(() => null);
    const { latitude, longitude } = coordinates ?? {};
    if (
      !Number.isFinite(latitude) || Math.abs(latitude) > 90 ||
      !Number.isFinite(longitude) || Math.abs(longitude) > 180 ||
      (latitude === 0 && longitude === 0)
    ) {
      throw new Error('Choose a JPEG with GPS data or take a new photo at the property.');
    }
    setPreview({ photo, latitude, longitude });
  });

  const saveLocation = () => run(async () => {
    const { photo, latitude, longitude } = preview;
    const form = new FormData();
    form.append('id', String(holding.id));
    form.append('latitude', String(latitude));
    form.append('longitude', String(longitude));
    form.append('locationPhoto', {
      uri: photo.uri,
      name: photo.fileName || 'property.jpg',
      type: 'image/jpeg',
    });
    const message = await saveLocationEdit(token, form);
    setPreview(null);
    setEditing(false);
    onSaved();
    Alert.alert('Saved', message);
  });

  const latitude = Number(holding?.latitude);
  const longitude = Number(holding?.longitude);
  const hasLocation = holding?.latitude != null && holding?.longitude != null &&
    Number.isFinite(latitude) && Math.abs(latitude) <= 90 &&
    Number.isFinite(longitude) && Math.abs(longitude) <= 180 &&
    (latitude !== 0 || longitude !== 0);
  const locationLabel = hasLocation ? 'Update property location' : 'Add property location';
  const close = () => {
    if (inFlight.current) return;
    setPreview(null);
    setCameraPhoto(null);
    setError('');
    setEditing(false);
  };

  if (!hasLocation && !editable) return null;
  return (
    <View style={styles.section}>
      <View style={styles.locationHeader}>
        <Text style={styles.heading}>Property location</Text>
        {editable && <EditButton label={locationLabel} onPress={() => setEditing(true)} />}
      </View>
      {hasLocation ? (
        <>
          <Text>Latitude {latitude}, longitude {longitude}</Text>
          <AppButton title={showMap ? 'Hide map' : 'View map'} onPress={() => setShowMap(open => !open)} />
          {showMap && <LocationMap latitude={latitude} longitude={longitude} />}
          <AppButton title="Get directions" onPress={() => {
            Linking.openURL(`https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`)
              .catch(() => Alert.alert('Could not open directions'));
          }} />
        </>
      ) : <Text>No location saved</Text>}

      {editing && editable && (
        <Modal transparent animationType="fade" visible onRequestClose={close}>
          <View style={styles.backdrop}>
            <View style={styles.dialog} accessibilityViewIsModal>
              <Text style={styles.heading}>{locationLabel}</Text>
              <ScrollView contentContainerStyle={styles.pickerContent}>
                <View style={styles.pickerActions}>
                  <CompactAction
                    icon="image"
                    label="Gallery"
                    accessibilityLabel="Choose a geotagged JPEG from the gallery"
                    disabled={busy}
                    onPress={() => preparePhoto(false)}
                  />
                  <CompactAction icon="camera" label="Take photo" disabled={busy} onPress={() => preparePhoto(true)} />
                </View>
                {cameraPhoto && (
                  <>
                    <Image source={{ uri: cameraPhoto.uri }} style={styles.photo} />
                    {readingGps ? (
                      <Text accessibilityLiveRegion="polite">Getting precise GPS location…</Text>
                    ) : (
                      <CompactAction
                        icon="crosshair"
                        label="Retry GPS"
                        disabled={busy}
                        onPress={() => run(() => locateCameraPhoto(cameraPhoto))}
                      />
                    )}
                  </>
                )}
                {preview && (
                  <>
                    <Image source={{ uri: preview.photo.uri }} style={styles.photo} />
                    <Text>Latitude {preview.latitude.toFixed(6)}, longitude {preview.longitude.toFixed(6)}</Text>
                    <LocationMap latitude={preview.latitude} longitude={preview.longitude} />
                  </>
                )}
                {Boolean(error) && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
              </ScrollView>
              <View style={[styles.pickerActions, styles.pickerFooter]}>
                <CompactAction icon="x" label="Cancel" disabled={busy} onPress={close} />
                <CompactAction icon="check" label="Confirm location" disabled={busy || !preview} onPress={saveLocation} />
              </View>
            </View>
          </View>
        </Modal>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 8, marginVertical: 12 },
  heading: { fontWeight: '600' },
  locationHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  error: { color: '#b91c1c' },
  backdrop: { flex: 1, justifyContent: 'center', padding: 16, backgroundColor: '#0008' },
  dialog: { maxHeight: '90%', padding: 16, gap: 8, borderRadius: 8, backgroundColor: '#fff' },
  pickerContent: { gap: 8 },
  pickerActions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  pickerFooter: { justifyContent: 'flex-end' },
  photo: { width: '100%', height: 200, resizeMode: 'contain' },
  map: { height: 220, width: '100%' },
});
