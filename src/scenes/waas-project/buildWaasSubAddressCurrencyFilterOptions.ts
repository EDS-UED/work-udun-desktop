import type { EgFilterFieldCurrencyOption } from '@eds/desktop-components';
import { buildWalletAssetsCurrencyFilterOptions } from '@/scenes/wallet/buildWalletAssetsCurrencyFilterOptions';

/** Sub-Address 工具栏币种选择与钱包资产 / 地址顶栏同源。 */
export function buildWaasSubAddressCurrencyFilterOptions(): EgFilterFieldCurrencyOption[] {
  return buildWalletAssetsCurrencyFilterOptions();
}

export function buildWaasSubAddressCurrencyPickerValue(
  currencyKey: string,
  networkKey: string,
): string {
  const trimmedNetwork = networkKey.trim();
  if (!trimmedNetwork) return currencyKey;
  return `${currencyKey}:${trimmedNetwork}`;
}

export function parseWaasSubAddressCurrencyPickerValue(raw: string): {
  currencyKey: string;
  networkKey: string;
} {
  const trimmed = raw.trim();
  if (!trimmed) return { currencyKey: '', networkKey: '' };
  const [currencyKey, networkKey = ''] = trimmed.split(':');
  return { currencyKey: currencyKey ?? '', networkKey };
}
