import type { CryptoName } from '@eds/desktop-components';
import {
  FILTER_CURRENCY_NETWORK_OPTIONS,
  FILTER_CURRENCY_PRESETS,
  parseFilterCurrencyValue,
} from '@eds/desktop-components/organisms/filter/filterCurrencyPresets';
import { buildToolbarCryptoPickerModelValue } from '@/scenes/shared/buildToolbarCryptoPickerModelValue';
import {
  mapRowNetworkLabelToFilterKey,
  resolveCanonicalEgFilterNetworkKey,
} from '@/scenes/shared/mapRowNetworkLabelToFilterKey';
import { resolveCryptoNameFromSymbol } from '@/scenes/tasks/list-field/listFieldCryptoResolve';
import {
  resolveWalletAssetsCurrencyFilterOptionById,
  walletAssetsCurrencyFilterOptionToPreset,
} from '@/scenes/wallet/buildWalletAssetsCurrencyFilterOptions';
import { resolveWalletReceiveNativeNetworkForPreset } from '@/scenes/wallet/walletReceiveNativeNetworkRegistry';

export const AML_QUERY_TYPE_OPTIONS = [
  { id: 'address', labelKey: 'Address Query' },
  { id: 'transaction-hash', labelKey: 'Transaction Hash Query' },
] as const;

export type AmlQueryTypeId = (typeof AML_QUERY_TYPE_OPTIONS)[number]['id'];

export const AML_QUERY_DIRECTION_OPTIONS = [
  { id: 'inflow', labelKey: 'Inflow' },
  { id: 'outflow', labelKey: 'Outflow' },
] as const;

export type AmlQueryDirectionId = (typeof AML_QUERY_DIRECTION_OPTIONS)[number]['id'];

/** AML 网络 EgFlotationMenu 列表区最大高度（px）。 */
export const AML_QUERY_NETWORK_MENU_MAX_HEIGHT = 320;

/** AML 手动查询 / 黑名单创建等共用的链网络列表（展示名）。 */
export const AML_QUERY_NETWORK_OPTIONS = [
  'Aptos',
  'Arbitrum',
  'Avalanche C',
  'Base',
  'Binance Smart Chain',
  'Bitcoin',
  'Cardano',
  'Cronos',
  'Dogecoin',
  'Ethereum',
  'Ethereum Classic',
  'Filecoin',
  'Hedera',
  'Linea',
  'Litecoin',
  'Optimism',
  'Polkadot',
  'Polygon',
  'Ripple',
  'SEI',
  'Solana',
  'Stellar',
  'Sui',
  'TON',
  'Tron',
] as const;

const AML_QUERY_NETWORK_CRYPTO_BY_FILTER_KEY: Record<string, CryptoName> = {
  aptos: 'eds-apt-aptos',
  arb: 'Arbitrum One',
  'avax-c': 'eds-avax-avalanche',
  base: 'eds-eth-ethereum',
  bsc: 'eds-bnb-binance coin',
  'btc-omni': 'eds-btc-bitcoin',
  ada: 'eds-ada-cardano',
  cronos: 'eds-cro-cronos',
  doge: 'eds-doge-dogecoin',
  'eth-erc20': 'eds-eth-ethereum',
  etc: 'eds-etc-ethereum classic',
  fil: 'eds-fil-filecoin',
  hedera: 'eds-hbar-hedera',
  linea: 'Linea Mainnet',
  ltc: 'eds-ltc-litecoin',
  optimism: 'Optimism',
  dot: 'eds-dot-polkadot',
  polygon: 'eds-matic-polygon',
  xrp: 'eds-xrp-ripple',
  sei: 'Sei',
  sol: 'eds-sol-solana',
  xlm: 'eds-xlm-stellar',
  sui: 'eds-sui-sui',
  ton: 'eds-ton-toncoin',
  'tron-trc20': 'eds-trx-tron',
  mantle: 'eds-mnt-mantle',
  unichain: 'Unichain',
};

const FILTER_KEY_SYMBOL_FALLBACK: Record<string, string> = {
  aptos: 'APT',
  cronos: 'CRO',
  doge: 'DOGE',
  etc: 'ETC',
  hedera: 'HBAR',
  ltc: 'LTC',
  dot: 'DOT',
  xrp: 'XRP',
  xlm: 'XLM',
  sui: 'SUI',
};

/** AML 展示名 → EgNetworkTooltip v-model（FILTER 网络 key）。 */
export function resolveAmlQueryFilterNetworkKeyFromLabel(networkLabel: string): string {
  const trimmed = networkLabel.trim();
  if (!trimmed) return '';
  const legacyKey = mapRowNetworkLabelToFilterKey(trimmed);
  if (!legacyKey) return '';
  return resolveCanonicalEgFilterNetworkKey(legacyKey);
}

/** EgNetworkTooltip v-model（FILTER 网络 key）→ AML 查询结果 / 落库展示名。 */
export function resolveAmlQueryNetworkLabelFromFilterKey(filterKey: string): string {
  const canonical = resolveCanonicalEgFilterNetworkKey(filterKey.trim());
  if (!canonical) return '';

  const amlLabel = AML_QUERY_NETWORK_OPTIONS.find((label) => {
    const legacyKey = mapRowNetworkLabelToFilterKey(label);
    if (!legacyKey) return false;
    return resolveCanonicalEgFilterNetworkKey(legacyKey) === canonical;
  });
  if (amlLabel) return amlLabel;

  const filterRow = FILTER_CURRENCY_NETWORK_OPTIONS.find((row) => row.key === canonical);
  if (filterRow?.label) return filterRow.label;
  if (canonical === 'mantle') return 'Mantle';
  return canonical;
}

function resolveNativeNetworkLabelForCurrencyId(currencyId: string): string {
  const walletOption = resolveWalletAssetsCurrencyFilterOptionById(currencyId);
  if (walletOption) {
    if (walletOption.multiChain && (walletOption.networks?.length ?? 0) > 1) {
      return '';
    }
    if (walletOption.networks?.length === 1) {
      return walletOption.networks[0]!.label;
    }
    return resolveWalletReceiveNativeNetworkForPreset(
      walletAssetsCurrencyFilterOptionToPreset(walletOption),
    ).label;
  }

  const preset = FILTER_CURRENCY_PRESETS.find((row) => row.id === currencyId);
  if (!preset || preset.multiChain) return '';
  return resolveWalletReceiveNativeNetworkForPreset(preset).label;
}

/** EgCryptoTooltip v-model → AML 查询结果 / 落库用的网络展示名。 */
export function resolveAmlQueryNetworkLabelFromCurrencyPickerValue(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';

  const { currencyId, networkKey } = parseFilterCurrencyValue(trimmed);
  if (!currencyId) return '';

  const filterNetworkKey = resolveCanonicalEgFilterNetworkKey(networkKey.trim());
  if (filterNetworkKey) {
    const walletOption = resolveWalletAssetsCurrencyFilterOptionById(currencyId);
    const fromWalletNetwork = walletOption?.networks?.find(
      (row) => row.key === filterNetworkKey,
    );
    if (fromWalletNetwork?.label) return fromWalletNetwork.label;

    const fromKey = resolveAmlQueryNetworkLabelFromFilterKey(filterNetworkKey);
    if (fromKey) return fromKey;
  }

  return resolveNativeNetworkLabelForCurrencyId(currencyId);
}

/** 网络展示名 → EgCryptoTooltip v-model（切换查询类型后回填等）。 */
export function resolveAmlManualQueryCurrencyPickerValueFromNetworkLabel(
  networkLabel: string,
): string {
  const trimmed = networkLabel.trim();
  if (!trimmed) return '';

  const legacyKey = mapRowNetworkLabelToFilterKey(trimmed);
  if (!legacyKey) return '';

  const catalogNetworkKey = resolveCanonicalEgFilterNetworkKey(legacyKey);

  for (const preset of FILTER_CURRENCY_PRESETS) {
    if (preset.multiChain) continue;
    const native = resolveWalletReceiveNativeNetworkForPreset(preset);
    const nativeLegacy = mapRowNetworkLabelToFilterKey(native.label);
    if (nativeLegacy && resolveCanonicalEgFilterNetworkKey(nativeLegacy) === catalogNetworkKey) {
      return buildToolbarCryptoPickerModelValue(preset.id, catalogNetworkKey);
    }
  }

  const usdtPreset = FILTER_CURRENCY_PRESETS.find((row) => row.label === 'USDT');
  if (
    usdtPreset?.multiChain
    && usdtPreset.networks?.some((row) => row.key === catalogNetworkKey)
  ) {
    return buildToolbarCryptoPickerModelValue(usdtPreset.id, catalogNetworkKey);
  }

  return catalogNetworkKey;
}

/** 列表 / Grid 币种网络 Tag：对齐 {@link AML_QUERY_NETWORK_OPTIONS} 全名（如 BNB Smart Chain → Binance Smart Chain）。 */
export function resolveAmlQueryCanonicalNetworkLabel(networkLabel: string): string {
  const trimmed = networkLabel.trim();
  if (!trimmed) return '';
  const filterKey = resolveAmlQueryFilterNetworkKeyFromLabel(trimmed);
  if (filterKey) {
    const canonical = resolveAmlQueryNetworkLabelFromFilterKey(filterKey);
    if (canonical) return canonical;
  }
  return trimmed;
}

export function resolveAmlQueryNetworkCryptoName(networkLabel: string): CryptoName {
  const filterKey = mapRowNetworkLabelToFilterKey(networkLabel);
  if (filterKey) {
    const mapped = AML_QUERY_NETWORK_CRYPTO_BY_FILTER_KEY[filterKey];
    if (mapped) {
      return mapped;
    }
    const symbol = FILTER_KEY_SYMBOL_FALLBACK[filterKey];
    if (symbol) {
      const resolved = resolveCryptoNameFromSymbol(symbol);
      if (resolved) {
        return resolved;
      }
    }
  }
  return 'eds-usdt-tether usd';
}

export const AML_QUERY_PROVIDER_OPTIONS = [
  { id: 'elliptic', label: 'Elliptic', mark: 'E' },
  { id: 'regtank', label: 'Regtank', mark: 'R' },
] as const;

export type AmlQueryProviderId = (typeof AML_QUERY_PROVIDER_OPTIONS)[number]['id'];

export const AML_QUERY_FEE_DISPLAY = '1 USD';

export { AML_CHAINALYSIS_SERVICE_PROVIDER_UI_VISIBLE } from './riskControlAmlChainalysisUiVisibility';
