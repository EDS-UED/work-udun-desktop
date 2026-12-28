import { computed } from 'vue';
import { cregisWalletModuleMenuTitleFlotationItems } from '@eds/desktop-components';
import { definePersistedState, parseIndex } from '@/utils/definePersistedState';

const selectedFlotationIndex = definePersistedState<number>({
  id: 'wallet.selected-wallet-index',
  tier: 'preference',
  defaults: () => 0,
  parse: parseIndex(cregisWalletModuleMenuTitleFlotationItems.length - 1),
});

export function useWalletProjectStore() {
  const titleFlotationItems = computed(() => cregisWalletModuleMenuTitleFlotationItems);
  const titleFlotationSelectedIndex = computed(() => selectedFlotationIndex.value);

  function selectWalletByFlotationIndex(index: number) {
    if (index < 0 || index >= cregisWalletModuleMenuTitleFlotationItems.length) return;
    selectedFlotationIndex.value = index;
  }

  return {
    titleFlotationItems,
    titleFlotationSelectedIndex,
    selectWalletByFlotationIndex,
  };
}
