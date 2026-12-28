import { computed, type WritableComputedRef } from 'vue';
import { definePersistedState, parseIndex, parseRecord } from '@/utils/definePersistedState';
import { DATA_LIST_FIGMA_PAGE_SIZE_OPTIONS } from '@/scenes/tasks/tasksDataListPageData';

/** 各列表「每页条数」档位索引（scope → `DATA_LIST_FIGMA_PAGE_SIZE_OPTIONS` 下标）。 */
const pageSizeLevelByScope = definePersistedState<Record<string, number>>({
  id: 'data-list.page-size-level',
  tier: 'preference',
  defaults: () => ({}),
  parse: parseRecord(parseIndex(DATA_LIST_FIGMA_PAGE_SIZE_OPTIONS.length - 1)),
});

/**
 * EgPaginer `settingsLevelIndex` 的持久化来源；scope 按列表族区分（同族多菜单共用一档）。
 * 档位为 0（默认）时不落盘。
 */
export function useDataListPageSizeLevel(scope: string): WritableComputedRef<number> {
  return computed({
    get: () => pageSizeLevelByScope.value[scope] ?? 0,
    set: (index) => {
      const { [scope]: _previous, ...rest } = pageSizeLevelByScope.value;
      pageSizeLevelByScope.value = index > 0 ? { ...rest, [scope]: index } : rest;
    },
  });
}
