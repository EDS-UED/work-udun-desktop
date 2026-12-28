import type { EgFilterFieldCurrencyOption } from '@eds/desktop-components';
import type { FilterCurrencyPreset } from '@eds/desktop-components/organisms/filter/filterCurrencyPresets';
import {
  buildWalletAssetsCurrencyFilterOptions,
  resolveWalletAssetCurrencyId,
  walletAssetsCurrencyFilterOptionToPreset,
} from './buildWalletAssetsCurrencyFilterOptions';
import { buildWalletDefaultAddressScopeKey } from './walletDefaultAddressScopeKey';
import type { WalletAddressCurrencySelection } from './walletAddressCurrencyPickerData';
import {
  mapRowNetworkLabelToFilterKey,
  resolveCanonicalEgFilterNetworkKey,
} from '@/scenes/shared/mapRowNetworkLabelToFilterKey';
import { resolveWalletReceiveNativeNetworkForPreset } from './walletReceiveNativeNetworkRegistry';
import type {
  WalletAssetListRow,
  WalletAssetNetworkBreakdown,
} from './walletAssetsMockData';

/** 钱包资产 · 币种选择器选项（发送 / 地址顶栏 / 币种管理 / 筛选同源）。 */
export const WALLET_ASSETS_CURRENCY_PICKER_OPTIONS: EgFilterFieldCurrencyOption[] =
  buildWalletAssetsCurrencyFilterOptions();

export function buildWalletAssetsCurrencyPickerCatalog(): FilterCurrencyPreset[] {
  return WALLET_ASSETS_CURRENCY_PICKER_OPTIONS.map(walletAssetsCurrencyFilterOptionToPreset);
}

export function resolveWalletAssetScopeKey(
  row: WalletAssetListRow,
  network?: WalletAssetNetworkBreakdown,
): string {
  const currencyKey = resolveWalletAssetCurrencyId(row);
  if (network) {
    const mapped = mapRowNetworkLabelToFilterKey(network.networkLabel);
    if (!mapped) return '';
    const networkKey = resolveCanonicalEgFilterNetworkKey(mapped);
    return buildWalletDefaultAddressScopeKey({
      currencyKey,
      networkKey,
    } as WalletAddressCurrencySelection);
  }
  if (row.multichain) return '';
  const option = WALLET_ASSETS_CURRENCY_PICKER_OPTIONS.find((item) => item.id === currencyKey);
  if (!option) return '';
  const preset = walletAssetsCurrencyFilterOptionToPreset(option);
  const native = resolveWalletReceiveNativeNetworkForPreset(preset);
  return buildWalletDefaultAddressScopeKey({
    currencyKey,
    networkKey: native.id,
  } as WalletAddressCurrencySelection);
}