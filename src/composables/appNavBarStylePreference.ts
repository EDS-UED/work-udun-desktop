import { definePersistedState, parseOneOf } from '@/utils/definePersistedState';

/** 账户设置 · 左侧导航展示：简洁（仅图标）/ 专业（图标 + 模块文案）。 */
export type AppNavBarStylePreference = 'concise' | 'professional';

export const savedAppNavBarStyle = definePersistedState<AppNavBarStylePreference>({
  id: 'navBarStyle',
  tier: 'preference',
  defaults: () => 'concise',
  parse: parseOneOf<AppNavBarStylePreference>(['concise', 'professional']),
});

export function navBarShowModuleLabels(style: AppNavBarStylePreference): boolean {
  return style === 'professional';
}