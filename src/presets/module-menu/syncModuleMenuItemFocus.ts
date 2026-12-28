import { nextTick } from 'vue';
import type { AppLocale } from '@/composables/useAppLocale';
import { resolveEnglishUiText, translateUiText } from '@/i18n/translateUiText';

/** Udun / Cregis 模块菜单 tier-2 父级 catalog。用正向翻译匹配展示文案，避免「异常回调」反查成 Callback Error。 */
const MODULE_MENU_TIER2_PARENT_CATALOG_KEYS = [
  'Transaction Record',
  'Collection Record',
  'Transactions',
  'AML',
  'Team Account Balance',
  'Webhook',
  'Error Callback',
  'History Callback',
] as const;

function resolveTier2ParentCatalogFromDisplay(display: string, locale: AppLocale): string {
  const trimmed = display.trim();
  if (!trimmed) return trimmed;
  for (const key of MODULE_MENU_TIER2_PARENT_CATALOG_KEYS) {
    if (key === trimmed || translateUiText(locale, key) === trimmed) return key;
  }
  return resolveEnglishUiText(locale, trimmed) || trimmed;
}

function findMenuItemButtonByDisplayLabel(
  root: ParentNode,
  displayLabel: string,
): HTMLButtonElement | null {
  const target = displayLabel.trim();
  for (const button of root.querySelectorAll('button.eds-module-menu-item')) {
    const labelEl = button.querySelector('[class*="itemLabel"]');
    if (labelEl?.textContent?.trim() !== target) continue;
    if (button instanceof HTMLButtonElement) {
      return button;
    }
  }
  return null;
}

function resolveTier2BranchParentFromSubitemNode(
  node: HTMLElement | null,
  locale: AppLocale,
): string | null {
  if (!node) return null;
  const subList = node.closest('[class*="itemSubList"]');
  if (!subList) return null;
  const branch = subList.closest('[class*="itemBranch"]');
  if (!branch) return null;
  const parentButton = branch.querySelector(':scope > button.eds-module-menu-item');
  if (!(parentButton instanceof HTMLButtonElement)) return null;
  const display = parentButton.querySelector('[class*="itemLabel"]')?.textContent?.trim() ?? '';
  if (!display) return null;
  return resolveTier2ParentCatalogFromDisplay(display, locale);
}

/** 点击 tier-2 子项时解析父级英文 catalog（Error Callback / History Callback 等）。 */
export function resolveModuleMenuTier2BranchParentEnglish(
  target: EventTarget | null,
  locale: AppLocale,
): string | null {
  return resolveTier2BranchParentFromSubitemNode(target as HTMLElement | null, locale);
}

/** item-select 时按当前聚焦子项反查 tier-2 父级（与 Webhook Push / API Callback 分流对齐）。 */
export function readModuleMenuTier2BranchParentFromFocusedSubitem(
  locale: AppLocale,
  root: ParentNode | null = document.querySelector('.app-preview'),
): string | null {
  if (!root) return null;
  const focused = root.querySelector<HTMLElement>(
    '.eds-module-menu-item[aria-pressed="true"], .eds-module-menu-item[class*="itemFocused"]',
  );
  return resolveTier2BranchParentFromSubitemNode(focused, locale);
}

/** 与 EgModuleMenu 聚焦对齐：按已翻译菜单文案点击对应 `button.eds-module-menu-item`。 */
export function syncModuleMenuItemFocus(displayLabel: string) {
  void nextTick(() => {
    const preview = document.querySelector('.app-preview');
    if (!preview) return;

    const button = findMenuItemButtonByDisplayLabel(preview, displayLabel);
    button?.click();
  });
}

/**
 * tier-2 分支展开后聚焦子项（避免与同级其它「历史记录」等重复译文项冲突）。
 * @param branchCatalogLabel 父级英文 catalog（如 Collection Record）
 * @param subitemCatalogLabel 子项英文 catalog（如 Collection History）
 */
/** EgModuleMenu tier-2 父级在点击后的 `aria-expanded`（EDS 已先 toggle）。 */
export function isModuleMenuBranchExpandedByCatalog(
  branchCatalogLabel: string,
  translate: (catalogLabel: string) => string,
  root: ParentNode | null = document.querySelector('.app-preview'),
): boolean {
  if (!root) return false;

  const branchDisplay = translate(branchCatalogLabel).trim();

  for (const branch of root.querySelectorAll('[class*="itemBranch"]')) {
    const parentButton = branch.querySelector(':scope > button.eds-module-menu-item');
    if (!(parentButton instanceof HTMLButtonElement)) continue;

    const parentLabel = parentButton
      .querySelector('[class*="itemLabel"]')
      ?.textContent?.trim();
    if (parentLabel !== branchDisplay) continue;

    return parentButton.getAttribute('aria-expanded') === 'true';
  }

  return false;
}

export function syncModuleMenuBranchSubitemFocus(
  branchCatalogLabel: string,
  subitemCatalogLabel: string,
  translate: (catalogLabel: string) => string,
) {
  void nextTick(() => {
    const preview = document.querySelector('.app-preview');
    if (!preview) return;

    const branchDisplay = translate(branchCatalogLabel).trim();
    const subitemDisplay = translate(subitemCatalogLabel).trim();

    for (const branch of preview.querySelectorAll('[class*="itemBranch"]')) {
      const parentButton = branch.querySelector(':scope > button.eds-module-menu-item');
      if (!(parentButton instanceof HTMLButtonElement)) continue;

      const parentLabel = parentButton
        .querySelector('[class*="itemLabel"]')
        ?.textContent?.trim();
      if (parentLabel !== branchDisplay) continue;

      const subList = branch.querySelector('[class*="itemSubList"]');
      if (!subList) continue;

      const subButton = findMenuItemButtonByDisplayLabel(subList, subitemDisplay);
      if (subButton) {
        subButton.click();
        return;
      }
    }

    syncModuleMenuItemFocus(subitemDisplay);
  });
}
