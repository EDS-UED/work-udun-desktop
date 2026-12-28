import { computed, onBeforeUnmount, onMounted, ref, type Ref } from 'vue';
import { isChineseLocale, type AppLocale } from '@/composables/useAppLocale';
import { useAppI18n } from '@/composables/useAppI18n';
import { UI_TEXT_ZH_CN } from '@/i18n/uiTextZhCN';
import { UI_TEXT_ZH_TW } from '@/i18n/uiTextZhTW';
import {
  DEFAULT_PAYMENT_ENGINE_MENU_ITEM,
  PAYMENT_ENGINE_RECORD_MENU_ITEMS,
  PAYMENT_ENGINE_SETTINGS_MENU_ITEM,
} from '@/scenes/payment-engine/paymentEngineMenuData';
import {
  DEFAULT_WAAS_MENU_ITEM,
  WAAS_ORDER_MODE_MENU_ITEMS,
  WAAS_SETTINGS_MENU_ITEM,
} from '@/scenes/waas-project/waasMenuData';
import { flattenModuleMenuPresetItemLabels } from '@/presets/module-menu/moduleMenuPresetHelpers';
import {
  DEVELOPER_ERROR_CALLBACK_WEBHOOK_PUSH_MENU_ITEM,
  DEVELOPER_HISTORY_CALLBACK_WEBHOOK_PUSH_MENU_ITEM,
  DEFAULT_MANAGE_MENU_ITEM,
  MANAGE_SELECTABLE_MENU_ITEMS,
  MANAGE_WEBHOOK_CONFIG_MENU_ITEM,
} from '@/scenes/manage/manageMenuData';
import { getUdunModuleMenuGroups } from '@eds/desktop-components';
import {
  DEFAULT_RISK_CONTROL_MENU_ITEM,
  RISK_CONTROL_SELECTABLE_MENU_ITEMS,
} from '@/scenes/risk-control/riskControlMenuData';
import {
  DEFAULT_WALLET_MENU_ITEM,
  WALLET_RECEIVE_MENU_ITEM,
  WALLET_SEND_MENU_ITEM,
  isWalletReceiveMenuItem,
  isWalletSendMenuItem,
} from '@/scenes/wallet/walletMenuData';
import {
  isTasksDataListMenuItem,
  normalizeTasksMenuLabel,
  resolveTasksDataListMenuItem,
  type TasksDataListMenuItemLabel,
} from '@/scenes/tasks/tasksDataListPageData';

export type ShellPageKey = `${string}:${string}`;

function readAppLocale(): AppLocale {
  const lang = document.documentElement.lang.trim();
  if (lang === 'zh-CN' || lang === 'zh-TW') return lang;
  return 'en';
}

/** 模块菜单文案去掉末尾计数角标（如「待签名99+99+」→「待签名」）。 */
export function normalizeModuleMenuLabel(raw: string): string {
  return normalizeTasksMenuLabel(raw);
}

function resolveTasksMenuItemLabel(raw: string): TasksDataListMenuItemLabel | null {
  return resolveTasksDataListMenuItem(raw, readAppLocale());
}

function readFocusedModuleMenuItem(preview: Element): Element | null {
  const focused = preview.querySelector(
    '.eds-module-menu-item[class*="itemFocused"], .eds-module-menu-item[aria-pressed="true"]',
  );
  return focused instanceof Element ? focused : null;
}

function readFocusedModuleMenuLabel(preview: Element): string | null {
  const focused = readFocusedModuleMenuItem(preview);
  if (!focused) {
    return null;
  }

  const labelEl = focused.querySelector('[class*="itemLabel"]');
  const labelText = labelEl?.textContent?.replace(/\s+/g, ' ').trim();
  if (labelText) {
    return labelText;
  }

  const text = focused.textContent?.replace(/\s+/g, ' ').trim();
  return text ? normalizeModuleMenuLabel(text) : null;
}

function readDataListToolbarTitle(preview: Element): string | null {
  const titleEl = preview.querySelector('.eds-tool-bar-title p, .eds-tool-bar-title');
  const text = titleEl?.textContent?.replace(/\s+/g, ' ').trim();
  return text ? normalizeModuleMenuLabel(text) : null;
}

function isReportModuleLabel(raw: string): boolean {
  const normalized = normalizeModuleMenuLabel(raw);
  return normalized === 'Report' || normalized === '交易记录' || normalized === '交易記錄';
}

function readActiveNavModuleLabel(preview: Element): string | null {
  const activeNav = preview.querySelector(
    '.eds-nav-bar-module button[aria-current="page"], .eds-nav-bar-module a[aria-current="page"]',
  );
  const activeLabel = activeNav?.getAttribute('aria-label')?.trim();
  if (activeLabel) {
    return activeLabel;
  }

  // EgNavBar 路由态用 aria-current；聚焦态用 aria-pressed（业务切模块时常见仅 pressed）。
  const focusedNav = preview.querySelector(
    '.eds-nav-bar-module button[aria-pressed="true"], .eds-nav-bar-module a[aria-pressed="true"]',
  );
  const focusedLabel = focusedNav?.getAttribute('aria-label')?.trim();
  return focusedLabel || null;
}

function isPaymentEngineNavLabel(raw: string | null): boolean {
  if (!raw) return false;
  const normalized = normalizeModuleMenuLabel(raw);
  return normalized === 'Payment Engine' || normalized === '支付引擎';
}

function isWaasNavLabel(raw: string | null): boolean {
  if (!raw) return false;
  const normalized = normalizeModuleMenuLabel(raw);
  return normalized === 'WaaS' || normalized === 'WaaS项目' || normalized === 'WaaS項目';
}

function isManageNavLabel(raw: string | null): boolean {
  if (!raw) return false;
  const normalized = normalizeModuleMenuLabel(raw);
  return normalized === 'Manage' || normalized === '管理';
}

function isDeveloperNavLabel(raw: string | null): boolean {
  if (!raw) return false;
  const normalized = normalizeModuleMenuLabel(raw);
  return normalized === 'Developer' || normalized === '开发者';
}

function isRiskControlNavLabel(raw: string | null): boolean {
  if (!raw) return false;
  const normalized = normalizeModuleMenuLabel(raw);
  return normalized === 'Risk Control' || normalized === '风控';
}

function isWalletNavLabel(raw: string | null): boolean {
  if (!raw) return false;
  const normalized = normalizeModuleMenuLabel(raw);
  return normalized === 'Wallet' || normalized === '钱包';
}

function readModuleMenuCrumbText(preview: Element): string {
  const crumb = preview.querySelector('.eds-module-menu [class*="crumb"]');
  return crumb?.textContent?.replace(/\s+/g, ' ').trim() ?? '';
}

function isOrderModeModuleMenu(preview: Element): boolean {
  const crumb = readModuleMenuCrumbText(preview);
  return (
    crumb.includes('批量转账记录')
    || crumb.includes('批量轉賬記錄')
    || crumb.includes('Bulk Transfer Record')
  );
}

function resolveEnglishCatalogMenuItem(
  raw: string,
  locale: AppLocale,
  catalogKeys: readonly string[],
): string {
  const normalized = normalizeModuleMenuLabel(raw);
  const direct = catalogKeys.find((item) => item === normalized);
  if (direct) return direct;

  for (const item of catalogKeys) {
    const zhCn = UI_TEXT_ZH_CN[item];
    if (typeof zhCn === 'string' && normalizeModuleMenuLabel(zhCn) === normalized) {
      return item;
    }
    if (locale === 'zh-TW') {
      const zhTw = UI_TEXT_ZH_TW[item];
      if (typeof zhTw === 'string' && normalizeModuleMenuLabel(zhTw) === normalized) {
        return item;
      }
    }
  }

  return normalized;
}

const PAYMENT_ENGINE_MENU_ITEM_KEYS = [
  ...PAYMENT_ENGINE_RECORD_MENU_ITEMS,
  PAYMENT_ENGINE_SETTINGS_MENU_ITEM,
] as const;

const WAAS_MENU_ITEM_KEYS = [
  DEFAULT_WAAS_MENU_ITEM,
  ...WAAS_ORDER_MODE_MENU_ITEMS,
  WAAS_SETTINGS_MENU_ITEM,
] as const;

const MANAGE_MENU_ITEM_KEYS = [...MANAGE_SELECTABLE_MENU_ITEMS] as readonly string[];

const DEVELOPER_MENU_ITEM_KEYS = flattenModuleMenuPresetItemLabels(
  getUdunModuleMenuGroups('Developer'),
) as readonly string[];

const RISK_CONTROL_MENU_ITEM_KEYS = [...RISK_CONTROL_SELECTABLE_MENU_ITEMS] as readonly string[];

const WALLET_MENU_ITEM_KEYS = [
  DEFAULT_WALLET_MENU_ITEM,
  WALLET_SEND_MENU_ITEM,
  'Receive',
  'Address',
  'Wallet Settings',
] as const;

function resolvePaymentEngineMenuItemLabel(preview: Element): string | null {
  const locale = readAppLocale();
  const menuLabel = readFocusedModuleMenuLabel(preview);
  if (menuLabel) {
    return resolveEnglishCatalogMenuItem(menuLabel, locale, PAYMENT_ENGINE_MENU_ITEM_KEYS);
  }

  const toolbarTitle = readDataListToolbarTitle(preview);
  if (!toolbarTitle) return null;
  return resolveEnglishCatalogMenuItem(toolbarTitle, locale, PAYMENT_ENGINE_MENU_ITEM_KEYS);
}

function resolveAmbiguousOrderRecordLabel(
  raw: string,
  locale: AppLocale,
  preview: Element,
): string | null {
  const normalized = normalizeModuleMenuLabel(raw);
  const orderRecordZhCn = UI_TEXT_ZH_CN['Order Record'];
  const orderRecordZhTw = UI_TEXT_ZH_TW['Order Record'];
  const paymentRecordZhCn = UI_TEXT_ZH_CN['Payment Record'];
  const paymentRecordZhTw = UI_TEXT_ZH_TW['Payment Record'];

  if (
    normalized === 'Order Record'
    || normalized === orderRecordZhCn
    || normalized === orderRecordZhTw
    || normalized === paymentRecordZhCn
    || normalized === paymentRecordZhTw
  ) {
    return isOrderModeModuleMenu(preview) ? 'Order Record' : DEFAULT_WAAS_MENU_ITEM;
  }

  return null;
}

function resolveWaasMenuItemLabel(preview: Element): string | null {
  const locale = readAppLocale();
  const menuLabel = readFocusedModuleMenuLabel(preview);
  if (menuLabel) {
    const ambiguous = resolveAmbiguousOrderRecordLabel(menuLabel, locale, preview);
    if (ambiguous) return ambiguous;
    return resolveEnglishCatalogMenuItem(menuLabel, locale, WAAS_MENU_ITEM_KEYS);
  }

  const toolbarTitle = readDataListToolbarTitle(preview);
  if (!toolbarTitle) return null;
  const ambiguous = resolveAmbiguousOrderRecordLabel(toolbarTitle, locale, preview);
  if (ambiguous) return ambiguous;
  return resolveEnglishCatalogMenuItem(toolbarTitle, locale, WAAS_MENU_ITEM_KEYS);
}

function resolvePaymentEnginePageKeyFromPreview(preview: Element): ShellPageKey | null {
  if (!isPaymentEngineNavLabel(readActiveNavModuleLabel(preview))) {
    return null;
  }

  const menuItem = resolvePaymentEngineMenuItemLabel(preview);
  return `Payment Engine:${menuItem ?? DEFAULT_PAYMENT_ENGINE_MENU_ITEM}`;
}

function resolveManageMenuItemLabel(preview: Element): string | null {
  const locale = readAppLocale();
  const menuLabel = readFocusedModuleMenuLabel(preview);
  if (menuLabel) {
    return resolveEnglishCatalogMenuItem(menuLabel, locale, MANAGE_MENU_ITEM_KEYS);
  }

  const toolbarTitle = readDataListToolbarTitle(preview);
  if (!toolbarTitle) return null;
  return resolveEnglishCatalogMenuItem(toolbarTitle, locale, MANAGE_MENU_ITEM_KEYS);
}

function resolveManagePageKeyFromPreview(preview: Element): ShellPageKey | null {
  if (!isManageNavLabel(readActiveNavModuleLabel(preview))) {
    return null;
  }

  const menuItem = resolveManageMenuItemLabel(preview);
  return `Manage:${menuItem ?? DEFAULT_MANAGE_MENU_ITEM}`;
}

function resolveDeveloperMenuItemLabel(preview: Element): string | null {
  const locale = readAppLocale();
  const menuLabel = readFocusedModuleMenuLabel(preview);
  if (menuLabel) {
    return resolveEnglishCatalogMenuItem(menuLabel, locale, DEVELOPER_MENU_ITEM_KEYS);
  }

  const toolbarTitle = readDataListToolbarTitle(preview);
  if (!toolbarTitle) return null;
  return resolveEnglishCatalogMenuItem(toolbarTitle, locale, DEVELOPER_MENU_ITEM_KEYS);
}

/** UDun · Developer 下 Webhook 配置等与 Cregis Manage 同源 QA，pageKey 对齐 `Manage:*`。 */
function resolveDeveloperMappedManagePageKey(
  menuItem: string,
  preview: Element,
): ShellPageKey | null {
  if (
    menuItem === MANAGE_WEBHOOK_CONFIG_MENU_ITEM
    || menuItem === 'Webhook Config'
    || menuItem === 'Webhook Configuration'
  ) {
    return `Manage:${MANAGE_WEBHOOK_CONFIG_MENU_ITEM}`;
  }

  if (menuItem === 'Webhook Push') {
    const crumb = readModuleMenuCrumbText(preview);
    if (
      crumb.includes('History Callback')
      || crumb.includes('历史回调')
    ) {
      return `Manage:${DEVELOPER_HISTORY_CALLBACK_WEBHOOK_PUSH_MENU_ITEM}`;
    }
    return `Manage:${DEVELOPER_ERROR_CALLBACK_WEBHOOK_PUSH_MENU_ITEM}`;
  }

  return null;
}

function resolveDeveloperPageKeyFromPreview(preview: Element): ShellPageKey | null {
  if (!isDeveloperNavLabel(readActiveNavModuleLabel(preview))) {
    return null;
  }

  const menuItem = resolveDeveloperMenuItemLabel(preview);
  if (!menuItem) {
    return 'Developer:Payment Record';
  }

  const mappedManageKey = resolveDeveloperMappedManagePageKey(menuItem, preview);
  if (mappedManageKey) {
    return mappedManageKey;
  }

  return `Developer:${menuItem}`;
}

function resolveRiskControlMenuItemLabel(preview: Element): string | null {
  const locale = readAppLocale();
  const menuLabel = readFocusedModuleMenuLabel(preview);
  if (menuLabel) {
    return resolveEnglishCatalogMenuItem(menuLabel, locale, RISK_CONTROL_MENU_ITEM_KEYS);
  }

  const toolbarTitle = readDataListToolbarTitle(preview);
  if (!toolbarTitle) return null;
  return resolveEnglishCatalogMenuItem(toolbarTitle, locale, RISK_CONTROL_MENU_ITEM_KEYS);
}

function resolveRiskControlPageKeyFromPreview(preview: Element): ShellPageKey | null {
  if (!isRiskControlNavLabel(readActiveNavModuleLabel(preview))) {
    return null;
  }

  const menuItem = resolveRiskControlMenuItemLabel(preview);
  return `Risk Control:${menuItem ?? DEFAULT_RISK_CONTROL_MENU_ITEM}`;
}

function resolveWalletMenuItemLabel(preview: Element): string | null {
  const locale = readAppLocale();
  const menuLabel = readFocusedModuleMenuLabel(preview);
  if (menuLabel) {
    return resolveEnglishCatalogMenuItem(menuLabel, locale, WALLET_MENU_ITEM_KEYS);
  }

  /** 发送页等 ToolBar 无标题（仅 Segmented），勿用工具栏文案误判 pageKey。 */
  return null;
}

function resolveWalletPageKeyFromPreview(preview: Element): ShellPageKey | null {
  if (!isWalletNavLabel(readActiveNavModuleLabel(preview))) {
    return null;
  }

  const menuItem = resolveWalletMenuItemLabel(preview);
  return `Wallet:${menuItem ?? DEFAULT_WALLET_MENU_ITEM}`;
}

const WALLET_SEND_PAGE_DOM_SELECTOR = '[data-wallet-send-recipient-row-trigger]';
const WALLET_RECEIVE_PAGE_DOM_SELECTOR = '[data-wallet-receive-page]';

function isWalletSendShellPage(preview: Element): boolean {
  if (preview.querySelector(WALLET_SEND_PAGE_DOM_SELECTOR)) return true;
  const menuItem = resolveWalletMenuItemLabel(preview);
  return Boolean(menuItem && isWalletSendMenuItem(menuItem));
}

function isWalletReceiveShellPage(preview: Element): boolean {
  if (preview.querySelector(WALLET_RECEIVE_PAGE_DOM_SELECTOR)) return true;
  const menuItem = resolveWalletMenuItemLabel(preview);
  return Boolean(menuItem && isWalletReceiveMenuItem(menuItem));
}

function resolveWalletSendPageKeyFromPreview(preview: Element): ShellPageKey | null {
  if (!isWalletSendShellPage(preview)) return null;
  return `Wallet:${WALLET_SEND_MENU_ITEM}`;
}

function resolveWalletReceivePageKeyFromPreview(preview: Element): ShellPageKey | null {
  if (!isWalletReceiveShellPage(preview)) return null;
  return `Wallet:${WALLET_RECEIVE_MENU_ITEM}`;
}

function resolveWaasPageKeyFromPreview(preview: Element): ShellPageKey | null {
  if (!isWaasNavLabel(readActiveNavModuleLabel(preview))) {
    return null;
  }

  const menuItem = resolveWaasMenuItemLabel(preview);
  if (!menuItem) {
    return isOrderModeModuleMenu(preview)
      ? 'WaaS:Order Record'
      : `WaaS:${DEFAULT_WAAS_MENU_ITEM}`;
  }

  return `WaaS:${menuItem}`;
}

function resolveReportPageKeyFromPreview(preview: Element): ShellPageKey | null {
  const toolbarTitle = readDataListToolbarTitle(preview);
  if (toolbarTitle && isReportModuleLabel(toolbarTitle)) {
    return 'Report:Report';
  }

  const menuLabel = readFocusedModuleMenuLabel(preview);
  if (menuLabel && isReportModuleLabel(menuLabel)) {
    return 'Report:Report';
  }

  return null;
}

function resolveTasksPageKeyFromPreview(preview: Element): ShellPageKey {
  const reportPageKey = resolveReportPageKeyFromPreview(preview);
  if (reportPageKey) {
    return reportPageKey;
  }

  const menuLabel = readFocusedModuleMenuLabel(preview);
  if (menuLabel) {
    const item = resolveTasksMenuItemLabel(menuLabel);
    if (item) {
      return `Tasks:${item}`;
    }
  }

  const toolbarTitle = readDataListToolbarTitle(preview);
  if (toolbarTitle) {
    const item = resolveTasksMenuItemLabel(toolbarTitle);
    if (item) {
      return `Tasks:${item}`;
    }
  }

  return 'Tasks:unknown';
}

export function resolvePageKeyFromDom(): ShellPageKey {
  const preview = document.querySelector('.app-preview');
  if (!preview) {
    return 'unknown:unknown';
  }

  const waasPageKey = resolveWaasPageKeyFromPreview(preview);
  if (waasPageKey) {
    return waasPageKey;
  }

  const paymentEnginePageKey = resolvePaymentEnginePageKeyFromPreview(preview);
  if (paymentEnginePageKey) {
    return paymentEnginePageKey;
  }

  const managePageKey = resolveManagePageKeyFromPreview(preview);
  if (managePageKey) {
    return managePageKey;
  }

  const developerPageKey = resolveDeveloperPageKeyFromPreview(preview);
  if (developerPageKey) {
    return developerPageKey;
  }

  const riskControlPageKey = resolveRiskControlPageKeyFromPreview(preview);
  if (riskControlPageKey) {
    return riskControlPageKey;
  }

  const walletSendPageKey = resolveWalletSendPageKeyFromPreview(preview);
  if (walletSendPageKey) {
    return walletSendPageKey;
  }

  const walletReceivePageKey = resolveWalletReceivePageKeyFromPreview(preview);
  if (walletReceivePageKey) {
    return walletReceivePageKey;
  }

  const walletPageKey = resolveWalletPageKeyFromPreview(preview);
  if (walletPageKey) {
    return walletPageKey;
  }

  if (preview.querySelector('.eds-data-list')) {
    return resolveTasksPageKeyFromPreview(preview);
  }

  const menuLabel = readFocusedModuleMenuLabel(preview);
  if (menuLabel?.toLowerCase().includes('preference') || menuLabel?.includes('偏好')) {
    return 'Account Settings:Preference';
  }

  return 'App:Shell';
}

export function readShellPageDisplayLabelFromDom(): string | null {
  const preview = document.querySelector('.app-preview');
  if (!preview) {
    return null;
  }

  const menuLabel = readFocusedModuleMenuLabel(preview);
  if (menuLabel) {
    return normalizeModuleMenuLabel(menuLabel);
  }

  const toolbarTitle = readDataListToolbarTitle(preview);
  return toolbarTitle ? normalizeModuleMenuLabel(toolbarTitle) : null;
}

export function resolveShellPageDisplayName(
  pageKey: ShellPageKey,
  ui: (key: string) => string,
): string {
  const [module, page] = pageKey.split(':');

  if (module === 'Tasks' && isTasksDataListMenuItem(page)) {
    return ui(page);
  }

  if (pageKey === 'Report:Report') {
    return ui('Report');
  }

  if (
    module === 'Payment Engine'
    || module === 'WaaS'
    || module === 'Manage'
    || module === 'Developer'
    || module === 'Risk Control'
    || module === 'Wallet'
  ) {
    if (
      pageKey === `Manage:${MANAGE_WEBHOOK_CONFIG_MENU_ITEM}`
      || page === MANAGE_WEBHOOK_CONFIG_MENU_ITEM
      || page === 'Webhook Config'
    ) {
      return ui('Webhook Config');
    }
    return ui(page);
  }

  if (pageKey === 'Account Settings:Preference') {
    return ui('Preference');
  }

  if (pageKey === 'App:Shell') {
    return ui('Tasks');
  }

  if (module === 'Tasks' && page === 'unknown') {
    return isChineseLocale(readAppLocale()) ? '未知页面' : 'Unknown page';
  }

  if (pageKey === 'unknown:unknown') {
    return isChineseLocale(readAppLocale()) ? '未知页面' : 'Unknown page';
  }

  return isChineseLocale(readAppLocale()) ? '未知页面' : 'Unknown page';
}

export function useShellPageKey(): Ref<ShellPageKey> {
  const pageKey = ref<ShellPageKey>(resolvePageKeyFromDom());
  let observer: MutationObserver | undefined;

  function sync() {
    pageKey.value = resolvePageKeyFromDom();
  }

  onMounted(() => {
    sync();
    observer = new MutationObserver(sync);
    const preview = document.querySelector('.app-preview');
    if (preview) {
      observer.observe(preview, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['class', 'aria-current', 'aria-pressed'],
      });
    }
  });

  onBeforeUnmount(() => {
    observer?.disconnect();
    observer = undefined;
  });

  return pageKey;
}

export function useShellPageContext() {
  const pageKey = useShellPageKey();
  const { ui } = useAppI18n();

  const pageDisplayName = computed(() => {
    const key = pageKey.value;
    if (key !== 'Tasks:unknown' && key !== 'unknown:unknown') {
      return resolveShellPageDisplayName(key, ui);
    }

    const fromDom = readShellPageDisplayLabelFromDom();
    if (fromDom) {
      const item = resolveTasksMenuItemLabel(fromDom);
      if (item) {
        return ui(item);
      }
      return fromDom;
    }

    return resolveShellPageDisplayName(key, ui);
  });

  const effectivePageKey = computed((): ShellPageKey => {
    const key = pageKey.value;
    const preview = document.querySelector('.app-preview');
    if (preview) {
      const walletSendKey = resolveWalletSendPageKeyFromPreview(preview);
      if (walletSendKey) return walletSendKey;
    }

    if (key !== 'Tasks:unknown' && key !== 'App:Shell' && key !== 'unknown:unknown') {
      return key;
    }

    const fromDom = readShellPageDisplayLabelFromDom();
    if (fromDom) {
      const item = resolveTasksMenuItemLabel(fromDom);
      if (item) {
        return `Tasks:${item}`;
      }
    }

    return key;
  });

  return {
    pageKey,
    effectivePageKey,
    pageDisplayName,
  };
}
