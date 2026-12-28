import { watch } from 'vue';
import { applyTheme, initThemeProvider, type ThemeMode } from '@eds/desktop-components';
import { definePersistedState, parseOneOf } from '@/utils/definePersistedState';

/** 账户设置 · 主题偏好；Shell Debug 预览切换不写入。 */
export const savedAppTheme = definePersistedState<ThemeMode>({
  id: 'theme',
  tier: 'preference',
  defaults: () => 'light',
  parse: parseOneOf<ThemeMode>(['light', 'dark']),
});

/** 须在 `initUserCreatedDataModules()` 之后调用；`index.html` 预置 `data-theme`，先覆盖再交给 EDS provider 读取。 */
export function initAppTheme() {
  applyTheme(savedAppTheme.value);
  initThemeProvider();
  watch(savedAppTheme, (next) => applyTheme(next));
}
