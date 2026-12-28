import { isStellarXrplTokenCurrency } from '@/scenes/shared/stellarXrpl/stellarXrplCurrencyContext';

export type WaasSubAddressMoreMenuItem = {
  key: string;
  labelKey: string;
  symbolIcon: string;
  showCascader?: boolean;
};

const WAAS_SUB_ADDRESS_MORE_MENU_PRIMARY_BASE: WaasSubAddressMoreMenuItem[] = [
  { key: 'receive', labelKey: 'Receive', symbolIcon: 'eds-arrow-download' },
  { key: 'copy-address', labelKey: 'Copy address', symbolIcon: 'eds-copy' },
  { key: 'refresh-funds', labelKey: 'Refresh Funds', symbolIcon: 'eds-arrow-refresh' },
];

const WAAS_ESTABLISH_TRUSTLINE_ITEM: WaasSubAddressMoreMenuItem = {
  key: 'establish-trustline',
  labelKey: 'Establish Trustline',
  symbolIcon: 'eds-safety-trust',
};

const WAAS_RESOURCES_ITEM: WaasSubAddressMoreMenuItem = {
  key: 'resources',
  labelKey: 'Resources',
  symbolIcon: 'eds-energy',
  showCascader: true,
};

export function resolveWaasSubAddressMoreMenuPrimary(
  currencySymbol: string,
  networkLabel?: string,
): WaasSubAddressMoreMenuItem[] {
  const symbol = currencySymbol.trim().toUpperCase();
  const items = [...WAAS_SUB_ADDRESS_MORE_MENU_PRIMARY_BASE];
  if (isStellarXrplTokenCurrency(symbol, networkLabel)) {
    items.push(WAAS_ESTABLISH_TRUSTLINE_ITEM);
  }
  if (symbol === 'TRX') {
    items.push(WAAS_RESOURCES_ITEM);
  }
  return items;
}

/** @deprecated 用 {@link resolveWaasSubAddressMoreMenuPrimary}；保留兼容静态引用。 */
export const WAAS_SUB_ADDRESS_MORE_MENU_PRIMARY: WaasSubAddressMoreMenuItem[] = [
  ...WAAS_SUB_ADDRESS_MORE_MENU_PRIMARY_BASE,
  WAAS_ESTABLISH_TRUSTLINE_ITEM,
  WAAS_RESOURCES_ITEM,
];

export const WAAS_SUB_ADDRESS_MORE_MENU_SECONDARY: WaasSubAddressMoreMenuItem[] = [
  {
    key: 'set-default-payment-address',
    labelKey: 'Set Default Payment Address',
    symbolIcon: 'eds-arrow-withdrawal',
  },
  {
    key: 'set-default-receiving-address',
    labelKey: 'Set Default Receiving Address',
    symbolIcon: 'eds-arrow-deposit',
  },
  {
    key: 'message-signature',
    labelKey: 'Message Signature',
    symbolIcon: 'eds-text-signed',
  },
];
