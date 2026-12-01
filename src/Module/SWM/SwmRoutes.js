import SwmAddConsumer from './screens/SwmAddConsumer';
import SwmConsumerDetails from './screens/SwmConsumerDetails';
import SwmSearch from './screens/SwmSearch';
import SwmBulkPaymentReceipts from './screens/SwmBulkPaymentReceipts';

export const swmRoutes = [
  { name: 'SwmAddConsumer', component: SwmAddConsumer },
  { name: 'SwmSearch', component: SwmSearch },
  { name: 'SwmConsumerDetails', component: SwmConsumerDetails },
  { name: 'SwmBulkPaymentReceipts', component: SwmBulkPaymentReceipts },
];
