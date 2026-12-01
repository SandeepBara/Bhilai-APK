/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('@react-native-clipboard/clipboard', () => ({ setString: jest.fn() }));

// This smoke test covers the app shell and initial route.
jest.mock('../src/Module/Property/PropertyRoutes', () => ({ propertyRoutes: [] }));
jest.mock('../src/Module/Water/WaterRoutes', () => ({ waterRoutes: [] }));
jest.mock('../src/Module/SWM/SwmRoutes', () => ({ swmRoutes: [] }));
jest.mock('../src/Module/ShopRent/ShopRentRoutes', () => ({ shopRentRoutes: [] }));
jest.mock('../src/Module/LeaseRent/LeaseRentRoutes', () => ({ leaseRentRoutes: [] }));
jest.mock('../src/Screen/DashBoard', () => () => null);
jest.mock('../src/Screen/StaffCard', () => () => null);
jest.mock('../src/Screen/LoginScreen', () => () => null);
jest.mock('../src/Screen/ForgetPassword', () => () => null);
jest.mock('../src/Screen/ProfilePage', () => () => null);
jest.mock('../src/Screen/Sidebar', () => () => null);

test('renders the app shell', async () => {
  let renderer;
  await ReactTestRenderer.act(() => {
    renderer = ReactTestRenderer.create(<App />);
  });
  expect(renderer.toJSON()).not.toBeNull();
  ReactTestRenderer.act(() => renderer.unmount());
});
