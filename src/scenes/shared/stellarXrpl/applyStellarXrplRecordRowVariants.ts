import type { PaymentEngineRecordRow } from '@/scenes/payment-engine/paymentEngineRecordConfigs';
import {
  resolveStellarXrplCurrencyKind,
  resolveStellarXrplLedgerFromSymbol,
} from './stellarXrplCurrencyContext';

/** 地址 / WaaS 子地址列表 · Stellar / XRPL 演示 Tag（与 PRD 验收行分布一致）。 */
export function applyStellarXrplRecordRowVariants(
  row: PaymentEngineRecordRow,
  rowIndex: number,
  symbol: string,
  networkLabel?: string,
): PaymentEngineRecordRow {
  const ledger = resolveStellarXrplLedgerFromSymbol(symbol, networkLabel);
  if (!ledger) return row;

  const kind = resolveStellarXrplCurrencyKind(symbol, ledger);

  if (kind === 'native') {
    return {
      ...row,
      nonEvmLedger: ledger,
      nonEvmActivationStatus: rowIndex === 0 ? 'inactive' : 'active',
    };
  }

  return {
    ...row,
    nonEvmLedger: ledger,
    nonEvmActivationStatus: rowIndex === 0 ? 'inactive' : 'active',
    nonEvmTrustlineStatus: rowIndex === 1 ? 'missing' : undefined,
  };
}