import { ref } from 'vue';
import { showAppEndFeedback } from '@/composables/appEndFeedback';

const REFRESH_FUNDS_VISIBLE_MS = 2000;

// @state runtime — 刷新动画进行态
const refreshingRowIds = ref<ReadonlySet<string>>(new Set());
// @state runtime — 刷新动画进行态
const rowTimers = new Map<string, ReturnType<typeof setTimeout>>();

function setRefreshingRow(rowId: string, active: boolean) {
  const next = new Set(refreshingRowIds.value);
  if (active) next.add(rowId);
  else next.delete(rowId);
  refreshingRowIds.value = next;
}

export function useWalletAddressRefreshFunds() {
  function startRefreshFunds(rowId: string) {
    const id = rowId.trim();
    if (!id || refreshingRowIds.value.has(id)) return;

    setRefreshingRow(id, true);

    const existing = rowTimers.get(id);
    if (existing !== undefined) clearTimeout(existing);

    rowTimers.set(
      id,
      setTimeout(() => {
        rowTimers.delete(id);
        setRefreshingRow(id, false);
        showAppEndFeedback('Success');
      }, REFRESH_FUNDS_VISIBLE_MS),
    );
  }

  function isRowRefreshFundsLoading(rowId: string): boolean {
    return refreshingRowIds.value.has(rowId.trim());
  }

  return {
    refreshingRowIds,
    startRefreshFunds,
    isRowRefreshFundsLoading,
  };
}