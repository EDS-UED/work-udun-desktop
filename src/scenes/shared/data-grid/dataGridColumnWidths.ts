import type { DataGridColumn } from '@eds/desktop-components';

/** EDS `DataGrid` · `INDEX_COLUMN_WIDTH`；Showcase `buildDataGridColumns` 同源（`indexColumn` 内边距 spacing-6）。 */
export const DATA_GRID_INDEX_COLUMN_WIDTH = 64;

/** Showcase DataGrid 列宽真源（dataGridPreviewData · DATA_GRID_COLUMN_TYPE_META）。 */
export const DATA_GRID_COLUMN_WIDTH = {
  index: DATA_GRID_INDEX_COLUMN_WIDTH,
  amount: 280,
  time: 192,
  address: 430,
  sender: 430,
  receiver: 430,
  hash: 430,
  serial: 192,
  initiator: 220,
  fee: 124,
  status: 116,
  network: 200,
  callback: 210,
  ip: 114,
  custom: 160,
} as const;

/** 序号列 `#`：宽 64 · 默认冻左 · 不可钉选/排序（与 EgDataGrid 内置规则一致）。 */
export function buildDataGridIndexColumn(
  options?: { freezeLeft?: boolean },
): DataGridColumn {
  const freezeLeft = options?.freezeLeft !== false;
  return {
    key: 'index',
    label: '#',
    type: 'index',
    width: DATA_GRID_INDEX_COLUMN_WIDTH,
    ...(freezeLeft ? { fixed: 'left' as const } : {}),
    pinnable: false,
    sortable: false,
  };
}

export function parseDataListMinWidthPx(minWidth: string | undefined, fallback = 160): number {
  const parsed = Number(String(minWidth ?? '').replace(/px$/i, '').trim());
  if (!Number.isFinite(parsed) || parsed <= 0) return fallback;
  return Math.max(96, Math.round(parsed));
}
