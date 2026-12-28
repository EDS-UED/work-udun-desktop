import {
  cregisWalletModuleMenuTitleFlotationItems,
  type FlotationMenuItemPreset,
} from '@eds/desktop-components';

/** 与顶栏 Wallet · EgCregisModuleMenu 标题浮层同一真源。 */
export const AUTO_RULE_INFLOW_WALLET_ITEMS: readonly FlotationMenuItemPreset[] =
  cregisWalletModuleMenuTitleFlotationItems;

export const AUTO_RULE_INFLOW_WALLET_PICKER_LABELS = AUTO_RULE_INFLOW_WALLET_ITEMS.map(
  (item) => item.label,
);