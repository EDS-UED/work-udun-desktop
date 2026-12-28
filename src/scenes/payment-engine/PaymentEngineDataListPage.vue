<script setup lang="ts">
import { computed, inject, onBeforeUnmount, onMounted, ref, unref, watch } from 'vue';
import {
  EgLayout,
  EgToolBar,
  type DataListBatchAction,
  type DataListItem,
  type EgFilterCondition,
  type EgFilterField,
  type EgFilterLogicMode,
} from '@eds/desktop-components';
import { showAppEndFeedbackAfterOverlay } from '@/composables/appEndFeedback';
import { useAppI18n } from '@/composables/useAppI18n';
import { useWalletCryptoUsdRates } from '@/scenes/wallet/useWalletCryptoUsdRates';
import {
  applyEgFilterConditions,
  hasActiveEgFilterConditions,
  isActiveEgFilterCondition,
} from '@/scenes/shared/applyEgFilterConditions';
import { resolveDataListFilterSourceRowCount } from '@/scenes/shared/buildListDerivedFilterOptions';
import { buildWaasDataListFilterRowSnapshot } from '@/scenes/waas-project/filter/buildWaasDataListFilterRowSnapshot';
import { buildWaasOrderModeFilterRowSnapshot } from '@/scenes/waas-project/filter/buildWaasOrderModeFilterRowSnapshot';
import WaasToolbarFilter from '@/scenes/waas-project/filter/WaasToolbarFilter.vue';
import {
  WAAS_DATA_LIST_FILTER_OPERATORS,
  buildWaasDataListFilterFields,
} from '@/scenes/waas-project/filter/waasDataListFilterFields';
import {
  WAAS_ORDER_MODE_FILTER_OPERATORS,
  buildWaasOrderModeFilterFields,
} from '@/scenes/waas-project/filter/waasOrderModeFilterFields';
import { buildPaymentRecordFilterRowSnapshot } from '@/scenes/payment-engine/filter/buildPaymentRecordFilterRowSnapshot';
import { buildSettlementRecordFilterRowSnapshot } from '@/scenes/payment-engine/filter/buildSettlementRecordFilterRowSnapshot';
import {
  PAYMENT_RECORD_FILTER_OPERATORS,
  buildPaymentRecordFilterFields,
} from '@/scenes/payment-engine/filter/paymentRecordFilterFields';
import {
  SETTLEMENT_RECORD_FILTER_OPERATORS,
  buildSettlementRecordFilterFields,
} from '@/scenes/payment-engine/filter/settlementRecordFilterFields';
import {
  paymentEngineDataListShowsEgFilter,
  shouldUsePaymentRecordEgFilterSchema,
  shouldUseSettlementRecordEgFilterSchema,
} from '@/scenes/payment-engine/filter/paymentEngineShowsEgFilter';
import {
  shouldUseWaasOrderModeEgFilterSchema,
  type WaasEgFilterListMode,
} from '@/scenes/waas-project/filter/shouldUseWaasOrderModeEgFilterSchema';
import { waasDataListShowsEgFilter } from '@/scenes/waas-project/filter/waasDataListShowsEgFilter';
import { buildLogsRecordFilterRowSnapshot } from '@/scenes/risk-control/filter/buildLogsRecordFilterRowSnapshot';
import {
  LOGS_RECORD_FILTER_OPERATORS,
  buildLogsRecordFilterFields,
} from '@/scenes/risk-control/filter/logsRecordFilterFields';
import { buildAutoRulesRecordFilterRowSnapshot } from '@/scenes/risk-control/filter/buildAutoRulesRecordFilterRowSnapshot';
import {
  AUTO_RULES_RECORD_FILTER_OPERATORS,
  buildAutoRulesRecordFilterFields,
} from '@/scenes/risk-control/filter/autoRulesRecordFilterFields';
import { buildPolicySettingsRecordFilterRowSnapshot } from '@/scenes/risk-control/filter/buildPolicySettingsRecordFilterRowSnapshot';
import {
  POLICY_SETTINGS_RECORD_FILTER_OPERATORS,
  buildPolicySettingsRecordFilterFields,
} from '@/scenes/risk-control/filter/policySettingsRecordFilterFields';
import { buildAutomationRecordFilterRowSnapshot } from '@/scenes/risk-control/filter/buildAutomationRecordFilterRowSnapshot';
import {
  AUTOMATION_RECORD_FILTER_OPERATORS,
  buildAutomationRecordFilterFields,
} from '@/scenes/risk-control/filter/automationRecordFilterFields';
import { buildQueryRecordsRecordFilterRowSnapshot } from '@/scenes/risk-control/filter/buildQueryRecordsRecordFilterRowSnapshot';
import {
  QUERY_RECORDS_FILTER_OPERATORS,
  buildQueryRecordsRecordFilterFields,
} from '@/scenes/risk-control/filter/queryRecordsRecordFilterFields';
import { buildAddressBookRecordFilterRowSnapshot } from '@/scenes/risk-control/filter/buildAddressBookRecordFilterRowSnapshot';
import {
  ADDRESS_BOOK_RECORD_FILTER_OPERATORS,
  buildAddressBookRecordFilterFields,
} from '@/scenes/risk-control/filter/addressBookRecordFilterFields';
import {
  riskControlDataListShowsEgFilter,
  shouldUseAddressBookRecordEgFilterSchema,
  shouldUseAutoRulesRecordEgFilterSchema,
  shouldUseLogsRecordEgFilterSchema,
  shouldUsePolicySettingsRecordEgFilterSchema,
  shouldUseAutomationRecordEgFilterSchema,
  shouldUseQueryRecordsRecordEgFilterSchema,
} from '@/scenes/risk-control/filter/riskControlShowsEgFilter';
import { buildWebhookConfigRecordFilterRowSnapshot } from '@/scenes/manage/webhook/filter/buildWebhookConfigRecordFilterRowSnapshot';
import {
  WEBHOOK_CONFIG_RECORD_FILTER_OPERATORS,
  buildWebhookConfigRecordFilterFields,
} from '@/scenes/manage/webhook/filter/webhookConfigRecordFilterFields';
import {
  manageWebhookDataListShowsEgFilter,
  shouldUseWebhookConfigRecordEgFilterSchema,
  shouldUseWebhookPushRecordEgFilterSchema,
} from '@/scenes/manage/webhook/filter/manageWebhookShowsEgFilter';
import { buildRoleRecordFilterRowSnapshot } from '@/scenes/manage/role/filter/buildRoleRecordFilterRowSnapshot';
import {
  ROLE_RECORD_FILTER_OPERATORS,
  buildRoleRecordFilterFields,
} from '@/scenes/manage/role/filter/roleRecordFilterFields';
import {
  manageRoleDataListShowsEgFilter,
  shouldUseManageRoleRecordEgFilterSchema,
} from '@/scenes/manage/role/filter/manageRoleShowsEgFilter';
import { buildMemberRecordFilterRowSnapshot } from '@/scenes/manage/member/filter/buildMemberRecordFilterRowSnapshot';
import {
  MEMBER_RECORD_FILTER_OPERATORS,
  buildMemberRecordFilterFields,
} from '@/scenes/manage/member/filter/memberRecordFilterFields';
import {
  manageMemberDataListShowsEgFilter,
  shouldUseManageMemberRecordEgFilterSchema,
} from '@/scenes/manage/member/filter/manageMemberShowsEgFilter';
import { buildWebhookPushRecordFilterRowSnapshot } from '@/scenes/manage/webhook/filter/buildWebhookPushRecordFilterRowSnapshot';
import {
  WEBHOOK_PUSH_RECORD_FILTER_OPERATORS,
  buildWebhookPushRecordFilterFields,
} from '@/scenes/manage/webhook/filter/webhookPushRecordFilterFields';
import { isWebhookPushRecordRepushEligible } from '@/scenes/manage/webhook/webhookPushRecordRepush';
import { resolveWaasStandardRecordRowCount } from '@/scenes/waas-project/waasStandardRecordData';
import { useDeferredContentMount } from '@/composables/useDeferredContentMount';
import LayoutChromePageStack from '@/scenes/project/LayoutChromePageStack.vue';
import { buildPaymentOrderRecordPaginerStatistics } from './buildPaymentOrderRecordPaginerStatistics';
import {
  buildPaymentEngineRecordRows,
  isCallbackErrorRecordMenuItem,
  isPaymentBulkTransferRecordMenuItem,
  isPaymentCollectionDetailMenuItem,
  resolvePaymentEngineRecordRowCount,
} from './paymentEngineOrderRecordData';
import {
  resolvePaymentEngineRecordConfig,
  type PaymentEngineRecordRow,
} from './paymentEngineRecordConfigs';
import { usePaymentEngineDataListPage, PAYMENT_ENGINE_COLUMN_HEIGHT } from './usePaymentEngineDataListPage';
import { registerPaymentEngineDataListShellApi } from './paymentEngineDataListShellApi';
import { resolvePaymentEngineCallbackExperience } from './paymentEngineCallbackExperience';
import { registerPaymentEngineDetailFlow } from './paymentEngineDetailFlowContext';
import { usePaymentEngineDetailFlow } from './usePaymentEngineDetailFlow';
import PaymentEngineBulkTransferDetailPage from './PaymentEngineBulkTransferDetailPage.vue';
import PaymentEngineCollectionDetailPage from './PaymentEngineCollectionDetailPage.vue';
import PaymentEngineRecordListPaginer from './PaymentEngineRecordListPaginer.vue';
import PaymentEngineRecordListTable from './PaymentEngineRecordListTable.vue';
import PaymentEngineRecordDataGridTable from './PaymentEngineRecordDataGridTable.vue';
import { isRiskControlAutoRulesMenuItem } from '@/scenes/risk-control/riskControlMenuData';
import PaymentEngineRecordListToolbar from './PaymentEngineRecordListToolbar.vue';
import WaasSubAddressCurrencyPicker from '@/scenes/waas-project/WaasSubAddressCurrencyPicker.vue';
import { useWaasSubAddressCurrencySelection } from '@/scenes/waas-project/useWaasSubAddressCurrencySelection';
import { buildWalletAddressDataListFilterFields } from '@/scenes/wallet/filter/buildWalletAddressDataListFilterFields';
import WalletAddressCurrencyPicker from '@/scenes/wallet/WalletAddressCurrencyPicker.vue';
import {
  buildWalletAddressRecordRows,
  resolveWalletAddressRecordRowCount,
} from '@/scenes/wallet/walletAddressRecordData';
import { useWalletAddressCurrencySelection } from '@/scenes/wallet/useWalletAddressCurrencySelection';
import { useAddressListDefaultScopeSeed } from '@/scenes/wallet/useAddressListDefaultScopeSeed';
import { buildWalletDefaultAddressScopeKey } from '@/scenes/wallet/walletDefaultAddressScopeKey';
import { isWalletTransactionRecordListMenuItem } from '@/scenes/wallet/walletTransactionHistoryRecordData';
import { isWaasApiCollectionMenuItem } from '@/scenes/waas-project/waasStandardMenuData';
import type { PaymentEngineRecordSortTarget } from './paymentEngineRecordSort';
import {
  isDeveloperErrorCallbackWebhookPushMenuItem,
  isManageWebhookConfigMenuItem,
  isManageWebhookPushRecordsMenuItem,
  isWebhookPushRecordsMenuItem,
} from '@/scenes/manage/manageMenuData';
import { webhookFlowKey } from '@/scenes/manage/webhook/webhookFlowContext';
import { teamApiFlowKey } from '@/scenes/manage/team-api/teamApiFlowContext';
import { riskControlAutoRulePageStackKey } from '@/scenes/risk-control/auto-rule/riskControlAutoRulePageStackContext';
import { riskControlAmlManualQueryPageStackKey } from '@/scenes/risk-control/aml-manual-query/riskControlAmlManualQueryPageStackContext';
import { riskControlBlacklistPageStackKey } from '@/scenes/risk-control/blacklist/riskControlBlacklistPageStackContext';
import StellarXrplTrustlineSkidPanel from '@/scenes/shared/stellarXrpl/StellarXrplTrustlineSkidPanel.vue';
import { useStellarXrplTrustlineSkidHost } from '@/scenes/shared/stellarXrpl/useStellarXrplTrustlineSkidHost';
import styles from './PaymentEngineDataListPage.module.css';

const props = withDefaults(
  defineProps<{
    menuItem: string;
    resolveConfig?: (menuItem: string) => ReturnType<typeof resolvePaymentEngineRecordConfig>;
    buildRows?: (menuItem: string, count: number) => ReturnType<typeof buildPaymentEngineRecordRows>;
    openDetailOnRowClick?: boolean;
    canOpenDetailOnRowClick?: (
      row: PaymentEngineRecordRow,
      menuItem: string,
    ) => boolean;
    toolbarActionHandler?: (key: string) => boolean;
    rowClickHandler?: (row: PaymentEngineRecordRow, menuItem: string) => boolean;
    /** Manage Webhook 配置：列表↔创建/编辑整页 motion-page（ToolBar/Paginer 同壳）。 */
    moduleLayoutPageStack?: boolean;
    /** WaaS 标准 / 订单模式列表壳：同 menu label 使用不同 EgFilter 字段集。 */
    waasEgFilterListMode?: WaasEgFilterListMode;
    /** 自动规则 / 自动签名规则列表保留 EgDataList。 */
    keepDataList?: boolean;
  }>(),
  {
    openDetailOnRowClick: true,
    moduleLayoutPageStack: false,
    keepDataList: false,
  },
);

const webhookFlow = inject(webhookFlowKey, null);
const teamApiFlow = inject(teamApiFlowKey, null);
const autoRulePageStack = inject(riskControlAutoRulePageStackKey, null);
const amlManualQueryPageStack = inject(riskControlAmlManualQueryPageStackKey, null);
const blacklistPageStack = inject(riskControlBlacklistPageStackKey, null);

const { ui } = useAppI18n();
useWalletCryptoUsdRates();
const usesStellarTrustlineSkidLayout = computed(
  () => props.menuItem === 'Address' || props.menuItem === 'Sub-Address',
);

const { stellarTrustlineSkidOpen, closeStellarTrustlineSkid } = useStellarXrplTrustlineSkidHost({
  enabled: usesStellarTrustlineSkidLayout,
});

const pageConfig = computed(() =>
  (props.resolveConfig ?? resolvePaymentEngineRecordConfig)(props.menuItem),
);

const listColumnHeight = computed(
  () => pageConfig.value.columnHeight ?? PAYMENT_ENGINE_COLUMN_HEIGHT,
);

function resolveRowCount(menuItem: string): number {
  return pageConfig.value.rowCount ?? resolvePaymentEngineRecordRowCount(menuItem);
}

const usesWalletAddressCurrencyToolbar = computed(() => props.menuItem === 'Address');
const usesWaasSubAddressCurrencyToolbar = computed(() => props.menuItem === 'Sub-Address');
const usesSubAddressCurrencyToolbar = computed(
  () => usesWalletAddressCurrencyToolbar.value || usesWaasSubAddressCurrencyToolbar.value,
);
const { selection: waasSubAddressCurrencySelection } = useWaasSubAddressCurrencySelection();
const { selection: walletAddressCurrencySelection } = useWalletAddressCurrencySelection();

const addressListCurrencySelection = computed(() =>
  usesWalletAddressCurrencyToolbar.value
    ? walletAddressCurrencySelection.value
    : waasSubAddressCurrencySelection.value,
);

const defaultAddressScopeKey = computed(() => {
  if (!usesSubAddressCurrencyToolbar.value) return '';
  return buildWalletDefaultAddressScopeKey(addressListCurrencySelection.value);
});

useAddressListDefaultScopeSeed({
  defaultAddressScopeKey,
  seedWalletAssetScopes: usesWalletAddressCurrencyToolbar,
  seedWaasSubAddressScopes: usesWaasSubAddressCurrencyToolbar,
});

const allRows = computed(() => {
  const count = resolveRowCount(props.menuItem);
  if (usesSubAddressCurrencyToolbar.value) {
    return buildWalletAddressRecordRows(count, addressListCurrencySelection.value);
  }
  return (props.buildRows ?? buildPaymentEngineRecordRows)(props.menuItem, count);
});

const usesPaymentEngineEgFilter = computed(() =>
  paymentEngineDataListShowsEgFilter(props.menuItem),
);
const usesWaasEgFilter = computed(
  () =>
    waasDataListShowsEgFilter(props.menuItem)
    || props.menuItem === 'Address'
    || isWalletTransactionRecordListMenuItem(props.menuItem),
);
const usesRiskControlEgFilter = computed(() => riskControlDataListShowsEgFilter(props.menuItem));
const usesManageWebhookEgFilter = computed(() =>
  manageWebhookDataListShowsEgFilter(props.menuItem),
);
const usesManageRoleEgFilter = computed(() =>
  manageRoleDataListShowsEgFilter(props.menuItem),
);
const usesManageMemberEgFilter = computed(() =>
  manageMemberDataListShowsEgFilter(props.menuItem),
);
const usesEgFilter = computed(
  () =>
    usesPaymentEngineEgFilter.value
    || usesWaasEgFilter.value
    || usesRiskControlEgFilter.value
    || usesManageWebhookEgFilter.value
    || usesManageRoleEgFilter.value
    || usesManageMemberEgFilter.value,
);
const usesWebhookConfigRecordEgFilter = computed(() =>
  shouldUseWebhookConfigRecordEgFilterSchema(props.menuItem),
);
const usesWebhookPushRecordEgFilter = computed(() =>
  shouldUseWebhookPushRecordEgFilterSchema(props.menuItem),
);
const usesManageRoleRecordEgFilter = computed(() =>
  shouldUseManageRoleRecordEgFilterSchema(props.menuItem),
);
const usesManageMemberRecordEgFilter = computed(() =>
  shouldUseManageMemberRecordEgFilterSchema(props.menuItem),
);
const usesLogsRecordEgFilter = computed(() => shouldUseLogsRecordEgFilterSchema(props.menuItem));
const usesAutoRulesRecordEgFilter = computed(() =>
  shouldUseAutoRulesRecordEgFilterSchema(props.menuItem),
);
const usesPolicySettingsRecordEgFilter = computed(() =>
  shouldUsePolicySettingsRecordEgFilterSchema(props.menuItem),
);
const usesAutomationRecordEgFilter = computed(() =>
  shouldUseAutomationRecordEgFilterSchema(props.menuItem),
);
const usesQueryRecordsRecordEgFilter = computed(() =>
  shouldUseQueryRecordsRecordEgFilterSchema(props.menuItem),
);
const usesAddressBookRecordEgFilter = computed(() =>
  shouldUseAddressBookRecordEgFilterSchema(props.menuItem),
);
const usesPaymentRecordEgFilter = computed(() =>
  shouldUsePaymentRecordEgFilterSchema(props.menuItem),
);
const usesSettlementRecordEgFilter = computed(() =>
  shouldUseSettlementRecordEgFilterSchema(props.menuItem),
);
const usesWaasOrderModeEgFilter = computed(() =>
  shouldUseWaasOrderModeEgFilterSchema(props.menuItem, props.waasEgFilterListMode),
);

const waasFilterConditions = ref<EgFilterCondition[]>([]);
const waasFilterLogicMode = ref<EgFilterLogicMode>('all');

function resolveWaasFilterSourceRowCount(): number {
  const usesPaymentEngineRowSource =
    usesPaymentRecordEgFilter.value
    || usesSettlementRecordEgFilter.value
    || usesWaasOrderModeEgFilter.value
    || usesLogsRecordEgFilter.value
    || usesAutoRulesRecordEgFilter.value
    || usesPolicySettingsRecordEgFilter.value
    || usesAutomationRecordEgFilter.value
    || usesQueryRecordsRecordEgFilter.value
    || usesAddressBookRecordEgFilter.value
    || usesWebhookConfigRecordEgFilter.value
    || usesWebhookPushRecordEgFilter.value
    || usesManageRoleRecordEgFilter.value
    || usesManageMemberRecordEgFilter.value;
  const baseCount = usesPaymentEngineRowSource
    ? resolvePaymentEngineRecordRowCount(props.menuItem)
    : props.menuItem === 'Address'
      ? resolveWalletAddressRecordRowCount()
      : resolveWaasStandardRecordRowCount(props.menuItem);
  return resolveDataListFilterSourceRowCount(false, baseCount);
}

function buildFilterRowSnapshot(rowIndex: number, row: PaymentEngineRecordRow) {
  if (usesPaymentRecordEgFilter.value) {
    return buildPaymentRecordFilterRowSnapshot(rowIndex, row);
  }
  if (usesSettlementRecordEgFilter.value) {
    return buildSettlementRecordFilterRowSnapshot(rowIndex, row);
  }
  if (usesWaasOrderModeEgFilter.value) {
    return buildWaasOrderModeFilterRowSnapshot(rowIndex, row, props.menuItem);
  }
  if (usesLogsRecordEgFilter.value) {
    return buildLogsRecordFilterRowSnapshot(rowIndex, row);
  }
  if (usesAutoRulesRecordEgFilter.value) {
    return buildAutoRulesRecordFilterRowSnapshot(rowIndex, row);
  }
  if (usesPolicySettingsRecordEgFilter.value) {
    return buildPolicySettingsRecordFilterRowSnapshot(rowIndex, row);
  }
  if (usesAutomationRecordEgFilter.value) {
    return buildAutomationRecordFilterRowSnapshot(rowIndex, row);
  }
  if (usesQueryRecordsRecordEgFilter.value) {
    return buildQueryRecordsRecordFilterRowSnapshot(rowIndex, row);
  }
  if (usesAddressBookRecordEgFilter.value) {
    return buildAddressBookRecordFilterRowSnapshot(rowIndex, row);
  }
  if (usesWebhookConfigRecordEgFilter.value) {
    return buildWebhookConfigRecordFilterRowSnapshot(rowIndex, row);
  }
  if (usesWebhookPushRecordEgFilter.value) {
    return buildWebhookPushRecordFilterRowSnapshot(rowIndex, row);
  }
  if (usesManageRoleRecordEgFilter.value) {
    return buildRoleRecordFilterRowSnapshot(rowIndex, row);
  }
  if (usesManageMemberRecordEgFilter.value) {
    return buildMemberRecordFilterRowSnapshot(rowIndex, row);
  }
  return buildWaasDataListFilterRowSnapshot(rowIndex, row, props.menuItem);
}

const waasFilterFields = computed((): EgFilterField[] => {
  if (!usesEgFilter.value) return [];
  const sourceRowCount = resolveWaasFilterSourceRowCount();
  if (usesPaymentRecordEgFilter.value) {
    return buildPaymentRecordFilterFields((key) => ui(key), sourceRowCount);
  }
  if (usesSettlementRecordEgFilter.value) {
    return buildSettlementRecordFilterFields((key) => ui(key), sourceRowCount);
  }
  if (usesWaasOrderModeEgFilter.value) {
    return buildWaasOrderModeFilterFields(props.menuItem, (key) => ui(key), sourceRowCount);
  }
  if (usesLogsRecordEgFilter.value) {
    return buildLogsRecordFilterFields((key) => ui(key), sourceRowCount);
  }
  if (usesAutoRulesRecordEgFilter.value) {
    return buildAutoRulesRecordFilterFields((key) => ui(key), sourceRowCount);
  }
  if (usesPolicySettingsRecordEgFilter.value) {
    return buildPolicySettingsRecordFilterFields((key) => ui(key), sourceRowCount);
  }
  if (usesAutomationRecordEgFilter.value) {
    return buildAutomationRecordFilterFields((key) => ui(key), sourceRowCount);
  }
  if (usesQueryRecordsRecordEgFilter.value) {
    return buildQueryRecordsRecordFilterFields((key) => ui(key), sourceRowCount);
  }
  if (usesAddressBookRecordEgFilter.value) {
    return buildAddressBookRecordFilterFields(
      props.menuItem,
      (key) => ui(key),
      sourceRowCount,
    );
  }
  if (usesWebhookConfigRecordEgFilter.value) {
    return buildWebhookConfigRecordFilterFields((key) => ui(key), sourceRowCount);
  }
  if (usesWebhookPushRecordEgFilter.value) {
    return buildWebhookPushRecordFilterFields((key) => ui(key), sourceRowCount, {
      menuItem: props.menuItem,
    });
  }
  if (usesManageRoleRecordEgFilter.value) {
    return buildRoleRecordFilterFields((key) => ui(key), sourceRowCount);
  }
  if (usesManageMemberRecordEgFilter.value) {
    return buildMemberRecordFilterFields((key) => ui(key), sourceRowCount);
  }
  if (usesWalletAddressCurrencyToolbar.value) {
    return buildWalletAddressDataListFilterFields(
      (key) => ui(key),
      sourceRowCount,
      addressListCurrencySelection.value,
    );
  }
  return buildWaasDataListFilterFields(
    props.menuItem,
    (key) => ui(key),
    sourceRowCount,
    usesWaasSubAddressCurrencyToolbar.value ? addressListCurrencySelection.value : undefined,
  );
});

const waasFilterOperators = computed(() => {
  if (usesPaymentRecordEgFilter.value) return PAYMENT_RECORD_FILTER_OPERATORS;
  if (usesSettlementRecordEgFilter.value) return SETTLEMENT_RECORD_FILTER_OPERATORS;
  if (usesWaasOrderModeEgFilter.value) return WAAS_ORDER_MODE_FILTER_OPERATORS;
  if (usesLogsRecordEgFilter.value) return LOGS_RECORD_FILTER_OPERATORS;
  if (usesAutoRulesRecordEgFilter.value) return AUTO_RULES_RECORD_FILTER_OPERATORS;
  if (usesPolicySettingsRecordEgFilter.value) return POLICY_SETTINGS_RECORD_FILTER_OPERATORS;
  if (usesAutomationRecordEgFilter.value) return AUTOMATION_RECORD_FILTER_OPERATORS;
  if (usesQueryRecordsRecordEgFilter.value) return QUERY_RECORDS_FILTER_OPERATORS;
  if (usesAddressBookRecordEgFilter.value) return ADDRESS_BOOK_RECORD_FILTER_OPERATORS;
  if (usesWebhookConfigRecordEgFilter.value) return WEBHOOK_CONFIG_RECORD_FILTER_OPERATORS;
  if (usesWebhookPushRecordEgFilter.value) return WEBHOOK_PUSH_RECORD_FILTER_OPERATORS;
  if (usesManageRoleRecordEgFilter.value) return ROLE_RECORD_FILTER_OPERATORS;
  if (usesManageMemberRecordEgFilter.value) return MEMBER_RECORD_FILTER_OPERATORS;
  return WAAS_DATA_LIST_FILTER_OPERATORS;
});

const filteredRows = computed(() => {
  if (
    !usesEgFilter.value
    || !hasActiveEgFilterConditions(waasFilterConditions.value)
  ) {
    return allRows.value;
  }

  const conditions = waasFilterConditions.value;
  const fields = waasFilterFields.value;
  const logicMode = waasFilterLogicMode.value;

  return allRows.value.filter((row, rowIndex) => {
    try {
      return applyEgFilterConditions({
        snapshot: buildFilterRowSnapshot(rowIndex, row),
        conditions,
        fields,
        logicMode,
      });
    } catch {
      return true;
    }
  });
});

const waasFilterBadge = computed(() => {
  if (!usesEgFilter.value) return 0;
  return waasFilterConditions.value.filter(isActiveEgFilterCondition).length;
});

const displayToolbarTitle = computed(() =>
  usesSubAddressCurrencyToolbar.value ? '' : ui(props.menuItem),
);

/** 推送记录批处理：仅展示可「重新推送」的失败行（与行内 Repush 一致）。 */
const pushRecordBatchSelectActive = ref(false);

const rowsForDataList = computed(() => {
  if (
    !isWebhookPushRecordsMenuItem(props.menuItem)
    || !pushRecordBatchSelectActive.value
  ) {
    return filteredRows.value;
  }
  return filteredRows.value.filter(isWebhookPushRecordRepushEligible);
});

const {
  DATA_LIST_FIGMA_PAGINER,
  DATA_LIST_FIGMA_PAGE_SIZE_OPTIONS,
  activeSort,
  currentPage,
  customize,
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
  setColumnSort,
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
  rows: rowsForDataList,
  showExport: computed(() => pageConfig.value.showExport),
  showBatchSelect: computed(() => Boolean(pageConfig.value.showBatchSelect)),
  filterBadge: computed(() =>
    usesEgFilter.value ? waasFilterBadge.value : (pageConfig.value.filterBadge ?? 0),
  ),
  toolbarPreset: computed(() => pageConfig.value.toolbarPreset),
});

function handleToolbarActionClick(key: string, event: MouseEvent) {
  if (
    isToolbarLockedInBatchSelect.value
    && (key === 'batch' || key === 'filter')
  ) {
    return;
  }
  if (props.toolbarActionHandler?.(key)) return;

  onToolbarActionClick(key);
}

function resolveToolbarButtonsWithoutFilter<T extends { key: string }>(buttons: readonly T[]): T[] {
  if (!usesEgFilter.value) return [...buttons];
  return buttons.filter((button) => button.key !== 'filter');
}

type ToolbarIconButton = {
  key: string;
  item: {
    label: string;
    icon: string;
    badge?: string;
    showBadge?: boolean;
    showReddot?: boolean;
    disabled?: boolean;
  };
};

/** 批处理 selectMode：禁用批处理 / 筛选（仍展示，勿隐藏）。 */
function withBatchSelectToolbarDisabled(
  buttons: readonly ToolbarIconButton[],
  batchSelectActive: boolean,
): ToolbarIconButton[] {
  if (!batchSelectActive) return [...buttons];
  return buttons.map((button) => {
    if (button.key !== 'batch' && button.key !== 'filter') return button;
    return {
      ...button,
      item: {
        ...button.item,
        disabled: true,
      },
    };
  });
}

const isToolbarLockedInBatchSelect = computed(() => selectMode.value);

const displayToolbarActionButtons = computed(() =>
  withBatchSelectToolbarDisabled(
    resolveToolbarButtonsWithoutFilter(unref(toolbarActionButtons) ?? []),
    isToolbarLockedInBatchSelect.value,
  ),
);

const displayToolbarSectionButtons = computed(() =>
  withBatchSelectToolbarDisabled(
    resolveToolbarButtonsWithoutFilter(unref(toolbarSectionButtons) ?? []),
    isToolbarLockedInBatchSelect.value,
  ),
);

watch(waasFilterConditions, () => {
  if (hasActiveEgFilterConditions(waasFilterConditions.value)) {
    goFirstPage();
  }
}, { deep: true });

watch(
  () => props.menuItem,
  () => {
    waasFilterConditions.value = [];
    waasFilterLogicMode.value = 'all';
  },
);

watch(usesEgFilter, (enabled) => {
  if (!enabled) {
    waasFilterConditions.value = [];
    waasFilterLogicMode.value = 'all';
  }
});

const selectMode = computed({
  get: () => Boolean(customize.value.selectMode),
  set: (value: boolean) => {
    customize.value.selectMode = value;
  },
});

watch(
  selectMode,
  (active) => {
    pushRecordBatchSelectActive.value = active;
    if (active && isWebhookPushRecordsMenuItem(props.menuItem)) {
      goFirstPage();
    }
  },
  { flush: 'sync' },
);

const displayToolbarFunctionalButtons = computed(() =>
  withBatchSelectToolbarDisabled(
    unref(toolbarFunctionalButtons) ?? [],
    isToolbarLockedInBatchSelect.value,
  ),
);

const displayBatchActions = computed(() => {
  let actions: DataListBatchAction[] = dataListBatchActions.value;
  if (isCallbackErrorRecordMenuItem(props.menuItem)) {
    actions = [
      { key: 'ignore', label: 'Ignore' },
      { key: 'push-order', label: 'Push Order' },
    ];
  } else if (isWebhookPushRecordsMenuItem(props.menuItem)) {
    actions = [{ key: 'repush', label: 'Repush' }];
  } else if (isWaasApiCollectionMenuItem(props.menuItem)) {
    actions = [
      { key: 'ignore', label: 'Reject', danger: true },
      { key: 'retry', label: 'Collection' },
    ];
  }
  return actions.map((action) => ({
    ...action,
    label: ui(action.label),
  }));
});

const { contentReady, setContentReady } = useDeferredContentMount();
const listForcedEmpty = ref(false);
const qaInitingHeld = ref(false);
const listIniting = computed(() => qaInitingHeld.value || !contentReady.value);
const detailFlow = usePaymentEngineDetailFlow();

const usesLayoutDetailPageStack = computed(() =>
  isPaymentBulkTransferRecordMenuItem(props.menuItem)
  || isPaymentCollectionDetailMenuItem(props.menuItem),
);

const usesWebhookModulePageStack = computed(
  () => props.moduleLayoutPageStack && Boolean(webhookFlow),
);

const usesAutoRuleModulePageStack = computed(
  () => props.moduleLayoutPageStack && Boolean(autoRulePageStack),
);

const usesAmlManualQueryModulePageStack = computed(
  () => props.moduleLayoutPageStack && Boolean(amlManualQueryPageStack),
);

const usesBlacklistModulePageStack = computed(
  () => props.moduleLayoutPageStack && Boolean(blacklistPageStack),
);

const usesTeamApiModulePageStack = computed(
  () => props.moduleLayoutPageStack && Boolean(teamApiFlow),
);

const usesModuleConfigFormPageStack = computed(
  () =>
    usesWebhookModulePageStack.value
    || usesAutoRuleModulePageStack.value
    || usesAmlManualQueryModulePageStack.value
    || usesBlacklistModulePageStack.value
    || usesTeamApiModulePageStack.value,
);

const moduleConfigFormOpen = computed(
  () =>
    Boolean(webhookFlow?.configFormOpen.value)
    || Boolean(autoRulePageStack?.configFormOpen.value)
    || Boolean(amlManualQueryPageStack?.configFormOpen.value)
    || Boolean(blacklistPageStack?.configFormOpen.value)
    || Boolean(teamApiFlow?.configFormOpen.value),
);

const usesIntegratedLayoutPageStack = computed(
  () => usesLayoutDetailPageStack.value || usesModuleConfigFormPageStack.value,
);

const hidesEgLayoutChrome = computed(() => usesIntegratedLayoutPageStack.value);

const layoutDetailPageMotionRef = ref<InstanceType<typeof LayoutChromePageStack> | null>(null);

const layoutDetailOpen = computed(() => {
  if (isPaymentBulkTransferRecordMenuItem(props.menuItem)) {
    return detailFlow.bulkTransferDetailOpen.value;
  }
  if (isPaymentCollectionDetailMenuItem(props.menuItem)) {
    return detailFlow.collectionDetailOpen.value;
  }
  return false;
});

const integratedPageKey = computed(() => {
  if (usesModuleConfigFormPageStack.value && moduleConfigFormOpen.value) {
    return 'create';
  }
  if (usesLayoutDetailPageStack.value && layoutDetailOpen.value) {
    return 'detail';
  }
  return 'list';
});

const bulkTransferDetailRow = computed(() => detailFlow.bulkTransferDetailRow.value);
const collectionDetailRow = computed(() => detailFlow.collectionDetailRow.value);

const layoutDetailToolbarTitleKey = computed(() => {
  if (isPaymentCollectionDetailMenuItem(props.menuItem)) {
    return 'Collection Details';
  }
  return 'Bulk Transfer Detail';
});

const displayRows = computed(() => {
  if (listForcedEmpty.value) {
    return [];
  }
  return contentReady.value ? paginatedRows.value : [];
});

watch(
  () => resolvePaymentEngineCallbackExperience(
    props.menuItem,
    pageConfig.value.columns,
    props.waasEgFilterListMode,
  ),
  (experience) => {
    detailFlow.callbackExperience.value = experience;
  },
  { immediate: true },
);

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
      console.warn(`[payment-engine QA] ${message}`);
    },
  });
});

onBeforeUnmount(() => {
  registerPaymentEngineDetailFlow(null);
  registerPaymentEngineDataListShellApi(null);
});

function finishCallbackBatchSelectIfNeeded() {
  if (customize.value.selectMode) {
    customize.value.selectMode = false;
  }
}

function openCallbackPushOrderDialog(row: PaymentEngineRecordRow) {
  detailFlow.openPushOrderDialog(row.callbackUrl ?? '', finishCallbackBatchSelectIfNeeded);
}

function onCallbackPushOrder(row: PaymentEngineRecordRow) {
  openCallbackPushOrderDialog(row);
}

function onCallbackIgnore(_row: PaymentEngineRecordRow) {
  detailFlow.openCallbackIgnoreConfirm();
}

async function handleBatchAction(
  key: string,
  rows: Array<Record<string, unknown> & { _index: number }>,
) {
  if (isWebhookPushRecordsMenuItem(props.menuItem) && key === 'repush') {
    const recordRows = rows.map((item) => recordRow(item as DataListItem));
    webhookFlow?.requestBatchRepush(recordRows, () => {
      customize.value.selectMode = false;
    });
    return;
  }
  if (isCallbackErrorRecordMenuItem(props.menuItem) && key === 'push-order') {
    detailFlow.openPushOrderGoogleVerify(finishCallbackBatchSelectIfNeeded);
    return;
  }
  if (isCallbackErrorRecordMenuItem(props.menuItem) && key === 'ignore') {
    detailFlow.openCallbackIgnoreConfirm(async () => {
      await onBatchAction(key, rows);
    });
    return;
  }
  await onBatchAction(key, rows);
  if (key === 'ignore') {
    showAppEndFeedbackAfterOverlay();
  }
}

const keepDataList = computed(
  () =>
    Boolean(props.keepDataList)
    || isRiskControlAutoRulesMenuItem(props.menuItem)
    || isManageWebhookConfigMenuItem(props.menuItem)
    || isManageWebhookPushRecordsMenuItem(props.menuItem),
);

function onGridRowClick(row: PaymentEngineRecordRow) {
  onRowClick(row as unknown as DataListItem);
}

function onWebhookGridRepush(row: PaymentEngineRecordRow) {
  webhookFlow?.requestRepush(row);
}

function onWebhookGridIgnore(row: PaymentEngineRecordRow) {
  webhookFlow?.requestIgnorePush(row);
}

function onRowClick(data: DataListItem) {
  const row = recordRow(data);
  if (props.rowClickHandler?.(row, props.menuItem)) return;
  const canOpen = props.canOpenDetailOnRowClick
    ? props.canOpenDetailOnRowClick(row, props.menuItem)
    : props.openDetailOnRowClick;
  if (!canOpen) return;
  detailFlow.openDetailForRow(row, props.menuItem);
}

function onLayoutDetailBack() {
  if (isPaymentBulkTransferRecordMenuItem(props.menuItem)) {
    detailFlow.closeBulkTransferDetail();
    return;
  }
  detailFlow.closeCollectionDetail();
}

function onLayoutDetailPageSettled() {
  if (isPaymentBulkTransferRecordMenuItem(props.menuItem)) {
    if (!detailFlow.bulkTransferDetailOpen.value) {
      detailFlow.clearBulkTransferDetailRow();
    }
    return;
  }
  if (isPaymentCollectionDetailMenuItem(props.menuItem)) {
    if (!detailFlow.collectionDetailOpen.value) {
      detailFlow.clearCollectionDetailRow();
    }
  }
}

function onIntegratedLayoutPageSettled() {
  onLayoutDetailPageSettled();
  if (webhookFlow && !webhookFlow.configFormOpen.value) {
    webhookFlow.onConfigFormPageSettled();
  }
  if (autoRulePageStack && !autoRulePageStack.configFormOpen.value) {
    autoRulePageStack.onConfigFormPageSettled();
  }
  if (amlManualQueryPageStack && !amlManualQueryPageStack.configFormOpen.value) {
    amlManualQueryPageStack.onConfigFormPageSettled();
  }
  if (blacklistPageStack && !blacklistPageStack.configFormOpen.value) {
    blacklistPageStack.onConfigFormPageSettled();
  }
  if (teamApiFlow && !teamApiFlow.configFormOpen.value) {
    teamApiFlow.onConfigFormPageSettled();
  }
}

watch(
  () => props.menuItem,
  () => {
    if (!usesModuleConfigFormPageStack.value || !moduleConfigFormOpen.value) return;
    if (webhookFlow?.configFormOpen.value) {
      webhookFlow.closeConfigForm();
    }
    if (autoRulePageStack?.configFormOpen.value) {
      autoRulePageStack.closeConfigForm();
    }
    if (amlManualQueryPageStack?.configFormOpen.value) {
      amlManualQueryPageStack.closeConfigForm();
    }
    if (blacklistPageStack?.configFormOpen.value) {
      blacklistPageStack.closeConfigForm();
    }
    if (teamApiFlow?.configFormOpen.value) {
      teamApiFlow.closeConfigForm();
    }
    layoutDetailPageMotionRef.value?.setDirection('none');
  },
);

function dismissLayoutDetail(instant = false) {
  detailFlow.closeBulkTransferDetail();
  detailFlow.clearBulkTransferDetailRow();
  detailFlow.closeCollectionDetail();
  detailFlow.clearCollectionDetailRow();
  if (instant) {
    layoutDetailPageMotionRef.value?.setDirection('none');
  }
}

watch(
  () => props.menuItem,
  () => {
    if (
      !detailFlow.bulkTransferDetailOpen.value
      && !detailFlow.collectionDetailOpen.value
    ) {
      return;
    }
    dismissLayoutDetail(true);
  },
);

const isFilterActive = computed(() =>
  usesEgFilter.value
    ? waasFilterBadge.value > 0
    : (pageConfig.value.filterBadge ?? 0) > 0,
);

const usesOrderRecordPaginerStatistics = computed(
  () => pageConfig.value.paginerStatisticsKind === 'order-record',
);

const paginerStatistics = computed(() => {
  if (usesOrderRecordPaginerStatistics.value) {
    return buildPaymentOrderRecordPaginerStatistics(filteredRows.value, ui);
  }

  const stats = pageConfig.value.statistics ?? [];
  if (stats.length === 0) return [];
  if (!pageConfig.value.showPaginerStatistics && !isFilterActive.value) return [];
  return stats.map((item) => ({
    text: ui(item.labelKey),
    number: item.value,
  }));
});

const showPaginerStatisticsPanel = computed(() => {
  if (usesOrderRecordPaginerStatistics.value) {
    return pageConfig.value.showPaginerStatistics !== false;
  }
  if (!pageConfig.value.showPaginerStatistics && !isFilterActive.value) {
    return false;
  }
  return paginerStatistics.value.length > 0;
});

function onColumnSortChange(next: PaymentEngineRecordSortTarget | null) {
  setColumnSort(next);
}

function recordRow(data: DataListItem): PaymentEngineRecordRow {
  return data as PaymentEngineRecordRow;
}
</script>

<template>
  <div
    :class="[
      styles.dataListNest,
      usesIntegratedLayoutPageStack && styles.dataListNestIntegrated,
    ]"
  >
    <EgLayout
      v-model:show-skid="stellarTrustlineSkidOpen"
      type="empty"
      :show-toolbar="!hidesEgLayoutChrome"
      :show-paginer="!hidesEgLayoutChrome"
    >
      <template v-if="!hidesEgLayoutChrome" #toolbar>
        <div :class="styles.toolbarSlotHost">
          <PaymentEngineRecordListToolbar
            :title="displayToolbarTitle"
            :show-operation="!stellarTrustlineSkidOpen"
            :show-toolbar-section="showToolbarSection"
          :toolbar-functional-buttons="displayToolbarFunctionalButtons"
          :toolbar-section-buttons="displayToolbarSectionButtons"
          :toolbar-action-buttons="displayToolbarActionButtons"
          :translate="ui"
          @toolbar-action="handleToolbarActionClick"
        >
          <template v-if="usesSubAddressCurrencyToolbar" #title>
            <WaasSubAddressCurrencyPicker v-if="usesWaasSubAddressCurrencyToolbar" />
            <WalletAddressCurrencyPicker v-else-if="usesWalletAddressCurrencyToolbar" />
          </template>
          <template v-if="usesEgFilter && showToolbarSection" #section-prefix>
            <WaasToolbarFilter
              v-model="waasFilterConditions"
              v-model:logic-mode="waasFilterLogicMode"
              :fields="waasFilterFields"
              :operators="waasFilterOperators"
              :disabled="isToolbarLockedInBatchSelect"
            />
          </template>
          <template v-else-if="usesEgFilter" #functional-prefix>
            <WaasToolbarFilter
              v-model="waasFilterConditions"
              v-model:logic-mode="waasFilterLogicMode"
              :fields="waasFilterFields"
              :operators="waasFilterOperators"
              :disabled="isToolbarLockedInBatchSelect"
            />
          </template>
          <template v-if="$slots['toolbar-add-new']" #add-new="addNewSlotProps">
            <slot name="toolbar-add-new" v-bind="addNewSlotProps" />
          </template>
        </PaymentEngineRecordListToolbar>
          <button
            v-if="stellarTrustlineSkidOpen"
            type="button"
            :class="styles.skidDismissBackdrop"
            :aria-label="ui('Close')"
            @click="closeStellarTrustlineSkid"
          />
        </div>
      </template>

      <div :class="styles.listHost">
        <button
          v-if="stellarTrustlineSkidOpen"
          type="button"
          :class="styles.skidDismissBackdrop"
          :aria-label="ui('Close')"
          @click="closeStellarTrustlineSkid"
        />

      <LayoutChromePageStack
        v-if="usesIntegratedLayoutPageStack"
        ref="layoutDetailPageMotionRef"
        :enabled="true"
        :page-key="integratedPageKey"
        @page-settled="onIntegratedLayoutPageSettled"
      >
        <template #list-toolbar>
          <div :class="styles.toolbarSlotHost">
          <PaymentEngineRecordListToolbar
            :title="displayToolbarTitle"
            :show-operation="!stellarTrustlineSkidOpen"
            :show-toolbar-section="showToolbarSection"
            :toolbar-functional-buttons="displayToolbarFunctionalButtons"
            :toolbar-section-buttons="displayToolbarSectionButtons"
            :toolbar-action-buttons="displayToolbarActionButtons"
            :translate="ui"
            @toolbar-action="handleToolbarActionClick"
          >
            <template v-if="usesSubAddressCurrencyToolbar" #title>
              <WaasSubAddressCurrencyPicker v-if="usesWaasSubAddressCurrencyToolbar" />
              <WalletAddressCurrencyPicker v-else-if="usesWalletAddressCurrencyToolbar" />
            </template>
            <template v-if="usesEgFilter && showToolbarSection" #section-prefix>
              <WaasToolbarFilter
                v-model="waasFilterConditions"
                v-model:logic-mode="waasFilterLogicMode"
                :fields="waasFilterFields"
                :operators="waasFilterOperators"
                :disabled="isToolbarLockedInBatchSelect"
              />
            </template>
            <template v-else-if="usesEgFilter" #functional-prefix>
              <WaasToolbarFilter
                v-model="waasFilterConditions"
                v-model:logic-mode="waasFilterLogicMode"
                :fields="waasFilterFields"
                :operators="waasFilterOperators"
                :disabled="isToolbarLockedInBatchSelect"
              />
            </template>
            <template v-if="$slots['toolbar-add-new']" #add-new="addNewSlotProps">
              <slot name="toolbar-add-new" v-bind="addNewSlotProps" />
            </template>
          </PaymentEngineRecordListToolbar>
          <button
            v-if="stellarTrustlineSkidOpen"
            type="button"
            :class="styles.skidDismissBackdrop"
            :aria-label="ui('Close')"
            @click="closeStellarTrustlineSkid"
          />
          </div>
        </template>

        <template #detail>
          <PaymentEngineBulkTransferDetailPage
            v-if="bulkTransferDetailRow && isPaymentBulkTransferRecordMenuItem(props.menuItem)"
            embedded-in-page-stack
            :toolbar-title-key="layoutDetailToolbarTitleKey"
            :detail="bulkTransferDetailRow"
            :menu-item="props.menuItem"
            @back="onLayoutDetailBack"
          />
          <PaymentEngineCollectionDetailPage
            v-else-if="collectionDetailRow && isPaymentCollectionDetailMenuItem(props.menuItem)"
            embedded-in-page-stack
            :toolbar-title-key="layoutDetailToolbarTitleKey"
            :detail="collectionDetailRow"
            :menu-item="props.menuItem"
            @back="onLayoutDetailBack"
          />
        </template>

        <template v-if="usesModuleConfigFormPageStack" #create-toolbar>
          <slot name="module-stack-create-toolbar" />
        </template>

        <template v-if="usesModuleConfigFormPageStack" #create>
          <slot name="module-stack-create" />
        </template>

        <template v-if="usesModuleConfigFormPageStack" #create-footer>
          <slot name="module-stack-create-footer" />
        </template>

        <template #list-paginer>
          <PaymentEngineRecordListPaginer
            v-model:settings-level-index="settingsLevelIndex"
            v-model:settings-jump-value="settingsJumpValue"
            :show-statistics="showPaginerStatisticsPanel"
            :statistics-items="paginerStatistics"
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
          <PaymentEngineRecordListTable
            v-if="keepDataList"
            v-model:select-mode="selectMode"
            :menu-item="props.menuItem"
            :columns="pageConfig.columns"
            :rows="displayRows"
            :loading="Boolean(customize.loading)"
            :initing="listIniting"
            :batch-actions="displayBatchActions"
            :on-batch-action="handleBatchAction"
            :active-sort="activeSort"
            :column-height="listColumnHeight"
            :data-list-fill="pageConfig.dataListFill ?? false"
            :default-address-scope-key="defaultAddressScopeKey"
            @row-click="onRowClick"
            @sort-change="onColumnSortChange"
            @callback-push-order="onCallbackPushOrder"
            @callback-ignore="onCallbackIgnore"
          />
          <PaymentEngineRecordDataGridTable
            v-else
            v-model:select-mode="selectMode"
            :menu-item="props.menuItem"
            :columns="pageConfig.columns"
            :rows="displayRows"
            :loading="Boolean(customize.loading)"
            :initing="listIniting"
            :column-height="listColumnHeight"
            :batch-actions="displayBatchActions"
            :on-batch-action="handleBatchAction"
            @row-click="onGridRowClick"
            @webhook-repush="onWebhookGridRepush"
            @webhook-ignore="onWebhookGridIgnore"
            @callback-push-order="onCallbackPushOrder"
            @callback-ignore="onCallbackIgnore"
          />
        </template>
      </LayoutChromePageStack>

      <PaymentEngineRecordListTable
        v-else-if="keepDataList"
        v-model:select-mode="selectMode"
        :menu-item="props.menuItem"
        :columns="pageConfig.columns"
        :rows="displayRows"
        :loading="Boolean(customize.loading)"
        :initing="listIniting"
        :batch-actions="displayBatchActions"
        :on-batch-action="handleBatchAction"
        :active-sort="activeSort"
        :column-height="listColumnHeight"
        :data-list-fill="pageConfig.dataListFill ?? false"
        :default-address-scope-key="defaultAddressScopeKey"
        @row-click="onRowClick"
        @sort-change="onColumnSortChange"
        @callback-push-order="onCallbackPushOrder"
        @callback-ignore="onCallbackIgnore"
      />
      <PaymentEngineRecordDataGridTable
        v-else
        v-model:select-mode="selectMode"
        :menu-item="props.menuItem"
        :columns="pageConfig.columns"
        :rows="displayRows"
        :loading="Boolean(customize.loading)"
        :initing="listIniting"
        :column-height="listColumnHeight"
        :batch-actions="displayBatchActions"
        :on-batch-action="handleBatchAction"
        @row-click="onGridRowClick"
        @webhook-repush="onWebhookGridRepush"
        @webhook-ignore="onWebhookGridIgnore"
        @callback-push-order="onCallbackPushOrder"
        @callback-ignore="onCallbackIgnore"
      />
      </div>

      <template v-if="!hidesEgLayoutChrome" #paginer>
        <div :class="styles.paginerSlotHost">
        <PaymentEngineRecordListPaginer
          v-model:settings-level-index="settingsLevelIndex"
          v-model:settings-jump-value="settingsJumpValue"
          :show-statistics="showPaginerStatisticsPanel"
          :statistics-items="paginerStatistics"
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
          <button
            v-if="stellarTrustlineSkidOpen"
            type="button"
            :class="styles.skidDismissBackdrop"
            :aria-label="ui('Close')"
            @click="closeStellarTrustlineSkid"
          />
        </div>
      </template>

      <template v-if="usesStellarTrustlineSkidLayout" #skid>
        <StellarXrplTrustlineSkidPanel @close="closeStellarTrustlineSkid" />
      </template>
    </EgLayout>
  </div>
</template>

