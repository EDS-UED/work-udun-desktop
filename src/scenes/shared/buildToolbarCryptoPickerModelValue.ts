import { buildWaasSubAddressCurrencyPickerValue } from '@/scenes/waas-project/buildWaasSubAddressCurrencyFilterOptions';

/** 工具栏 EgCryptoTooltip v-model（含网络 key 时级联子项可默认聚焦）。 */
export function buildToolbarCryptoPickerModelValue(
  currencyKey: string,
  networkKey: string,
): string {
  return buildWaasSubAddressCurrencyPickerValue(currencyKey, networkKey);
}