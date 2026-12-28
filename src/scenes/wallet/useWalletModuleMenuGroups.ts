import { computed } from 'vue';
import type { ModuleMenuPresetGroup } from '@eds/desktop-components';
import { getCregisModuleMenuGroups } from '@eds/desktop-components';

/**
 * 钱包模块菜单：归集记录子项与 WaaS 对齐为 `Collection History` / `Collection Processing`；
 * 交易记录 `History` → `Wallet Transaction History`（与 WaaS 交易历史列表区分）。
 */
function remapWalletModuleMenuGroups(
  groups: readonly ModuleMenuPresetGroup[],
): ModuleMenuPresetGroup[] {
  return groups.map((group) => ({
    ...group,
    items: group.items.map((item) => {
      if (item.label === 'Collection Record' && item.subitems?.length) {
        return {
          ...item,
          subitems: item.subitems.map((subitem) => {
            if (subitem.label === 'History') {
              return { ...subitem, label: 'Collection History' };
            }
            if (subitem.label === 'Processing') {
              return { ...subitem, label: 'Collection Processing' };
            }
            return subitem;
          }),
        };
      }
      if (item.label === 'Transaction Record' && item.subitems?.length) {
        return {
          ...item,
          subitems: item.subitems.map((subitem) => {
            if (subitem.label === 'History') {
              return { ...subitem, label: 'Wallet Transaction History' };
            }
            if (subitem.label === 'Processing') {
              return { ...subitem, label: 'Wallet Transaction Processing' };
            }
            return subitem;
          }),
        };
      }
      return item;
    }),
  }));
}

export function useWalletModuleMenuGroups() {
  return computed<ModuleMenuPresetGroup[] | undefined>(() => {
    const groups = getCregisModuleMenuGroups('Wallet');
    if (!groups) return undefined;
    return remapWalletModuleMenuGroups(groups);
  });
}