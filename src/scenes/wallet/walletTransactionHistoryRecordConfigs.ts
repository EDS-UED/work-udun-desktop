import {
  WALLET_PAYOUT_CALLBACK_RECEIVER_COLUMN,
  WALLET_PAYOUT_CALLBACK_SENDER_COLUMN,
  WALLET_PAYOUT_STATUS_COLUMN_MIN_WIDTH,
  type PaymentEngineRecordColumnConfig,
  type PaymentEngineRecordPageConfig,
} from '@/scenes/payment-engine/paymentEngineRecordConfigs';
import { resolveWaasStandardRecordRowCount } from '@/scenes/waas-project/waasStandardRecordData';

export const WALLET_TRANSACTION_HISTORY_MENU_ITEM = 'Wallet Transaction History' as const;
export const WALLET_TRANSACTION_PROCESSING_MENU_ITEM = 'Wallet Transaction Processing' as const;

export const WALLET_TRANSACTION_RECORD_DETAIL_MENU_ITEMS = new Set<string>([
  WALLET_TRANSACTION_HISTORY_MENU_ITEM,
  WALLET_TRANSACTION_PROCESSING_MENU_ITEM,
]);

/** 钱包 · 交易记录 EgFilter 字段（顺序与产品筛选项一致）。 */
export const WALLET_TRANSACTION_RECORD_FILTER_FIELD_IDS = [
  'txHash',
  'sender',
  'receiver',
  'currency',
  'transactionType',
  'transactionStatus',
  'amount',
  'transactionTime',
  'addressAlias',
  'memo',
  'remark',
] as const;

export const WALLET_TRANSACTION_HISTORY_FILTER_FIELD_IDS =
  WALLET_TRANSACTION_RECORD_FILTER_FIELD_IDS;

/** 处理中列表无状态列，筛选项不含「状态」。 */
export const WALLET_TRANSACTION_PROCESSING_FILTER_FIELD_IDS =
  WALLET_TRANSACTION_RECORD_FILTER_FIELD_IDS.filter(
    (fieldId) => fieldId !== 'transactionStatus',
  );

const WALLET_TRANSACTION_HISTORY_TYPE_TIME_COLUMN_MIN_WIDTH = '132px';
const WALLET_TRANSACTION_HISTORY_AMOUNT_COLUMN_MIN_WIDTH = '238px';
const WALLET_TRANSACTION_HISTORY_ADDRESS_COLUMN_MIN_WIDTH = '179px';

/** 列表表头：业务类型｜时间（详情 leading 同 Business Type / Transaction Time）。 */
export const WALLET_TRANSACTION_HISTORY_COLUMNS: PaymentEngineRecordColumnConfig[] = [
  {
    key: 'transactionTypeTxHash',
    labelKey: 'Wallet Transaction History List Type',
    secondaryLabelKey: 'Wallet Transaction History List Time UTC+08:00',
    minWidth: WALLET_TRANSACTION_HISTORY_TYPE_TIME_COLUMN_MIN_WIDTH,
    headerKind: 'combo',
    secondarySortable: true,
    flexGrow: true,
    displayOrder: 1,
  },
  {
    ...WALLET_PAYOUT_CALLBACK_SENDER_COLUMN,
    minWidth: WALLET_TRANSACTION_HISTORY_ADDRESS_COLUMN_MIN_WIDTH,
    displayOrder: 2,
    flexGrow: false,
  },
  {
    ...WALLET_PAYOUT_CALLBACK_RECEIVER_COLUMN,
    minWidth: WALLET_TRANSACTION_HISTORY_ADDRESS_COLUMN_MIN_WIDTH,
    displayOrder: 3,
    flexGrow: false,
  },
  {
    key: 'bulkState',
    labelKey: 'Status',
    minWidth: WALLET_PAYOUT_STATUS_COLUMN_MIN_WIDTH,
    align: 'center',
    flexGrow: false,
    displayOrder: 4,
  },
  {
    key: 'callbackAmountTime',
    labelKey: 'Amount',
    minWidth: WALLET_TRANSACTION_HISTORY_AMOUNT_COLUMN_MIN_WIDTH,
    flexGrow: true,
    sortable: true,
    align: 'end',
    comboAlignEnd: true,
    displayOrder: 5,
  },
];

/** 处理中 · 与历史同表，无状态列（列表语境即处理中）。 */
export const WALLET_TRANSACTION_PROCESSING_COLUMNS: PaymentEngineRecordColumnConfig[] =
  WALLET_TRANSACTION_HISTORY_COLUMNS.filter((column) => column.key !== 'bulkState').map(
    (column) =>
      column.key === 'callbackAmountTime' ? { ...column, displayOrder: 4 } : column,
  );

/** 钱包 · 交易记录 · 历史：筛选 + 刷新。 */
export const WALLET_TRANSACTION_HISTORY_PAGE_CONFIG: PaymentEngineRecordPageConfig = {
  showExport: false,
  toolbarPreset: 'filter-refresh',
  columns: WALLET_TRANSACTION_HISTORY_COLUMNS,
  rowCount: resolveWaasStandardRecordRowCount('History'),
};

/** 钱包 · 交易记录 · 处理中：筛选 + 刷新。 */
export const WALLET_TRANSACTION_PROCESSING_PAGE_CONFIG: PaymentEngineRecordPageConfig = {
  showExport: false,
  toolbarPreset: 'filter-refresh',
  columns: WALLET_TRANSACTION_PROCESSING_COLUMNS,
  rowCount: resolveWaasStandardRecordRowCount('Processing'),
};

export function resolveWalletTransactionHistoryRecordConfig(
  _menuItem: string,
): PaymentEngineRecordPageConfig {
  return WALLET_TRANSACTION_HISTORY_PAGE_CONFIG;
}

export function resolveWalletTransactionProcessingRecordConfig(
  _menuItem: string,
): PaymentEngineRecordPageConfig {
  return WALLET_TRANSACTION_PROCESSING_PAGE_CONFIG;
}