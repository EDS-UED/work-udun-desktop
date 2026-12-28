import {
  MANAGE_OVERVIEW_MENU_ITEM,
  MANAGE_WEBHOOK_CONFIG_MENU_ITEM,
  MANAGE_WEBHOOK_PUSH_RECORDS_MENU_ITEM,
} from '@/scenes/manage/manageMenuData';
import {
  WALLET_RECEIVE_MENU_ITEM,
  WALLET_SEND_MENU_ITEM,
} from '@/scenes/wallet/walletMenuData';

/** Shell Debug QA · 查询记录（风控 AML 列表）。 */
export const RISK_CONTROL_QUERY_RECORDS_PAGE_KEY = 'Risk Control:Query Records' as const;

/** Shell Debug QA · 自动规则。 */
export const RISK_CONTROL_AUTO_RULES_PAGE_KEY = 'Risk Control:Auto Rules' as const;

/** Shell Debug QA · 团队账户总览。 */
export const MANAGE_OVERVIEW_PAGE_KEY = `Manage:${MANAGE_OVERVIEW_MENU_ITEM}` as const;

/** Shell Debug QA · Webhook 配置。 */
export const WEBHOOK_CONFIG_PAGE_KEY = `Manage:${MANAGE_WEBHOOK_CONFIG_MENU_ITEM}` as const;

/** Shell Debug QA · 推送记录。 */
export const WEBHOOK_PUSH_RECORDS_PAGE_KEY =
  `Manage:${MANAGE_WEBHOOK_PUSH_RECORDS_MENU_ITEM}` as const;

/** Shell Debug QA · 钱包 · 发送。 */
export const WALLET_SEND_PAGE_KEY = `Wallet:${WALLET_SEND_MENU_ITEM}` as const;

/** Shell Debug QA · 钱包 · 接收。 */
export const WALLET_RECEIVE_PAGE_KEY = `Wallet:${WALLET_RECEIVE_MENU_ITEM}` as const;
