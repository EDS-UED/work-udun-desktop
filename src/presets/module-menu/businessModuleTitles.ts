import {
  DEFAULT_UDUN_MODULE_MENU_BUSINESS_TITLE,
  udunModuleMenuBusinessTitles,
  udunNavBarAppEntries,
  udunNavBarModules,
  type UdunModuleMenuBusinessTitle,
} from '@eds/desktop-components';

export type { UdunModuleMenuBusinessTitle };
export { DEFAULT_UDUN_MODULE_MENU_BUSINESS_TITLE };

/** UDun：无 Module Menu 的 Nav 聚焦（账单整页、底部工具按钮等）。 */
export const udunNavLabelsWithoutModuleMenu = ['Bill'] as const;

/** 账户设置入口（无 UDun Module Menu 模块名，由 AppShell 专处理）。 */
export const UDUN_NAV_SETTINGS_LABEL = 'Settings';

const NAV_UTILITY_LABELS = new Set(['Notice', 'Earphone', 'Lock', UDUN_NAV_SETTINGS_LABEL]);

/** Nav Bar 按钮 aria-label → UDun Module Menu 业务模块名。 */
export function resolveNavChromeLabelToModuleMenuTitle(
  label: string,
): UdunModuleMenuBusinessTitle | null {
  const trimmed = label.trim();

  if ((udunModuleMenuBusinessTitles as readonly string[]).includes(trimmed)) {
    return trimmed as UdunModuleMenuBusinessTitle;
  }

  return null;
}

export type NavBarClickState = {
  /** Module Menu / 主内容路由用英文 key。 */
  navLabel: string;
  moduleTitle: UdunModuleMenuBusinessTitle | null;
};

/**
 * Nav 模块点击：用 preset 英文 key 正向匹配，避免译文字符串误解析。
 */
export function resolveNavBarClickState(
  ariaLabel: string,
  translate: (key: string) => string,
): NavBarClickState | null {
  const trimmed = ariaLabel.trim();
  if (!trimmed) return null;

  if (NAV_UTILITY_LABELS.has(trimmed)) {
    return { navLabel: trimmed, moduleTitle: null };
  }

  for (const entry of [...udunNavBarModules, ...udunNavBarAppEntries]) {
    const key = entry.label;
    if (trimmed !== key && trimmed !== translate(key)) continue;

    const moduleTitle = (udunModuleMenuBusinessTitles as readonly string[]).includes(key)
      ? (key as UdunModuleMenuBusinessTitle)
      : null;
    return { navLabel: key, moduleTitle };
  }

  const moduleTitle = resolveNavChromeLabelToModuleMenuTitle(trimmed);
  if (moduleTitle) {
    return { navLabel: moduleTitle, moduleTitle };
  }

  return null;
}

export function navLabelShouldHideModuleMenu(label: string): boolean {
  return (udunNavLabelsWithoutModuleMenu as readonly string[]).includes(label.trim());
}