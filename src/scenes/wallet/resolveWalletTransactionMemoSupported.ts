import type { PaymentEngineRecordRow } from '@/scenes/payment-engine/paymentEngineRecordConfigs';
import { resolveStellarXrplLedgerFromSymbol } from '@/scenes/shared/stellarXrpl/stellarXrplCurrencyContext';

/** Stellar、XRPL、TON（The Open Network）链上交易展示 Memo 字段。 */
export function resolveWalletTransactionMemoSupported(row: PaymentEngineRecordRow): boolean {
  const symbol = (row.currencySymbol ?? row.orderSymbol ?? '').trim().toUpperCase();
  const networkLabel = row.currencyNetwork ?? row.networkLabel ?? '';
  if (resolveStellarXrplLedgerFromSymbol(symbol, networkLabel)) {
    return true;
  }
  const network = networkLabel.trim().toLowerCase();
  if (symbol === 'TON') return true;
  return network.includes('ton') || network.includes('open network');
}