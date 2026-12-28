import {
  FILTER_CURRENCY_NETWORK_OPTIONS,
  type FilterCurrencyPreset,
} from '@eds/desktop-components/organisms/filter/filterCurrencyPresets';
import { getProcessedCrypto, type CryptoName } from '@eds/desktop-components';
import { mapRowNetworkLabelToFilterKey } from '@/scenes/shared/mapRowNetworkLabelToFilterKey';
import type { WalletReceiveNetworkOption } from './walletReceiveMockData';

/** 多链网络与 EDS `FILTER_CURRENCY_NETWORK_OPTIONS` 同源（设计系统已补 Stellar / Base 链图等）。 */
export const WALLET_RECEIVE_MULTICHAIN_NETWORKS = FILTER_CURRENCY_NETWORK_OPTIONS;

/**
 * L1 原链资产：主网 = 同名链（key 对齐 FILTER / WaaS）。
 * 来源：FILTER_CURRENCY_NETWORK_OPTIONS + 公链常识；勿把 ERC-20 治理币误标为 ETH 主网外的 L1。
 */
const L1_SYMBOL_TO_FILTER_NETWORK_KEY: Record<string, string> = {
  BTC: 'btc-omni',
  WBTC: 'btc-omni',
  ETH: 'eth-erc20',
  WETH: 'eth-erc20',
  TRX: 'tron-trc20',
  TRON: 'tron-trc20',
  SOL: 'sol',
  AVAX: 'avax-c',
  TON: 'ton',
  XLM: 'stellar',
  SEI: 'sei',
  BNB: 'bsc',
};

/** Filter catalog 未收录、但接收演示需要的原生主网（cryptoName 须在 EDS 已注册）。 */
const NATIVE_NETWORK_BY_SYMBOL: Record<
  string,
  { id: string; label: string; cryptoName: CryptoName }
> = {
  ZEC: { id: 'zcash', label: 'Zcash', cryptoName: 'Zcash' },
  ADA: { id: 'cardano', label: 'Cardano', cryptoName: 'Cardano' },
  ATOM: { id: 'cosmos', label: 'Cosmos Hub', cryptoName: 'Cosmos Hub' },
  APT: { id: 'aptos', label: 'Aptos', cryptoName: 'eds-apt-aptos' },
  ALGO: { id: 'algorand', label: 'Algorand', cryptoName: 'eds-algo-algorand' },
  NEAR: { id: 'near', label: 'Near', cryptoName: 'eds-near-near protocol' },
  DOT: { id: 'polkadot', label: 'Polkadot', cryptoName: 'eds-dot-polkadot' },
  FIL: { id: 'filecoin', label: 'Filecoin', cryptoName: 'eds-fil-filecoin' },
  LTC: { id: 'litecoin', label: 'Litecoin', cryptoName: 'eds-ltc-litecoin' },
  DOGE: { id: 'doge', label: 'Dogecoin', cryptoName: 'eds-doge-dogecoin' },
  BCH: { id: 'bch', label: 'Bitcoin Cash', cryptoName: 'eds-bch-bitcoin cash' },
  XMR: { id: 'xmr', label: 'Monero', cryptoName: 'eds-xmr-monero' },
  SUI: { id: 'sui', label: 'Sui', cryptoName: 'Sui' },
  DEEP: { id: 'sui', label: 'Sui', cryptoName: 'Sui' },
  MNT: { id: 'mantle', label: 'Mantle', cryptoName: 'eds-mnt-mantle' },
  ICP: { id: 'icp', label: 'Internet Computer', cryptoName: 'eds-icp-internet computer' },
  HBAR: { id: 'hedera', label: 'Hedera', cryptoName: 'eds-hbar-hedera' },
  VET: { id: 'vechain', label: 'VeChain', cryptoName: 'eds-vet-vechain' },
  ETC: { id: 'etc', label: 'Ethereum Classic', cryptoName: 'eds-etc-ethereum classic' },
  CRO: { id: 'cronos', label: 'Cronos', cryptoName: 'eds-cro-cronos' },
  INJ: { id: 'injective', label: 'Injective', cryptoName: 'eds-inj-injective' },
  OP: { id: 'optimism', label: 'Optimism', cryptoName: 'eds-op-optimism' },
  ARB: { id: 'arb', label: 'Arbitrum One', cryptoName: 'Arbitrum One' },
  POL: { id: 'polygon', label: 'Polygon', cryptoName: 'eds-pol-polygon' },
  MATIC: { id: 'polygon', label: 'Polygon', cryptoName: 'eds-pol-polygon' },
  XRP: { id: 'xrp-ledger', label: 'XRP Ledger', cryptoName: 'XRP Ledger' },
  CBXRP: { id: 'base', label: 'Base', cryptoName: 'Base' },
};

/** 默认视为以太坊 ERC-20 的治理 / 协议币（主网 = Ethereum Mainnet）。 */
const ERC20_NATIVE_ETHEREUM_SYMBOLS = new Set([
  'AAVE',
  'UNI',
  'LINK',
  'SHIB',
  'PEPE',
  'DAI',
  'MKR',
  'CRV',
  'LDO',
  'COMP',
  'SNX',
  '1INCH',
  'GBG',
  'GRT',
  'ENS',
  'BAT',
  'MANA',
  'SAND',
  'AXS',
  'FET',
  'RENDER',
  'ENA',
  'CVX',
  'FXS',
  'YFI',
  'RPL',
  'BGB',
  'HTX',
  'OKB',
  'KCS',
  'MX',
]);

function networkFromFilterKey(
  networkKey: string,
  contractOverlay?: Partial<WalletReceiveNetworkOption>,
): WalletReceiveNetworkOption | null {
  const catalog = FILTER_CURRENCY_NETWORK_OPTIONS.find((item) => item.key === networkKey);
  if (!catalog) return null;
  return {
    id: catalog.key,
    label: catalog.label,
    cryptoName: catalog.cryptoName,
    ...contractOverlay,
  };
}

export function resolveWalletReceiveNativeNetworkForPreset(
  preset: FilterCurrencyPreset,
  contractOverlay?: (networkKey: string) => Partial<WalletReceiveNetworkOption>,
): WalletReceiveNetworkOption {
  const symbol = preset.label.trim().toUpperCase();

  const filterKey = L1_SYMBOL_TO_FILTER_NETWORK_KEY[symbol];
  if (filterKey) {
    const resolved = networkFromFilterKey(filterKey, contractOverlay?.(filterKey));
    if (resolved) return resolved;
  }

  const native = NATIVE_NETWORK_BY_SYMBOL[symbol];
  if (native) {
    return {
      ...native,
      ...(contractOverlay?.(native.id) ?? {}),
    };
  }

  if (ERC20_NATIVE_ETHEREUM_SYMBOLS.has(symbol)) {
    const resolved = networkFromFilterKey('eth-erc20', contractOverlay?.('eth-erc20'));
    if (resolved) return resolved;
  }

  const chainTag = preset.chainTagLabel?.trim();
  if (chainTag) {
    const key = mapRowNetworkLabelToFilterKey(chainTag);
    if (key) {
      const resolved = networkFromFilterKey(key, contractOverlay?.(key));
      if (resolved) return resolved;
    }
    return {
      id: key ?? 'native',
      label: chainTag,
      cryptoName: preset.cryptoName,
    };
  }

  /** 未登记 symbol：有链上原生资产则沿用币种图；否则默认 Ethereum Mainnet（合约代币充值常见路径）。 */
  const knownNativeSymbols = new Set([
    ...Object.keys(L1_SYMBOL_TO_FILTER_NETWORK_KEY),
    ...Object.keys(NATIVE_NETWORK_BY_SYMBOL),
  ]);
  const ethereumFallback = networkFromFilterKey('eth-erc20', contractOverlay?.('eth-erc20'));
  if (ethereumFallback && !knownNativeSymbols.has(symbol)) {
    return ethereumFallback;
  }

  return {
    id: 'native',
    label: preset.label,
    cryptoName: preset.cryptoName,
  };
}

export type WalletReceiveNetworkIconGap = {
  networkKey: string;
  label: string;
  cryptoName: string;
  reason: string;
};

/** 仍缺 canonical 链图或 FILTER 未收录主网（同步 EDS 后收敛登记）。 */
export function listWalletReceiveNetworkIconGaps(): readonly WalletReceiveNetworkIconGap[] {
  return [
    {
      networkKey: 'mantle',
      label: 'Mantle',
      cryptoName: 'Mantel Network',
      reason:
        'MNT 协议币多链演示未含 Mantle 网络行；EDS 有 `Mantel Network.svg`（拼写待规范）可作链图。',
    },
    {
      networkKey: 'near',
      label: 'Near Protocol',
      cryptoName: 'eds-near-near protocol',
      reason: 'FILTER 多链已改 Stellar；Near 无独立链图，仅 NEAR 币种图。',
    },
  ];
}

export function isWalletReceiveNetworkIconRegistered(cryptoName: string | undefined): boolean {
  const trimmed = String(cryptoName ?? '').trim();
  if (!trimmed) return false;
  return Boolean(getProcessedCrypto(trimmed));
}