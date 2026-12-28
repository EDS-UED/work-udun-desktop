<script setup lang="ts">
import { computed } from 'vue';
import type { DataGridColumn, DataGridItem } from '@eds/desktop-components';
import { formatGroupedTrimmedAmount } from '@/utils/formatGroupedDisplay';
import { useAppI18n } from '@/composables/useAppI18n';
import { useDataListUserTimeColumnTitle } from '@/composables/useDataListUserTimeColumnTitle';
import AppSceneDataGrid from '@/scenes/shared/data-grid/AppSceneDataGrid.vue';
import { DATA_GRID_COLUMN_WIDTH } from '@/scenes/shared/data-grid/dataGridColumnWidths';
import { buildAmountRowValues } from '../../list-field/tasksListFieldAmountRowData';
import { buildTasksListFieldCurrencyCustomize } from '../../list-field/tasksListFieldCurrencyDefaults';
import { computeBatchDataListHeight } from './batchDataListLayout';
import {
  BATCH_PROGRESS_EMPTY_DISPLAY,
  formatProgressListFieldDatetime,
} from './batchProgressListFieldDisplay';
import type { BatchSigningFailReason, BatchSigningTaskRow } from './types';
import styles from './batchSigning.shared.module.css';

const props = withDefaults(
  defineProps<{
    rows: BatchSigningTaskRow[];
    fill?: boolean;
  }>(),
  {
    fill: false,
  },
);

const { ui } = useAppI18n();
const createdTimeColumnTitle = useDataListUserTimeColumnTitle('Created Time');

const FAIL_REASON_LABELS: Record<BatchSigningFailReason, string> = {
  'already-processed': 'Transaction Already Processed',
  'quota-insufficient': 'Insufficient Withdrawal Limit',
  'balance-insufficient': 'Insufficient balance',
  'miner-fee-insufficient': 'Insufficient miner fee',
  'sign-failed': 'Signing failed',
  'broadcast-failed': 'Broadcast failed',
  'mpc-network-error': 'MPC network error',
  'data-error': 'Data error',
};

const ROW_STATUS_LABELS: Record<BatchSigningTaskRow['status'], string> = {
  pending: 'Pending Signature',
  signing: 'Signing in progress',
  broadcasting: 'Broadcasting',
  success: 'Broadcast Successful',
  failed: 'Failed',
};

const listHeightPx = computed(() => computeBatchDataListHeight(props.rows.length));

const columns = computed((): DataGridColumn[] => [
  { key: 'index', label: '#', type: 'index', width: DATA_GRID_COLUMN_WIDTH.index, fixed: 'left' },
  { key: 'amount', label: ui('Amount'), type: 'amount', width: DATA_GRID_COLUMN_WIDTH.amount },
  { key: 'minerFee', label: ui('Miner Fee'), type: 'fee', width: DATA_GRID_COLUMN_WIDTH.fee },
  { key: 'receiver', label: ui('To Address'), width: DATA_GRID_COLUMN_WIDTH.receiver },
  { key: 'txHash', label: ui('Transaction hash'), width: DATA_GRID_COLUMN_WIDTH.hash },
  { key: 'createdTime', label: createdTimeColumnTitle.value, type: 'time', width: DATA_GRID_COLUMN_WIDTH.time },
  { key: 'status', label: ui('Status'), type: 'status', width: DATA_GRID_COLUMN_WIDTH.status, align: 'center' },
]);

const gridRows = computed((): DataGridItem[] =>
  props.rows.map((row) => {
    const amount = buildAmountRowValues(row.rowIndex, 'Signing');
    const currency = buildTasksListFieldCurrencyCustomize(row.rowIndex, '', 'Signing');
    const statusLabel = row.status === 'failed' ? ui('Failed') : ui(ROW_STATUS_LABELS[row.status]);
    const failFeedback =
      row.status === 'failed' && row.failReason ? ui(FAIL_REASON_LABELS[row.failReason]) : '';
    return {
      id: String(row.rowIndex),
      amount: `${formatGroupedTrimmedAmount(amount.cryptoValue)} ${amount.cryptoSymbol}`,
      minerFee: row.minerFeeDisplay?.trim() || BATCH_PROGRESS_EMPTY_DISPLAY,
      receiver: String(currency.toAddress1 ?? ''),
      txHash: row.txHash?.trim() || BATCH_PROGRESS_EMPTY_DISPLAY,
      createdTime: formatProgressListFieldDatetime(row.updatedAt),
      status: failFeedback ? `${statusLabel} ${failFeedback}` : statusLabel,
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
