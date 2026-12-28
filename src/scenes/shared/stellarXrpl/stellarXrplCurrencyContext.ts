import type {
  StellarXrplAddressContext,
  StellarXrplCurrencyKind,
  StellarXrplLedger,
} from './stellarXrplTypes';

const STELLAR_NATIVE_SYMBOLS = new Set(['XLM']);
const XRPL_NATIVE_SYMBOLS = new Set(['XRP']);

export function resolveStellarXrplLedgerFromSymbol(
  symbol: string,
  networkLabel?: string,
): StellarXrplLedger | undefined {
  const upper = symbol.trim().toUpperCase();
  const network = (networkLabel ?? '').trim().toLowerCase();
  if (STELLAR_NATIVE_SYMBOLS.has(upper) || network.includes('stellar')) {
    return 'stellar';
  }
  if (XRPL_NATIVE_SYMBOLS.has(upper) || network.includes('xrp')) {
    return 'xrpl';
  }
  if (network.includes('stellar')) return 'stellar';
  if (network.includes('ripple') || network === 'xrp ledger') return 'xrpl';
  return undefined;
}

export function resolveStellarXrplCurrencyKind(
  symbol: string,
  ledger: StellarXrplLedger,
): StellarXrplCurrencyKind {
  const upper = symbol.trim().toUpperCase();
  if (ledger === 'stellar' && STELLAR_NATIVE_SYMBOLS.has(upper)) return 'native';
  if (ledger === 'xrpl' && XRPL_NATIVE_SYMBOLS.has(upper)) return 'native';
  return 'token';
}

export function isStellarXrplCurrencySymbol(
  symbol: string,
  networkLabel?: string,
): boolean {
  return resolveStellarXrplLedgerFromSymbol(symbol, networkLabel) !== undefined;
}

/** 资产信任仅代币适用（Stellar XLM / XRPL XRP 主网币无 trustline）。 */
export function isStellarXrplTokenCurrency(symbol: string, networkLabel?: string): boolean {
  const ledger = resolveStellarXrplLedgerFromSymbol(symbol, networkLabel);
  if (!ledger) return false;
  return resolveStellarXrplCurrencyKind(symbol, ledger) === 'token';
}

export function shouldShowStellarXrplTrustlineMissingTag(
  trustlineStatus: 'missing' | 'established' | undefined,
  symbol: string,
  networkLabel?: string,
): boolean {
  return trustlineStatus === 'missing' && isStellarXrplTokenCurrency(symbol, networkLabel);
}

export function buildDefaultStellarXrplAddressContext(
  symbol: string,
  networkLabel: string,
  overrides?: Partial<StellarXrplAddressContext>,
): StellarXrplAddressContext | undefined {
  const ledger = resolveStellarXrplLedgerFromSymbol(symbol, networkLabel);
  if (!ledger) return undefined;
  const kind = resolveStellarXrplCurrencyKind(symbol, ledger);
  return {
    ledger,
    kind,
    symbol: symbol.trim().toUpperCase(),
    networkLabel: networkLabel.trim() || (ledger === 'stellar' ? 'Stellar' : 'XRP Ledger'),
    activation: 'inactive',
    trustline: kind === 'native' ? 'notApplicable' : 'missing',
    ...overrides,
  };
}

export function stellarXrplActivationReserveAmount(ledger: StellarXrplLedger): string {
  return ledger === 'stellar' ? '1' : '1';
}

export function stellarXrplActivationReserveUnit(ledger: StellarXrplLedger): string {
  return ledger === 'stellar' ? 'XLM' : 'XRP';
}