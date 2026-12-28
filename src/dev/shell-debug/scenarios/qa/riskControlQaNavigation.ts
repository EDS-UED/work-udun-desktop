import { nextTick } from 'vue';
import { selectAppShellModuleMenuItem } from '@/app/appShellMenuNavigation';
import { UI_TEXT_ZH_CN } from '@/i18n/uiTextZhCN';

export type RiskControlQaSubmenuCatalogKey = 'Query Records' | 'Auto Rules';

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

function isRiskControlModuleNavActive(preview: Element): boolean {
  const active = preview.querySelector(
    '.eds-nav-bar-module button[aria-current="page"], .eds-nav-bar-module a[aria-current="page"], .eds-nav-bar-module button[aria-pressed="true"], .eds-nav-bar-module a[aria-pressed="true"]',
  );
  const label = active?.getAttribute('aria-label')?.trim() ?? '';
  if (!label) return false;
  return label === 'Risk Control' || label === resolveMenuItemLabel('Risk Control');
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

async function waitMenuSelectionSettle() {
  await nextTick();
  await new Promise<void>((resolve) => {
    requestAnimationFrame(() => resolve());
  });
  await new Promise<void>((resolve) => {
    requestAnimationFrame(() => resolve());
  });
}

/**
 * Shell Debug QA：顶栏进入风控 → catalog 选中 AML 子项（查询记录 / 自动规则）。
 * 禁止 DOM 点击 AML 父级（已展开时再点会收起并回到「策略」）。
 */
export async function navigateToRiskControlAmlSubmenu(catalogKey: RiskControlQaSubmenuCatalogKey) {
  const preview = document.querySelector('.app-preview');
  if (preview && !isRiskControlModuleNavActive(preview)) {
    clickNavBarModule('Risk Control');
    await waitMenuSelectionSettle();
  }

  selectAppShellModuleMenuItem(catalogKey);
  await waitMenuSelectionSettle();
}