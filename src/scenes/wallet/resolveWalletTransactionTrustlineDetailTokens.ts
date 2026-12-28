import type { PaymentEngineRecordRow } from '@/scenes/payment-engine/paymentEngineRecordConfigs';
import { resolveStellarXrplLedgerFromSymbol } from '@/scenes/shared/stellarXrpl/stellarXrplCurrencyContext';
import { buildStellarXrplPendingTrustlineTokens } from '@/scenes/shared/stellarXrpl/stellarXrplTrustlineDemoTokens';
import type { StellarXrplTrustlineTokenOption } from '@/scenes/shared/stellarXrpl/stellarXrplTypes';
import { resolveCryptoNameFromSymbol } from '@/scenes/tasks/list-field/listFieldCryptoResolve';

function mapSymbolsToTrustlineTokenOptions(
  symbols: readonly string[],
  ledger: 'stellar' | 'xrpl',
): StellarXrplTrustlineTokenOption[] {
  const catalog = buildStellarXrplPendingTrustlineTokens(ledger);
  return symbols.map((symbol) => {
    const normalized = symbol.trim();
    const fromCatalog = catalog.find((entry) => entry.symbol === normalized);
    if (fromCatalog) {
      return { ...fromCatalog, trustline: 'established' as const };
    }
  return {
      symbol: normalized,
      cryptoName: resolveCryptoNameFromSymbol(normalized) ?? normalized,
      trustline: 'established' as const,
    };
  });
}

/** 详情「建立信任币种」：只看行上代币列表，与 `transactionTypeKey`（发送/接收）无关。 */
export function resolveWalletTransactionTrustlineDetailTokens(
  row: PaymentEngineRecordRow,
): StellarXrplTrustlineTokenOption[] | undefined {
  const symbols = (row.walletTrustlineTokenSymbols ?? [])
    .map((symbol) => symbol.trim())
    .filter(Boolean);
  if (!symbols.length) return undefined;

  const currencySymbol = row.currencySymbol ?? row.orderSymbol ?? '';
  const networkLabel = row.currencyNetwork ?? row.networkLabel ?? '';
  const ledger = resolveStellarXrplLedgerFromSymbol(currencySymbol, networkLabel);
  if (!ledger) return undefined;

  const tokens = mapSymbolsToTrustlineTokenOptions(symbols, ledger);
  return tokens.length ? tokens : undefined;
}