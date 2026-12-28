<script setup lang="ts">
import { computed } from 'vue';
import type { DataGridColumn, DataGridItem } from '@eds/desktop-components';
import { useAppI18n } from '@/composables/useAppI18n';
import AppSceneDataGrid from '@/scenes/shared/data-grid/AppSceneDataGrid.vue';
import {
  buildDataGridIndexColumn,
  DATA_GRID_COLUMN_WIDTH,
} from '@/scenes/shared/data-grid/dataGridColumnWidths';
import { formatGroupedDecimalAmount } from '@/utils/formatGroupedDisplay';
import type { RiskControlAmlCounterpartyRow } from './riskControlAmlRecordDetailTypes';
import batchStyles from '@/scenes/tasks/signing/batch/batchSigning.shared.module.css';
import { computeAmlCounterpartyDataListHeight } from './riskControlAmlCounterpartyDataListLayout';
import emptyListStyles from './RiskControlAmlRecordDetailDataListEmpty.module.css';
import styles from './RiskControlAmlRecordDetailCounterpartyTable.module.css';

const props = defineProps<{
  rows: RiskControlAmlCounterpartyRow[];
}>();

const { ui } = useAppI18n();
const listHeightPx = computed(() => computeAmlCounterpartyDataListHeight(props.rows.length));

const columns = computed((): DataGridColumn[] => [
  buildDataGridIndexColumn(),
  { key: 'direction', label: ui('Direction'), width: DATA_GRID_COLUMN_WIDTH.custom },
  { key: 'exposureType', label: ui('Exposure type'), width: DATA_GRID_COLUMN_WIDTH.custom },
  { key: 'entity', label: ui('Entity'), width: DATA_GRID_COLUMN_WIDTH.custom },
  { key: 'label', label: ui('Label'), width: DATA_GRID_COLUMN_WIDTH.custom },
  { key: 'amountUsd', label: ui('Funds (USD)'), type: 'amount', width: DATA_GRID_COLUMN_WIDTH.amount },
  { key: 'contribution', label: ui('Contribution ratio'), width: DATA_GRID_COLUMN_WIDTH.custom, align: 'right' },
]);

const gridRows = computed((): DataGridItem[] =>
  props.rows.map((row) => ({
    id: row.id,
    direction: ui(row.direction === 'source' ? 'Inbound direction' : 'Outbound direction'),
    exposureType: ui(row.exposureTypeKey),
    entity: row.entity,
    label: row.riskTagLabel,
    amountUsd: formatGroupedDecimalAmount(row.amountUsd),
    contribution: `${formatGroupedDecimalAmount(row.contributionPercent)}%`,
  })),
);
</script>

<template>
  <div
    :class="[
      batchStyles.batchDetailDataList,
      batchStyles.batchDetailDataListSized,
      emptyListStyles.listWrap,
      styles.host,
      gridRows.length === 0 && emptyListStyles.listWrapEmpty,
    ]"
    :style="{ height: `${listHeightPx}px` }"
  >
    <AppSceneDataGrid :columns="columns" :rows="gridRows" />
  </div>
</template>
