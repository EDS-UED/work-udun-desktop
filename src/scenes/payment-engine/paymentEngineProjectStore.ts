import { computed } from 'vue';
import { cregisModuleMenuTitleFlotationItems } from '@eds/desktop-components';
import { definePersistedState, parseIndex } from '@/utils/definePersistedState';

/** 支付引擎项目浮层与 EDS `cregisModuleMenuTitleFlotationItems` 对齐；仅跟踪选中索引。 */
const selectedFlotationIndex = definePersistedState<number>({
  id: 'payment-engine.selected-project-index',
  tier: 'preference',
  defaults: () => 0,
  parse: parseIndex(cregisModuleMenuTitleFlotationItems.length - 1),
});

export function usePaymentEngineProjectStore() {
  const titleFlotationItems = computed(() => cregisModuleMenuTitleFlotationItems);
  const titleFlotationSelectedIndex = computed(() => selectedFlotationIndex.value);

  function selectProjectByFlotationIndex(index: number) {
    if (index < 0 || index >= cregisModuleMenuTitleFlotationItems.length) return;
    selectedFlotationIndex.value = index;
  }

  return {
    titleFlotationItems,
    titleFlotationSelectedIndex,
    selectProjectByFlotationIndex,
  };
}
