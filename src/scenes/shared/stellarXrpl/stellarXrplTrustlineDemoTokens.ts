import type { CryptoName } from '@eds/desktop-components';
import type { StellarXrplLedger, StellarXrplTrustlineTokenOption } from './stellarXrplTypes';

/** 建立资产信任 Skid · 待选代币固定 8 条（演示；不含主网币 XLM / XRP）。 */
export const STELLAR_XRPL_TRUSTLINE_DEMO_TOKEN_COUNT = 8;

type TrustlineDemoTokenDef = {
  symbol: string;
  cryptoName: CryptoName;
};

const STELLAR_TRUSTLINE_DEMO_TOKENS: readonly TrustlineDemoTokenDef[] = [
  { symbol: 'USDT', cryptoName: 'eds-usdt-tether usd' },
  { symbol: 'USDC', cryptoName: 'eds-usdc-usdcoin' },
  { symbol: 'AAVE', cryptoName: 'eds-aave-aave' },
  { symbol: 'DEEP', cryptoName: 'eds-deep-deepbook protocol' },
  { symbol: 'MNT', cryptoName: 'eds-mnt-mantle' },
  { symbol: '1INCH', cryptoName: 'eds-1inch-1inch network' },
  { symbol: 'ZEC', cryptoName: 'eds-zec-zcash' },
  { symbol: 'TON', cryptoName: 'eds-ton-toncoin' },
] as const;

const XRPL_TRUSTLINE_DEMO_TOKENS: readonly TrustlineDemoTokenDef[] = [
  { symbol: 'USDT', cryptoName: 'eds-usdt-tether usd' },
  { symbol: 'USDC', cryptoName: 'eds-usdc-usdcoin' },
  { symbol: 'AAVE', cryptoName: 'eds-aave-aave' },
  { symbol: 'DEEP', cryptoName: 'eds-deep-deepbook protocol' },
  { symbol: 'MNT', cryptoName: 'eds-mnt-mantle' },
  { symbol: '1INCH', cryptoName: 'eds-1inch-1inch network' },
  { symbol: 'ZEC', cryptoName: 'eds-zec-zcash' },
  { symbol: 'GBG', cryptoName: 'eds-bgb-bitget token' },
] as const;

const TOKENS_BY_LEDGER: Record<StellarXrplLedger, readonly TrustlineDemoTokenDef[]> = {
  stellar: STELLAR_TRUSTLINE_DEMO_TOKENS,
  xrpl: XRPL_TRUSTLINE_DEMO_TOKENS,
};

/** 建立资产信任 · 待选代币（固定 8 币种；该链已添加、未建信任）。 */
export function buildStellarXrplPendingTrustlineTokens(
  ledger: StellarXrplLedger,
): StellarXrplTrustlineTokenOption[] {
  return TOKENS_BY_LEDGER[ledger].map((token) => ({
    symbol: token.symbol,
    cryptoName: token.cryptoName,
    trustline: 'missing' as const,
  }));
}