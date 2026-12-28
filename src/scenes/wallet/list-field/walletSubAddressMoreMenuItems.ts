import type { WaasSubAddressMoreMenuItem } from '@/scenes/waas-project/list-field/waasSubAddressMoreMenuItems';
import { WAAS_SUB_ADDRESS_MORE_MENU_SECONDARY } from '@/scenes/waas-project/list-field/waasSubAddressMoreMenuItems';
import { isStellarXrplTokenCurrency } from '@/scenes/shared/stellarXrpl/stellarXrplCurrencyContext';

/** 收款 · 与钱包侧栏 Receive（eds-arrow-down）一致。 */
export const WALLET_SUB_ADDRESS_MORE_MENU_PRIMARY: WaasSubAddressMoreMenuItem[] = [
  { key: 'receive', labelKey: 'Receive', symbolIcon: 'eds-arrow-down' },
  { key: 'refresh-funds', labelKey: 'Refresh Funds', symbolIcon: 'eds-arrow-refresh' },
];

const WALLET_ESTABLISH_TRUSTLINE_ITEM: WaasSubAddressMoreMenuItem = {
  key: 'establish-trustline',
  labelKey: 'Establish Trustline',
  symbolIcon: 'eds-safety-trust',
};

export function resolveWalletSubAddressMoreMenuPrimary(
  currencySymbol: string,
  networkLabel?: string,
): WaasSubAddressMoreMenuItem[] {
  const symbol = currencySymbol.trim().toUpperCase();
  const items = [...WALLET_SUB_ADDRESS_MORE_MENU_PRIMARY];
  if (symbol === 'TRX') {
    items.push({
      key: 'resources',
      labelKey: 'Resources',
      symbolIcon: 'eds-energy',
      showCascader: true,
    });
  }
  if (isStellarXrplTokenCurrency(symbol, networkLabel)) {
    items.push(WALLET_ESTABLISH_TRUSTLINE_ITEM);
  }
  return items;
}

export { WAAS_SUB_ADDRESS_MORE_MENU_SECONDARY as WALLET_SUB_ADDRESS_MORE_MENU_SECONDARY };