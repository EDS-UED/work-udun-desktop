import { ref } from 'vue';
import { flushUserCreatedDataSync } from '@/utils/appUserCreatedDataSync';
import type { FeeRecordRow } from './feeRecordTypes';

/** 业务 mock 写入的费用记录（插入列表首页顶部）。 */
// @state user-data manage.fee-record-session
export const feeRecordSessionRows = ref<FeeRecordRow[]>([]);

let nextTransferSessionId = 0;

export type FeeRecordSessionPersistedState = {
  nextTransferSessionId: number;
  rows: FeeRecordRow[];
};

export function allocateFeeRecordTransferSessionId(): string {
  nextTransferSessionId += 1;
  flushUserCreatedDataSync();
  return `fee-session-transfer-${nextTransferSessionId}`;
}

export function exportFeeRecordSessionState(): FeeRecordSessionPersistedState {
  return {
    nextTransferSessionId,
    rows: [...feeRecordSessionRows.value],
  };
}

export function importFeeRecordSessionState(state: FeeRecordSessionPersistedState) {
  nextTransferSessionId =
    typeof state.nextTransferSessionId === 'number' && state.nextTransferSessionId >= 0
      ? state.nextTransferSessionId
      : 0;
  feeRecordSessionRows.value = Array.isArray(state.rows) ? [...state.rows] : [];
}

export function clearFeeRecordSessionState() {
  nextTransferSessionId = 0;
  feeRecordSessionRows.value = [];
}

export function prependFeeRecordSessionRows(rows: readonly FeeRecordRow[]) {
  feeRecordSessionRows.value = [...rows, ...feeRecordSessionRows.value];
  flushUserCreatedDataSync();
}

export function patchFeeRecordSessionRow(id: string, patch: Partial<FeeRecordRow>) {
  feeRecordSessionRows.value = feeRecordSessionRows.value.map((row) =>
    row.id === id ? { ...row, ...patch } : row,
  );
  flushUserCreatedDataSync();
}
