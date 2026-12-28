<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import {
  EgDataList,
  EgDataListCellOverflow,
  EgDataListColumn,
  EgDivider,
  type DataGridColumn,
  type DataGridItem,
  EgIcon,
  EgIconProButton,
  EgLayout,
  EgListFieldHashLikeLine,
  EgListFieldOverflowText,
  EgPaginer,
  EgPaginationGroupButton,
  EgToolBar,
  type DataListItem,
  type EgFilterCondition,
  type EgFilterField,
  type EgFilterLogicMode,
} from '@eds/desktop-components';
import { useAppI18n } from '@/composables/useAppI18n';
import AppSceneDataGrid from '@/scenes/shared/data-grid/AppSceneDataGrid.vue';
import { DATA_GRID_COLUMN_WIDTH } from '@/scenes/shared/data-grid/dataGridColumnWidths';
import { formatGroupedTrimmedAmount } from '@/utils/formatGroupedDisplay';
import { useDataListUserTimeColumnTitle } from '@/composables/useDataListUserTimeColumnTitle';
import { useAppUserTimezoneSelection } from '@/scenes/shared/appUserTimezoneSession';
import { useDeferredContentMount } from '@/composables/useDeferredContentMount';
import {
  applyEgFilterConditions,
  hasActiveEgFilterConditions,
  isActiveEgFilterCondition,
} from '@/scenes/shared/applyEgFilterConditions';
import { resolveDataListFilterSourceRowCount } from '@/scenes/shared/buildListDerivedFilterOptions';
import TasksToolbarFilter from '@/scenes/tasks/filter/TasksToolbarFilter.vue';
import DataListHeaderSortTrigger from '@/scenes/tasks/DataListHeaderSortTrigger.vue';
import TasksListFieldAmount from '@/scenes/tasks/list-field/TasksListFieldAmount.vue';
import TasksListFieldCurrency from '@/scenes/tasks/list-field/TasksListFieldCurrency.vue';
import TasksListFieldGeneralStructure from '@/scenes/tasks/list-field/TasksListFieldGeneralStructure.vue';
import TasksListFieldTime from '@/scenes/tasks/list-field/TasksListFieldTime.vue';
import pageStyles from '@/scenes/tasks/TasksDataListPage.module.css';
import TransactionRecordsWalletColumnHeader from './list-field/TransactionRecordsWalletColumnHeader.vue';
import {
  buildReportAmountCustomize,
  buildReportCurrencyCustomize,
  buildReportTimeCustomize,
  buildReportWalletCustomize,
} from './reportListFieldCustomize';
import type { TransactionRecordRow } from './transactionRecordTypes';
import {
  TRANSACTION_RECORD_AMOUNT_COLUMN_MIN_WIDTH,
  TRANSACTION_RECORD_CURRENCY_ADDRESS_COLUMN_MIN_WIDTH,
  TRANSACTION_RECORD_DIRECTION_COLUMN_MIN_WIDTH,
  TRANSACTION_RECORD_HASH_COLUMN_MIN_WIDTH,
  TRANSACTION_RECORD_TIME_COLUMN_MIN_WIDTH,
  TRANSACTION_RECORD_TIME_COLUMN_WIDTH,
  TRANSACTION_RECORD_TYPE_COLUMN_MIN_WIDTH,
  TRANSACTION_RECORD_WALLET_COLUMN_MIN_WIDTH,
} from './transactionRecordColumnLayout';
import {
  TRANSACTION_RECORDS_COLUMN_HEIGHT,
  TRANSACTION_RECORDS_HEADER_HEIGHT,
  useTransactionRecordsDataListPage,
} from './useTransactionRecordsDataListPage';
import { buildTransactionRecordsFilterRowSnapshot } from './filter/buildTransactionRecordsFilterRowSnapshot';
import {
  TRANSACTION_RECORDS_FILTER_OPERATORS,
  buildTransactionRecordsFilterFields,
} from './filter/transactionRecordsFilterFields';
import { registerTransactionRecordDetailFlow } from './transactionRecordDetailFlowContext';
import { registerTransactionRecordsDataListShellApi } from './transactionRecordsDataListShellApi';
import {
  TRANSACTION_RECORDS_DEMO_TOTAL,
  buildTransactionRecordRow,
} from './transactionRecordData';
import {
  listWalletSendReportTransactionRecordIndices,
  resolveTransactionRecordRow,
} from './walletSendReportTransactionRecordRows';
import { resolveTransactionRecordListTransactionTypeLabel } from './filter/transactionRecordsTransactionTypeFilter';
import { useTransactionRecordDetailFlow } from './useTransactionRecordDetailFlow';
import styles from './TransactionRecordsDataListPage.module.css';

const { ui } = useAppI18n();
const transactionTimeColumnTitle = useDataListUserTimeColumnTitle('Transaction Time');
const { selectedIndex: userTimezoneIndex } = useAppUserTimezoneSelection();
const transactionTimeSortLabelKey = 'Transaction Time';

const filterConditions = ref<EgFilterCondition[]>([]);
const filterLogicMode = ref<EgFilterLogicMode>('all');

const filterSourceRowCount = resolveDataListFilterSourceRowCount(
  false,
  TRANSACTION_RECORDS_DEMO_TOTAL,
);

const filterFields = computed((): EgFilterField[] =>
  buildTransactionRecordsFilterFields((key) => ui(key), filterSourceRowCount),
);

const filteredIndices = computed(() => {
  const publishedIndices = listWalletSendReportTransactionRecordIndices();
  const demoIndices = Array.from(
    { length: TRANSACTION_RECORDS_DEMO_TOTAL },
    (_, index) => index,
  );
  const allIndices = [...publishedIndices, ...demoIndices];
  if (!hasActiveEgFilterConditions(filterConditions.value)) {
    return allIndices;
  }

  const conditions = filterConditions.value;
  const fields = filterFields.value;
  const logicMode = filterLogicMode.value;

  return allIndices.filter((rowIndex) => {
    try {
      return applyEgFilterConditions({
        snapshot: buildTransactionRecordsFilterRowSnapshot(resolveTransactionRecordRow(rowIndex)),
        conditions,
        fields,
        logicMode,
      });
    } catch {
      return true;
    }
  });
});

const filterBadge = computed(
  () => filterConditions.value.filter(isActiveEgFilterCondition).length,
);

const {
  DATA_LIST_FIGMA_PAGINER,
  DATA_LIST_FIGMA_PAGE_SIZE_OPTIONS,
  amountSortOrder,
  currentPage,
  customize,
  firstPagination,
  goFirstPage,
  goLastPage,
  goNextPage,
  goPrevPage,
  isManyPageSelected,
  isManyPagination,
  lastPagination,
  manyPageItems,
  nextNavDisabled,
  nextPagination,
  onManyPageItemClick,
  onSettingsJump,
  onToolbarActionClick,
  pagePagination,
  paginatedRows,
  prevNavDisabled,
  prevPagination,
  setAmountSort,
  setTimeSort,
  settingsJumpValue,
  settingsLevelIndex,
  timeSortOrder,
  toolbarActionButtons,
  totalRowCount,
} = useTransactionRecordsDataListPage({
  sourceIndices: filteredIndices,
  filterBadge,
});

watch(filterConditions, () => {
  if (hasActiveEgFilterConditions(filterConditions.value)) {
    goFirstPage();
  }
}, { deep: true });

const { contentReady, setContentReady } = useDeferredContentMount();
const listForcedEmpty = ref(false);
const qaInitingHeld = ref(false);

const displayRows = computed(() => {
  if (listForcedEmpty.value) {
    return [];
  }
  return contentReady.value ? paginatedRows.value : [];
});

const listIniting = computed(() => qaInitingHeld.value || !contentReady.value);

const isHeaderSortDisabled = computed(
  () => Boolean(customize.value.loading) || displayRows.value.length === 0,
);

const detailFlow = useTransactionRecordDetailFlow();

onMounted(() => {
  registerTransactionRecordDetailFlow(detailFlow);
  registerTransactionRecordsDataListShellApi({
    setListEmpty: (empty) => {
      listForcedEmpty.value = empty;
      if (empty) {
        customize.value.loading = false;
        qaInitingHeld.value = false;
        setContentReady(true);
      }
    },
    setListIniting: (initing) => {
      qaInitingHeld.value = initing;
      if (initing) {
        listForcedEmpty.value = false;
        customize.value.loading = false;
        setContentReady(false);
        return;
      }
      setContentReady(true);
    },
    setListLoading: (loading) => {
      customize.value.loading = loading;
      if (loading) {
        listForcedEmpty.value = false;
        qaInitingHeld.value = false;
        setContentReady(true);
      }
    },
    showDangerToast: (message) => {
      console.warn(`[transaction-records QA] ${message}`);
    },
  });
});

onBeforeUnmount(() => {
  registerTransactionRecordDetailFlow(null);
  registerTransactionRecordsDataListShellApi(null);
});

function recordRow(data: DataListItem): TransactionRecordRow {
  return data as TransactionRecordRow;
}

function onRowClick(data: DataListItem) {
  detailFlow.openDetailForRow(recordRow(data));
}

const transactionGridColumns = computed((): DataGridColumn[] => [
  { key: 'index', label: '#', type: 'index', width: DATA_GRID_COLUMN_WIDTH.index, fixed: 'left' },
  { key: 'transactionTime', label: transactionTimeColumnTitle.value, type: 'time', width: DATA_GRID_COLUMN_WIDTH.time },
  { key: 'currency', label: ui('Currency'), width: DATA_GRID_COLUMN_WIDTH.custom },
  { key: 'fromAddress', label: ui('Sender'), width: DATA_GRID_COLUMN_WIDTH.sender },
  { key: 'toAddress', label: ui('Receiver'), width: DATA_GRID_COLUMN_WIDTH.receiver },
  { key: 'txHash', label: ui('Transaction hash'), width: DATA_GRID_COLUMN_WIDTH.hash },
  { key: 'walletName', label: ui('Affiliated Wallet'), width: DATA_GRID_COLUMN_WIDTH.custom },
  { key: 'transactionType', label: ui('Transaction Type'), width: DATA_GRID_COLUMN_WIDTH.custom },
  { key: 'directionLabel', label: ui('Income/Expense Type'), width: DATA_GRID_COLUMN_WIDTH.custom },
  { key: 'amount', label: ui('Amount'), type: 'amount', width: DATA_GRID_COLUMN_WIDTH.amount, align: 'right' },
]);

const transactionGridRows = computed((): DataGridItem[] =>
  displayRows.value.map((row) => ({
    id: row.id,
    _source: row,
    transactionTime: row.transactionTime,
    currency: row.networkLabel || row.symbol,
    fromAddress: row.fromAddress,
    toAddress: row.toAddress,
    txHash: row.txHash,
    walletName: row.walletName,
    transactionType: resolveTransactionRecordListTransactionTypeLabel(row),
    directionLabel: row.directionLabel,
    amount: `${formatGroupedTrimmedAmount(row.amount)} ${row.symbol}`,
  })),
);

function onTransactionGridRowClick(item: DataGridItem) {
  onRowClick(item._source as DataListItem);
}

const displayToolbarActionButtons = computed(() =>
  toolbarActionButtons.value.filter((button) => button.key !== 'filter'),
);
</script>

<template>
  <div :class="styles.dataListNest">
    <EgLayout type="empty" show-toolbar show-paginer>
      <template #toolbar>
        <EgToolBar
          :title="ui('Report')"
          :show-operation="true"
          :show-divider="true"
          frosted
        >
          <template #functional>
            <TasksToolbarFilter
              v-model="filterConditions"
              v-model:logic-mode="filterLogicMode"
              :fields="filterFields"
              :operators="TRANSACTION_RECORDS_FILTER_OPERATORS"
            />
            <EgIconProButton
              v-for="button in displayToolbarActionButtons"
              :key="button.key"
              :label="ui(button.item.label)"
              :badge="button.item.badge"
              :show-badge="button.item.showBadge"
              :show-reddot="button.item.showReddot"
              :disabled="button.item.disabled"
              @click="onToolbarActionClick(button.key)"
            >
              <EgIcon :name="button.item.icon" size="sm" />
            </EgIconProButton>
          </template>
        </EgToolBar>
      </template>

      <div :class="styles.listRegion">
        <AppSceneDataGrid
          :columns="transactionGridColumns"
          :rows="transactionGridRows"
          :loading="Boolean(customize.loading)"
          :initing="listIniting"
          @row-click="onTransactionGridRowClick"
        />
      </div>

      <template #paginer>
        <EgPaginer
          v-model:settings-level-index="settingsLevelIndex"
          v-model:settings-jump-value="settingsJumpValue"
          :show-statistics="false"
          :data-volume-total="ui(DATA_LIST_FIGMA_PAGINER.dataVolumeTotal)"
          :data-volume-count="String(totalRowCount)"
          :data-volume-results="ui(DATA_LIST_FIGMA_PAGINER.dataVolumeResults)"
          :settings-level-labels="[...DATA_LIST_FIGMA_PAGE_SIZE_OPTIONS]"
          :settings-level-label="ui('Items Per Page')"
          :settings-jump-label="ui('Go to Page')"
          :settings-jump-placeholder="ui('Please Enter')"
          @settings-jump="onSettingsJump"
        >
          <EgPaginationGroupButton
            :kind="firstPagination.kind"
            :tone="firstPagination.tone"
            :disabled="prevNavDisabled || firstPagination.disabled"
            @click="goFirstPage"
          >
            <EgIcon name="eds-arrow-go-first" fit />
          </EgPaginationGroupButton>
          <EgPaginationGroupButton
            :kind="prevPagination.kind"
            :tone="prevPagination.tone"
            :disabled="prevNavDisabled || prevPagination.disabled"
            @click="goPrevPage"
          >
            <EgIcon name="eds-arrow-left-mini-ios" fit />
          </EgPaginationGroupButton>
          <template v-if="!isManyPagination">
            <EgPaginationGroupButton
              :kind="pagePagination.kind"
              :tone="pagePagination.tone"
              selected
              :disabled="pagePagination.disabled"
              :label="String(currentPage)"
            />
          </template>
          <template v-else>
            <EgPaginationGroupButton
              v-for="(item, index) in manyPageItems"
              :key="`${item.kind}-${item.label}-${index}`"
              :kind="pagePagination.kind"
              :tone="pagePagination.tone"
              :selected="isManyPageSelected(item, index)"
              :disabled="pagePagination.disabled"
              :label="item.label"
              @click="onManyPageItemClick(item)"
            />
          </template>
          <EgPaginationGroupButton
            :kind="nextPagination.kind"
            :tone="nextPagination.tone"
            :disabled="nextNavDisabled || nextPagination.disabled"
            @click="goNextPage"
          >
            <EgIcon name="eds-arrow-right-mini-ios" fit />
          </EgPaginationGroupButton>
          <EgPaginationGroupButton
            :kind="lastPagination.kind"
            :tone="lastPagination.tone"
            :disabled="nextNavDisabled || lastPagination.disabled"
            @click="goLastPage"
          >
            <EgIcon name="eds-arrow-go-last" fit />
          </EgPaginationGroupButton>
        </EgPaginer>
      </template>
    </EgLayout>
  </div>
</template>
