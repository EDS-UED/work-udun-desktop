import type { PaymentEngineRecordPageConfig } from '@/scenes/payment-engine/paymentEngineRecordConfigs';
import { WAAS_STANDARD_RECORD_PAGE_CONFIG } from '@/scenes/waas-project/waasStandardRecordConfigs';

const subAddressConfig = WAAS_STANDARD_RECORD_PAGE_CONFIG['Sub-Address'];

/** 钱包 · 地址：仅筛选 + 新增；无刷新 / 导出。 */
export const WALLET_ADDRESS_RECORD_PAGE_CONFIG: PaymentEngineRecordPageConfig = {
  ...subAddressConfig,
  showExport: false,
  toolbarPreset: 'filter-add',
};

export function resolveWalletAddressRecordConfig(_menuItem: string): PaymentEngineRecordPageConfig {
  return WALLET_ADDRESS_RECORD_PAGE_CONFIG;
}