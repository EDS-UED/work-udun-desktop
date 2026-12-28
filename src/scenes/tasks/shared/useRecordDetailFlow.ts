import { computed, ref, shallowRef, type Ref } from 'vue';
import { useAppI18n } from '@/composables/useAppI18n';
import type { AppLocale } from '@/composables/useAppLocale';
import { isEstablishTrustlinePublishedRow } from '@/scenes/shared/stellarXrpl/establishTrustlineSigningFlags';
import { isWalletSendPublishedRow } from '@/scenes/wallet/walletSendPublishedFlags';
import { walletSendPublishedRowSkipsApproval } from '@/scenes/wallet/walletSendSkipApprovalFlow';
import {
  approvalIdFromRowIndex,
  getApprovalDetail,
  parseRowIndexFromApprovalId,
} from '../approval/approvalStore';
import { buildDetailProgressFields } from './buildDetailProgressFields';
import { mergeRecordDetailWithProgressFields } from './detailProgressActionRemark';
import type { ApprovalDetail } from '../approval/types';
import {
  buildApprovedModuleDetailStatusRowValues,
  buildApprovedModuleStatusRowValues,
  buildStatusRowValues,
  isTaskAmlRiskDemoRowIndex,
} from '../list-field/tasksListFieldStatusRowData';
import {
  isSentRequestDataListMenu,
  sentRequestRowShowsWithdrawAction,
} from '../tasksDataListPageData';
import {
  getSigningDetail,
  parseRowIndexFromSigningId,
  signingIdFromRowIndex,
} from '../signing/signingStore';
import type { SigningDetail } from '../signing/types';
import type { TasksListFieldStatusKind } from '../list-field/tasksListFieldStatusRowData';

type DataListRow = Record<string, unknown> & { id?: number };

type RecordDetailKind = 'approval' | 'signing';

const RECORD_MENU_ITEMS = new Set([
  'Approved',
  'Signed',
  'All Records',
  'Sent Request',
]);

function resolveDetailKind(menuItem: string | undefined): RecordDetailKind {
  return menuItem === 'Signed' ? 'signing' : 'approval';
}

function resolveDetailKindForRow(
  menuItem: string | undefined,
  rowIndex: number,
): RecordDetailKind {
  if (menuItem === 'Signed') return 'signing';
  if (isEstablishTrustlinePublishedRow(rowIndex)) return 'signing';
  if (
    isWalletSendPublishedRow(rowIndex)
    && walletSendPublishedRowSkipsApproval(rowIndex)
  ) {
    return 'signing';
  }
  return 'approval';
}

function resolveKindFromDetailId(id: string): RecordDetailKind {
  return id.startsWith('SIG-') ? 'signing' : 'approval';
}

function isRecordMenuItem(
  menuItem: string | undefined,
  locale: AppLocale,
): boolean {
  if (!menuItem) return false;
  if (RECORD_MENU_ITEMS.has(menuItem)) return true;
  return isSentRequestDataListMenu(menuItem, locale);
}

export function useRecordDetailFlow(options: {
  menuItem: Ref<string | undefined>;
  allRowIndexes: Ref<number[]>;
  onWithdrawRequest?: () => void;
}) {
  const { locale } = useAppI18n();
  const detailOpen = ref(false);
  /** 打开 Detail 时快照菜单 key，避免 Popup host 与列表页同级导致 menu 上下文丢失。 */
  const detailMenuItem = ref<string | undefined>(undefined);
  const currentId = ref<string | null>(null);
  const recordIds = ref<string[]>([]);
  const viewMoreOpen = ref(false);
  const viewMoreSide = ref<'sender' | 'receiver' | null>(null);
  const activeDetailKind = ref<RecordDetailKind>(
    resolveDetailKind(options.menuItem.value),
  );

  const detailKind = computed(() => activeDetailKind.value);
  const isEnabled = computed(() =>
    isRecordMenuItem(options.menuItem.value, locale.value),
  );

  const approvalDetail = shallowRef<ApprovalDetail | null>(null);
  const signingDetail = shallowRef<SigningDetail | null>(null);

  const currentRowIndex = computed(() => {
    if (!currentId.value) return 0;
    return detailKind.value === 'signing'
      ? parseRowIndexFromSigningId(currentId.value)
      : parseRowIndexFromApprovalId(currentId.value);
  });

  const currentIndex = computed(() => {
    if (!currentId.value) return 0;
    const index = recordIds.value.indexOf(currentId.value);
    return index >= 0 ? index + 1 : 0;
  });

  const totalCount = computed(() => recordIds.value.length);
  const prevDisabled = computed(() => currentIndex.value <= 1);
  const nextDisabled = computed(
    () => currentIndex.value >= totalCount.value || totalCount.value === 0,
  );

  /** 与列表 Status 列一致（含 AML 演示行）。 */
  const listColumnStatus = computed(() => {
    if (options.menuItem.value === 'Approved') {
      return buildApprovedModuleStatusRowValues(currentRowIndex.value);
    }
    return buildStatusRowValues(currentRowIndex.value, options.menuItem.value);
  });

  /** 已审批详情进度条演示态；其余菜单与列表列相同。 */
  const progressListStatus = computed(() => {
    if (isTaskAmlRiskDemoRowIndex(currentRowIndex.value)) {
      return { status: 'warning' as const, label: 'Pending Approval' };
    }
    if (options.menuItem.value === 'Approved') {
      return buildApprovedModuleDetailStatusRowValues(currentRowIndex.value);
    }
    return listColumnStatus.value;
  });

  const statusTagLabel = computed(() => listColumnStatus.value.label);
  const statusTagStatus = computed(() => listColumnStatus.value.status as TasksListFieldStatusKind);
  const progressListStatusLabel = computed(() => progressListStatus.value.label);
  const progressListStatusKind = computed(
    () => progressListStatus.value.status as TasksListFieldStatusKind,
  );
  const activeRecordMenuItem = computed(
    () => detailMenuItem.value ?? options.menuItem.value,
  );

  const showWithdrawAction = computed(() =>
    sentRequestRowShowsWithdrawAction(
      currentRowIndex.value,
      activeRecordMenuItem.value,
      locale.value,
    ),
  );

  function idFromRowIndex(rowIndex: number): string {
    const menuItem = detailMenuItem.value ?? options.menuItem.value;
    const kind = resolveDetailKindForRow(menuItem, rowIndex);
    return kind === 'signing'
      ? signingIdFromRowIndex(rowIndex)
      : approvalIdFromRowIndex(rowIndex);
  }

  function syncRecordIds() {
    const menuItem = detailMenuItem.value ?? options.menuItem.value;
    recordIds.value = options.allRowIndexes.value.map((index) =>
      resolveDetailKindForRow(menuItem, index) === 'signing'
        ? signingIdFromRowIndex(index)
        : approvalIdFromRowIndex(index),
    );
  }

  function rowIndexFromRow(row: DataListRow): number {
    return Number(row.id ?? 0);
  }

  function loadDetail(id: string) {
    const kind = resolveKindFromDetailId(id);
    activeDetailKind.value = kind;
    const rowIndex =
      kind === 'signing'
        ? parseRowIndexFromSigningId(id)
        : parseRowIndexFromApprovalId(id);
    const menuItem = detailMenuItem.value ?? options.menuItem.value;

    const progressFields = buildDetailProgressFields(rowIndex, {
      initiatorNote:
        kind === 'signing'
          ? 'Please sign before cutoff.'
          : 'Please approve before cutoff.',
      scenario: 'record',
      menuItem,
    });

    if (kind === 'signing') {
      const storeDetail = getSigningDetail(id, rowIndex, menuItem);
      signingDetail.value = mergeRecordDetailWithProgressFields(storeDetail, progressFields);
      approvalDetail.value = null;
    } else {
      const storeDetail = getApprovalDetail(id, rowIndex, menuItem);
      approvalDetail.value = mergeRecordDetailWithProgressFields(storeDetail, progressFields);
      signingDetail.value = null;
    }
    currentId.value = id;
  }

  function openDetailForRow(row: DataListRow) {
    if (!isEnabled.value) return;
    detailMenuItem.value = options.menuItem.value;
    syncRecordIds();
    loadDetail(idFromRowIndex(rowIndexFromRow(row)));
    detailOpen.value = true;
  }

  function onDetailPopupClosed() {
    detailMenuItem.value = undefined;
    currentId.value = null;
    approvalDetail.value = null;
    signingDetail.value = null;
    activeDetailKind.value = resolveDetailKind(options.menuItem.value);
  }

  function navigateRelative(delta: number) {
    if (!currentId.value) return;
    syncRecordIds();
    const index = recordIds.value.indexOf(currentId.value);
    const nextId = recordIds.value[index + delta];
    if (!nextId) return;
    loadDetail(nextId);
  }

  function openViewMore(side: 'sender' | 'receiver') {
    if (!signingDetail.value && !approvalDetail.value) return;
    viewMoreSide.value = side;
    viewMoreOpen.value = true;
  }

  function onWithdrawRequest() {
    options.onWithdrawRequest?.();
    detailOpen.value = false;
  }

  return {
    detailOpen,
    detailKind,
    detailMenuItem,
    menuItem: options.menuItem,
    isEnabled,
    approvalDetail,
    signingDetail,
    currentIndex,
    totalCount,
    prevDisabled,
    nextDisabled,
    statusTagLabel,
    statusTagStatus,
    progressListStatusLabel,
    progressListStatusKind,
    showWithdrawAction,
    viewMoreOpen,
    viewMoreSide,
    openDetailForRow,
    onDetailPopupClosed,
    navigateRelative,
    openViewMore,
    onWithdrawRequest,
  };
}