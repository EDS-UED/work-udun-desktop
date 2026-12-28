import type { UdunModuleMenuBusinessTitle } from '@eds/desktop-components';
import { PAYMENT_ENGINE_SETTINGS_MENU_ITEM } from '@/scenes/payment-engine/paymentEngineMenuData';
import {
  DEVELOPER_ERROR_CALLBACK_WEBHOOK_PUSH_MENU_ITEM,
  DEVELOPER_HISTORY_CALLBACK_WEBHOOK_PUSH_MENU_ITEM,
  MANAGE_MEMBER_MENU_ITEM,
  MANAGE_ORDER_MANAGEMENT_MENU_ITEM,
  MANAGE_OVERVIEW_MENU_ITEM,
  MANAGE_TEAM_SUBSCRIPTION_MENU_ITEM,
  MANAGE_TEAM_SECURITY_MENU_ITEM,
  MANAGE_WEBHOOK_CONFIG_MENU_ITEM,
} from '@/scenes/manage/manageMenuData';
import { resolveRiskControlRecordMenuItem } from '@/scenes/risk-control/riskControlMenuData';
import {
  DEFAULT_TASKS_DATA_LIST_MENU_ITEM,
  type TasksDataListMenuItemLabel,
} from '@/scenes/tasks/tasksDataListPageData';
import { WALLET_ADDRESS_MENU_ITEM } from '@/scenes/wallet/walletMenuData';
import {
  WALLET_TRANSACTION_HISTORY_MENU_ITEM,
  WALLET_TRANSACTION_PROCESSING_MENU_ITEM,
} from '@/scenes/wallet/walletTransactionHistoryRecordConfigs';

export type UdunModuleMenuResolveContext = {
  /** 模块菜单分组英文 title（Pending Approval / Trade …）。 */
  groupTitleEnglish?: string | null;
  /** tier-2 父项英文 catalog（Transactions / Collection Record …）。 */
  branchParentEnglish?: string | null;
};

const UDUN_DEFAULT_CATALOG: Partial<Record<UdunModuleMenuBusinessTitle, string>> = {
  Wallet: 'Assets',
  Approval: DEFAULT_TASKS_DATA_LIST_MENU_ITEM,
  Developer: 'Payment Record',
  'Risk Control': 'Query Records',
  Manage: MANAGE_TEAM_SUBSCRIPTION_MENU_ITEM,
  'Auto-Signing': 'Rule Configuration',
  'Account Settings': 'Preference',
};

export function resolveDefaultUdunModuleMenuCatalog(
  navModule: UdunModuleMenuBusinessTitle,
): string | null {
  if (navModule === 'Bill') return null;
  return UDUN_DEFAULT_CATALOG[navModule] ?? null;
}

function resolveApprovalUdunCatalog(
  label: string,
  groupTitleEnglish?: string | null,
): TasksDataListMenuItemLabel | null {
  if (label === 'Approved') return 'Approved';
  if (label === 'Signed') return 'Signed';
  if (label === 'All') return 'All Records';
  if (label === 'Initiated by Me') return 'Sent Request';

  if (label === 'API Withdrawal' || label === 'Manual Transfer') {
    if (groupTitleEnglish === 'Pending Signature') return 'Signing';
    return 'Approval';
  }

  return null;
}

function resolveWalletUdunCatalog(
  label: string,
  branchParentEnglish?: string | null,
): string | null {
  if (label === 'Address Management') return WALLET_ADDRESS_MENU_ITEM;
  if (label === 'Rule Configuration' || label === 'Execution Records' || label === 'Address Balance') {
    return label;
  }
  if (label === 'Processing' || label === 'History') {
    if (branchParentEnglish === 'Collection Record') {
      return label === 'Processing' ? 'Collection Processing' : 'Collection History';
    }
    return label === 'Processing'
      ? WALLET_TRANSACTION_PROCESSING_MENU_ITEM
      : WALLET_TRANSACTION_HISTORY_MENU_ITEM;
  }
  return label;
}

const UDUN_DEVELOPER_CATALOG: Record<string, string> = {
  'API Integration': 'API Integration',
  'IP Whitelist': 'IP Whitelist',
  'Error Callback': 'Order Record',
  'History Callback': 'Collection Record',
  'Webhook Config': MANAGE_WEBHOOK_CONFIG_MENU_ITEM,
  Setting: PAYMENT_ENGINE_SETTINGS_MENU_ITEM,
};

/** 「异常回调」展示文案与 Callback Error 撞车时，反查可能得到 Callback Error。 */
function normalizeDeveloperCallbackBranchParent(
  branchParentEnglish?: string | null,
): string | null {
  if (!branchParentEnglish) return null;
  if (
    branchParentEnglish === 'Callback Error'
    || branchParentEnglish === '异常回调'
  ) {
    return 'Error Callback';
  }
  if (branchParentEnglish === '历史回调') return 'History Callback';
  return branchParentEnglish;
}

function resolveDeveloperUdunCatalog(
  label: string,
  branchParentEnglish?: string | null,
): string | null {
  const branchParent = normalizeDeveloperCallbackBranchParent(branchParentEnglish);
  if (label === 'API Callback') {
    return 'API Callback';
  }
  if (label === 'Webhook Push') {
    if (branchParent === 'Error Callback') {
      return DEVELOPER_ERROR_CALLBACK_WEBHOOK_PUSH_MENU_ITEM;
    }
    if (branchParent === 'History Callback') {
      return DEVELOPER_HISTORY_CALLBACK_WEBHOOK_PUSH_MENU_ITEM;
    }
  }
  return UDUN_DEVELOPER_CATALOG[label] ?? null;
}

const UDUN_MANAGE_CATALOG: Record<string, string> = {
  Account: MANAGE_TEAM_SUBSCRIPTION_MENU_ITEM,
  Benefits: MANAGE_OVERVIEW_MENU_ITEM,
  'Subscription Order': MANAGE_ORDER_MANAGEMENT_MENU_ITEM,
  Member: MANAGE_MEMBER_MENU_ITEM,
  'Address Book': MANAGE_TEAM_SECURITY_MENU_ITEM,
  'Merchant Information': MANAGE_OVERVIEW_MENU_ITEM,
};

/** UDun 模块菜单英文 label → 业务 `activeModuleMenuItem` catalog。 */
export function resolveUdunModuleMenuCatalog(
  navModule: UdunModuleMenuBusinessTitle,
  label: string,
  context: UdunModuleMenuResolveContext = {},
): string {
  const { groupTitleEnglish, branchParentEnglish } = context;

  if (navModule === 'Approval') {
    return resolveApprovalUdunCatalog(label, groupTitleEnglish) ?? label;
  }

  if (navModule === 'Wallet') {
    return resolveWalletUdunCatalog(label, branchParentEnglish) ?? label;
  }

  if (navModule === 'Developer') {
    return resolveDeveloperUdunCatalog(label, branchParentEnglish) ?? label;
  }

  if (navModule === 'Manage') {
    return UDUN_MANAGE_CATALOG[label] ?? label;
  }

  if (navModule === 'Risk Control') {
    return resolveRiskControlRecordMenuItem(label);
  }

  return label;
}