import type { CryptoName } from '@eds/desktop-components';
import {
  formatGroupedNumber,
  formatGroupedTrimmedAmount,
} from '@/utils/formatGroupedDisplay';

export type WalletAssetNetworkBreakdown = {
  networkLabel: string;
  amountText: string;
  fiatApprox: string;
  networkCryptoName?: CryptoName;
  frozenFiatUsd?: string;
  processingFiatUsd?: string;
  collectibleFiatUsd?: string;
  /** 未指定时：有可归集估值则可点归集。 */
  collectEnabled?: boolean;
};

export type WalletAssetAvailabilityDisplay = {
  available: string;
  processing: string;
  collectible: string;
};

export type WalletAssetListRow = {
  id: string;
  displayName: string;
  symbol: string;
  cryptoName: CryptoName;
  multichain: boolean;
  amountText: string;
  fiatApprox: string;
  /** 冻结资产估值（美元）；可用 = `fiatApprox` − 冻结。 */
  frozenFiatUsd?: string;
  /** 处理中资产估值（美元），默认 0。 */
  processingFiatUsd?: string;
  /** 可归集资产估值（美元），默认 0。 */
  collectibleFiatUsd?: string;
  /** multichain 行：展开后展示子网络余额。 */
  networks?: WalletAssetNetworkBreakdown[];
  /** 单链操作行：发送 + 归集。 */
  showSendCollect?: boolean;
  collectEnabled?: boolean;
};

export function parseFiatUsdToCents(display: string): bigint {
  const normalized = display.trim().replace(/^\$/, '').replace(/,/g, '').trim();
  if (!normalized) return 0n;
  const [wholePart = '0', fractionPart = ''] = normalized.split('.');
  const whole = BigInt(wholePart || '0');
  const fracPadded = `${fractionPart}00`.slice(0, 2);
  const cents = BigInt(fracPadded || '0');
  return whole * 100n + cents;
}

/** 列表法币：`$ ` + 千分位 + 固定 2 位小数。 */
export function formatFiatUsdDisplayFromCents(cents: bigint): string {
  const dollars = cents / 100n;
  const frac = cents % 100n;
  const groupedWhole = formatGroupedNumber(String(dollars));
  const fracText = frac.toString().padStart(2, '0');
  return `$ ${groupedWhole}.${fracText}`;
}

/** 将 mock / API 折合约 `$` 串规范为展示形态（余额行 `≈ $`）。 */
export function formatFiatUsdDisplayFromApprox(display: string): string {
  return formatFiatUsdDisplayFromCents(parseFiatUsdToCents(display));
}

const WALLET_CRYPTO_AMOUNT_SCALE = 12;
/** 状态条币量展示精度（四舍五入后去尾 0）。 */
const WALLET_CRYPTO_DISPLAY_DECIMALS = 6;

function parseDecimalToScaledUnits(raw: string): bigint {
  const normalized = raw.trim().replace(/,/g, '');
  if (!normalized) return 0n;
  const [wholePart = '0', fractionPart = ''] = normalized.split('.');
  const whole = BigInt(wholePart || '0');
  const fracPadded = `${fractionPart}${'0'.repeat(WALLET_CRYPTO_AMOUNT_SCALE)}`.slice(
    0,
    WALLET_CRYPTO_AMOUNT_SCALE,
  );
  const frac = BigInt(fracPadded || '0');
  const base = 10n ** BigInt(WALLET_CRYPTO_AMOUNT_SCALE);
  return whole * base + frac;
}

function roundScaledUnitsToDisplayPrecision(units: bigint): bigint {
  if (units === 0n) return 0n;
  const trimScale = WALLET_CRYPTO_AMOUNT_SCALE - WALLET_CRYPTO_DISPLAY_DECIMALS;
  if (trimScale <= 0) return units;
  const step = 10n ** BigInt(trimScale);
  return ((units + step / 2n) / step) * step;
}

function formatScaledUnitsToDecimal(
  units: bigint,
  maxFractionDigits = WALLET_CRYPTO_AMOUNT_SCALE,
): string {
  if (units === 0n) return '0';
  const base = 10n ** BigInt(WALLET_CRYPTO_AMOUNT_SCALE);
  const whole = units / base;
  const frac = units % base;
  if (frac === 0n) return String(whole);
  const cap = Math.min(maxFractionDigits, WALLET_CRYPTO_AMOUNT_SCALE);
  let fracText = frac.toString().padStart(WALLET_CRYPTO_AMOUNT_SCALE, '0').slice(0, cap);
  fracText = fracText.replace(/0+$/, '');
  return fracText ? `${whole}.${fracText}` : String(whole);
}

export function isWalletAssetAmountZero(amountText: string): boolean {
  const parsed = parseWalletCryptoAmountText(amountText);
  if (!parsed) return false;
  return parseDecimalToScaledUnits(parsed.amount) === 0n;
}

export function walletAssetNetworkCollectibleCents(
  network: Pick<
    WalletAssetNetworkBreakdown,
    'amountText' | 'fiatApprox' | 'frozenFiatUsd' | 'processingFiatUsd' | 'collectibleFiatUsd'
  >,
): bigint {
  return network.collectibleFiatUsd
    ? parseFiatUsdToCents(network.collectibleFiatUsd)
    : 0n;
}

export function resolveWalletAssetNetworkCollectEnabled(
  network: WalletAssetNetworkBreakdown,
): boolean {
  if (network.collectEnabled === false) return false;
  if (network.collectEnabled === true) return true;
  return walletAssetNetworkCollectibleCents(network) > 0n;
}

export function parseWalletCryptoAmountText(
  amountText: string,
): { amount: string; symbol: string } | null {
  const match = /^([\d,]+(?:\.\d+)?)\s+(\S.+)$/.exec(amountText.trim());
  if (!match) return null;
  return {
    amount: match[1]!.replace(/,/g, ''),
    symbol: match[2]!.trim(),
  };
}

/** 按该行总估值比例换算为币量数字（无单位；币种见余额行 `amountText`）。 */
export function walletFiatCentsToCryptoAmount(
  amountText: string,
  fiatPortionCents: bigint,
  totalFiatCents: bigint,
): string {
  const parsed = parseWalletCryptoAmountText(amountText);
  if (!parsed) return amountText.trim().split(/\s+/)[0] ?? amountText;
  if (totalFiatCents === 0n || fiatPortionCents === 0n) {
    return formatGroupedTrimmedAmount('0');
  }
  const totalCryptoUnits = parseDecimalToScaledUnits(parsed.amount);
  const portionUnits = (totalCryptoUnits * fiatPortionCents) / totalFiatCents;
  const rounded = roundScaledUnitsToDisplayPrecision(portionUnits);
  const decimal = formatScaledUnitsToDecimal(rounded, WALLET_CRYPTO_DISPLAY_DECIMALS);
  return formatGroupedTrimmedAmount(decimal);
}

/** 可用折合分 = `fiatApprox` − 冻结 − 处理中 − 可归集（不小于 0）。 */
export function resolveWalletAssetAvailableCents(
  row: Pick<
    WalletAssetListRow,
    'fiatApprox' | 'frozenFiatUsd' | 'processingFiatUsd' | 'collectibleFiatUsd'
  >,
): bigint {
  const totalCents = parseFiatUsdToCents(row.fiatApprox);
  const frozenCents = row.frozenFiatUsd ? parseFiatUsdToCents(row.frozenFiatUsd) : 0n;
  const processingCents = row.processingFiatUsd
    ? parseFiatUsdToCents(row.processingFiatUsd)
    : 0n;
  const collectibleCents = row.collectibleFiatUsd
    ? parseFiatUsdToCents(row.collectibleFiatUsd)
    : 0n;
  const deductions = frozenCents + processingCents + collectibleCents;
  return totalCents > deductions ? totalCents - deductions : 0n;
}

/**
 * 可用 / 处理中 / 可归集：仅数字（由估值份额换算）；币种符号只见余额行。
 * 三者法币份额之和等于该行 `fiatApprox`。
 */
export function resolveWalletAssetAvailabilityDisplay(
  row: Pick<
    WalletAssetListRow,
    | 'amountText'
    | 'fiatApprox'
    | 'frozenFiatUsd'
    | 'processingFiatUsd'
    | 'collectibleFiatUsd'
  >,
): WalletAssetAvailabilityDisplay {
  const totalFiatCents = parseFiatUsdToCents(row.fiatApprox);
  const processingCents = row.processingFiatUsd
    ? parseFiatUsdToCents(row.processingFiatUsd)
    : 0n;
  const collectibleCents = row.collectibleFiatUsd
    ? parseFiatUsdToCents(row.collectibleFiatUsd)
    : 0n;
  const availableCents = resolveWalletAssetAvailableCents(row);

  return {
    available: walletFiatCentsToCryptoAmount(row.amountText, availableCents, totalFiatCents),
    processing: walletFiatCentsToCryptoAmount(row.amountText, processingCents, totalFiatCents),
    collectible: walletFiatCentsToCryptoAmount(row.amountText, collectibleCents, totalFiatCents),
  };
}

/** 顶部钱包资产 = 各行余额行「≈ $」（`fiatApprox`）之和，与列表折合并集一致。 */
export function formatWalletAssetsTotalFiatDisplay(
  rows: readonly Pick<WalletAssetListRow, 'fiatApprox'>[],
): string {
  const totalCents = rows.reduce(
    (sum, row) => sum + parseFiatUsdToCents(row.fiatApprox),
    0n,
  );
  return formatFiatUsdDisplayFromCents(totalCents);
}

export const WALLET_ASSETS_LIST_ROWS: readonly WalletAssetListRow[] = [
  {
    id: 'btc',
    displayName: 'Bitcoin',
    symbol: 'BTC',
    cryptoName: 'eds-btc-bitcoin',
    multichain: true,
    amountText: '0.278 BTC',
    fiatApprox: '$30,638.35',
    frozenFiatUsd: '$100',
    networks: [
      {
        networkLabel: 'Bitcoin',
        amountText: '0.178 BTC',
        fiatApprox: '$19,628.35',
        networkCryptoName: 'eds-btc-bitcoin',
        collectibleFiatUsd: '$50',
        collectEnabled: true,
      },
      {
        networkLabel: 'BNB Smart Chain',
        amountText: '0.1 BTC',
        fiatApprox: '$11,010.00',
        networkCryptoName: 'eds-bnb-binance coin',
        collectEnabled: false,
      },
    ],
  },
  {
    id: 'eth',
    displayName: 'Ethereum',
    symbol: 'ETH',
    cryptoName: 'eds-eth-ethereum',
    multichain: true,
    amountText: '109.1 ETH',
    fiatApprox: '$328,508.84',
    networks: [
      {
        networkLabel: 'Ethereum Mainnet',
        amountText: '100 ETH',
        fiatApprox: '$301,200.00',
        networkCryptoName: 'Ethereum Mainnet',
        collectibleFiatUsd: '$3',
        collectEnabled: true,
      },
      {
        networkLabel: 'Mantle',
        amountText: '0 ETH',
        fiatApprox: '$0.00',
        networkCryptoName: 'eds-mnt-mantle',
        collectEnabled: false,
      },
      {
        networkLabel: 'Arbitrum One',
        amountText: '9.1 ETH',
        fiatApprox: '$27,308.84',
        networkCryptoName: 'Arbitrum One',
        collectibleFiatUsd: '$1,200',
        collectEnabled: true,
      },
      {
        networkLabel: 'Avalanche C',
        amountText: '0 ETH',
        fiatApprox: '$0.00',
        networkCryptoName: 'eds-avax-avalanche',
        collectEnabled: false,
      },
      {
        networkLabel: 'BNB Smart Chain',
        amountText: '0 ETH',
        fiatApprox: '$0.00',
        networkCryptoName: 'eds-bnb-binance coin',
        collectEnabled: false,
      },
    ],
  },
  {
    id: 'usdt',
    displayName: 'Tether USD',
    symbol: 'USDT',
    cryptoName: 'eds-usdt-tether usd',
    multichain: true,
    amountText: '328,508.84 USDT',
    fiatApprox: '$328,508.84',
    networks: [
      {
        networkLabel: 'Bitcoin',
        amountText: '5,000 USDT',
        fiatApprox: '$5,000.00',
        networkCryptoName: 'eds-btc-bitcoin',
        collectEnabled: false,
      },
      {
        networkLabel: 'Ethereum Mainnet',
        amountText: '120,000 USDT',
        fiatApprox: '$120,000.00',
        networkCryptoName: 'Ethereum Mainnet',
        collectibleFiatUsd: '$3',
        collectEnabled: true,
      },
      {
        networkLabel: 'Tron',
        amountText: '85,000 USDT',
        fiatApprox: '$85,000.00',
        networkCryptoName: 'eds-trx-tron',
        collectibleFiatUsd: '$240',
        collectEnabled: true,
      },
      {
        networkLabel: 'Solana',
        amountText: '12,000 USDT',
        fiatApprox: '$12,000.00',
        networkCryptoName: 'eds-sol-solana',
        collectEnabled: false,
      },
      {
        networkLabel: 'Avalanche C',
        amountText: '8,000 USDT',
        fiatApprox: '$8,000.00',
        networkCryptoName: 'eds-avax-avalanche',
        collectEnabled: false,
      },
      {
        networkLabel: 'Stellar',
        amountText: '6,000 USDT',
        fiatApprox: '$6,000.00',
        networkCryptoName: 'Stellar',
        collectEnabled: false,
      },
      {
        networkLabel: 'XRP Ledger',
        amountText: '4,000 USDT',
        fiatApprox: '$4,000.00',
        networkCryptoName: 'XRP Ledger',
        collectEnabled: false,
      },
      {
        networkLabel: 'Linea Mainnet',
        amountText: '3,500 USDT',
        fiatApprox: '$3,500.00',
        networkCryptoName: 'Linea Mainnet',
        collectEnabled: false,
      },
      {
        networkLabel: 'Sei',
        amountText: '2,500 USDT',
        fiatApprox: '$2,500.00',
        networkCryptoName: 'Sei',
        collectEnabled: false,
      },
      {
        networkLabel: 'The Open Network',
        amountText: '15,000 USDT',
        fiatApprox: '$15,000.00',
        networkCryptoName: 'The Open Network',
        collectEnabled: false,
      },
      {
        networkLabel: 'Base',
        amountText: '18,000 USDT',
        fiatApprox: '$18,000.00',
        networkCryptoName: 'Base',
        collectEnabled: false,
      },
      {
        networkLabel: 'BNB Smart Chain',
        amountText: '25,000 USDT',
        fiatApprox: '$25,000.00',
        networkCryptoName: 'eds-bnb-binance coin',
        collectibleFiatUsd: '$88',
        collectEnabled: true,
      },
      {
        networkLabel: 'Unichain',
        amountText: '1,500 USDT',
        fiatApprox: '$1,500.00',
        networkCryptoName: 'Unichain',
        collectEnabled: false,
      },
      {
        networkLabel: 'Arbitrum One',
        amountText: '23,008.84 USDT',
        fiatApprox: '$23,008.84',
        networkCryptoName: 'Arbitrum One',
        collectibleFiatUsd: '$1,200',
        collectEnabled: true,
      },
    ],
  },
  {
    id: 'ton',
    displayName: 'Toncoin',
    symbol: 'TON',
    cryptoName: 'eds-ton-toncoin',
    multichain: false,
    amountText: '0 TON',
    fiatApprox: '$0.00',
    showSendCollect: true,
    collectEnabled: true,
  },
  {
    id: 'mnt',
    displayName: 'Mantle',
    symbol: 'MNT',
    cryptoName: 'eds-mnt-mantle',
    multichain: true,
    amountText: '150,000 MNT',
    fiatApprox: '$150,029.25',
    networks: [
      {
        networkLabel: 'Mantle',
        amountText: '150,000 MNT',
        fiatApprox: '$150,029.25',
        networkCryptoName: 'Mantel Network',
        collectEnabled: false,
      },
    ],
  },
  {
    id: 'xlm',
    displayName: 'Stellar Lumens',
    symbol: 'XLM',
    cryptoName: 'eds-xlm-stellar',
    multichain: false,
    amountText: '0 XLM',
    fiatApprox: '$0.00',
    showSendCollect: true,
    collectEnabled: false,
  },
  {
    id: 'deep',
    displayName: 'DeepBook',
    symbol: 'DEEP',
    cryptoName: 'eds-deep-deepbook protocol',
    multichain: false,
    amountText: '52,268.306 DEEP',
    fiatApprox: '$18,896.88',
    processingFiatUsd: '$1,500',
    showSendCollect: true,
    collectEnabled: false,
  },
  {
    id: 'trx',
    displayName: 'Tron',
    symbol: 'TRX',
    cryptoName: 'eds-trx-tron',
    multichain: false,
    amountText: '0 TRX',
    fiatApprox: '$0.00',
    showSendCollect: true,
    collectEnabled: false,
  },
];

export const WALLET_ASSETS_TOTAL_FIAT_DISPLAY = formatWalletAssetsTotalFiatDisplay(
  WALLET_ASSETS_LIST_ROWS,
);