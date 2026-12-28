<script setup lang="ts">
import { computed } from 'vue';
import type { DataGridColumn, DataGridItem } from '@eds/desktop-components';
import { useAppI18n } from '@/composables/useAppI18n';
import AppSceneDataGrid from '@/scenes/shared/data-grid/AppSceneDataGrid.vue';
import { DATA_GRID_COLUMN_WIDTH } from '@/scenes/shared/data-grid/dataGridColumnWidths';
import { formatGroupedTrimmedAmount } from '@/utils/formatGroupedDisplay';
import batchStyles from '@/scenes/tasks/signing/batch/batchSigning.shared.module.css';
import type { TransactionRecordParallelOutDetailLine } from './transactionRecordParallelOutDetailTypes';

const props = defineProps<{
  lines: TransactionRecordParallelOutDetailLine[];
}>();

const { ui } = useAppI18n();

const columns = computed((): DataGridColumn[] => [
  { key: 'index', label: '#', type: 'index', width: DATA_GRID_COLUMN_WIDTH.index, fixed: 'left' },
  { key: 'amount', label: ui('Transaction Amount'), type: 'amount', width: DATA_GRID_COLUMN_WIDTH.amount },
  { key: 'transactionType', label: ui('Transaction Type'), width: DATA_GRID_COLUMN_WIDTH.custom },
  { key: 'sender', label: ui('Sender'), width: DATA_GRID_COLUMN_WIDTH.sender },
  { key: 'receiver', label: ui('Receiver'), width: DATA_GRID_COLUMN_WIDTH.receiver, align: 'right' },
]);

const rows = computed((): DataGridItem[] =>
  props.lines.map((line) => ({
    id: line.id,
    amount: `${formatGroupedTrimmedAmount(line.amount)} ${line.symbol}`,
    transactionType: line.transactionType,
    sender: line.fromAddress,
    receiver: line.toAddress,
  })),
);
</script>

<template>
  <div :class="[batchStyles.batchDetailDataList, batchStyles.batchDetailDataListFill]">
    <AppSceneDataGrid :columns="columns" :rows="rows" />
  </div>
</template>
