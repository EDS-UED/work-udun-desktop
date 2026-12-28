import {
  PAYMENT_ENGINE_ORDER_RECORD_CREATED_TIME_COLUMN_MIN_WIDTH,
  type PaymentEngineRecordPageConfig,
} from '@/scenes/payment-engine/paymentEngineRecordConfigs';
import { resolveWaasStandardRecordConfig } from '@/scenes/waas-project/waasStandardRecordConfigs';
import {
  AUTO_SIGNING_EXECUTION_RECORD_MENU_ITEM,
  AUTO_SIGNING_LOG_MENU_ITEM,
  AUTO_SIGNING_RULE_CONFIGURATION_MENU_ITEM,
} from './autoSigningMenuData';

const EXECUTION_RECORD_CONFIG: PaymentEngineRecordPageConfig = {
  showExport: false,
  showBatchSelect: false,
  toolbarPreset: 'filter-refresh',
  columns: [
    {
      key: 'orderIds',
      labelKey: 'Order ID',
      secondaryLabelKey: 'Merchant Order ID',
      minWidth: '180px',
      headerKind: 'combo',
      displayOrder: 1,
    },
    {
      key: 'status',
      labelKey: 'Order Status',
      minWidth: '116px',
      align: 'center',
      displayOrder: 2,
    },
    {
      key: 'createdAt',
      labelKey: 'Creation Time UTC+08:00',
      minWidth: PAYMENT_ENGINE_ORDER_RECORD_CREATED_TIME_COLUMN_MIN_WIDTH,
      sortable: true,
      displayOrder: 3,
    },
    {
      key: 'orderAmounts',
      labelKey: 'Actual Received Amount',
      secondaryLabelKey: 'Order Amount',
      minWidth: '200px',
      headerKind: 'combo',
      align: 'end',
      comboAlignEnd: true,
      displayOrder: 4,
    },
  ],
};

const LOG_CONFIG: PaymentEngineRecordPageConfig = {
  showExport: false,
  showBatchSelect: false,
  toolbarPreset: 'filter-refresh',
  columns: [
    {
      key: 'logEvent',
      labelKey: 'Event',
      minWidth: '280px',
      displayOrder: 1,
    },
    {
      key: 'logType',
      labelKey: 'Type',
      minWidth: '140px',
      displayOrder: 2,
    },
    {
      key: 'createdAt',
      labelKey: 'Time UTC+08:00',
      minWidth: PAYMENT_ENGINE_ORDER_RECORD_CREATED_TIME_COLUMN_MIN_WIDTH,
      sortable: true,
      displayOrder: 3,
    },
    {
      key: 'logActions',
      labelKey: 'Action',
      minWidth: '82px',
      align: 'end',
      displayOrder: 4,
    },
  ],
};

export function resolveAutoSigningRecordConfig(menuItem: string): PaymentEngineRecordPageConfig {
  if (menuItem === AUTO_SIGNING_RULE_CONFIGURATION_MENU_ITEM) {
    return resolveWaasStandardRecordConfig(AUTO_SIGNING_RULE_CONFIGURATION_MENU_ITEM);
  }
  if (menuItem === AUTO_SIGNING_EXECUTION_RECORD_MENU_ITEM) {
    return EXECUTION_RECORD_CONFIG;
  }
  if (menuItem === AUTO_SIGNING_LOG_MENU_ITEM) {
    return LOG_CONFIG;
  }
  return resolveWaasStandardRecordConfig(AUTO_SIGNING_RULE_CONFIGURATION_MENU_ITEM);
}
