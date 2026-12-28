import { ref } from 'vue';
import { copyToClipboard } from '@eds/desktop-components/utils/copyToClipboard';

// @state runtime — 复制反馈态
const copiedRowId = ref<string | null>(null);
let copiedResetTimer: ReturnType<typeof setTimeout> | undefined;

export function useWalletAddressRowCopy() {
  async function copyAddressForRow(rowId: string, address: string): Promise<boolean> {
    const value = address.trim();
    if (!value) return false;

    const copied = await copyToClipboard(value);
    if (!copied) return false;

    copiedRowId.value = rowId;
    if (copiedResetTimer) clearTimeout(copiedResetTimer);
    copiedResetTimer = setTimeout(() => {
      if (copiedRowId.value === rowId) copiedRowId.value = null;
    }, 2000);
    return true;
  }

  function isRowCopyActive(rowId: string): boolean {
    return copiedRowId.value === rowId;
  }

  return {
    copiedRowId,
    copyAddressForRow,
    isRowCopyActive,
  };
}