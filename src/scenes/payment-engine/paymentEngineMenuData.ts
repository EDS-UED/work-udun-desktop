import { getCregisModuleMenuGroups } from '@eds/desktop-components';
import { flattenModuleMenuPresetItemLabels } from '@/presets/module-menu/moduleMenuPresetHelpers';

export const PAYMENT_ENGINE_SETTINGS_MENU_ITEM = 'Settings';

/** Developer · API 接入 / IP 白名单 / API 回调：暂用建设中占位（同钱包「地址余额」）。 */
export const PAYMENT_ENGINE_DEVELOPER_PLACEHOLDER_MENU_ITEMS = [
  'API Integration',
  'IP Whitelist',
  'API Callback',
] as const;

export type PaymentEngineDeveloperPlaceholderMenuItem =
  (typeof PAYMENT_ENGINE_DEVELOPER_PLACEHOLDER_MENU_ITEMS)[number];

export function isPaymentEngineDeveloperPlaceholderMenuItem(
  menuItem: string,
): menuItem is PaymentEngineDeveloperPlaceholderMenuItem {
  return (PAYMENT_ENGINE_DEVELOPER_PLACEHOLDER_MENU_ITEMS as readonly string[]).includes(
    menuItem,
  );
}

export const PAYMENT_ENGINE_RECORD_MENU_ITEMS = flattenModuleMenuPresetItemLabels(
  getCregisModuleMenuGroups('Payment Engine'),
) as readonly string[];

export type PaymentEngineRecordMenuItem = (typeof PAYMENT_ENGINE_RECORD_MENU_ITEMS)[number];

export const DEFAULT_PAYMENT_ENGINE_MENU_ITEM: PaymentEngineRecordMenuItem = 'Payment Record';

export function isPaymentEngineRecordMenuItem(
  label: string,
): label is PaymentEngineRecordMenuItem {
  return (PAYMENT_ENGINE_RECORD_MENU_ITEMS as readonly string[]).includes(label);
}

export function resolveDefaultPaymentEngineMenuItem(): string {
  return DEFAULT_PAYMENT_ENGINE_MENU_ITEM;
}
