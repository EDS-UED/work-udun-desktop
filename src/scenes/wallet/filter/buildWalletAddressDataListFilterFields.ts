import type { EgFilterField } from '@eds/desktop-components';
import { buildWaasDataListFilterFields } from '@/scenes/waas-project/filter/waasDataListFilterFields';
import { WALLET_ASSETS_CURRENCY_PICKER_OPTIONS } from '../walletAssetsCurrencyPickerOptions';
import type { WalletAddressCurrencySelection } from '../walletAddressCurrencyPickerData';

/** 筛选字段与子地址管理同结构；币种选项与资产页 / 工具栏同源（`WALLET_ASSETS_LIST_ROWS`）。 */
export function buildWalletAddressDataListFilterFields(
  translate: (key: string) => string,
  rowCount?: number,
  currency?: WalletAddressCurrencySelection,
): EgFilterField[] {
  const walletCurrencyOptions = WALLET_ASSETS_CURRENCY_PICKER_OPTIONS;
  return buildWaasDataListFilterFields('Sub-Address', translate, rowCount, currency).map(
    (field) =>
      field.id === 'currency' && field.kind === 'currency'
        ? { ...field, currencyOptions: walletCurrencyOptions }
        : field,
  );
}