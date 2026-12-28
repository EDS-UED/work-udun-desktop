<script setup lang="ts">
import { computed, inject, onBeforeUnmount, onMounted, ref, unref, watch } from 'vue';
import {
  EgLayout,
  type DataGridItem,
  type EgFilterCondition,
  type EgFilterField,
  type EgFilterLogicMode,
} from '@eds/desktop-components';
import { useDeferredContentMount } from '@/composables/useDeferredContentMount';
import { useAppI18n } from '@/composables/useAppI18n';
import AppSceneDataGrid from '@/scenes/shared/data-grid/AppSceneDataGrid.vue';
import LayoutChromePageStack from '@/scenes/project/LayoutChromePageStack.vue';
import {
  applyEgFilterConditions,
  hasActiveEgFilterConditions,
  isActiveEgFilterCondition,
} from '@/scenes/shared/applyEgFilterConditions';
import { resolveDataListFilterSourceRowCount } from '@/scenes/shared/buildListDerivedFilterOptions';
import WaasToolbarFilter from '@/scenes/waas-project/filter/WaasToolbarFilter.vue';
import { buildQueryRecordsRecordFilterRowSnapshot } from '@/scenes/risk-control/filter/buildQueryRecordsRecordFilterRowSnapshot';
import {
  QUERY_RECORDS_FILTER_OPERATORS,
  buildQueryRecordsRecordFilterFields,
} from '@/scenes/risk-control/filter/queryRecordsRecordFilterFields';
import { buildRiskControlAmlQueryListRows } from '@/scenes/risk-control/riskControlAmlQueryListRows';
import { shouldOpenRiskControlDetailOnRowClick } from '@/scenes/risk-control/riskControlMenuData';
import { riskControlAmlManualQueryPageStackKey } from '@/scenes/risk-control/aml-manual-query/riskControlAmlManualQueryPageStackContext';
import PaymentEngineRecordListPaginer from '@/scenes/payment-engine/PaymentEngineRecordListPaginer.vue';
import PaymentEngineRecordListToolbar from '@/scenes/payment-engine/PaymentEngineRecordListToolbar.vue';
import { resolvePaymentEngineRecordRowCount } from '@/scenes/payment-engine/paymentEngineOrderRecordData';
import { registerPaymentEngineDetailFlow } from '@/scenes/payment-engine/paymentEngineDetailFlowContext';
import { registerPaymentEngineDataListShellApi } from '@/scenes/payment-engine/paymentEngineDataListShellApi';
import { usePaymentEngineDetailFlow } from '@/scenes/payment-engine/usePaymentEngineDetailFlow';
import { usePaymentEngineDataListPage } from '@/scenes/payment-engine/usePaymentEngineDataListPage';
import {
  buildRiskControlAmlQueryDataGridColumns,
  RISK_CONTROL_AML_QUERY_GRID_MENU_ITEM,
  riskControlAmlQueryGridSourceRow,
  toRiskControlAmlQueryGridItem,
} from './riskControlAmlQueryDataGridColumns';
import RiskControlAmlQueryGridEntityCell from './RiskControlAmlQueryGridEntityCell.vue';
import RiskControlAmlQueryGridInitiatorCell from './RiskControlAmlQueryGridInitiatorCell.vue';
import styles from './riskControlAmlQueryDataGridPage.module.css';

const props = defineProps<{
  toolbarActionHandler?: (key: string) => boolean;
}>();

const { ui } = useAppI18n();

const amlManualQueryPageStack = inject(riskControlAmlManualQueryPageStackKey, null);

const menuItem = RISK_CONTROL_AML_QUERY_GRID_MENU_ITEM;
const columns = computed(() => buildRiskControlAmlQueryDataGridColumns(ui));

const filterConditions = ref<EgFilterCondition[]>([]);
const filterLogicMode = ref<EgFilterLogicMode>('all');

const sourceRowCount = computed(() =>
  resolveDataListFilterSourceRowCount(
    false,
    resolvePaymentEngineRecordRowCount(menuItem),
  ),
);

const filterFields = computed((): EgFilterField[] =>
  buildQueryRecordsRecordFilterFields((key) => ui(key), sourceRowCount.value),
);

const filterOperators = QUERY_RECORDS_FILTER_OPERATORS;

const allRows = computed(() =>
  buildRiskControlAmlQueryListRows(resolvePaymentEngineRecordRowCount(menuItem)),
);

const filteredRows = computed(() => {
  if (!hasActiveEgFilterConditions(filterConditions.value)) {
    return allRows.value;
  }
  return allRows.value.filter((row, rowIndex) => {
    try {
      return applyEgFilterConditions({
        snapshot: buildQueryRecordsRecordFilterRowSnapshot(rowIndex, row),
        conditions: filterConditions.value,
        fields: filterFields.value,
        logicMode: filterLogicMode.value,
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
  settingsJumpValue,
  settingsLevelIndex,
  toolbarActionButtons,
  toolbarFunctionalButtons,
  toolbarSectionButtons,
  showToolbarSection,
  totalRowCount,
} = usePaymentEngineDataListPage({
  rows: filteredRows,
  showExport: computed(() => false),
  showBatchSelect: computed(() => false),
  filterBadge,
  toolbarPreset: computed(() => 'filter-refresh-add'),
});

watch(filterConditions, () => {
  if (hasActiveEgFilterConditions(filterConditions.value)) {
    goFirstPage();
  }
}, { deep: true });

const { contentReady, setContentReady } = useDeferredContentMount();
const listForcedEmpty = ref(false);
const qaInitingHeld = ref(false);

const listIniting = computed(() => qaInitingHeld.value || !contentReady.value);

const displayPaginatedRows = computed(() => {
  if (listForcedEmpty.value) return [];
  return contentReady.value ? paginatedRows.value : [];
});

const gridRows = computed(() =>
  displayPaginatedRows.value.map((row) => toRiskControlAmlQueryGridItem(row, ui)),
);

const detailFlow = usePaymentEngineDetailFlow();

const configFormOpen = computed(() => Boolean(amlManualQueryPageStack?.configFormOpen.value));

const integratedPageKey = computed(() => (configFormOpen.value ? 'create' : 'list'));

const displayToolbarTitle = computed(() => ui('Query Records'));

function resolveToolbarButtonsWithoutFilter<T extends { key: string }>(buttons: readonly T[]): T[] {
  return buttons.filter((button) => button.key !== 'filter');
}

const displayToolbarActionButtons = computed(() =>
  resolveToolbarButtonsWithoutFilter(unref(toolbarActionButtons) ?? []),
);

function handleToolbarActionClick(key: string) {
  if (props.toolbarActionHandler?.(key)) return;
  if (key === 'refresh') {
    listForcedEmpty.value = false;
    qaInitingHeld.value = false;
    setContentReady(true);
  }
  onToolbarActionClick(key);
}

function onGridRowClick(item: DataGridItem) {
  const row = riskControlAmlQueryGridSourceRow(item);
  if (!shouldOpenRiskControlDetailOnRowClick(menuItem, row)) return;
  detailFlow.openDetailForRow(row, menuItem);
}

function onIntegratedLayoutPageSettled() {
  if (amlManualQueryPageStack && !amlManualQueryPageStack.configFormOpen.value) {
    amlManualQueryPageStack.onConfigFormPageSettled();
  }
}

onMounted(() => {
  registerPaymentEngineDetailFlow(detailFlow);
  registerPaymentEngineDataListShellApi({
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
      console.warn(`[risk-control query-records QA] ${message}`);
    },
  });
});

onBeforeUnmount(() => {
  registerPaymentEngineDetailFlow(null);
  registerPaymentEngineDataListShellApi(null);
});
</script>

<template>
  <div :class="styles.dataGridNest">
    <EgLayout type="empty" :show-toolbar="false" :show-paginer="false">
      <LayoutChromePageStack
        :enabled="true"
        :page-key="integratedPageKey"
        @page-settled="onIntegratedLayoutPageSettled"
      >
        <template #list-toolbar>
          <div :class="styles.toolbarSlotHost">
            <PaymentEngineRecordListToolbar
              :title="displayToolbarTitle"
              :show-toolbar-section="showToolbarSection"
              :toolbar-functional-buttons="toolbarFunctionalButtons"
              :toolbar-section-buttons="toolbarSectionButtons"
              :toolbar-action-buttons="displayToolbarActionButtons"
              :translate="ui"
              @toolbar-action="handleToolbarActionClick"
            >
              <template v-if="showToolbarSection" #section-prefix>
                <WaasToolbarFilter
                  v-model="filterConditions"
                  v-model:logic-mode="filterLogicMode"
                  :fields="filterFields"
                  :operators="filterOperators"
                />
              </template>
              <template v-else #functional-prefix>
                <WaasToolbarFilter
                  v-model="filterConditions"
                  v-model:logic-mode="filterLogicMode"
                  :fields="filterFields"
                  :operators="filterOperators"
                />
              </template>
              <template v-if="$slots['toolbar-add-new']" #add-new="addNewSlotProps">
                <slot name="toolbar-add-new" v-bind="addNewSlotProps" />
              </template>
            </PaymentEngineRecordListToolbar>
          </div>
        </template>

        <template #create>
          <slot name="module-stack-create" />
        </template>

        <template #list-paginer>
          <PaymentEngineRecordListPaginer
            v-model:settings-level-index="settingsLevelIndex"
            v-model:settings-jump-value="settingsJumpValue"
            :show-statistics="false"
            :statistics-items="[]"
            :data-volume-total="ui(DATA_LIST_FIGMA_PAGINER.dataVolumeTotal)"
            :data-volume-count="String(totalRowCount)"
            :data-volume-results="ui(DATA_LIST_FIGMA_PAGINER.dataVolumeResults)"
            :settings-level-labels="[...DATA_LIST_FIGMA_PAGE_SIZE_OPTIONS]"
            :settings-level-label="ui('Items Per Page')"
            :settings-jump-label="ui('Go to Page')"
            :settings-jump-placeholder="ui('Please Enter')"
            :first-pagination="firstPagination"
            :prev-pagination="prevPagination"
            :page-pagination="pagePagination"
            :next-pagination="nextPagination"
            :last-pagination="lastPagination"
            :prev-nav-disabled="prevNavDisabled"
            :next-nav-disabled="nextNavDisabled"
            :is-many-pagination="isManyPagination"
            :many-page-items="manyPageItems"
            :current-page="currentPage"
            :is-many-page-selected="isManyPageSelected"
            @settings-jump="onSettingsJump"
            @go-first="goFirstPage"
            @go-prev="goPrevPage"
            @go-next="goNextPage"
            @go-last="goLastPage"
            @many-page-item-click="onManyPageItemClick"
          />
        </template>

        <template #list>
          <div :class="styles.listRegion">
            <AppSceneDataGrid
              :columns="columns"
              :rows="gridRows"
              :loading="Boolean(customize.loading)"
              :initing="listIniting"
              @row-click="onGridRowClick"
            >
              <template #cell-entity="{ row }">
                <RiskControlAmlQueryGridEntityCell
                  :row="riskControlAmlQueryGridSourceRow(row)"
                />
              </template>
              <template #cell-initiator="{ row }">
                <RiskControlAmlQueryGridInitiatorCell
                  :row="riskControlAmlQueryGridSourceRow(row)"
                />
              </template>
            </AppSceneDataGrid>
          </div>
        </template>
      </LayoutChromePageStack>
    </EgLayout>
  </div>
</template>