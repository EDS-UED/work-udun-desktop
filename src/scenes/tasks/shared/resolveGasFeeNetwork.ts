import type { GasFeeNetwork } from '@eds/desktop-components';
import { resolveStellarXrplLedgerFromSymbol } from '@/scenes/shared/stellarXrpl/stellarXrplCurrencyContext';
import type { MinerFeeProfile } from './minerFeeProfile';

/** 业务 MinerFeeProfile → EgGasFeePopover network（batch stub 无对应 network）。 */
export function resolveGasFeeNetworkFromProfile(
  profile: MinerFeeProfile,
): GasFeeNetwork | null {
  if (profile.kind === 'tron') {
    return 'tron';
  }
  if (profile.kind === 'evm') {
    return profile.symbol.trim().toUpperCase() === 'BTC' ? 'bitcoin' : 'ethereum';
  }
  if (profile.kind === 'ton-xrp') {
    const ledger = resolveStellarXrplLedgerFromSymbol(
      profile.symbol,
      profile.networkLabel,
    );
    if (ledger === 'stellar') return 'stellar';
    if (ledger === 'xrpl') return 'xrp-ledger';

    const symbol = profile.symbol.trim().toUpperCase();
    const network = profile.networkLabel.trim().toLowerCase();
    if (symbol === 'XLM' || network.includes('stellar')) return 'stellar';
    if (
      symbol === 'XRP'
      || network.includes('xrp')
      || network.includes('ripple')
    ) {
      return 'xrp-ledger';
    }
    return 'ton';
  }
  return null;
}

const GAS_FEE_NATIVE_SYMBOL_BY_NETWORK: Record<GasFeeNetwork, string> = {
  stellar: 'XLM',
  'xrp-ledger': 'XRP',
  tron: 'TRX',
  ton: 'TON',
  bitcoin: 'BTC',
  ethereum: 'ETH',
};

const TON_LIKE_FEE_TICKERS = new Set(['TON', 'SOL', 'SUI', 'XRP', 'MNT', 'DEEP']);

/**
 * EgGasFeePopover 展示币种：矿工费以链主币计价，勿用转账代币（如 USDT）。
 */
export function resolveGasFeeDisplaySymbol(
  profile: MinerFeeProfile,
  network: GasFeeNetwork | null,
): string | undefined {
  if (!network) return profile.symbol;
  if (network === 'ton') {
    const upper = profile.symbol.trim().toUpperCase();
    if (TON_LIKE_FEE_TICKERS.has(upper)) return upper;
    return 'TON';
  }
  return GAS_FEE_NATIVE_SYMBOL_BY_NETWORK[network];
}