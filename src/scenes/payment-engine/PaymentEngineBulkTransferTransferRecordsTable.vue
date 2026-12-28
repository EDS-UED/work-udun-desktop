<script setup lang="ts">
import { computed } from 'vue';
import type { DataGridColumn, DataGridItem } from '@eds/desktop-components';
import { useAppI18n } from '@/composables/useAppI18n';
import { useDataListUserTimeColumnTitle } from '@/composables/useDataListUserTimeColumnTitle';
import AppSceneDataGrid from '@/scenes/shared/data-grid/AppSceneDataGrid.vue';
import { DATA_GRID_COLUMN_WIDTH } from '@/scenes/shared/data-grid/dataGridColumnWidths';
import { formatGroupedTrimmedAmount } from '@/utils/formatGroupedDisplay';
import batchStyles from '@/scenes/tasks/signing/batch/batchSigning.shared.module.css';
import { buildPaymentEngineBulkTransferLineStatusCustomize } from './paymentEngineBulkTransferLineStatusCustomize';
import { computeBulkTransferDataListHeight } from './paymentEngineBulkTransferDetailLayout';
import type { PaymentEngineBulkTransferLineRecord } from './paymentEngineRecordConfigs';

const props = withDefaults(
  defineProps<{
    lines: readonly PaymentEngineBulkTransferLineRecord[];
    fill?: boolean;
  }>(),
  { fill: false },
);

const { ui } = useAppI18n();
const onchainTimeColumnTitle = useDataListUserTimeColumnTitle('Transfer On-chain Transaction Time');
const listHeightPx = computed(() => computeBulkTransferDataListHeight(props.lines.length));

const columns = computed((): DataGridColumn[] => [
  { key: 'index', label: '#', type: 'index', width: DATA_GRID_COLUMN_WIDTH.index, fixed: 'left' },
  { key: 'amount', label: ui('Amount'), type: 'amount', width: DATA_GRID_COLUMN_WIDTH.amount },
  { key: 'transferId', label: ui('Transfer Order ID'), type: 'serial', width: DATA_GRID_COLUMN_WIDTH.serial },
  { key: 'txHash', label: ui('Transaction hash'), width: DATA_GRID_COLUMN_WIDTH.hash },
  { key: 'senderAddress', label: ui('Sender'), width: DATA_GRID_COLUMN_WIDTH.sender },
  { key: 'status', label: ui('Transfer Status'), type: 'status', width: DATA_GRID_COLUMN_WIDTH.status, align: 'center' },
  { key: 'blockTimestamp', label: onchainTimeColumnTitle.value, type: 'time', width: DATA_GRID_COLUMN_WIDTH.time },
]);

const rows = computed((): DataGridItem[] =>
  props.lines.map((line) => ({
    id: line.transferId,
    amount: `${formatGroupedTrimmedAmount(line.amount)} ${line.symbol}`,
    transferId: line.transferId,
    txHash: line.txHash,
    senderAddress: line.senderAddress,
    status: String(buildPaymentEngineBulkTransferLineStatusCustomize(line, ui).label ?? ''),
    blockTimestamp: line.blockTimestamp,
  })),
);
</script>

<template>
  <div
    :class="[
      batchStyles.batchDetailDataList,
      fill && batchStyles.batchDetailDataListFill,
      !fill && batchStyles.batchDetailDataListSized,
    ]"
    :style="fill ? undefined : { height: `${listHeightPx}px` }"
  >
    <AppSceneDataGrid :columns="columns" :rows="rows" />
  </div>
</template>
