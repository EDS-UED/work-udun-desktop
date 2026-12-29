<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import type { DataGridItem, DataListBatchActionResult } from '@eds/desktop-components';
import dataGridStyles from '@eds/desktop-components/organisms/data-grid/DataGrid.module.css';
import { useAppI18n } from '@/composables/useAppI18n';
import AppSceneDataGrid from '@/scenes/shared/data-grid/AppSceneDataGrid.vue';
import {
  buildPaymentEngineDataGridColumns,
  buildPaymentEngineDataGridMoreActions,
  expandDeveloperWebhookPushNameColumn,
  expandRiskControlLogsEventColumn,
  paymentEngineDataGridSourceRow,
  paymentEngineRecordHasActionColumn,
  toPaymentEngineDataGridItem,
} from '@/scenes/shared/data-grid/paymentEngineRecordDataGrid';
import RiskControlListFieldLogEvent from '@/scenes/risk-control/list-field/RiskControlListFieldLogEvent.vue';
import {
  DEVELOPER_ERROR_CALLBACK_WEBHOOK_PUSH_MENU_ITEM,
  isDeveloperWebhookPushGridMenuItem,
} from '@/scenes/manage/manageMenuData';
import WebhookListFieldPushStatus from '@/scenes/manage/webhook/list-field/WebhookListFieldPushStatus.vue';
import WebhookListFieldPushMethod from '@/scenes/manage/webhook/list-field/WebhookListFieldPushMethod.vue';
import WebhookPushRecordGridActionCell from '@/scenes/manage/webhook/WebhookPushRecordGridActionCell.vue';
import TasksListFieldTime from '@/scenes/tasks/list-field/TasksListFieldTime.vue';
import { buildTasksListFieldTimeCustomize } from '@/scenes/tasks/list-field/tasksListFieldTimeDefaults';
import { EgListFieldHashLikeLine, EgListFieldOverflowText } from '@eds/desktop-components';
import { isWebhookPushRecordRepushEligible } from '@/scenes/manage/webhook/webhookPushRecordRepush';
import { DATA_GRID_COLUMN_WIDTH } from '@/scenes/shared/data-grid/dataGridColumnWidths';
import { DATA_LIST_FIGMA_HEADER_HEIGHT } from '@/scenes/shared/dataListFigmaLayout';
import webhookNameFieldStyles from '@/scenes/manage/webhook/list-field/WebhookListFieldNameId.module.css';
import type {
  PaymentEngineRecordColumnConfig,
  PaymentEngineRecordRow,
} from './paymentEngineRecordConfigs';
import styles from './PaymentEngineDataListPage.module.css';

const selectMode = defineModel<boolean>('selectMode', { default: false });

const props = withDefaults(
  defineProps<{
    menuItem: string;
    columns: PaymentEngineRecordColumnConfig[];
    rows: PaymentEngineRecordRow[];
    loading: boolean;
    initing: boolean;
    batchActions?: Array<{ key: string; label: string; danger?: boolean }>;
    onBatchAction?: (
      key: string,
      rows: Array<Record<string, unknown> & { _index: number }>,
    ) => Promise<DataListBatchActionResult | void>;
    columnHeight?: number;
  }>(),
  {
    batchActions: () => [],
    columnHeight: undefined,
  },
);

const emit = defineEmits<{
  'row-click': [row: PaymentEngineRecordRow];
  'callback-push-order': [row: PaymentEngineRecordRow];
  'callback-ignore': [row: PaymentEngineRecordRow];
  'webhook-repush': [row: PaymentEngineRecordRow];
  'webhook-ignore': [row: PaymentEngineRecordRow];
}>();

const { ui } = useAppI18n();

function developerWebhookPushSourceRow(item: DataGridItem): PaymentEngineRecordRow {
  return paymentEngineDataGridSourceRow(item);
}
const selectedKeys = ref<string[]>([]);
const listHostRef = ref<HTMLElement | null>(null);
const gridHostWidth = ref(0);
const actionColumnWidth = ref(0);
let gridHostResizeObserver: ResizeObserver | undefined;
let actionColumnResizeObserver: ResizeObserver | undefined;
let observedActionHeader: HTMLElement | null = null;

const gridColumns = computed(() => {
  const base = buildPaymentEngineDataGridColumns(props.columns, ui, props.menuItem);
  if (isDeveloperWebhookPushGridMenuItem(props.menuItem)) {
    return expandDeveloperWebhookPushNameColumn(base, gridHostWidth.value, {
      reserveActionColumn: showActionColumn.value,
      actionColumnWidth: actionColumnWidth.value,
    });
  }
  if (isLogsGrid.value) {
    return expandRiskControlLogsEventColumn(base, gridHostWidth.value);
  }
  return base;
});
const isLogsGrid = computed(() => props.menuItem === 'Logs');
/** 日志走 EgDataGrid 默认行高 40（与 EDS 固定行高一致）；勿沿用 EgDataList Md 48。 */
const gridRowHeight = computed(() => (isLogsGrid.value ? undefined : props.columnHeight));
const gridRows = computed(() =>
  props.rows.map((row) => toPaymentEngineDataGridItem(row, props.columns, props.menuItem, ui)),
);
const showActionColumn = computed(() => paymentEngineRecordHasActionColumn(props.columns));
const isDeveloperWebhookPushGrid = computed(() =>
  isDeveloperWebhookPushGridMenuItem(props.menuItem),
);
const usesWebhookPushSingleActionCell = computed(
  () => props.menuItem === DEVELOPER_ERROR_CALLBACK_WEBHOOK_PUSH_MENU_ITEM,
);
const webhookPushTimeCustomize = computed(() =>
  buildTasksListFieldTimeCustomize(`${DATA_GRID_COLUMN_WIDTH.time}px`),
);
const usesCustomSingleActionCell = computed(() => usesWebhookPushSingleActionCell.value);
const moreActions = computed(() => {
  if (usesCustomSingleActionCell.value) return [];
  return buildPaymentEngineDataGridMoreActions(props.menuItem, props.columns, ui);
});
const gridBatchActions = computed(() =>
  props.batchActions.map((action) => ({
    key: action.key,
    label: action.label,
    danger: Boolean(action.danger),
  })),
);

watch(
  () => [selectMode.value, props.menuItem] as const,
  () => {
    selectedKeys.value = [];
  },
);

/** EgDataGrid 操作列按内容自适应；名称列余宽按实测操作列宽预留。 */
function syncActionColumnWidth() {
  const header = isDeveloperWebhookPushGrid.value && showActionColumn.value
    ? listHostRef.value?.querySelector<HTMLElement>(`thead .${dataGridStyles.actionColumn}`) ?? null
    : null;
  if (header !== observedActionHeader) {
    actionColumnResizeObserver?.disconnect();
    observedActionHeader = header;
    if (header && typeof ResizeObserver !== 'undefined') {
      actionColumnResizeObserver ??= new ResizeObserver(syncActionColumnWidth);
      actionColumnResizeObserver.observe(header);
    }
  }
  actionColumnWidth.value = header ? Number.parseFloat(header.style.width) || 0 : 0;
}

watch(
  () => [props.menuItem, showActionColumn.value, props.rows, props.initing] as const,
  () => {
    void nextTick(syncActionColumnWidth);
  },
  { flush: 'post' },
);

onMounted(() => {
  syncActionColumnWidth();
  const host = listHostRef.value;
  if (!host || typeof ResizeObserver === 'undefined') return;
  gridHostResizeObserver = new ResizeObserver((entries) => {
    const width = entries[0]?.contentRect.width ?? 0;
    gridHostWidth.value = width;
  });
  gridHostResizeObserver.observe(host);
  gridHostWidth.value = host.clientWidth;
});

onBeforeUnmount(() => {
  gridHostResizeObserver?.disconnect();
  gridHostResizeObserver = undefined;
  actionColumnResizeObserver?.disconnect();
  actionColumnResizeObserver = undefined;
  observedActionHeader = null;
});

function onGridRowClick(item: DataGridItem) {
  emit('row-click', paymentEngineDataGridSourceRow(item));
}

function onActionMore(key: string, item: DataGridItem) {
  const row = paymentEngineDataGridSourceRow(item);
  if (key === 'push-order') {
    emit('callback-push-order', row);
    return;
  }
  if (key === 'ignore') {
    emit('callback-ignore', row);
    return;
  }
  if (key === 'repush') {
    if (!isWebhookPushRecordRepushEligible(row)) return;
    emit('webhook-repush', row);
    return;
  }
  emit('row-click', row);
}

async function onGridBatchAction(key: string, items: DataGridItem[]) {
  if (!props.onBatchAction) return;
  const selected = items.map((item) => {
    const row = paymentEngineDataGridSourceRow(item);
    const index = props.rows.findIndex((entry) => entry.id === row.id);
    return { ...row, _index: index >= 0 ? index : 0 };
  });
  await props.onBatchAction(key, selected);
}
</script>

<template>
  <div
    ref="listHostRef"
    :class="[styles.listHost, isLogsGrid && styles.listHostLogs]"
  >
    <AppSceneDataGrid
      v-model:select-mode="selectMode"
      :columns="gridColumns"
      :rows="gridRows"
      :loading="loading"
      :initing="initing"
      :header-height="DATA_LIST_FIGMA_HEADER_HEIGHT"
      :row-height="gridRowHeight"
      :show-action-column="showActionColumn"
      :more-actions="moreActions"
      :batch-actions="gridBatchActions"
      @row-click="onGridRowClick"
      @action-more="onActionMore"
      @batch-action="onGridBatchAction"
      @update:selected-keys="selectedKeys = $event"
    >
      <template #cell-logEvent="{ row }">
        <div :class="styles.logEventCellHost">
          <RiskControlListFieldLogEvent
            v-if="isLogsGrid"
            :row="paymentEngineDataGridSourceRow(row)"
          />
        </div>
      </template>
      <template v-if="isDeveloperWebhookPushGrid" #cell-webhookPushName="{ row }">
        <div
          class="desktopTokens list-field-general-structure"
          :class="webhookNameFieldStyles.host"
        >
          <EgListFieldHashLikeLine
            :text="developerWebhookPushSourceRow(row).ruleName ?? ''"
            variant="primary"
            tooltip-trigger="hover"
            :copy-on-row-hover="false"
          />
        </div>
      </template>
      <template v-if="isDeveloperWebhookPushGrid" #cell-webhookPushEvent="{ row }">
        <EgListFieldOverflowText
          :text="ui(developerWebhookPushSourceRow(row).webhookEventKey ?? 'Dangerous transaction')"
          variant="primary"
        />
      </template>
      <template v-if="isDeveloperWebhookPushGrid" #cell-webhookPushMethod="{ row }">
        <WebhookListFieldPushMethod :row="developerWebhookPushSourceRow(row)" />
      </template>
      <template v-if="isDeveloperWebhookPushGrid" #cell-webhookPushStatus="{ row }">
        <WebhookListFieldPushStatus :row="developerWebhookPushSourceRow(row)" />
      </template>
      <template v-if="isDeveloperWebhookPushGrid" #cell-webhookPushTime="{ row }">
        <TasksListFieldTime
          :customize="{
            ...webhookPushTimeCustomize,
            datetime: developerWebhookPushSourceRow(row).createdAt,
          }"
        />
      </template>
      <template v-if="usesCustomSingleActionCell" #cell-action="{ row }">
        <WebhookPushRecordGridActionCell
          v-if="usesWebhookPushSingleActionCell"
          :row="paymentEngineDataGridSourceRow(row)"
          @ignore="emit('webhook-ignore', paymentEngineDataGridSourceRow(row))"
          @repush="emit('webhook-repush', paymentEngineDataGridSourceRow(row))"
        />
      </template>
    </AppSceneDataGrid>
  </div>
</template>