import type { CryptoName } from '@eds/desktop-components';
import {
  FILTER_CURRENCY_PRESETS,
  type FilterCurrencyPreset,
} from '@eds/desktop-components/organisms/filter/filterCurrencyPresets';
import { DEFAULT_MULTICHAIN_NETWORK_KEY } from '@/scenes/shared/defaultMultichainNetworkKey';
import { buildWalletDefaultAddressScopeKey } from './walletDefaultAddressScopeKey';

export { buildWalletDefaultAddressScopeKey };
import {
  resolveWalletAssetRowByFilterCurrencyId,
  resolveWalletAssetsCurrencyFilterOptionById,
  walletAssetsCurrencyFilterOptionToPreset,
} from './buildWalletAssetsCurrencyFilterOptions';
import { WALLET_ASSETS_CURRENCY_PICKER_OPTIONS } from './walletAssetsCurrencyPickerOptions';
import { resolveWalletReceiveNativeNetworkForPreset } from './walletReceiveNativeNetworkRegistry';

export type WalletAddressCurrencySelection = {
  currencyKey: string;
  symbol: string;
  cryptoName: CryptoName;
  networkKey: string;
  networkLabel: string;
};

function buildWalletAddressDefaultSelection(): WalletAddressCurrencySelection {
  const options = WALLET_ASSETS_CURRENCY_PICKER_OPTIONS;
  const usdtOption = options.find((option) => option.label === 'USDT');
  const usdtRow = usdtOption
    ? resolveWalletAssetRowByFilterCurrencyId(usdtOption.id)
    : undefined;

  const fallbackNetworkKey = DEFAULT_MULTICHAIN_NETWORK_KEY;
  const defaultNetwork =
    usdtOption?.networks?.find((network) => network.key === fallbackNetworkKey)
    ?? usdtOption?.networks?.[0];

  const selection: WalletAddressCurrencySelection = {
    currencyKey: usdtOption?.id ?? '0-usdt',
    symbol: usdtRow?.symbol ?? 'USDT',
    cryptoName: (usdtRow?.cryptoName ?? usdtOption?.cryptoName ?? 'eds-usdt-tether usd') as CryptoName,
    networkKey: defaultNetwork?.key ?? fallbackNetworkKey,
    networkLabel: defaultNetwork?.label ?? 'Stellar',
  };
  return normalizeWalletAddressCurrencySelection(selection);
}

/** 单链币种补全 networkKey，保证默认付款/收款作用域与列表一致。 */
export function normalizeWalletAddressCurrencySelection(
  selection: WalletAddressCurrencySelection,
): WalletAddressCurrencySelection {
  if (selection.networkKey.trim()) return selection;
  const preset = resolveWalletAddressCurrencyOption(selection.currencyKey);
  if (!preset) return selection;
  const native = resolveWalletReceiveNativeNetworkForPreset(preset);
  return {
    ...selection,
    networkKey: native.id,
    networkLabel: native.label,
  };
}

/** 钱包 · 地址列表默认币种/网络：与资产页 USDT 子网络一致（默认 Stellar）。 */
export const WALLET_ADDRESS_DEFAULT_SELECTION: WalletAddressCurrencySelection =
  buildWalletAddressDefaultSelection();

export function resolveWalletAddressCurrencyOption(
  currencyKey: string,
): FilterCurrencyPreset | undefined {
  const fromAssets = resolveWalletAssetsCurrencyFilterOptionById(currencyKey);
  if (fromAssets) return walletAssetsCurrencyFilterOptionToPreset(fromAssets);
  return FILTER_CURRENCY_PRESETS.find((option) => option.id === currencyKey);
}

export function resolveWalletAddressCurrencyPresetFromSelection(
  selection: WalletAddressCurrencySelection,
): FilterCurrencyPreset | undefined {
  return resolveWalletAddressCurrencyOption(selection.currencyKey);
}
