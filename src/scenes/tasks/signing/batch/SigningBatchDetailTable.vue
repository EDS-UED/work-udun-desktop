<script setup lang="ts">
import { computed } from 'vue';
import type { DataGridColumn, DataGridItem } from '@eds/desktop-components';
import { EMPTY_DISPLAY } from '@/utils/formatEmptyDisplay';
import { formatGroupedTrimmedAmount } from '@/utils/formatGroupedDisplay';
import { useAppI18n } from '@/composables/useAppI18n';
import AppSceneDataGrid from '@/scenes/shared/data-grid/AppSceneDataGrid.vue';
import { DATA_GRID_COLUMN_WIDTH } from '@/scenes/shared/data-grid/dataGridColumnWidths';
import { computeBatchDataListHeight } from './batchDataListLayout';
import { resolveBatchDetailRemark } from './batchDetailRemarkDisplay';
import { BATCH_INELIGIBLE_REASON_LABELS } from './evaluateBatchEligibility';
import type { BatchIneligibleReasonFilter } from './batchIneligibleReasonFilter';
import type { BatchIneligibleReason, SigningBatchRowModel } from './types';
import styles from './batchSigning.shared.module.css';

const props = withDefaults(
  defineProps<{
    rows: SigningBatchRowModel[];
    fill?: boolean;
    showIneligibleReasonColumn?: boolean;
    ineligibleReasonByRowIndex?: ReadonlyMap<number, BatchIneligibleReason>;
    ineligibleReasonFilter?: BatchIneligibleReasonFilter;
    ineligibleReasonFilterGroups?: Array<{ reason: BatchIneligibleReason; count: number }>;
    ineligibleReasonTotalCount?: number;
  }>(),
  {
    fill: false,
    showIneligibleReasonColumn: false,
    ineligibleReasonByRowIndex: () => new Map(),
    ineligibleReasonFilter: 'all',
    ineligibleReasonFilterGroups: () => [],
    ineligibleReasonTotalCount: 0,
  },
);

defineEmits<{
  'update:ineligibleReasonFilter': [value: BatchIneligibleReasonFilter];
}>();

const { ui } = useAppI18n();
const listHeightPx = computed(() => computeBatchDataListHeight(props.rows.length));

const columns = computed((): DataGridColumn[] => {
  const next: DataGridColumn[] = [
    { key: 'index', label: '#', type: 'index', width: DATA_GRID_COLUMN_WIDTH.index, fixed: 'left' },
    { key: 'sender', label: ui('Sender'), width: DATA_GRID_COLUMN_WIDTH.sender },
    { key: 'receiver', label: ui('To Address'), width: DATA_GRID_COLUMN_WIDTH.receiver },
    { key: 'amount', label: ui('Amount'), type: 'amount', width: DATA_GRID_COLUMN_WIDTH.amount },
    { key: 'operationType', label: ui('Operation Type'), width: DATA_GRID_COLUMN_WIDTH.custom },
  ];
  if (props.showIneligibleReasonColumn) {
    next.push({
      key: 'ineligibleReason',
      label: ui('Reason'),
      width: DATA_GRID_COLUMN_WIDTH.custom,
      align: 'right',
    });
  }
  next.push({ key: 'remark', label: ui('Remark'), width: DATA_GRID_COLUMN_WIDTH.custom });
  return next;
});

const gridRows = computed((): DataGridItem[] =>
  props.rows.map((row) => {
    const reason = props.ineligibleReasonByRowIndex.get(row.rowIndex);
    return {
      id: String(row.rowIndex),
      sender: row.sender.displayLine || row.sender.address,
      receiver: row.receiver.displayLine || row.receiver.address,
      amount: `${formatGroupedTrimmedAmount(row.amountCrypto)} ${row.symbol}`,
      operationType: row.businessType,
      ineligibleReason: reason != null ? ui(BATCH_INELIGIBLE_REASON_LABELS[reason]) : '',
      remark: resolveBatchDetailRemark(row.rowIndex) || EMPTY_DISPLAY,
    };
  }),
);
</script>

<template>
  <div
    :class="[
      styles.batchDetailDataList,
      fill && styles.batchDetailDataListFill,
    ]"
    :style="fill ? undefined : { height: `${listHeightPx}px` }"
  >
    <AppSceneDataGrid :columns="columns" :rows="gridRows" />
  </div>
</template>
