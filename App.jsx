import React, { useState, useEffect } from 'react';
import { NavigationContainer, useNavigationContainerRef } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { AlertNotificationRoot } from 'react-native-alert-notification';
import { MasterDataProvider } from './src/Context/MasterDataContext';
import Toast from 'react-native-toast-message';
import { toastConfig } from './src/utils/toastConfig';
import AsyncStorage from '@react-native-async-storage/async-storage';
import useIdleLogout from './src/utils/useIdleLogout';
import IdleLogoutWarning from './src/Components/IdleLogoutWarning';
import { IdleActivityContext } from './src/Components/ActivityModal';

import { propertyRoutes } from './src/Module/Property/PropertyRoutes';

import { waterRoutes } from './src/Module/Water/WaterRoutes';
import { swmRoutes } from './src/Module/SWM/SwmRoutes';
import { shopRentRoutes } from './src/Module/ShopRent/ShopRentRoutes';
import { leaseRentRoutes } from './src/Module/LeaseRent/LeaseRentRoutes';

// Dashboard
import DashBoard from './src/Screen/DashBoard';
import StaffCard from './src/Screen/StaffCard';

// Auth
import WelcomeScreen from './src/Screen/WelcomeScreen';
import LoginScreen from './src/Screen/LoginScreen';
import ForgotPassword from './src/Screen/ForgetPassword';

// Profile
import ProfilePage from './src/Screen/ProfilePage';
import ChangePassword from './src/Screen/ChangePassword';
import CollectionReport from './src/Screen/CollectionReport';
import Sidebar from './src/Screen/Sidebar';

const Stack = createNativeStackNavigator();

const App = () => {
  const [initialRoute, setInitialRoute] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const navigationRef = useNavigationContainerRef();
  const { syncIdleTimer, recordActivity, secondsLeft, staySignedIn } =
    useIdleLogout(navigationRef);

  useEffect(() => {
    const checkToken = async () => {
      try {
        const token = await AsyncStorage.getItem('token');
        if (token) {
          setInitialRoute('DashBoard');
        } else {
          await AsyncStorage.removeItem('token');
          await AsyncStorage.removeItem('userDetails');
          await AsyncStorage.removeItem('tokenExpiry');
          setInitialRoute('WelcomeScreen');
        }
      } catch (error) {
        console.error('Token check error:', error);
        setInitialRoute('WelcomeScreen');
      } finally {
        setIsLoading(false);
      }
    };
    checkToken();
  }, []);

  if (isLoading || !initialRoute) return null;

  return (
    <GestureHandlerRootView
      style={{ flex: 1 }}
      onTouchStart={recordActivity}
      onTouchEnd={recordActivity}
    >
      <MasterDataProvider>
        <IdleActivityContext.Provider value={recordActivity}>
        <AlertNotificationRoot>
          <NavigationContainer
            ref={navigationRef}
            onReady={syncIdleTimer}
            onStateChange={syncIdleTimer}
          >
            <Stack.Navigator
              initialRouteName={initialRoute}
              screenOptions={{ headerShown: false }}
            >
              <Stack.Screen name="WelcomeScreen" component={WelcomeScreen} />
              <Stack.Screen name="LoginScreen" component={LoginScreen} />
              <Stack.Screen name="DashBoard" component={DashBoard} />

              <Stack.Screen name="StaffCard" component={StaffCard} />
              {propertyRoutes.map(({ name, component }) => (
                <Stack.Screen key={name} name={name} component={component} />
              ))}
              <Stack.Screen name="ForgotPassword" component={ForgotPassword} />
              {[...waterRoutes, ...swmRoutes, ...shopRentRoutes, ...leaseRentRoutes].map(({ name, component }) => (
                <Stack.Screen key={name} name={name} component={component} />
              ))}










              <Stack.Screen name="ProfilePage" component={ProfilePage} />
              <Stack.Screen
                name="ChangePassword"
                component={ChangePassword}
                options={{ presentation: 'transparentModal', animation: 'none' }}
              />
              <Stack.Screen
                name="CollectionReport"
                component={CollectionReport}
                options={{ presentation: 'transparentModal', animation: 'none' }}
              />
              <Stack.Screen name="Sidebar" component={Sidebar} />
            </Stack.Navigator>
          </NavigationContainer>
        </AlertNotificationRoot>
        </IdleActivityContext.Provider>
      </MasterDataProvider>

      <IdleLogoutWarning secondsLeft={secondsLeft} onStay={staySignedIn} />

      {/* Toast notification */}
      <Toast
        config={toastConfig}
        topOffset={60}
        visibilityTime={2500}
        position="top"
      />
    </GestureHandlerRootView>
  );
};

export default App;
