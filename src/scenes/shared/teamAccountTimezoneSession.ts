import { computed } from 'vue';
import { definePersistedState, parseIndex } from '@/utils/definePersistedState';
import { resolveToolbarTimezoneOffsetLabel, TOOLBAR_TIMEZONE_ITEMS } from './toolbarTimezoneItems';

const selectedIndex = definePersistedState<number>({
  id: 'team-account-timezone-index',
  tier: 'preference',
  defaults: () => 0,
  parse: parseIndex(TOOLBAR_TIMEZONE_ITEMS.length - 1),
  legacyLocalStorageKeys: ['udun-team-account-timezone-index-v1'],
});

/** 团队账户 · 费用记录 / Gas 代付记录 / 概览时区设置（团队统一标准）。 */
export function useTeamAccountTimezoneSelection() {
  const offsetLabel = computed(() => resolveToolbarTimezoneOffsetLabel(selectedIndex.value));
  return {
    selectedIndex,
    offsetLabel,
  };
}
