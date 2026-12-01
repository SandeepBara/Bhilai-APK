import { useEffect, useRef, useState } from 'react';
import { Alert, AppState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const IDLE_LIMIT = 5 * 60 * 1000;
const WARNING_DURATION = 10000;
const publicRoutes = new Set(['WelcomeScreen', 'LoginScreen', 'ForgotPassword']);

export default function useIdleLogout(navigationRef) {
  const lastActivity = useRef(null);
  const loggingOut = useRef(false);
  const warningEndsAt = useRef(null);
  const [secondsLeft, setSecondsLeft] = useState(null);

  function syncIdleTimer() {
    const screen = navigationRef.getCurrentRoute()?.name;
    if (!screen || publicRoutes.has(screen)) {
      lastActivity.current = null;
      warningEndsAt.current = null;
      setSecondsLeft(null);
    } else if (lastActivity.current === null) {
      lastActivity.current = Date.now();
    }
  }

  function recordActivity() {
    const now = Date.now();
    if (
      lastActivity.current !== null &&
      !loggingOut.current &&
      now - lastActivity.current < IDLE_LIMIT
    ) {
      lastActivity.current = now;
    }
  }

  function staySignedIn() {
    if (loggingOut.current || warningEndsAt.current === null) return;
    if (Date.now() >= warningEndsAt.current) return;

    warningEndsAt.current = null;
    lastActivity.current = Date.now();
    setSecondsLeft(null);
  }

  useEffect(() => {
    let mounted = true;

    async function checkIdle() {
      if (
        (AppState.currentState && AppState.currentState !== 'active') ||
        lastActivity.current === null ||
        loggingOut.current ||
        !navigationRef.isReady() ||
        Date.now() - lastActivity.current < IDLE_LIMIT
      ) {
        return;
      }

      const now = Date.now();
      if (warningEndsAt.current === null) {
        warningEndsAt.current = now + WARNING_DURATION;
      }

      const remaining = Math.ceil((warningEndsAt.current - now) / 1000);
      setSecondsLeft(Math.max(0, remaining));
      if (remaining > 0) return;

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
        Alert.alert(
          'Session expired',
          'You were logged out due to inactivity. Please sign in again.',
        );
      } catch (error) {
        console.warn('Idle logout failed:', error);
      } finally {
        loggingOut.current = false;
      }
    }

    const timer = setInterval(checkIdle, 1000);
    const subscription = AppState.addEventListener('change', state => {
      if (state === 'active') checkIdle();
    });

    return () => {
      mounted = false;
      clearInterval(timer);
      subscription.remove();
    };
  }, [navigationRef]);

  return { syncIdleTimer, recordActivity, secondsLeft, staySignedIn };
}
