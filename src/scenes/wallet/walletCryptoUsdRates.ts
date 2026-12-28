import { shallowRef } from 'vue';
import { FILTER_CURRENCY_PRESETS } from '@eds/desktop-components/organisms/filter/filterCurrencyPresets';
import { formatUsdFiatFixed2Decimals } from '@/utils/formatGroupedDisplay';
import { parseFiatUsdToCents } from './walletAssetsMockData';
import { WALLET_ASSETS_LIST_ROWS } from './walletAssetsMockData';

const STABLECOIN_SYMBOLS = new Set(['USDT', 'USDC', 'BUSD', 'DAI', 'TUSD', 'USDP']);

/** CoinGecko `symbols` 查询用（与 FILTER 展示 symbol 对齐）。 */
const COINGECKO_SYMBOL_OVERRIDES: Record<string, string> = {
  BTC: 'btc',
  WBTC: 'btc',
  CBBTC: 'btc',
  ETH: 'eth',
  WETH: 'eth',
  USDT: 'usdt',
  USDC: 'usdc',
  XRP: 'xrp',
  XLM: 'xlm',
  TON: 'ton',
  TRX: 'trx',
  BNB: 'bnb',
  SOL: 'sol',
  AVAX: 'avax',
  MNT: 'mnt',
  AAVE: 'aave',
  ZEC: 'zec',
  DEEP: 'deep',
  ARB: 'arb',
  ATOM: 'atom',
  APT: 'apt',
  ALGO: 'algo',
  DOGE: 'doge',
  LTC: 'ltc',
  DOT: 'dot',
  LINK: 'link',
  UNI: 'uni',
  MATIC: 'matic',
  POL: 'matic',
  ADA: 'ada',
  NEAR: 'near',
  SUI: 'sui',
  FIL: 'fil',
  ICP: 'icp',
  BTT: 'btt',
  CAKE: 'cake',
  AXS: 'axs',
  AUDIO: 'audio',
  BAT: 'bat',
  '1INCH': '1inch',
  AR: 'ar',
};

function normalizeSymbol(symbol: string | null | undefined): string {
  return symbol?.trim().toUpperCase() ?? '';
}

function parseCryptoQuantityFromAmountText(amountText: string): number | null {
  const match = amountText.trim().match(/^([\d,]+(?:\.\d+)?)\s+/);
  if (!match?.[1]) return null;
  const parsed = Number(match[1].replace(/,/g, ''));
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

function fiatDisplayToUsdNumber(display: string): number | null {
  const cents = parseFiatUsdToCents(display);
  if (cents <= 0n) return null;
  return Number(cents) / 100;
}

function buildUsdRateFromAssetRow(
  amountText: string,
  fiatApprox: string,
): number | null {
  const qty = parseCryptoQuantityFromAmountText(amountText);
  const usd = fiatDisplayToUsdNumber(fiatApprox);
  if (qty == null || usd == null) return null;
  return usd / qty;
}

function buildStaticWalletCryptoUsdRates(): Record<string, number> {
  const rates: Record<string, number> = {};

  for (const symbol of STABLECOIN_SYMBOLS) {
    rates[symbol] = 1;
  }

  for (const row of WALLET_ASSETS_LIST_ROWS) {
    const rate = buildUsdRateFromAssetRow(row.amountText, row.fiatApprox);
    if (rate != null) {
      rates[normalizeSymbol(row.symbol)] = rate;
    }
  }

  /** 资产页余额为 0、无法反推时：演示用市价锚点（市场拉取失败时回退）。 */
  /** 演示锚点 · 对齐公开市价量级（CoinGecko / 行情站，失败时回退）。 */
  const marketAnchorUsd: Record<string, number> = {
    TON: 5.2,
    XLM: 0.21,
    XRP: 1.87,
    ZEC: 45,
    AAVE: 285,
    ARB: 0.85,
    ATOM: 7.5,
    APT: 9.2,
    ALGO: 0.28,
    AVAX: 38,
    SOL: 195,
    BNB: 620,
    TRX: 0.22,
    DOGE: 0.38,
    ADA: 0.95,
    LINK: 18,
    UNI: 11,
    DOT: 7.8,
    NEAR: 5.5,
    SUI: 3.6,
    FIL: 5.8,
    ICP: 10.5,
    BTT: 0.000001,
    CAKE: 2.6,
    AXS: 6.5,
    AUDIO: 0.12,
    BAT: 0.22,
    '1INCH': 0.42,
    AR: 18,
    BITCOIN: rates.BTC ?? 110_000,
    CBXRP: 1.87,
  };

  for (const [symbol, usd] of Object.entries(marketAnchorUsd)) {
    const key = normalizeSymbol(symbol);
    if (rates[key] == null) rates[key] = usd;
  }

  for (const preset of FILTER_CURRENCY_PRESETS) {
    const key = normalizeSymbol(preset.label);
    if (STABLECOIN_SYMBOLS.has(key)) {
      rates[key] = 1;
      continue;
    }
    if (rates[key] == null) {
      rates[key] = 1;
    }
  }

  return rates;
}

export const WALLET_CRYPTO_USD_STATIC_RATES: Record<string, number> =
  buildStaticWalletCryptoUsdRates();

/** 运行时覆盖（CoinGecko 等）；缺省走静态表。 */
// @state runtime — 行情缓存
export const walletCryptoUsdLiveRates = shallowRef<Record<string, number>>({});

let marketRefreshInFlight: Promise<void> | null = null;

export function resolveWalletCryptoUsdRate(symbol: string | null | undefined): number | null {
  const key = normalizeSymbol(symbol);
  if (!key) return null;

  const live = walletCryptoUsdLiveRates.value[key];
  if (live != null && Number.isFinite(live) && live > 0) return live;

  const stable = WALLET_CRYPTO_USD_STATIC_RATES[key];
  if (stable != null && Number.isFinite(stable) && stable > 0) return stable;

  return null;
}

export function convertCryptoAmountToUsdAmount(
  amountRaw: string,
  symbol: string | null | undefined,
): string | null {
  const rate = resolveWalletCryptoUsdRate(symbol);
  if (rate == null) return null;

  const trimmed = amountRaw.trim().replace(/,/g, '');
  let numeric = 0;
  if (trimmed) {
    numeric = Number(trimmed);
    if (!Number.isFinite(numeric) || numeric < 0) return null;
  }

  const usd = numeric * rate;
  return formatUsdFiatFixed2Decimals(String(usd)).replace(/^\$/, '');
}

export function convertUsdAmountToCryptoAmount(
  fiatUsdRaw: string,
  symbol: string | null | undefined,
): string | null {
  const rate = resolveWalletCryptoUsdRate(symbol);
  if (rate == null || rate <= 0) return null;

  const trimmed = fiatUsdRaw.trim().replace(/,/g, '');
  if (!trimmed) return '0';

  const fiat = Number(trimmed);
  if (!Number.isFinite(fiat) || fiat < 0) return null;

  return String(fiat / rate);
}

function collectWalletFilterSymbols(): string[] {
  const symbols = new Set<string>();
  for (const preset of FILTER_CURRENCY_PRESETS) {
    const key = normalizeSymbol(preset.label);
    if (key) symbols.add(key);
  }
  return [...symbols];
}

function coingeckoSymbolForQuery(symbol: string): string {
  const key = normalizeSymbol(symbol);
  return COINGECKO_SYMBOL_OVERRIDES[key] ?? key.toLowerCase();
}

type CoingeckoSimplePriceResponse = Record<string, { usd?: number }>;

/** 公开行情：1 USD = 1 单位代币价格（按 symbol 批量，失败则保留静态）。 */
export async function refreshWalletCryptoUsdRatesFromMarket(
  symbols: readonly string[] = collectWalletFilterSymbols(),
): Promise<void> {
  if (marketRefreshInFlight) {
    await marketRefreshInFlight;
    return;
  }

  marketRefreshInFlight = (async () => {
    const querySymbols = symbols
      .map((symbol) => coingeckoSymbolForQuery(symbol))
      .filter(Boolean);

    if (querySymbols.length === 0) return;

    const chunkSize = 50;
    const merged: Record<string, number> = { ...walletCryptoUsdLiveRates.value };

    for (let offset = 0; offset < querySymbols.length; offset += chunkSize) {
      const chunk = querySymbols.slice(offset, offset + chunkSize);
      const url =
        `https://api.coingecko.com/api/v3/simple/price?vs_currencies=usd&symbols=${encodeURIComponent(chunk.join(','))}`;

      try {
        const response = await fetch(url);
        if (!response.ok) continue;
        const payload = (await response.json()) as CoingeckoSimplePriceResponse;
        for (const [responseKey, value] of Object.entries(payload)) {
          const usd = value?.usd;
          if (usd == null || !Number.isFinite(usd) || usd <= 0) continue;
          merged[normalizeSymbol(responseKey)] = usd;
        }
      } catch {
        // 静态回退
      }
    }

    walletCryptoUsdLiveRates.value = merged;
  })();

  try {
    await marketRefreshInFlight;
  } finally {
    marketRefreshInFlight = null;
  }
}