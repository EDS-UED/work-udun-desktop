<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import type { DataGridColumn, DataGridItem } from '@eds/desktop-components';
import { useAppI18n } from '@/composables/useAppI18n';
import AppSceneDataGrid from '@/scenes/shared/data-grid/AppSceneDataGrid.vue';
import {
  buildDataGridIndexColumn,
  DATA_GRID_INDEX_COLUMN_WIDTH,
} from '@/scenes/shared/data-grid/dataGridColumnWidths';
import batchStyles from '@/scenes/tasks/signing/batch/batchSigning.shared.module.css';
import {
  AML_RISK_TRACE_DATA_GRID_HEADER_HEIGHT_PX,
  AML_RISK_TRACE_DATA_GRID_ROW_HEIGHT_PX,
  computeAmlRiskTraceDataGridEmbeddedHeight,
} from './riskControlAmlRiskTraceDataListLayout';
import emptyListStyles from './RiskControlAmlRecordDetailDataListEmpty.module.css';
import type { AmlRiskTraceTableRow } from './riskControlAmlRiskTraceTableRows';
import RiskControlAmlRiskTraceGridEntityCell from './RiskControlAmlRiskTraceGridEntityCell.vue';
import styles from './RiskControlAmlRecordDetailRiskTraceDataList.module.css';
import type { TasksDataListSortOrder } from '@/scenes/tasks/tasksDataListSort';

const props = withDefaults(
  defineProps<{
    rows: readonly AmlRiskTraceTableRow[];
    /** 风险画像内嵌：全量行、无分页、无横向滚动。 */
    embedded?: boolean;
  }>(),
  { embedded: false },
);

const listHeightPx = computed(() =>
  props.embedded ? computeAmlRiskTraceDataGridEmbeddedHeight(props.rows.length) : undefined,
);

const RISK_TRACE_GRID_ENTITY_BASE_WIDTH = 240;
const RISK_TRACE_GRID_EXPOSURE_TYPE_BASE_WIDTH = 88;
const RISK_TRACE_GRID_FUNDS_COLUMN_WIDTH = 200;
const RISK_TRACE_GRID_CONTRIBUTION_COLUMN_WIDTH = 140;
/** 序号 + 资金 + 贡献比（ slack 只分给实体｜标签 / 敞口类型）。 */
const RISK_TRACE_GRID_SLACK_FIXED_WIDTH_SUM = DATA_GRID_INDEX_COLUMN_WIDTH
  + RISK_TRACE_GRID_FUNDS_COLUMN_WIDTH
  + RISK_TRACE_GRID_CONTRIBUTION_COLUMN_WIDTH;

const entityColumnWidth = ref(RISK_TRACE_GRID_ENTITY_BASE_WIDTH);
const exposureColumnWidth = ref(RISK_TRACE_GRID_EXPOSURE_TYPE_BASE_WIDTH);
const hostRef = ref<HTMLElement | null>(null);
let slackResizeObserver: ResizeObserver | null = null;
let embeddedWheelCleanup: (() => void) | null = null;

function resolveDetailScrollHost(from: HTMLElement): HTMLElement | null {
  let el: HTMLElement | null = from.parentElement;
  while (el) {
    const { overflowY } = getComputedStyle(el);
    if (overflowY === 'auto' || overflowY === 'scroll') return el;
    el = el.parentElement;
  }
  return null;
}

function bindEmbeddedDetailScrollWheel() {
  embeddedWheelCleanup?.();
  embeddedWheelCleanup = null;
  const host = hostRef.value;
  if (!props.embedded || !host) return;

  const onWheel = (event: WheelEvent) => {
    const region = resolveGridScrollHost();
    if (!region) return;
    const maxScrollTop = region.scrollHeight - region.clientHeight;
    const maxScrollLeft = region.scrollWidth - region.clientWidth;
    if (maxScrollTop > 1 || maxScrollLeft > 1) return;

    const detailScroll = resolveDetailScrollHost(host);
    if (!detailScroll) return;
    detailScroll.scrollTop += event.deltaY;
    event.preventDefault();
    event.stopPropagation();
  };

  host.addEventListener('wheel', onWheel, { passive: false, capture: true });
  embeddedWheelCleanup = () => {
    host.removeEventListener('wheel', onWheel, { capture: true });
  };
}

function resolveGridScrollHost(): HTMLElement | null {
  return hostRef.value?.querySelector('.eds-data-grid > div') as HTMLElement | null;
}

/** 滚动区剩余宽：90% → 实体｜标签，余量 → 敞口类型。 */
function syncRiskTraceGridSlackWidths() {
  const scrollHost = resolveGridScrollHost();
  if (!scrollHost) return;
  const clientWidth = scrollHost.clientWidth;
  if (clientWidth <= 0) return;
  const baseTotal = RISK_TRACE_GRID_SLACK_FIXED_WIDTH_SUM
    + RISK_TRACE_GRID_ENTITY_BASE_WIDTH
    + RISK_TRACE_GRID_EXPOSURE_TYPE_BASE_WIDTH;
  const slack = Math.max(0, Math.round(clientWidth - baseTotal));
  const entityBonus = Math.round(slack * 0.9);
  const exposureBonus = slack - entityBonus;
  entityColumnWidth.value = RISK_TRACE_GRID_ENTITY_BASE_WIDTH + entityBonus;
  exposureColumnWidth.value = RISK_TRACE_GRID_EXPOSURE_TYPE_BASE_WIDTH + exposureBonus;
}

onMounted(() => {
  void nextTick(() => {
    syncRiskTraceGridSlackWidths();
    bindEmbeddedDetailScrollWheel();
    const scrollHost = resolveGridScrollHost();
    if (scrollHost) {
      slackResizeObserver = new ResizeObserver(() => syncRiskTraceGridSlackWidths());
      slackResizeObserver.observe(scrollHost);
    }
  });
});

onBeforeUnmount(() => {
  embeddedWheelCleanup?.();
  embeddedWheelCleanup = null;
  slackResizeObserver?.disconnect();
  slackResizeObserver = null;
});

watch(
  () => props.embedded,
  () => {
    void nextTick(bindEmbeddedDetailScrollWheel);
  },
);

watch(
  () => props.rows.length,
  () => {
    requestAnimationFrame(syncRiskTraceGridSlackWidths);
  },
);

const { ui } = useAppI18n();
const contributionSortOrder = ref<TasksDataListSortOrder | ''>('');

function parseContributionSortValue(contribution: string): number {
  const trimmed = contribution.replace(/%/g, '').replace(/,/g, '').trim();
  if (!trimmed || trimmed === '--') return Number.NEGATIVE_INFINITY;
  const parsed = Number.parseFloat(trimmed);
  return Number.isFinite(parsed) ? parsed : Number.NEGATIVE_INFINITY;
}

const sortedRows = computed(() => {
  const rows = [...props.rows];
  if (!contributionSortOrder.value) return rows;
  const direction = contributionSortOrder.value === 'asc' ? 1 : -1;
  return rows.sort(
    (left, right) =>
      (parseContributionSortValue(left.contribution) -
        parseContributionSortValue(right.contribution)) *
      direction,
  );
});

const columns = computed((): DataGridColumn[] => {
  const cols: DataGridColumn[] = [
    buildDataGridIndexColumn(props.embedded ? { freezeLeft: false } : undefined),
    {
      key: 'entity',
      label: ui('Entity'),
      secondaryLabel: ui('Label'),
      type: 'custom',
      width: entityColumnWidth.value,
      custom: { secondary: true },
    },
    {
      key: 'exposureTypeLabel',
      label: ui('Exposure type'),
      width: exposureColumnWidth.value,
      align: 'left',
    },
    {
      key: 'amountUsd',
      label: ui('Funds (USD)'),
      width: RISK_TRACE_GRID_FUNDS_COLUMN_WIDTH,
      align: 'left',
    },
    {
      key: 'contribution',
      label: ui('Contribution ratio'),
      width: RISK_TRACE_GRID_CONTRIBUTION_COLUMN_WIDTH,
      align: 'left',
      sortable: true,
    },
  ];
  if (!props.embedded) return cols;
  return cols.map((column) => ({
    ...column,
    pinnable: false,
    sortable: false,
  }));
});

const gridRows = computed((): DataGridItem[] =>
  sortedRows.value.map((row) => ({
    id: row.id,
    entity: { text: row.entityLabel },
    exposureTypeLabel: row.exposureTypeLabel,
    amountUsd: row.amountUsd,
    contribution: row.contribution,
    _traceRow: row,
  })),
);

function traceRowFromGridItem(item: DataGridItem): AmlRiskTraceTableRow {
  return item._traceRow as AmlRiskTraceTableRow;
}
</script>

<template>
  <div
    ref="hostRef"
    :class="[
      batchStyles.batchDetailDataList,
      props.embedded ? batchStyles.batchDetailDataListSized : batchStyles.batchDetailDataListFill,
      emptyListStyles.listWrap,
      styles.host,
      props.embedded && styles.hostEmbedded,
      gridRows.length === 0 && emptyListStyles.listWrapEmpty,
    ]"
    :style="listHeightPx !== undefined ? { height: `${listHeightPx}px` } : undefined"
  >
    <AppSceneDataGrid
      :columns="columns"
      :rows="gridRows"
      :fill="!props.embedded"
      :freeze-index-column="!props.embedded"
      :header-height="props.embedded ? AML_RISK_TRACE_DATA_GRID_HEADER_HEIGHT_PX : undefined"
      :row-height="props.embedded ? AML_RISK_TRACE_DATA_GRID_ROW_HEIGHT_PX : undefined"
    >
      <template #cell-entity="{ row }">
        <RiskControlAmlRiskTraceGridEntityCell :row="traceRowFromGridItem(row)" />
      </template>
    </AppSceneDataGrid>
  </div>
</template>
