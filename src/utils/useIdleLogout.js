import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, AppState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { HEARTBEAT_API } from '../api/apiRoutes';
import { getToken } from './auth';

const IDLE_LIMIT = 5 * 60 * 1000;
const WARNING_DURATION = 10000;
const HEARTBEAT_INTERVAL = 5 * 60 * 1000;
const publicRoutes = new Set(['WelcomeScreen', 'LoginScreen', 'ForgotPassword']);

export default function useIdleLogout(navigationRef) {
  const lastActivity = useRef(null);
  const loggingOut = useRef(false);
  const warningEndsAt = useRef(null);
  const lastHeartbeat = useRef(null);
  const [secondsLeft, setSecondsLeft] = useState(null);

  function syncIdleTimer() {
    const screen = navigationRef.getCurrentRoute()?.name;
    if (!screen || publicRoutes.has(screen)) {
      lastActivity.current = null;
      lastHeartbeat.current = null;
      warningEndsAt.current = null;
      setSecondsLeft(null);
    } else if (lastActivity.current === null) {
      lastActivity.current = Date.now();
    }
  }

  const recordActivity = useCallback(() => {
    const now = Date.now();
    if (
      lastActivity.current !== null &&
      !loggingOut.current &&
      now - lastActivity.current < IDLE_LIMIT
    ) {
      lastActivity.current = now;
    }
  }, []);

  function staySignedIn() {
    if (loggingOut.current || warningEndsAt.current === null) return;
    if (Date.now() >= warningEndsAt.current) return;

    warningEndsAt.current = null;
    lastActivity.current = Date.now();
    setSecondsLeft(null);
  }

  useEffect(() => {
    let mounted = true;
    let checkingSession = false;
    const controller = new AbortController();

    function canCheck() {
      return mounted && lastActivity.current !== null && !loggingOut.current &&
        navigationRef.isReady() &&
        (!AppState.currentState || AppState.currentState === 'active');
    }

    async function logout(message) {
      if (!canCheck()) return;
      loggingOut.current = true;
      try {
        await AsyncStorage.multiRemove(['token', 'userDetails', 'tokenExpiry']);
        if (!mounted || !navigationRef.isReady() || lastActivity.current === null) return;

        lastActivity.current = null;
        warningEndsAt.current = null;
        setSecondsLeft(null);
        navigationRef.resetRoot({
          index: 0,
          routes: [{ name: 'LoginScreen' }],
        });
        Alert.alert('Session expired', message);
      } catch (error) {
        console.warn('Idle logout failed:', error);
      } finally {
        loggingOut.current = false;
      }
    }

    async function checkIdle() {
      const now = Date.now();
      if (!canCheck() || now - lastActivity.current < IDLE_LIMIT) return;

      if (warningEndsAt.current === null) {
        warningEndsAt.current = now + WARNING_DURATION;
      }

      const remaining = Math.ceil((warningEndsAt.current - now) / 1000);
      setSecondsLeft(Math.max(0, remaining));
      if (remaining <= 0) {
        await logout('You were logged out due to inactivity. Please sign in again.');
      }
    }

    async function checkSession() {
      if (!canCheck() || checkingSession) return;
      if (lastHeartbeat.current !== null &&
          Date.now() - lastHeartbeat.current < HEARTBEAT_INTERVAL) return;

      checkingSession = true;
      lastHeartbeat.current = Date.now();
      try {
        const token = await getToken();
        if (!token) return;

        let expired;
        try {
          const { data } = await axios.post(HEARTBEAT_API, { heartbeat: true }, {
            headers: { Accept: 'application/json', Authorization: `Bearer ${token}` },
            timeout: 10000,
            signal: controller.signal,
          });
          expired = data?.authenticated === false;
        } catch (error) {
          expired = error.response?.status === 401;
        }

        if (expired && mounted && await getToken() === token) {
          await logout('Your session has expired. Please sign in again.');
        }
      } catch (error) {
        console.warn('Could not check session:', error.message);
      } finally {
        checkingSession = false;
      }
    }

    function check() {
      checkIdle();
      checkSession();
    }

    const timer = setInterval(check, 1000);
    const subscription = AppState.addEventListener('change', state => {
      if (state === 'active') check();
    });

    return () => {
      mounted = false;
      controller.abort();
      clearInterval(timer);
      subscription.remove();
    };
  }, [navigationRef]);

  return { syncIdleTimer, recordActivity, secondsLeft, staySignedIn };
}
