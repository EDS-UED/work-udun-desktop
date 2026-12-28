import type { PaymentEngineRecordRow } from '@/scenes/payment-engine/paymentEngineRecordConfigs';
import type { StellarXrplAddressContext } from './stellarXrplTypes';
import {
  buildDefaultStellarXrplAddressContext,
  resolveStellarXrplLedgerFromSymbol,
} from './stellarXrplCurrencyContext';

export function resolveStellarXrplContextFromRecordRow(
  row: PaymentEngineRecordRow,
  currencySymbol: string,
  networkLabel?: string,
): StellarXrplAddressContext | undefined {
  const ledger = row.nonEvmLedger
    ?? resolveStellarXrplLedgerFromSymbol(currencySymbol, networkLabel);
  if (!ledger) return undefined;

  return buildDefaultStellarXrplAddressContext(currencySymbol, networkLabel ?? '', {
    ledger,
    activation: row.nonEvmActivationStatus ?? 'inactive',
    trustline:
      row.nonEvmTrustlineStatus === 'established'
        ? 'established'
        : row.nonEvmTrustlineStatus === 'missing'
          ? 'missing'
          : 'notApplicable',
  });
}