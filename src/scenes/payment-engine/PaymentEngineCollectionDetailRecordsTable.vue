<script setup lang="ts">
import { computed } from 'vue';
import type { DataGridColumn, DataGridItem } from '@eds/desktop-components';
import { useAppI18n } from '@/composables/useAppI18n';
import { useDataListUserTimeColumnTitle } from '@/composables/useDataListUserTimeColumnTitle';
import { useAppUserTimezoneSelection } from '@/scenes/shared/appUserTimezoneSession';
import AppSceneDataGrid from '@/scenes/shared/data-grid/AppSceneDataGrid.vue';
import { DATA_GRID_COLUMN_WIDTH } from '@/scenes/shared/data-grid/dataGridColumnWidths';
import { formatGroupedTrimmedAmount } from '@/utils/formatGroupedDisplay';
import { buildPaymentEngineCollectionDetailLineStatusCustomize } from './paymentEngineCollectionDetailLineStatusCustomize';
import type { PaymentEngineCollectionDetailTabKind } from './paymentEngineCollectionDetailView';
import collectionStyles from './PaymentEngineCollectionDetailPage.module.css';
import {
  computeCollectionDetailTableMeasureHeight,
  computeCollectionDetailTableVisibleHeight,
} from './paymentEngineCollectionDetailLayout';
import type { PaymentEngineCollectionDetailLineRecord } from './paymentEngineRecordConfigs';

const props = withDefaults(
  defineProps<{
    lines: readonly PaymentEngineCollectionDetailLineRecord[];
    tableKind?: PaymentEngineCollectionDetailTabKind;
  }>(),
  {
    tableKind: 'collection',
  },
);

const { ui } = useAppI18n();
const detailTimeColumnTitle = useDataListUserTimeColumnTitle('Time');
const { selectedIndex: userTimezoneIndex } = useAppUserTimezoneSelection();

const visibleHeightPx = computed(() => computeCollectionDetailTableVisibleHeight(props.lines.length));
const measureHeightPx = computed(() => computeCollectionDetailTableMeasureHeight(props.lines.length));

const columns = computed((): DataGridColumn[] => {
  void userTimezoneIndex.value;
  return [
    { key: 'index', label: '#', type: 'index', width: DATA_GRID_COLUMN_WIDTH.index, fixed: 'left' },
    { key: 'amount', label: ui('Amount'), type: 'amount', width: DATA_GRID_COLUMN_WIDTH.amount },
    { key: 'minerFee', label: ui('Miner Fee'), type: 'fee', width: DATA_GRID_COLUMN_WIDTH.fee },
    { key: 'address', label: ui('Address'), width: DATA_GRID_COLUMN_WIDTH.address },
    { key: 'txHash', label: ui('Transaction hash'), width: DATA_GRID_COLUMN_WIDTH.hash },
    { key: 'status', label: ui('Status'), type: 'status', width: DATA_GRID_COLUMN_WIDTH.status, align: 'center' },
    { key: 'time', label: detailTimeColumnTitle.value, type: 'time', width: DATA_GRID_COLUMN_WIDTH.time, align: 'right' },
  ];
});

const rows = computed((): DataGridItem[] =>
  props.lines.map((line) => ({
    id: line.id,
    amount: `${formatGroupedTrimmedAmount(line.amount)} ${line.symbol}`,
    minerFee: `${formatGroupedTrimmedAmount(line.minerFee)} ${line.minerFeeSymbol}`,
    address: line.address,
    txHash: line.txHash ?? '',
    status: ui(String(buildPaymentEngineCollectionDetailLineStatusCustomize(line).label ?? '')),
    time: line.timestamp,
  })),
);
</script>

<template>
  <div
    :class="collectionStyles.recordsTableClip"
    :style="{ height: `${visibleHeightPx}px` }"
  >
    <div
      :class="[
        collectionStyles.recordsDataList,
        tableKind === 'eip7702' && collectionStyles.recordsDataListEip7702,
        tableKind === 'gas-top-up' && collectionStyles.recordsDataListGasTopUp,
      ]"
      :data-collection-table-kind="tableKind"
      :style="{ height: `${measureHeightPx}px` }"
    >
      <AppSceneDataGrid :columns="columns" :rows="rows" />
    </div>
  </div>
</template>
