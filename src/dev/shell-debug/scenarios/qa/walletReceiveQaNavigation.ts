import { selectAppShellModuleMenuItem } from '@/app/appShellMenuNavigation';
import { UI_TEXT_ZH_CN } from '@/i18n/uiTextZhCN';
import { WALLET_RECEIVE_MENU_ITEM } from '@/scenes/wallet/walletMenuData';

function readShellDebugAppLocale(): 'zh-CN' | 'zh-TW' | 'en' {
  const lang = document.documentElement.lang.trim();
  if (lang === 'zh-CN' || lang === 'zh-TW') return lang;
  return 'en';
}

function resolveMenuItemLabel(catalogKey: string): string {
  const locale = readShellDebugAppLocale();
  if (locale === 'zh-CN') {
    return UI_TEXT_ZH_CN[catalogKey as keyof typeof UI_TEXT_ZH_CN] ?? catalogKey;
  }
  return catalogKey;
}

function isWalletModuleNavActive(preview: Element): boolean {
  const active = preview.querySelector(
    '.eds-nav-bar-module button[aria-current="page"], .eds-nav-bar-module a[aria-current="page"], .eds-nav-bar-module button[aria-pressed="true"], .eds-nav-bar-module a[aria-pressed="true"]',
  );
  const label = active?.getAttribute('aria-label')?.trim() ?? '';
  if (!label) return false;
  return label === 'Wallet' || label === resolveMenuItemLabel('Wallet');
}

function clickNavBarModule(catalogKey: string) {
  const preview = document.querySelector('.app-preview');
  if (!preview) return;

  const candidates = new Set(
    [catalogKey, resolveMenuItemLabel(catalogKey)].map((item) => item.replace(/\s+/g, ' ').trim()),
  );

  for (const button of preview.querySelectorAll('.eds-nav-bar-module button, .eds-nav-bar-module a')) {
    const aria = button.getAttribute('aria-label')?.replace(/\s+/g, ' ').trim();
    if (!aria || !candidates.has(aria)) continue;
    (button as HTMLElement).click();
    return;
  }
}

/** Shell Debug QA：钱包 → 接收。 */
export function navigateToWalletReceive() {
  const preview = document.querySelector('.app-preview');
  if (preview && !isWalletModuleNavActive(preview)) {
    clickNavBarModule('Wallet');
  }
  selectAppShellModuleMenuItem(WALLET_RECEIVE_MENU_ITEM);
}