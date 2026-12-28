import type { PaymentEngineRecordRow } from '../../payment-engine/paymentEngineRecordConfigs';
import {
  buildWalletTransactionHistoryRecordRows,
  buildWalletTransactionProcessingRecordRows,
  isWalletTransactionHistoryMenuItem,
  isWalletTransactionProcessingMenuItem,
} from '../../wallet/walletTransactionHistoryRecordData';
import { buildWaasStandardRecordRows } from '../waasStandardRecordData';
import type { WaasSubAddressCurrencySelection } from '../waasSubAddressCurrencyPickerData';

/** EgFilter 选项 / 快照与列表同源（含钱包交易记录专用 mock）。 */
export function buildWaasDataListFilterMockRows(
  menuItem: string,
  count: number,
  subAddressCurrency?: WaasSubAddressCurrencySelection,
): PaymentEngineRecordRow[] {
  const safeRowCount = Math.max(0, count);
  if (isWalletTransactionHistoryMenuItem(menuItem)) {
    return buildWalletTransactionHistoryRecordRows(safeRowCount);
  }
  if (isWalletTransactionProcessingMenuItem(menuItem)) {
    return buildWalletTransactionProcessingRecordRows(safeRowCount);
  }
  return buildWaasStandardRecordRows(menuItem, safeRowCount, subAddressCurrency);
}