<script setup lang="ts">
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  reactive,
  ref,
  toRef,
  unref,
  watch,
  type ComponentPublicInstance,
} from 'vue';
import {
  EgButton,
  EgDataList,
  EgDataListCellOverflow,
  EgDataListColumn,
  EgDivider,
  EgFlotation,
  EgIcon,
  EgIconButton,
  EgIconProButton,
  EgLayout,
  EgPaginer,
  EgPaginationGroupButton,
  EgToast,
  EgToolBar,
  POPOVER_PRESET_WIDTH_BASE,
  closeAllAnchoredTooltips,
  type DataGridItem,
  type EgFilterCondition,
  type EgFilterField,
  type EgFilterLogicMode,
} from '@eds/desktop-components';
import AppSceneDataGrid from '@/scenes/shared/data-grid/AppSceneDataGrid.vue';
import {
  buildTasksDataGridColumns,
  tasksDataGridSourceRow,
  toTasksDataGridItem,
} from './tasksDataGrid';
import TasksDataListColumnCell from './list-field/TasksDataListColumnCell.vue';
import SentRequestAmountListCell from './list-field/sentRequest/SentRequestAmountListCell.vue';
import SentRequestOperationTypeListCell from './list-field/sentRequest/SentRequestOperationTypeListCell.vue';
import SentRequestReceiverListCell from './list-field/sentRequest/SentRequestReceiverListCell.vue';
import SentRequestSenderListCell from './list-field/sentRequest/SentRequestSenderListCell.vue';
import SentRequestStatusListCell from './list-field/sentRequest/SentRequestStatusListCell.vue';
import DataListHeaderSortTrigger from './DataListHeaderSortTrigger.vue';
import pageStyles from './TasksDataListPage.module.css';
import { useWalletCryptoUsdRates } from '@/scenes/wallet/useWalletCryptoUsdRates';
import '@/scenes/tasks/shared/batchAmlDangerGateChrome.css';
import {
  clearBatchAmlAnchorPressed,
  setBatchAmlGatePreviewOpen,
  syncBatchAmlAnchorPressed,
} from './shared/batchAmlDangerGateChrome';
import {
  DATA_LIST_FIGMA_HEADER_HEIGHT,
  DATA_LIST_FIGMA_PAGE_SIZE_OPTIONS,
  DATA_LIST_FIGMA_TOOLBAR,
  tasksDataListCustomizeDefaults,
  tasksDataListDefaultRowCount,
  migrateDataListColumnSettings,
  syncSentRequestDataListColumnSettings,
  syncTasksDataListColumnMinWidths,
  resolveTasksDataListMenuItem,
  DATA_LIST_PRIMARY_ACTION_LABEL,
  DATA_LIST_PRIMARY_ACTION_LABEL_EN,
  tasksDataListPrimaryActionLabel,
  tasksDataListShowsActionColumn,
  tasksDataListShowsExport,
  tasksDataListShowsAutomation,
  tasksDataListShowsBatch,
  tasksDataListShowsEgFilter,
  tasksDataListShowsStatusColumn,
  tasksDataListAmountColumnAlign,
  tasksDataListAmountColumnFlexGrow,
  tasksDataListAmountColumnMinWidth,
  tasksDataListBusinessTypeColumnWidth,
  tasksDataListBusinessTypeColumnMinWidth,
  tasksDataListBusinessTypeColumnShowsComboHeader,
  tasksDataListBusinessTypeColumnSecondaryLabel,
  tasksDataListBusinessTypeColumnSecondarySortable,
  tasksDataListCreatedTimeColumnMinWidth,
  tasksDataListCreatedTimeColumnDisplayOrder,
  tasksDataListShowsCreatedTimeColumn,
  tasksDataListReceiverColumnWidth,
  tasksDataListReceiverColumnMinWidth,
  tasksDataListReceiverColumnDisplayOrder,
  tasksDataListGeneralStructureColumnMinWidth,
  tasksDataListStatusColumnLabel,
  tasksDataListStatusColumnMinWidth,
  tasksDataListStatusColumnWidth,
  tasksDataListStatusColumnDisplayOrder,
  tasksDataListBusinessTypeColumnDisplayOrder,
  tasksDataListAmountColumnDisplayOrder,
  tasksDataListActionColumnDisplayOrder,
  tasksDataListShowsGeneralStructureColumn,
  isSentRequestDataListMenu,
  resolveTasksModuleMenuDisplayLabel,
  isTasksDataListMenuItem,
  type TasksDataListMenuItemLabel,
  type TasksDataListCustomizeState,
} from './tasksDataListPageData';
import { showAppEndFeedback } from '@/composables/appEndFeedback';
import { useAppI18n } from '@/composables/useAppI18n';
import { useDataListColumnLabel } from '@/composables/useDataListColumnLabel';
import { useDeferredContentMount } from '@/composables/useDeferredContentMount';
import { useListRegionInteractionBlock } from '@/composables/useListRegionInteractionBlock';
import { formatGroupedNumber } from '@/utils/formatGroupedDisplay';
import ApprovalRemarkPopoverPanel from './approval/ApprovalRemarkPopoverPanel.vue';
import {
  registerSigningBatchFlow,
  setSigningBatchSelectModeActive,
} from './signing/batch/signingBatchFlowContext';
import { setBatchSigningListRefreshHandler, suspendBatchSigningProgressPopup } from './signing/batch/batchSigningProgressUiStore';
import { useSigningBatchFlow } from './signing/batch/useSigningBatchFlow';
import SigningBatchNetworkPickerMenu from './signing/batch/SigningBatchNetworkPickerMenu.vue';
import {
  BATCH_CURRENCY_PICKER_EMPTY_MAX_HEIGHT,
  BATCH_CURRENCY_PICKER_EMPTY_WIDTH,
  BATCH_CURRENCY_PICKER_MAX_HEIGHT,
  BATCH_CURRENCY_PICKER_WIDTH,
  BATCH_NETWORK_PICKER_CROSS_AXIS_OFFSET_PX,
} from './signing/batch/batchSigning.constants';
import type { BatchCurrencyGroup } from './signing/batch/types';
import { registerRecordDetailFlow } from './shared/recordDetailFlowContext';
import { useRecordDetailFlow } from './shared/useRecordDetailFlow';
import { readEdsFlotationLeaveMs } from './shared/useEdsToastMotion';
import { registerApprovalFlow } from './approval/approvalFlowContext';
import {
  APPROVAL_BATCH_MAX,
  useApprovalFlow,
} from './approval/useApprovalFlow';
import { registerSigningFlow } from './signing/signingFlowContext';
import {
  SIGNING_SUCCESS_MESSAGE,
  useSigningFlow,
} from './signing/useSigningFlow';
import { useDataListSelectAllShortcut } from './shared/useDataListSelectAllShortcut';
import { useDataListSelectModeEscape } from './shared/useDataListSelectModeEscape';
import {
  closeDataListSelectMode,
  openDataListSelectMode,
} from './shared/dataListSelectMode';
import { establishTrustlineRecordsRevision } from '@/scenes/shared/stellarXrpl/establishTrustlineSigningFlags';
import { walletSendRecordsRevision } from '@/scenes/wallet/walletSendPublishedFlags';
import { listTasksPublishedRowIndexesForMenu } from './tasksPublishedListRows';
import { useTasksDataListPage } from './useTasksDataListPage';
import { registerTasksDataListShellApi } from './tasksDataListShellApi';
import { syncTasksModuleMenuDataVolume } from './tasksModuleMenuDataVolume';
import type {
  TasksDataListActiveSort,
  TasksDataListSortOrder,
} from './tasksDataListSort';
import {
  applyEgFilterConditions,
  hasActiveEgFilterConditions,
} from '../shared/applyEgFilterConditions';
import { resolveDataListFilterSourceRowCount } from '../shared/buildListDerivedFilterOptions';
import { buildTasksDataListFilterRowSnapshot } from './filter/buildTasksDataListFilterRowSnapshot';
import {
  buildTasksDataListFilterFields,
  TASKS_DATA_LIST_FILTER_OPERATORS,
} from './filter/tasksDataListFilterFields';
import TasksToolbarFilter from './filter/TasksToolbarFilter.vue';
import TasksBatchAmlDangerConfirmHost from './shared/TasksBatchAmlDangerConfirmHost.vue';
import {
  queryBatchBarPopoverMountTarget,
  resolveBatchPassSignActionButton,
  resolveBatchPassSignAnchorForMenu,
} from './shared/resolveBatchAmlDangerActionAnchor';
import {
  isBatchAmlDangerGateCancelled,
  useTasksBatchAmlDangerGate,
} from './shared/useTasksBatchAmlDangerGate';

const props = defineProps<{
  toolbarTitle?: string;
}>();

const { ui, locale } = useAppI18n();
useWalletCryptoUsdRates();
const { dataListColumnLabel, timezoneRevision } = useDataListColumnLabel('user');

/** 模块菜单英文 key（兼容 ToolBar / 菜单展示文案反向解析）。 */
const menuItem = computed((): TasksDataListMenuItemLabel | string => {
  const resolved = resolveTasksDataListMenuItem(props.toolbarTitle, locale.value);
  if (resolved) return resolved;
  if (props.toolbarTitle && isTasksDataListMenuItem(props.toolbarTitle)) {
    return props.toolbarTitle;
  }
  return props.toolbarTitle ?? '';
});

const activeSort = ref<TasksDataListActiveSort | null>(null);

const customize = reactive({
  ...tasksDataListCustomizeDefaults,
  dataVolume: String(tasksDataListDefaultRowCount(props.toolbarTitle)),
}) as TasksDataListCustomizeState;

const dataListRemountKey = ref(0);

function applySentRequestDataListColumnRepair() {
  syncSentRequestDataListColumnSettings(customize);
  dataListRemountKey.value += 1;
}

/** HMR / 旧会话：补齐列配置；切换模块时同步 min-width，避免 dev 分配参数与 EgDataListColumn 不一致。 */
onMounted(() => {
  migrateDataListColumnSettings(customize);
  syncTasksDataListColumnMinWidths(customize, menuItem.value, locale.value);
  if (isSentRequestDataListMenu(menuItem.value, locale.value)) {
    applySentRequestDataListColumnRepair();
  }
  for (const [key, value] of Object.entries(tasksDataListCustomizeDefaults)) {
    if (customize[key as keyof TasksDataListCustomizeState] === undefined) {
      (customize as Record<string, unknown>)[key] = value;
    }
  }
});

watch(
  menuItem,
  (item) => {
    customize.showExport = tasksDataListShowsExport(item);
    customize.showBatch = tasksDataListShowsBatch(item);
    activeSort.value = null;
    migrateDataListColumnSettings(customize);
    syncTasksDataListColumnMinWidths(customize, item, locale.value);
    if (isSentRequestDataListMenu(item, locale.value)) {
      applySentRequestDataListColumnRepair();
    }
  },
  { immediate: true },
);
const customizeRef = computed(() => customize);

const showBatchButton = computed(() => tasksDataListShowsBatch(menuItem.value));
const showAutomationButton = computed(() => tasksDataListShowsAutomation(menuItem.value));
const showToolBarSectionForMenu = computed(() => showBatchButton.value);
const { active: listInteractionBlockActive } = useListRegionInteractionBlock();

const primaryActionLabel = computed(() => tasksDataListPrimaryActionLabel(menuItem.value));
const showActionColumn = computed(() => tasksDataListShowsActionColumn(menuItem.value));
/** 批处理（selectMode）时隐藏 Action 列；尾列由 Amount 承接。 */
const actionColumnHidden = computed(() => Boolean(customize.selectMode));
const showGeneralStructureColumn = computed(() =>
  tasksDataListShowsGeneralStructureColumn(menuItem.value),
);
const showStatusColumn = computed(() => tasksDataListShowsStatusColumn(menuItem.value));
const showCreatedTimeColumn = computed(() => tasksDataListShowsCreatedTimeColumn(menuItem.value));
/** 表头 / 单元格内容右对齐（已办 / 记录类菜单）；批处理 selectMode 保持与常态相同左对齐与列宽。 */
const amountColumnContentAlignEnd = computed(
  () => tasksDataListAmountColumnAlign(menuItem.value) === 'right',
);
const amountColumnAlign = computed(() => tasksDataListAmountColumnAlign(menuItem.value));
const statusColumnLabel = computed(() => tasksDataListStatusColumnLabel(menuItem.value));
const receiverColumnWidth = computed(() =>
  tasksDataListReceiverColumnWidth(menuItem.value),
);
const createdTimeColumnMinWidth = computed(() =>
  tasksDataListCreatedTimeColumnMinWidth(menuItem.value),
);
const createdTimeColumnDisplayOrder = computed(() =>
  tasksDataListCreatedTimeColumnDisplayOrder(menuItem.value),
);
const statusColumnMinWidth = computed(() =>
  tasksDataListStatusColumnMinWidth(menuItem.value),
);
const statusColumnWidth = computed(() =>
  tasksDataListStatusColumnWidth(menuItem.value),
);
const statusColumnDisplayOrder = computed(() =>
  tasksDataListStatusColumnDisplayOrder(menuItem.value),
);
const businessTypeColumnDisplayOrder = computed(() =>
  tasksDataListBusinessTypeColumnDisplayOrder(menuItem.value, showStatusColumn.value),
);
const receiverColumnDisplayOrder = computed(() =>
  tasksDataListReceiverColumnDisplayOrder(menuItem.value),
);
const amountColumnDisplayOrder = computed(() =>
  tasksDataListAmountColumnDisplayOrder(menuItem.value),
);
const actionColumnDisplayOrder = computed(() =>
  tasksDataListActionColumnDisplayOrder(menuItem.value),
);
const businessTypeColumnWidth = computed(() =>
  tasksDataListBusinessTypeColumnWidth(menuItem.value),
);
const businessTypeColumnShowsComboHeader = computed(() =>
  tasksDataListBusinessTypeColumnShowsComboHeader(menuItem.value),
);
const businessTypeColumnSecondaryLabel = computed(() =>
  tasksDataListBusinessTypeColumnSecondaryLabel(menuItem.value),
);
const businessTypeColumnSecondarySortable = computed(() =>
  tasksDataListBusinessTypeColumnSecondarySortable(menuItem.value),
);
/** Sent Request 第 1–4 列（金额｜业务类型 / 申请时间 / 接收方 / 发送方）无固定 width，均分剩余空间。 */
const amountColumnFlexGrow = computed(() =>
  tasksDataListAmountColumnFlexGrow(menuItem.value),
);
const generalStructureColumnMinWidth = computed(() =>
  tasksDataListGeneralStructureColumnMinWidth(menuItem.value),
);
const amountColumnMinWidth = computed(() =>
  tasksDataListAmountColumnMinWidth(menuItem.value),
);

const isApprovalMenu = computed(() => menuItem.value === 'Approval');

const usesTasksEgFilter = computed(() =>
  tasksDataListShowsEgFilter(menuItem.value, locale.value),
);

const tasksFilterConditions = ref<EgFilterCondition[]>([]);
const tasksFilterLogicMode = ref<EgFilterLogicMode>('all');

const tasksFilterFields = computed((): EgFilterField[] => {
  if (!usesTasksEgFilter.value) return [];
  return buildTasksDataListFilterFields(
    menuItem.value,
    (key) => ui(key),
    locale.value,
    resolveDataListFilterSourceRowCount(
      Boolean(customize.empty),
      tasksDataListDefaultRowCount(menuItem.value),
    ),
  );
});

const isSigningMenu = computed(() => menuItem.value === 'Signing');

const batchAmlDangerActionAnchor = ref<HTMLElement | null>(null);
const batchAmlConfirmTeleportTarget = ref<HTMLElement | string>('.app-preview');

function syncBatchAmlDangerActionAnchorFromDom() {
  batchAmlDangerActionAnchor.value = resolveBatchPassSignAnchorForMenu(
    isSigningMenu.value,
    ui('Pass'),
    ui('Sign'),
  );
}

function onBatchBarPointerDownCapture(event: PointerEvent) {
  if (!customize.selectMode) return;
  if (!isApprovalMenu.value && !isSigningMenu.value) return;

  const anchor = resolveBatchPassSignActionButton(
    event.target,
    ui('Pass'),
    ui('Sign'),
  );
  if (anchor) {
    batchAmlDangerActionAnchor.value = anchor;
  }
}

function resolveBatchAmlDangerActionAnchorEl(): HTMLElement | null {
  if (batchAmlDangerActionAnchor.value?.isConnected) {
    return batchAmlDangerActionAnchor.value;
  }
  return resolveBatchPassSignAnchorForMenu(
    isSigningMenu.value,
    ui('Pass'),
    ui('Sign'),
  );
}

const {
  dangerConfirmActivateToken,
  dangerConfirmHostVisible,
  requestDangerAcknowledgementForRows,
  onDangerConfirmAcknowledged,
  onDangerConfirmDismissed,
} = useTasksBatchAmlDangerGate(ui, resolveBatchAmlDangerActionAnchorEl);

watch(dangerConfirmHostVisible, (open) => {
  setBatchAmlGatePreviewOpen(open);
  const anchor = resolveBatchAmlDangerActionAnchorEl();
  if (open) {
    batchAmlConfirmTeleportTarget.value =
      queryBatchBarPopoverMountTarget() ?? '.app-preview';
    syncBatchAmlAnchorPressed(true, anchor);
    return;
  }
  clearBatchAmlAnchorPressed(anchor);
});

onBeforeUnmount(() => {
  setBatchAmlGatePreviewOpen(false);
  clearBatchAmlAnchorPressed(resolveBatchAmlDangerActionAnchorEl());
});

const isSentRequestMenu = computed(
  () =>
    isSentRequestDataListMenu(menuItem.value, locale.value)
    || isSentRequestDataListMenu(props.toolbarTitle, locale.value),
);

const isRecordMenu = computed(() => {
  const title = menuItem.value;
  return (
    title === 'Approved'
    || title === 'Signed'
    || title === 'All Records'
    || isSentRequestDataListMenu(menuItem.value, locale.value)
  );
});

const batchSelectedCount = ref(0);
const dataListRef = ref<ComponentPublicInstance | null>(null);

function requestCloseDataListSelectMode() {
  closeDataListSelectMode(dataListRef, () => {
    customize.selectMode = false;
  });
}

function requestOpenDataListSelectMode() {
  openDataListSelectMode(dataListRef, () => {
    customize.selectMode = true;
  });
}

/** 批处理成功退出时 remount，避免勾选列退出动画与 Refresh 叠加。 */

const listToastText = ref('');
const listToastType = ref<'result' | 'danger'>('result');
const listToastKeepMounted = ref(false);
const listToastMotionActive = ref(false);
let listToastTimer: ReturnType<typeof setTimeout> | undefined;
let listToastLeaveTimer: ReturnType<typeof setTimeout> | undefined;

function clearListToastLeaveTimer() {
  if (listToastLeaveTimer !== undefined) {
    clearTimeout(listToastLeaveTimer);
    listToastLeaveTimer = undefined;
  }
}

function syncListToastMotionEnter() {
  clearListToastLeaveTimer();
  listToastKeepMounted.value = true;
  listToastMotionActive.value = false;
  nextTick(() => {
    requestAnimationFrame(() => {
      if (listToastKeepMounted.value) {
        listToastMotionActive.value = true;
      }
    });
  });
}

function hideListToast() {
  listToastMotionActive.value = false;
  const leaveMs = readEdsFlotationLeaveMs();
  clearListToastLeaveTimer();
  listToastLeaveTimer = window.setTimeout(() => {
    listToastKeepMounted.value = false;
    listToastLeaveTimer = undefined;
  }, leaveMs);
}

function showListToast(message: string, type: 'result' | 'danger' = 'result') {
  listToastType.value = type;
  listToastText.value = ui(message);
  syncListToastMotionEnter();
  if (listToastTimer !== undefined) clearTimeout(listToastTimer);
  listToastTimer = window.setTimeout(() => {
    hideListToast();
    listToastTimer = undefined;
  }, 3000);
}

function showListError(message: string) {
  showListToast(message, 'result');
}

function showListSuccess(messageKey = 'Success') {
  showAppEndFeedback(messageKey);
}

const allRowIndexes = computed(() => {
  void establishTrustlineRecordsRevision.value;
  void walletSendRecordsRevision.value;
  const count = Number.parseInt(
    String(customize.dataVolume ?? tasksDataListDefaultRowCount(menuItem.value)),
    10,
  );
  const base = Array.from({ length: Math.max(0, count) }, (_, index) => index);
  const publishedIndexes = listTasksPublishedRowIndexesForMenu(menuItem.value, locale.value);
  return [...publishedIndexes, ...base];
});

const approvalFlow = useApprovalFlow({
  enabled: isApprovalMenu,
  allRowIndexes,
  selectMode: toRef(customize, 'selectMode'),
  onRefreshList: () => {
    void nextTick(() => {
      onToolbarActionClick('refresh');
    });
  },
  onExitBatchMode: () => {
    customize.selectMode = false;
    dataListRemountKey.value += 1;
  },
  showError: (message) => showListError(message),
  showSuccess: (message) => showListSuccess(message),
});

const signingBatchFlow = useSigningBatchFlow({
  enabled: isSigningMenu,
  allRowIndexes,
  selectMode: toRef(customize, 'selectMode'),
  closeDataListSelect: requestCloseDataListSelectMode,
  openDataListSelect: requestOpenDataListSelectMode,
  onRefreshList: () => {
    void nextTick(() => {
      onToolbarActionClick('refresh');
    });
  },
  onExitBatchMode: () => {
    customize.selectMode = false;
    dataListRemountKey.value += 1;
  },
  showError: (message) => showListError(message),
  showSuccess: () => showListSuccess(SIGNING_SUCCESS_MESSAGE),
});

const signingFlow = useSigningFlow({
  enabled: isSigningMenu,
  allRowIndexes,
  onRefreshList: () => {
    void nextTick(() => {
      onToolbarActionClick('refresh');
    });
  },
  onExitBatchMode: () => {
    customize.selectMode = false;
    dataListRemountKey.value += 1;
  },
  showError: (message) => showListError(message),
  showSuccess: (message) => showListSuccess(message),
});

const recordDetailFlow = useRecordDetailFlow({
  menuItem,
  allRowIndexes,
  onWithdrawRequest: () => {
    listToastText.value = ui('Request withdrawn');
    syncListToastMotionEnter();
    if (listToastTimer !== undefined) clearTimeout(listToastTimer);
    listToastTimer = window.setTimeout(() => {
      hideListToast();
      listToastTimer = undefined;
    }, 3000);
  },
});

function onDataListSelectedChange(rows: Array<Record<string, unknown> & { _index: number }>) {
  batchSelectedCount.value = rows.length;
  if (isApprovalMenu.value) {
    approvalFlow.onSelectedChange(rows);
  }
  if (isSigningMenu.value) {
    signingBatchFlow.onSelectedChange(rows);
  }
}

async function handleBatchLabelBeforeOpen(
  key: string,
  rows: Array<Record<string, unknown> & { _index: number }>,
) {
  if (isApprovalMenu.value) {
    if (rows.length > APPROVAL_BATCH_MAX) {
      throw new Error(`You can select up to ${APPROVAL_BATCH_MAX} items at a time.`);
    }
    if (key === 'pass') {
      syncBatchAmlDangerActionAnchorFromDom();
      try {
        await requestDangerAcknowledgementForRows(
          rows,
          menuItem.value,
          'label-popover-before-open',
        );
      } catch (error) {
        if (isBatchAmlDangerGateCancelled(error)) {
          throw new Error('batch-before-open-blocked');
        }
        throw error;
      }
    }
    await approvalFlow.prepareBatchRemarkOpen(key, rows);
    return;
  }
  if (isSigningMenu.value) {
    if (key === 'reject') {
      await signingBatchFlow.prepareBatchRejectAction(rows);
      return;
    }
  }
}

async function handleBatchAction(
  key: string,
  rows: Array<Record<string, unknown> & { _index: number }>,
) {
  if (isApprovalMenu.value) {
    if (rows.length > APPROVAL_BATCH_MAX) {
      throw new Error(`You can select up to ${APPROVAL_BATCH_MAX} items at a time.`);
    }
    approvalFlow.confirmBatchRemark();
    return { preserveSelection: true };
  }
  if (isSigningMenu.value) {
    if (key === 'reject') {
      signingBatchFlow.confirmBatchRejectRemark();
    } else if (key === 'pass') {
      syncBatchAmlDangerActionAnchorFromDom();
      const prepAnchor = resolveBatchAmlDangerActionAnchorEl();
      try {
        await requestDangerAcknowledgementForRows(
          rows,
          menuItem.value,
          'direct-batch-action',
          prepAnchor,
        );
      } catch {
        return { preserveSelection: true };
      }
      signingBatchFlow.openBatchSignConfirm(rows);
    }
    return { preserveSelection: true };
  }
  await new Promise<void>((resolve) => {
    window.setTimeout(resolve, 1200);
  });
}

const {
  DATA_LIST_FIGMA_PAGINER,
  automationButton,
  batchButton,
  columnHeight,
  currentPage,
  dataListBatchActions,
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
  onBatchAction,
  onManyPageItemClick,
  onSettingsJump,
  onToolbarActionClick,
  paginatedDataList,
  pagePagination,
  prevNavDisabled,
  prevPagination,
  previewColumnSettings,
  settingsJumpValue,
  settingsLevelIndex,
  showBack,
  showBatch,
  showPaginerStatistics,
  showToolBarOperation,
  showToolBarSection,
  skidOpen,
  skidContentLocked,
  statisticsItems,
  toolbarActionButtons,
  sourceRowCount,
  totalRowCount,
} = useTasksDataListPage(
  customizeRef,
  undefined,
  activeSort,
  handleBatchAction,
  computed(() => {
    const matchers: Array<(row: Record<string, unknown>) => boolean> = [];

    if (isSigningMenu.value && customize.selectMode) {
      matchers.push(
        (row) => !signingBatchFlow.shouldFilterRow(Number(row.id)),
      );
    }

    if (
      usesTasksEgFilter.value
      && hasActiveEgFilterConditions(tasksFilterConditions.value)
    ) {
      const conditions = tasksFilterConditions.value;
      const fields = tasksFilterFields.value;
      const logicMode = tasksFilterLogicMode.value;
      matchers.push((row) => {
        const rowIndex = Number(row.id);
        if (!Number.isFinite(rowIndex)) return false;
        try {
          return applyEgFilterConditions({
            snapshot: buildTasksDataListFilterRowSnapshot(rowIndex, {
              translate: (key) => ui(key),
              locale: locale.value,
              menuItem: menuItem.value,
            }),
            conditions,
            fields,
            logicMode,
          });
        } catch {
          return true;
        }
      });
    }

    if (matchers.length === 0) return null;
    return (row: Record<string, unknown>) => matchers.every((match) => match(row));
  }),
  menuItem,
);

watch(
  tasksFilterConditions,
  () => {
    if (hasActiveEgFilterConditions(tasksFilterConditions.value)) {
      goFirstPage();
    }
  },
  { deep: true },
);

watch(usesTasksEgFilter, (enabled) => {
  if (!enabled) {
    tasksFilterConditions.value = [];
    tasksFilterLogicMode.value = 'all';
  }
});

watch(menuItem, () => {
  tasksFilterConditions.value = [];
  tasksFilterLogicMode.value = 'all';
});

function resolveToolbarActionButtonsForMenu(usesEgFilter: boolean) {
  const buttons = unref(toolbarActionButtons) ?? [];
  return usesEgFilter ? buttons.filter((button) => button.key !== 'filter') : buttons;
}

const listRegionRef = ref<HTMLElement | null>(null);

/** 数据翻页后列表回顶（与 DataList loading 刷新一致，避免沿用上一页 scrollTop）。 */
function scrollDataListToTop() {
  const region = listRegionRef.value;
  if (!region) return;
  const scrollEl = region.querySelector('[class*="tableContentScroll"]') as HTMLElement | null;
  if (scrollEl) scrollEl.scrollTop = 0;
}

watch(currentPage, () => {
  void nextTick(scrollDataListToTop);
});

const receiverColumnAlign = computed(
  (): 'left' | 'center' | 'right' => previewColumnSettings.value[2].align,
);

/** 批处理 selectMode：发送方（第四列）表头与单元格右对齐。 */
const businessTypeColumnAlign = computed((): 'left' | 'center' | 'right' =>
  customize.selectMode ? 'right' : previewColumnSettings.value[3].align,
);

const businessTypeColumnMinWidth = computed(() =>
  tasksDataListBusinessTypeColumnMinWidth(
    menuItem.value,
    previewColumnSettings.value[3].minWidth,
  ),
);
const receiverColumnMinWidth = computed(() =>
  tasksDataListReceiverColumnMinWidth(
    menuItem.value,
    previewColumnSettings.value[2].minWidth,
  ),
);

watch(isApprovalMenu, (enabled) => {
  registerApprovalFlow(enabled ? approvalFlow : null);
  if (!enabled && customize.selectMode) {
    requestCloseDataListSelectMode();
  }
});

function shouldRegisterSigningFlow() {
  return isSigningMenu.value || signingFlow.progressOpen.value;
}

watch(isSigningMenu, () => {
  registerSigningFlow(shouldRegisterSigningFlow() ? signingFlow : null);
  registerSigningBatchFlow(isSigningMenu.value ? signingBatchFlow : null);
  if (!isSigningMenu.value && customize.selectMode) {
    requestCloseDataListSelectMode();
  }
  if (!isSigningMenu.value) {
    setSigningBatchSelectModeActive(false);
  }
});

watch(
  () => signingFlow.progressOpen.value,
  () => {
    if (!isSigningMenu.value) {
      registerSigningFlow(shouldRegisterSigningFlow() ? signingFlow : null);
    }
  },
);

watch(
  () => Boolean(isSigningMenu.value && customize.selectMode),
  (active, wasActive) => {
    if (wasActive && !active) {
      closeAllAnchoredTooltips();
    }
    setSigningBatchSelectModeActive(active);
  },
  { immediate: true },
);

watch(
  [isRecordMenu, () => menuItem.value],
  ([enabled, item]) => {
    registerRecordDetailFlow(enabled ? recordDetailFlow : null, enabled ? item : undefined);
  },
  { immediate: true },
);

function refreshListFromToolbar() {
  void nextTick(() => {
    onToolbarActionClick('refresh');
  });
}

/** 用户发起落点：跳过模拟拉数延迟，且不在「我发起的」自动打开待签名进度。 */
function applyUserPublishedSentRequestLanding() {
  if (listTasksPublishedRowIndexesForMenu(menuItem.value, locale.value).length === 0) return;
  if (!isSentRequestDataListMenu(menuItem.value, locale.value)) return;
  setContentReady(true);
}

onMounted(() => {
  registerTasksDataListShellApi({
    setListEmpty: (empty) => {
      if (empty) {
        customize.loading = false;
        customize.initing = false;
      }
      customize.empty = empty;
    },
    setListIniting: (initing) => {
      customize.initing = initing;
    },
    setListLoading: (loading) => {
      customize.loading = loading;
    },
    showDangerToast: (message) => {
      showListToast(message, 'danger');
    },
    showSuccessFeedback: (messageKey) => {
      showListSuccess(messageKey);
    },
  });
  if (isApprovalMenu.value) registerApprovalFlow(approvalFlow);
  if (isSigningMenu.value) {
    registerSigningFlow(signingFlow);
    registerSigningBatchFlow(signingBatchFlow);
  }
  if (isRecordMenu.value) {
    registerRecordDetailFlow(recordDetailFlow, menuItem.value);
  }
  setBatchSigningListRefreshHandler(refreshListFromToolbar);
  applyUserPublishedSentRequestLanding();
  if (listTasksPublishedRowIndexesForMenu(menuItem.value, locale.value).length > 0) {
    dataListRemountKey.value += 1;
    goFirstPage();
  }
});

watch(
  [establishTrustlineRecordsRevision, walletSendRecordsRevision, menuItem],
  () => {
    applyUserPublishedSentRequestLanding();
    if (listTasksPublishedRowIndexesForMenu(menuItem.value, locale.value).length > 0) {
      dataListRemountKey.value += 1;
      goFirstPage();
    }
  },
);

onBeforeUnmount(() => {
  registerTasksDataListShellApi(null);
  suspendBatchSigningProgressPopup();
  setSigningBatchSelectModeActive(false);
  registerApprovalFlow(null);
  registerSigningFlow(null);
  registerSigningBatchFlow(null);
  registerRecordDetailFlow(null);
  setBatchSigningListRefreshHandler(null);
  if (listToastTimer !== undefined) clearTimeout(listToastTimer);
  clearListToastLeaveTimer();
});

function onRowPrimaryAction(row: Record<string, unknown>) {
  if (customize.selectMode) return;
  if (isApprovalMenu.value) {
    approvalFlow.openDetailForRow(row);
    return;
  }
  if (isSigningMenu.value) {
    signingFlow.openDetailForRow(row);
  }
}

function onRowClick(row: Record<string, unknown>) {
  if (customize.selectMode) return;
  if (isRecordMenu.value) {
    recordDetailFlow.openDetailForRow(row);
  }
}

function onBatchError(message: string) {
  showListError(message);
}

function onBatchPopoverDismiss() {
  if (isApprovalMenu.value) {
    approvalFlow.remark.value = '';
  }
  if (isSigningMenu.value) {
    signingBatchFlow.remark.value = '';
  }
}

const displayToolbarTitle = computed(() => {
  const title = menuItem.value ?? DATA_LIST_FIGMA_TOOLBAR.title;
  return ui(resolveTasksModuleMenuDisplayLabel(title, locale.value));
});

watch(
  () => Boolean(isSigningMenu.value && customize.selectMode),
  (active, wasActive) => {
    if (active && !wasActive) {
      goFirstPage();
    }
  },
);

watch(
  [menuItem, sourceRowCount, () => customize.empty],
  ([item, rowCount, empty]) => {
    if (!item || !isTasksDataListMenuItem(item)) return;
    syncTasksModuleMenuDataVolume(item, empty ? 0 : rowCount);
  },
  { immediate: true },
);

const signingBatchUsesNetworkFlotation = computed(() =>
  isSigningMenu.value && signingBatchFlow.shouldUseNetworkPickerFlotation(),
);

const signingBatchPickerIsEmpty = computed(
  () => isSigningMenu.value && signingBatchFlow.currencyGroups.value.length === 0,
);

const signingBatchPickerFlotationWidth = computed(() =>
  signingBatchPickerIsEmpty.value
    ? BATCH_CURRENCY_PICKER_EMPTY_WIDTH
    : BATCH_CURRENCY_PICKER_WIDTH,
);

const signingBatchPickerFlotationMaxHeight = computed(() =>
  signingBatchPickerIsEmpty.value
    ? BATCH_CURRENCY_PICKER_EMPTY_MAX_HEIGHT
    : BATCH_CURRENCY_PICKER_MAX_HEIGHT,
);

/** 空列表：禁用批处理 / 自动化与表头排序（含筛选后 0 条）。 */
const isDataListEmpty = computed(
  () => Boolean(customize.empty) || totalRowCount.value === 0,
);

/** 筛选已生效时，即使结果为 0 条也须保持筛选钮可点以便修改/清空条件。 */
const canEditTasksFilter = computed(
  () =>
    usesTasksEgFilter.value
    && hasActiveEgFilterConditions(tasksFilterConditions.value),
);

const isBatchSelectModeActive = computed(() => Boolean(customize.selectMode));

/** 批处理多选进行中：工具栏批处理钮禁用（退出走 Batch Bar / Esc，勿再点工具栏切换）。 */
const isBatchToolbarDisabled = computed(
  () =>
    skidContentLocked.value
    || batchButton.value.disabled
    || isBatchSelectModeActive.value
    || isDataListEmpty.value,
);

/** 批处理多选：自动化 / 筛选禁用。 */
const isToolbarAutomationDisabled = computed(
  () =>
    skidContentLocked.value
    || automationButton.value.disabled
    || isDataListEmpty.value
    || isBatchSelectModeActive.value,
);

const isToolbarFilterDisabled = computed(
  () =>
    skidContentLocked.value
    || isBatchSelectModeActive.value
    || (isDataListEmpty.value && !canEditTasksFilter.value),
);

/** 待审批 / 待签名批处理时表头排序仍可用。 */
const isHeaderSortDisabled = computed(
  () =>
    isDataListEmpty.value
    || (isBatchSelectModeActive.value && !isApprovalMenu.value && !isSigningMenu.value),
);

function onToolbarBatchClick() {
  if (isBatchToolbarDisabled.value) return;
  if (isSigningMenu.value) {
    signingBatchFlow.onBatchButtonClick();
    return;
  }
  requestOpenDataListSelectMode();
}

function onSigningBatchCurrencyProcess(group: BatchCurrencyGroup, close: () => void) {
  close();
  signingBatchFlow.onCurrencyGroupProcess(group);
}

const createdTimeSortOrder = computed(() =>
  activeSort.value?.key === 'created-time' ? activeSort.value.order : '',
);
const amountSortOrder = computed(() =>
  activeSort.value?.key === 'amount' ? activeSort.value.order : '',
);

function onCreatedTimeSort(order: TasksDataListSortOrder | null) {
  activeSort.value = order ? { key: 'created-time', order } : null;
  goFirstPage();
}

function onAmountSort(order: TasksDataListSortOrder | null) {
  activeSort.value = order ? { key: 'amount', order } : null;
  goFirstPage();
}

/** 批处理过滤已在 useTasksDataListPage.sortedDataList 全量应用，勿再滤当前页。 */
const { contentReady, setContentReady } = useDeferredContentMount();

const displayDataList = computed(() => (contentReady.value ? paginatedDataList.value : []));

const tasksGridSelectedKeys = ref<string[]>([]);
const tasksGridColumns = computed(() =>
  buildTasksDataGridColumns({
    menuItem: String(menuItem.value),
    translate: ui,
    showStatusColumn: showStatusColumn.value,
    showActionColumn: showActionColumn.value,
    isSentRequestMenu: isSentRequestMenu.value,
  }),
);
const tasksGridRows = computed(() =>
  displayDataList.value.map((row) =>
    toTasksDataGridItem(row as Record<string, unknown>, String(menuItem.value), ui),
  ),
);
const tasksGridMoreActions = computed(() => {
  if (!showActionColumn.value) return [];
  const label = tasksDataListPrimaryActionLabel(menuItem.value);
  return [{ key: 'primary', label: ui(label) }];
});

watch(
  () => customize.selectMode,
  (enabled) => {
    if (!enabled) tasksGridSelectedKeys.value = [];
  },
);

function onTasksGridRowClick(item: { id?: unknown; _source?: unknown }) {
  const row = tasksDataGridSourceRow(item as never);
  if (showActionColumn.value) {
    onRowPrimaryAction(row);
    return;
  }
  onRowClick(row);
}

function onTasksGridActionMore(_key: string, item: { id?: unknown; _source?: unknown }) {
  onRowPrimaryAction(tasksDataGridSourceRow(item as never));
}

async function onTasksGridBatchAction(key: string, items?: DataGridItem[]) {
  const selected = (items ?? [])
    .map((item) => {
      const row = tasksDataGridSourceRow(item);
      const index = displayDataList.value.findIndex(
        (entry) => String((entry as { id?: unknown }).id) === String(row.id),
      );
      return { ...row, _index: index >= 0 ? index : 0 };
    });
  if (selected.length === 0) return;
  await onBatchAction(key, selected);
}

useDataListSelectAllShortcut({
  selectMode: computed(() => Boolean(customize.selectMode)),
  dataListRef,
  pageRowCount: computed(() => displayDataList.value.length),
  selectedCount: computed(() => batchSelectedCount.value),
});

useDataListSelectModeEscape({
  selectMode: computed(() => Boolean(customize.selectMode)),
  closeSelectMode: requestCloseDataListSelectMode,
  dataListRef,
  enabled: showBatchButton,
});

const displayPrimaryActionLabel = computed(() => {
  const label = primaryActionLabel.value;
  if (label === DATA_LIST_PRIMARY_ACTION_LABEL) {
    return locale.value === 'zh-CN' || locale.value === 'zh-TW'
      ? ui(label)
      : DATA_LIST_PRIMARY_ACTION_LABEL_EN;
  }
  return ui(label);
});
const displayStatusColumnLabel = computed(() => ui(statusColumnLabel.value));
const displayBusinessTypeSecondaryLabel = computed(() =>
  dataListColumnLabel(businessTypeColumnSecondaryLabel.value),
);
const displayPaginerTotal = computed(() => ui(DATA_LIST_FIGMA_PAGINER.dataVolumeTotal));
const displayPaginerResults = computed(() => ui(DATA_LIST_FIGMA_PAGINER.dataVolumeResults));
const displayStatisticsItems = computed(() =>
  statisticsItems.value.map((item) => ({
    ...item,
    text: ui(item.text),
    number: formatGroupedNumber(item.number),
  })),
);
const displayBatchActions = computed(() => {
  const actions = isApprovalMenu.value
    ? [
        { key: 'reject', label: 'Reject', danger: true, popover: true, popoverTitle: 'Batch Reject' },
        { key: 'pass', label: 'Pass', popover: true, popoverTitle: 'Batch Approved' },
      ]
    : isSigningMenu.value
      ? [
          { key: 'reject', label: 'Reject', danger: true, popover: true, popoverTitle: 'Batch Reject' },
          { key: 'pass', label: 'Sign' },
        ]
      : dataListBatchActions;
  return actions.map((action) => ({
    ...action,
    label: ui(action.label),
    popoverTitle: 'popoverTitle' in action && action.popoverTitle ? ui(action.popoverTitle) : undefined,
  }));
});

const tasksGridBatchActions = computed(() =>
  displayBatchActions.value.map((action) => ({
    key: action.key,
    label: action.label,
    danger: 'danger' in action && Boolean(action.danger),
  })),
);

</script>

<template>
  <div :class="pageStyles.dataListNest">
    <EgLayout type="empty" show-toolbar show-paginer>
      <template #toolbar>
        <EgToolBar
          :title="displayToolbarTitle"
          :show-back="showBack"
          :show-operation="showToolBarOperation"
          :show-divider="DATA_LIST_FIGMA_TOOLBAR.showDivider"
          frosted
          :show-section="showToolBarSectionForMenu"
        >
          <template v-if="showBatchButton" #functional>
            <EgFlotation
              v-if="signingBatchUsesNetworkFlotation"
              :key="`signing-batch-currency-${signingBatchFlow.currencyGroups.value.length}`"
              placement="bottom"
              align="end"
              width-mode="fixed"
              :width="signingBatchPickerFlotationWidth"
              height-mode="adaptive"
              :max-height="signingBatchPickerFlotationMaxHeight"
              :cross-axis-offset="BATCH_NETWORK_PICKER_CROSS_AXIS_OFFSET_PX"
              :show-add="false"
              :show-menu-divider="false"
              boundary-selector=".app-preview"
              flip
              close-on-scroll
              :disabled="isBatchToolbarDisabled"
            >
              <template #trigger="{ expanded }">
                <!--
                  勿把整颗 EgIconProButton（button）放进 #trigger：
                  AnchoredTooltip 会优先量到 button，主轴锚在含文案的 48×38 上。
                  仅 iconSlot 标 data-eds-trigger-metrics；文案仍在 trigger 内可点。
                -->
                <span
                  :class="[
                    pageStyles.batchProTriggerRoot,
                    (isBatchToolbarDisabled) && pageStyles.batchProTriggerDisabled,
                    expanded && pageStyles.batchFlotationTriggerExpanded,
                  ]"
                >
                  <span
                    data-eds-trigger-metrics
                    :class="pageStyles.batchProIconSlot"
                    :aria-expanded="expanded"
                  >
                    <EgIconButton
                      as="span"
                      shape="rectangular"
                      size="sm"
                      :label="ui(batchButton.label)"
                      :disabled="isBatchToolbarDisabled"
                    >
                      <EgIcon :name="batchButton.icon" size="sm" />
                    </EgIconButton>
                    <span
                      v-if="batchButton.showBadge"
                      :class="pageStyles.batchProBadge"
                      aria-hidden="true"
                    >
                      <span :class="pageStyles.batchProBadgeText">
                        {{ formatGroupedNumber(batchButton.badge) }}
                      </span>
                    </span>
                    <span
                      v-else-if="batchButton.showReddot"
                      :class="pageStyles.batchProReddot"
                      aria-hidden="true"
                    />
                  </span>
                  <span :class="pageStyles.batchProLabelWrap">
                    <span :class="pageStyles.batchProLabelPaint" aria-hidden="true">
                      {{ ui(batchButton.label) }}
                    </span>
                    <span :class="pageStyles.batchProLabelSizer">
                      {{ ui(batchButton.label) }}
                    </span>
                  </span>
                </span>
              </template>
              <template #content="{ close }">
                <SigningBatchNetworkPickerMenu
                  :groups="signingBatchFlow.currencyGroups.value"
                  @process="onSigningBatchCurrencyProcess($event, close)"
                />
              </template>
            </EgFlotation>
            <EgIconProButton
              v-else
              :label="ui(batchButton.label)"
              :badge="batchButton.badge"
              :show-badge="batchButton.showBadge"
              :show-reddot="batchButton.showReddot"
              :disabled="isBatchToolbarDisabled"
              @click="onToolbarBatchClick"
            >
              <EgIcon :name="batchButton.icon" size="sm" />
            </EgIconProButton>
            <EgIconProButton
              v-if="showAutomationButton"
              :label="ui(automationButton.label)"
              :badge="automationButton.badge"
              :show-badge="automationButton.showBadge"
              :show-reddot="automationButton.showReddot"
              :disabled="isToolbarAutomationDisabled"
            >
              <EgIcon :name="automationButton.icon" size="sm" />
            </EgIconProButton>
          </template>
          <template v-if="showToolBarSectionForMenu" #section>
            <TasksToolbarFilter
              v-if="usesTasksEgFilter"
              v-model="tasksFilterConditions"
              v-model:logic-mode="tasksFilterLogicMode"
              :fields="tasksFilterFields"
              :operators="TASKS_DATA_LIST_FILTER_OPERATORS"
              :disabled="isToolbarFilterDisabled"
            />
            <EgIconProButton
              v-for="button in resolveToolbarActionButtonsForMenu(usesTasksEgFilter)"
              :key="button.key"
              :label="ui(button.item.label)"
              :badge="button.item.badge"
              :show-badge="button.item.showBadge"
              :show-reddot="button.item.showReddot"
              :disabled="
                skidContentLocked
                  || button.item.disabled
                  || (button.key === 'filter' && isToolbarFilterDisabled)
              "
              @click="onToolbarActionClick(button.key)"
            >
              <EgIcon :name="button.item.icon" size="sm" />
            </EgIconProButton>
          </template>
          <template v-else #functional>
            <TasksToolbarFilter
              v-if="usesTasksEgFilter"
              v-model="tasksFilterConditions"
              v-model:logic-mode="tasksFilterLogicMode"
              :fields="tasksFilterFields"
              :operators="TASKS_DATA_LIST_FILTER_OPERATORS"
              :disabled="isToolbarFilterDisabled"
            />
            <EgIconProButton
              v-for="button in resolveToolbarActionButtonsForMenu(usesTasksEgFilter)"
              :key="`functional-${button.key}`"
              :label="ui(button.item.label)"
              :badge="button.item.badge"
              :show-badge="button.item.showBadge"
              :show-reddot="button.item.showReddot"
              :disabled="
                skidContentLocked
                  || button.item.disabled
                  || (button.key === 'filter' && isToolbarFilterDisabled)
              "
              @click="onToolbarActionClick(button.key)"
            >
              <EgIcon :name="button.item.icon" size="sm" />
            </EgIconProButton>
          </template>
        </EgToolBar>
      </template>

      <div
        ref="listRegionRef"
        :class="pageStyles.listRegion"
        @pointerdown.capture="onBatchBarPointerDownCapture"
      >
        <div
          v-if="listInteractionBlockActive"
          :class="pageStyles.listInteractionBlocker"
          aria-hidden="true"
        />
        <AppSceneDataGrid
          v-model:select-mode="customize.selectMode"
          :columns="tasksGridColumns"
          :rows="tasksGridRows"
          :loading="Boolean(customize.loading)"
          :initing="Boolean(customize.initing) || !contentReady"
          :show-action-column="showActionColumn && !customize.selectMode"
          :more-actions="tasksGridMoreActions"
          :batch-actions="tasksGridBatchActions"
          @row-click="onTasksGridRowClick"
          @action-more="onTasksGridActionMore"
          @batch-action="onTasksGridBatchAction"
          @update:selected-keys="tasksGridSelectedKeys = $event; batchSelectedCount = $event.length"
        />
      </div>

      <template #paginer>
        <EgPaginer
          v-model:settings-level-index="settingsLevelIndex"
          v-model:settings-jump-value="settingsJumpValue"
          :show-statistics="showPaginerStatistics"
          :statistics-collapse="Boolean(customize.statisticsCollapse)"
          :statistics-items="displayStatisticsItems"
          :data-volume-total="displayPaginerTotal"
          :data-volume-count="String(totalRowCount)"
          :data-volume-results="displayPaginerResults"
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
              :interactive="item.kind !== 'ellipsis'"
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

    <Teleport to=".app-preview">
      <div
        v-if="listToastKeepMounted"
        :class="[pageStyles.listToastHost, listToastMotionActive && 'is-active']"
      >
        <div class="motion-flotation">
          <EgToast :type="listToastType" :text="listToastText" />
        </div>
      </div>
    </Teleport>

    <Teleport :to="batchAmlConfirmTeleportTarget">
      <TasksBatchAmlDangerConfirmHost
        v-if="(isApprovalMenu || isSigningMenu) && dangerConfirmHostVisible"
        :key="`batch-aml-danger-${dangerConfirmActivateToken}`"
        :activate-token="dangerConfirmActivateToken"
        :anchor-el="batchAmlDangerActionAnchor"
        @confirm="onDangerConfirmAcknowledged(ui)"
        @dismiss="onDangerConfirmDismissed(ui)"
      />
    </Teleport>
  </div>
</template>
