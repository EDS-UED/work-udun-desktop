import { getCregisModuleMenuGroups } from '@eds/desktop-components';
import { flattenModuleMenuPresetItemLabels } from '@/presets/module-menu/moduleMenuPresetHelpers';

/** EDS Manage preset · Webhook 二级分组（无独立列表页；展开默认子项见 work.mdc §4.3）。 */
export const MANAGE_WEBHOOK_BRANCH_ITEM = 'Webhook';

export const MANAGE_WEBHOOK_CONFIG_MENU_ITEM = 'Webhook Config';
export const MANAGE_WEBHOOK_PUSH_RECORDS_MENU_ITEM = 'Push Records';

/** Developer · Callbacks → Error Callback → Webhook Push（推送记录子集）。 */
export const DEVELOPER_ERROR_CALLBACK_WEBHOOK_PUSH_MENU_ITEM = 'Error Callback Push Records';
/** Developer · Callbacks → History Callback → Webhook Push（推送记录子集）。 */
export const DEVELOPER_HISTORY_CALLBACK_WEBHOOK_PUSH_MENU_ITEM = 'History Callback Push Records';

export const MANAGE_ROLE_MENU_ITEM = 'Role';

export const MANAGE_MEMBER_MENU_ITEM = 'Member';

export const MANAGE_API_MANAGE_MENU_ITEM = 'API Manage';

export const MANAGE_TEAM_SECURITY_MENU_ITEM = 'Team Security';

export const MANAGE_TEAM_SUBSCRIPTION_MENU_ITEM = 'Team Subscription';

export const MANAGE_ORDER_MANAGEMENT_MENU_ITEM = 'Order Management';

export const MANAGE_OVERVIEW_MENU_ITEM = 'Overview';

export const MANAGE_FEE_RECORDS_MENU_ITEM = 'Fee Records';

export const MANAGE_GAS_PROXY_PAYMENT_RECORDS_MENU_ITEM = 'Gas Proxy Payment Records';

export const MANAGE_WEBHOOK_MENU_ITEMS = [
  MANAGE_WEBHOOK_CONFIG_MENU_ITEM,
  MANAGE_WEBHOOK_PUSH_RECORDS_MENU_ITEM,
  DEVELOPER_ERROR_CALLBACK_WEBHOOK_PUSH_MENU_ITEM,
  DEVELOPER_HISTORY_CALLBACK_WEBHOOK_PUSH_MENU_ITEM,
] as const;

export type ManageWebhookMenuItem = (typeof MANAGE_WEBHOOK_MENU_ITEMS)[number];

export const MANAGE_SELECTABLE_MENU_ITEMS = flattenModuleMenuPresetItemLabels(
  getCregisModuleMenuGroups('Manage'),
) as readonly string[];

export const DEFAULT_MANAGE_MENU_ITEM = 'Team Subscription';

export function isManageWebhookBranchItem(label: string): boolean {
  return label === MANAGE_WEBHOOK_BRANCH_ITEM;
}

/** catalog：`Webhook Config`；菜单展示 key 亦可能为 `Webhook Configuration`。 */
export function isManageWebhookConfigMenuItem(menuItem: string): boolean {
  return menuItem === MANAGE_WEBHOOK_CONFIG_MENU_ITEM || menuItem === 'Webhook Configuration';
}

export function isManageWebhookPushRecordsMenuItem(menuItem: string): boolean {
  return menuItem === MANAGE_WEBHOOK_PUSH_RECORDS_MENU_ITEM;
}

export function isDeveloperErrorCallbackWebhookPushMenuItem(menuItem: string): boolean {
  return menuItem === DEVELOPER_ERROR_CALLBACK_WEBHOOK_PUSH_MENU_ITEM;
}

export function isDeveloperHistoryCallbackWebhookPushMenuItem(menuItem: string): boolean {
  return menuItem === DEVELOPER_HISTORY_CALLBACK_WEBHOOK_PUSH_MENU_ITEM;
}

/** 开发者 · 异常 / 历史回调 Webhook 推送（EgDataGrid · 列宽 / 单元格对齐推送记录真源）。 */
export function isDeveloperWebhookPushGridMenuItem(menuItem: string): boolean {
  return (
    isDeveloperErrorCallbackWebhookPushMenuItem(menuItem)
    || isDeveloperHistoryCallbackWebhookPushMenuItem(menuItem)
  );
}

/** 管理「推送记录」与开发者回调下两路 Webhook Push（同列表壳 / 筛选 / 列）。 */
export function isWebhookPushRecordsMenuItem(menuItem: string): boolean {
  return (
    isManageWebhookPushRecordsMenuItem(menuItem)
    || isDeveloperErrorCallbackWebhookPushMenuItem(menuItem)
    || isDeveloperHistoryCallbackWebhookPushMenuItem(menuItem)
  );
}

export function isManageWebhookMenuItem(menuItem: string): menuItem is ManageWebhookMenuItem {
  return (MANAGE_WEBHOOK_MENU_ITEMS as readonly string[]).includes(menuItem);
}

export function isManageRoleMenuItem(menuItem: string): boolean {
  return menuItem === MANAGE_ROLE_MENU_ITEM;
}

export function isManageMemberMenuItem(menuItem: string): boolean {
  return menuItem === MANAGE_MEMBER_MENU_ITEM;
}

export function isManageApiManageMenuItem(menuItem: string): boolean {
  return menuItem === MANAGE_API_MANAGE_MENU_ITEM;
}

export function isManageTeamSecurityMenuItem(menuItem: string): boolean {
  return menuItem === MANAGE_TEAM_SECURITY_MENU_ITEM;
}

export function isManageTeamSubscriptionMenuItem(menuItem: string): boolean {
  return menuItem === MANAGE_TEAM_SUBSCRIPTION_MENU_ITEM;
}

export function isManageOrderManagementMenuItem(menuItem: string): boolean {
  return menuItem === MANAGE_ORDER_MANAGEMENT_MENU_ITEM;
}

export function isManageOverviewMenuItem(menuItem: string): boolean {
  return menuItem === MANAGE_OVERVIEW_MENU_ITEM;
}

export function isManageFeeRecordsMenuItem(menuItem: string): boolean {
  return menuItem === MANAGE_FEE_RECORDS_MENU_ITEM;
}

export function isManageGasProxyPaymentRecordsMenuItem(menuItem: string): boolean {
  return menuItem === MANAGE_GAS_PROXY_PAYMENT_RECORDS_MENU_ITEM;
}

export function isManageModuleMenuItem(label: string): boolean {
  return (MANAGE_SELECTABLE_MENU_ITEMS as readonly string[]).includes(label);
}
