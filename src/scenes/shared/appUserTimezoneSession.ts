import { computed } from 'vue';
import { definePersistedState, parseIndex } from '@/utils/definePersistedState';
import { resolveToolbarTimezoneOffsetLabel, TOOLBAR_TIMEZONE_ITEMS } from './toolbarTimezoneItems';

const selectedIndex = definePersistedState<number>({
  id: 'user-timezone-index',
  tier: 'preference',
  defaults: () => 0,
  parse: parseIndex(TOOLBAR_TIMEZONE_ITEMS.length - 1),
  legacyLocalStorageKeys: ['udun-user-timezone-index-v1'],
});

/** 偏好设置 · 个人时区（全局 EgDataList 列头/展示基准）。 */
export function useAppUserTimezoneSelection() {
  const offsetLabel = computed(() => resolveToolbarTimezoneOffsetLabel(selectedIndex.value));
  return {
    selectedIndex,
    offsetLabel,
  };
}
