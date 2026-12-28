<script setup lang="ts">
import {
  computed,
  onBeforeUnmount,
  provide,
  ref,
  toRef,
  watch,
  withDefaults,
} from 'vue';
import { EgButton, EgDetail, EgDetailPopup, EgIcon } from '@eds/desktop-components';
import DetailToolbarSlot from '@/scenes/tasks/shared/DetailToolbarSlot.vue';
import remarkTriggerStyles from '@/scenes/tasks/shared/remarkPopoverTrigger.module.css';
import { useAppI18n } from '@/composables/useAppI18n';
import { formatGroupedAmountText } from '@/utils/formatGroupedDisplay';
import { splitDetailAmountHeadline } from '@/scenes/tasks/shared/splitDetailAmountHeadline';
import { usePopupShellLifecycle } from '@/scenes/tasks/shared/usePopupShellLifecycle';
import detailChromeStyles from '@/scenes/tasks/shared/detailPopupChrome.module.css';
import {
  buildPaymentEngineCallbackErrorDetailSections,
  resolvePaymentEngineCallbackErrorDetailTabLabels,
  resolvePaymentEngineCallbackErrorHeadlineStatus,
} from './buildPaymentEngineCallbackErrorDetailSections';
import { buildPaymentEngineDetailSections } from './buildPaymentEngineDetailSections';
import {
  buildPaymentEngineOrderRecordDetailSections,
  resolvePaymentEngineOrderRecordHeadlineStatus,
  resolvePaymentEngineOrderRecordTabLabels,
} from './buildPaymentEngineOrderRecordDetailSections';
import { buildPaymentEngineAmountHeadline } from './paymentEngineDetail';
import { paymentEngineDetailFlowRegistry } from './paymentEngineDetailFlowContext';
import { isOrderModeCallbackExperience } from './paymentEngineCallbackExperience';
import {
  isCallbackRecordDetailMenuItem,
  isCallbackErrorRecordMenuItem,
  isPaymentExceptionRecordMenuItem,
  isPaymentOrderRecordMenuItem,
  isPaymentRefundRecordMenuItem,
  isPaymentSettlementRecordMenuItem,
  isWalletPayoutRecordMenuItem,
  isTransactionRecordDetailMenuItem,
  isTransactionRecordDetailToolbarMenuItem,
  isTransactionRecordProcessingDetailMenuItem,
  isApiCollectionRecordMenuItem,
  isCollectionRecordDetailMenuItem,
  isRuleConfigurationRecordMenuItem,
} from './paymentEngineOrderRecordData';
import {
  resolvePaymentEngineRecordStatusDetailLabel,
  resolvePaymentEngineRecordStatusDetailTagStatus,
} from './paymentEngineRecordStatusCustomize';
import type { PaymentEngineRecordRow } from './paymentEngineRecordConfigs';
import {
  buildRiskControlAmlRecordDetailSections,
  resolveRiskControlAmlRecordDetailTabKinds,
  resolveRiskControlAmlRecordDetailTabLabels,
} from '@/scenes/risk-control/buildRiskControlAmlRecordDetailSections';
import { resolveRiskControlAmlQueryRecordDetail } from '@/scenes/risk-control/riskControlAmlQueryRecordDetailData';
import RiskControlAmlRecordDetailHeadline from '@/scenes/risk-control/RiskControlAmlRecordDetailHeadline.vue';
import RiskControlAmlRecordDetailHeadlinePortal from '@/scenes/risk-control/RiskControlAmlRecordDetailHeadlinePortal.vue';
import RiskControlAmlRecordDetailRiskProfileTabAppend from '@/scenes/risk-control/RiskControlAmlRecordDetailRiskProfileTabAppend.vue';
import RiskControlAmlRecordDetailRiskTracePanel from '@/scenes/risk-control/RiskControlAmlRecordDetailRiskTracePanel.vue';
import { riskControlAmlRecordDetailOverlayRegistry } from '@/scenes/risk-control/riskControlAmlRecordDetailOverlayContext';
import { riskControlAmlDetailHostKey } from '@/scenes/risk-control/riskControlAmlDetailHostKey';
import { riskControlAmlRecordDetailActionsKey } from '@/scenes/risk-control/riskControlAmlRecordDetailActionsKey';
import { useRiskControlAmlRecordDetailFlow } from '@/scenes/risk-control/useRiskControlAmlRecordDetailFlow';
import { applyDetailCurrencyExpand } from '@/scenes/risk-control/applyDetailCurrencyExpand';
import {
  AUTO_RULE_CURRENCIES_ITEM_KEY,
  buildAutoRuleExpandedCurrencyValueEntries,
} from '@/scenes/risk-control/buildRiskControlAutoRuleDetailSections';
import {
  buildLogExpandedCurrencyValueEntries,
  LOG_CURRENCIES_ITEM_KEY,
  resolveRiskControlLogRecordHeadline,
} from '@/scenes/risk-control/buildRiskControlLogDetailSections';
import { resolveRiskControlLogRecordDetail } from '@/scenes/risk-control/riskControlLogDetailData';
import { resolveRiskControlAutoRuleRecordDetail } from '@/scenes/risk-control/riskControlAutoRuleDetailData';
import {
  isRiskControlAmlMenuItem,
  isRiskControlAutoRulesMenuItem,
  isRiskControlLogsMenuItem,
} from '@/scenes/risk-control/riskControlMenuData';
import { useDetailAmlSearchFlow } from '@/scenes/tasks/shared/useDetailAmlSearchFlow';
import { applyDetailAmlSearchSectionOverlay } from '@/scenes/tasks/shared/applyDetailAmlSearchSectionOverlay';
import DetailAmlSearchToastHost from '@/scenes/tasks/shared/DetailAmlSearchToastHost.vue';
import { WALLET_TRANSACTION_RECORD_DETAIL_MENU_ITEMS } from '@/scenes/wallet/walletTransactionHistoryRecordConfigs';
import { applyWalletTransactionRecordDetailSectionsPolicy } from '@/scenes/wallet/applyWalletTransactionRecordDetailItemPolicy';
import { applyPaymentEngineDetailSectionsPolicy } from './applyPaymentEngineDetailItemPolicy';
import { applyRiskControlAmlDetailSectionsPolicy } from '@/scenes/risk-control/applyRiskControlAmlDetailItemPolicy';

const props = withDefaults(
  defineProps<{
    open: boolean;
    detail: PaymentEngineRecordRow | null;
    menuItem: string;
    initialActiveTab?: number;
  }>(),
  {
    initialActiveTab: 0,
  },
);

const emit = defineEmits<{
  'update:open': [value: boolean];
  'popup-closed': [];
}>();

const { ui, locale } = useAppI18n();

const {
  amlSearchActiveItemKey,
  amlSearchResultsByKey,
  amlToastText,
  amlToastKeepMounted,
  amlToastMotionActive,
  onItemValueAmlSearchClick,
} = useDetailAmlSearchFlow({
  detailId: computed(() => props.detail?.id),
  ui,
});

const detailHostRef = ref<HTMLElement | null>(null);
provide(riskControlAmlDetailHostKey, detailHostRef);
const amlRecordDetailFlow = useRiskControlAmlRecordDetailFlow();

/** AML 处置链打开交易密码时暂挂详情 shell，与 OverlayHost 内 Verify 互斥（§7.1）。 */
const amlDetailShellSuspended = computed(
  () => riskControlAmlRecordDetailOverlayRegistry.value?.verifyOpen.value ?? false,
);

const { popupMounted, popupOpen, onPopupClosed } = usePopupShellLifecycle({
  open: toRef(props, 'open'),
  suspended: amlDetailShellSuspended,
  onClosed: () => {
    emit('update:open', false);
    emit('popup-closed');
  },
});

provide(riskControlAmlRecordDetailActionsKey, {
  closeDetail: () => {
    popupOpen.value = false;
  },
});

const isOrderRecordDetail = computed(() => isPaymentOrderRecordMenuItem(props.menuItem));
const isRefundRecordDetail = computed(() => isPaymentRefundRecordMenuItem(props.menuItem));
const isPaymentExceptionRecordDetail = computed(
  () => isPaymentExceptionRecordMenuItem(props.menuItem),
);
const isCallbackRecordDetail = computed(() => isCallbackRecordDetailMenuItem(props.menuItem));
const isSettlementRecordDetail = computed(() => isPaymentSettlementRecordMenuItem(props.menuItem));
const isWalletPayoutRecordDetail = computed(() => isWalletPayoutRecordMenuItem(props.menuItem));
const isTransactionRecordDetail = computed(() => isTransactionRecordDetailMenuItem(props.menuItem));
const isWalletTransactionRecordDetail = computed(() =>
  WALLET_TRANSACTION_RECORD_DETAIL_MENU_ITEMS.has(props.menuItem),
);
const showWaasTransactionRecordDetailToolbar = computed(() =>
  isTransactionRecordDetailToolbarMenuItem(props.menuItem),
);
const showWaasTransactionProcessingToolbarActions = computed(() =>
  isTransactionRecordProcessingDetailMenuItem(props.menuItem),
);
const isApiCollectionRecordDetail = computed(() => isApiCollectionRecordMenuItem(props.menuItem));
const isCollectionRecordDetail = computed(() => isCollectionRecordDetailMenuItem(props.menuItem));
const isRuleConfigurationRecordDetail = computed(
  () => isRuleConfigurationRecordMenuItem(props.menuItem),
);
const isAmlRecordDetail = computed(() => isRiskControlAmlMenuItem(props.menuItem));
watch(
  isAmlRecordDetail,
  (active) => {
    if (active) {
      amlRecordDetailFlow.mountOverlayRegistry();
      return;
    }
    amlRecordDetailFlow.unmountOverlayRegistry();
  },
  { immediate: true },
);
watch(
  () => (isAmlRecordDetail.value ? props.detail?.id : null),
  (recordId) => {
    amlRecordDetailFlow.setActiveRecordId(recordId ?? null);
  },
  { immediate: true },
);
onBeforeUnmount(() => {
  amlRecordDetailFlow.unmountOverlayRegistry();
});
const isAutoRuleRecordDetail = computed(() => isRiskControlAutoRulesMenuItem(props.menuItem));
const isLogsRecordDetail = computed(() => isRiskControlLogsMenuItem(props.menuItem));

/** 支付引擎业务详情：去掉设备信息 / 地址簿·AML / 矿工费代付 tag。 */
const applyPaymentEngineDetailChromePolicy = computed(
  () =>
    !isAmlRecordDetail.value
    && !isAutoRuleRecordDetail.value
    && !isLogsRecordDetail.value,
);

/** AML 分支（查询记录 / 自动规则 / 日志）：仅隐藏行内 AML 筛查，其它挂件保留。 */
const applyRiskControlAmlDetailChromePolicy = computed(
  () =>
    isAmlRecordDetail.value
    || isAutoRuleRecordDetail.value
    || isLogsRecordDetail.value,
);

const orderRecordTabLabels = computed(() => {
  void locale.value;
  if (!props.detail) return [];
  return resolvePaymentEngineOrderRecordTabLabels(props.detail, ui);
});

const showOrderRecordTabs = computed(
  () => isOrderRecordDetail.value && orderRecordTabLabels.value.length > 1,
);

const callbackRecordTabLabels = computed(() => {
  void locale.value;
  if (!props.detail || !isCallbackRecordDetail.value) return [];
  return resolvePaymentEngineCallbackErrorDetailTabLabels(props.detail, ui);
});

const callbackExperience = computed(
  () => paymentEngineDetailFlowRegistry.value?.callbackExperience.value ?? 'order-mode',
);

const showCallbackRecordTabs = computed(
  () =>
    isCallbackRecordDetail.value
    && isOrderModeCallbackExperience(callbackExperience.value),
);

const amlRecordTabLabels = computed(() => {
  void locale.value;
  if (!isAmlRecordDetail.value || !props.detail) return [];
  return resolveRiskControlAmlRecordDetailTabLabels(ui, props.detail);
});

const amlActiveTabKind = computed(() => {
  if (!isAmlRecordDetail.value || !props.detail) return null;
  const kinds = resolveRiskControlAmlRecordDetailTabKinds(props.detail);
  return kinds[activeTab.value] ?? 'queryResult';
});

const showAmlRecordTabs = computed(
  () => isAmlRecordDetail.value && amlRecordTabLabels.value.length > 1,
);

const showDetailTabs = computed(
  () =>
    showOrderRecordTabs.value
    || showCallbackRecordTabs.value
    || showAmlRecordTabs.value,
);

const showDetailToolbarNav = computed(
  () =>
    showDetailTabs.value
    && !showWaasTransactionRecordDetailToolbar.value,
);

const detailTabLabels = computed(() => {
  if (isOrderRecordDetail.value) return orderRecordTabLabels.value;
  if (isCallbackRecordDetail.value) return callbackRecordTabLabels.value;
  if (isAmlRecordDetail.value) return amlRecordTabLabels.value;
  return [];
});

const activeTab = ref(props.initialActiveTab);

const detailToolbarPageKey = computed(() => {
  if (!props.detail) return '';

  if (showDetailTabs.value) {
    return `${props.detail.id}:tab-${activeTab.value}`;
  }

  return props.detail.id;
});

function clampDetailActiveTab(preferred = props.initialActiveTab) {
  const maxIndex = Math.max(0, detailTabLabels.value.length - 1);
  activeTab.value = Math.min(Math.max(0, preferred), maxIndex);
}

watch(
  () => [
    props.detail?.id,
    props.detail?.orderRefund?.status,
    props.detail?.callbackEventType,
    props.initialActiveTab,
    detailTabLabels.value.length,
    props.menuItem,
  ] as const,
  () => {
    if (!props.detail) return;
    if (
      isOrderRecordDetail.value
      || isCallbackRecordDetail.value
      || isAmlRecordDetail.value
    ) {
      clampDetailActiveTab(props.initialActiveTab);
    }
  },
  { immediate: true },
);

const settlementHeadlineParts = computed(() => {
  if (!props.detail || !isSettlementRecordDetail.value) return null;

  const primary = formatGroupedAmountText(
    `${props.detail.orderAmount} ${props.detail.orderSymbol}`,
  );
  const fiat = props.detail.orderFiat?.trim();

  return {
    primary,
    fiat: fiat ? ` ${formatGroupedAmountText(fiat)}` : null,
  };
});

const amlRecordDetail = computed(() => {
  void locale.value;
  if (!props.detail || !isAmlRecordDetail.value) return null;
  return resolveRiskControlAmlQueryRecordDetail(props.detail, ui);
});

const amlRiskTraceTabActive = computed(
  () => amlActiveTabKind.value === 'riskTrace',
);

const amlExceptionHandlingVisible = computed(() => {
  if (!props.detail || !isAmlRecordDetail.value) return false;
  if (amlActiveTabKind.value !== 'queryResult') return false;
  return Boolean(props.detail.amlQueryException)
    && props.detail.amlQueryExceptionKind === 'designated-handler';
});

const amlQueryResultPanelVisible = computed(() => {
  if (!amlRecordDetail.value || !isAmlRecordDetail.value) return false;
  if (amlActiveTabKind.value !== 'queryResult') return false;
  return !amlRecordDetail.value.isQueryFailed && !amlRecordDetail.value.isQueryException;
});

const amlRiskProfileTabAppendVisible = computed(() => {
  if (!amlRecordDetail.value || !isAmlRecordDetail.value) return false;
  return amlActiveTabKind.value === 'queryResult';
});

const amlRiskTracePanelDetail = computed(() => {
  if (!amlRecordDetail.value || !amlRiskTraceTabActive.value) return null;
  return amlRecordDetail.value;
});

const headline = computed(() => {
  if (!props.detail) return '';
  if (isLogsRecordDetail.value) {
    return resolveRiskControlLogRecordHeadline(props.detail, ui);
  }
  if (isAmlRecordDetail.value) {
    return '';
  }
  if (isAutoRuleRecordDetail.value || isRuleConfigurationRecordDetail.value) {
    return props.detail.ruleName?.trim() || props.detail.ruleNumber || props.detail.id;
  }
  if (settlementHeadlineParts.value) {
    const parts = settlementHeadlineParts.value;
    return parts.fiat ? `${parts.primary}${parts.fiat}` : parts.primary;
  }
  return formatGroupedAmountText(buildPaymentEngineAmountHeadline(props.detail));
});
const headlineParts = computed(() => {
  if (settlementHeadlineParts.value) {
    return settlementHeadlineParts.value;
  }
  return splitDetailAmountHeadline(headline.value);
});

const orderRecordHeadlineStatus = computed(() => {
  void locale.value;
  if (!props.detail || !isOrderRecordDetail.value) return null;
  return resolvePaymentEngineOrderRecordHeadlineStatus(props.detail, ui);
});

const refundRecordHeadlineStatus = computed(() => {
  void locale.value;
  if (!props.detail || !isRefundRecordDetail.value) return null;
  return {
    label: ui(resolvePaymentEngineRecordStatusDetailLabel(props.detail, props.menuItem, ui)),
    status: resolvePaymentEngineRecordStatusDetailTagStatus(props.detail, props.menuItem),
  };
});

const paymentExceptionRecordHeadlineStatus = computed(() => {
  void locale.value;
  if (!props.detail || !isPaymentExceptionRecordDetail.value) return null;
  return {
    label: ui(resolvePaymentEngineRecordStatusDetailLabel(props.detail, props.menuItem, ui)),
    status: resolvePaymentEngineRecordStatusDetailTagStatus(props.detail, props.menuItem),
  };
});

const settlementRecordHeadlineStatus = computed(() => {
  void locale.value;
  if (!props.detail || !isSettlementRecordDetail.value) return null;
  return {
    label: ui(resolvePaymentEngineRecordStatusDetailLabel(props.detail, props.menuItem, ui)),
    status: resolvePaymentEngineRecordStatusDetailTagStatus(props.detail, props.menuItem),
  };
});

const walletPayoutRecordHeadlineStatus = computed(() => {
  void locale.value;
  if (
    !props.detail
    || !(isWalletPayoutRecordDetail.value
      || isApiCollectionRecordDetail.value
      || isCollectionRecordDetail.value)
  ) {
    return null;
  }
  return {
    label: ui(resolvePaymentEngineRecordStatusDetailLabel(props.detail, props.menuItem, ui)),
    status: resolvePaymentEngineRecordStatusDetailTagStatus(props.detail, props.menuItem),
  };
});

const transactionRecordHeadlineStatus = computed(() => {
  void locale.value;
  if (!props.detail || !isTransactionRecordDetail.value) return null;
  return {
    label: ui(resolvePaymentEngineRecordStatusDetailLabel(props.detail, props.menuItem, ui)),
    status: resolvePaymentEngineRecordStatusDetailTagStatus(props.detail, props.menuItem),
  };
});

const callbackRecordHeadlineStatus = computed(() => {
  void locale.value;
  if (!props.detail || !isCallbackRecordDetail.value) return null;
  if (isCallbackErrorRecordMenuItem(props.menuItem)) {
    return resolvePaymentEngineCallbackErrorHeadlineStatus(props.detail, ui);
  }
  return {
    label: ui(resolvePaymentEngineRecordStatusDetailLabel(props.detail, props.menuItem, ui)),
    status: resolvePaymentEngineRecordStatusDetailTagStatus(props.detail, props.menuItem),
  };
});

const ruleConfigurationHeadlineStatus = computed(() => {
  void locale.value;
  if (!props.detail || !isRuleConfigurationRecordDetail.value) return null;
  return props.detail.ruleEnabled
    ? { label: ui('Enabled'), status: 'success' as const }
    : { label: ui('Disabled'), status: 'invalid' as const };
});

const autoRuleRecordHeadlineStatus = computed(() => {
  void locale.value;
  if (!props.detail || !isAutoRuleRecordDetail.value) return null;
  return props.detail.ruleEnabled
    ? { label: ui('Enabled'), status: 'success' as const }
    : { label: ui('Disabled'), status: 'invalid' as const };
});

const detailHeadlineStatus = computed(
  () =>
    orderRecordHeadlineStatus.value
    ?? refundRecordHeadlineStatus.value
    ?? paymentExceptionRecordHeadlineStatus.value
    ?? settlementRecordHeadlineStatus.value
    ?? walletPayoutRecordHeadlineStatus.value
    ?? transactionRecordHeadlineStatus.value
    ?? callbackRecordHeadlineStatus.value
    ?? ruleConfigurationHeadlineStatus.value
    ?? autoRuleRecordHeadlineStatus.value,
);

const showDetailEyebrow = computed(
  () =>
    !isRuleConfigurationRecordDetail.value
    && !isAutoRuleRecordDetail.value
    && !isLogsRecordDetail.value
    && !isAmlRecordDetail.value,
);

const detailEyebrowKey = computed(() => {
  if (isAmlRecordDetail.value) return 'Risk Score';
  if (isSettlementRecordDetail.value) return 'Total Settlement Amount';
  if (isOrderRecordDetail.value) return 'Order Amount';
  if (isRefundRecordDetail.value) return 'Refund Amount';
  return 'Amount';
});

const detailEyebrow = computed(() => {
  if (!props.detail) return '';
  if (isWalletTransactionRecordDetail.value) {
    const businessTypeKey = props.detail.transactionTypeKey?.trim() || 'Send';
    return ui(businessTypeKey);
  }
  return ui(detailEyebrowKey.value);
});

const showDetailHeadlineStatus = computed(() => {
  if (isAmlRecordDetail.value || detailHeadlineStatus.value == null) return false;
  return true;
});

const expandedDetailItemKeys = ref(new Set<string>());

watch(
  () => [props.detail?.id, props.open] as const,
  () => {
    expandedDetailItemKeys.value = new Set();
  },
);

const baseSections = computed(() => {
  void locale.value;
  if (!props.detail) return [];
  if (isOrderRecordDetail.value) {
    return buildPaymentEngineOrderRecordDetailSections(
      props.detail,
      activeTab.value,
      ui,
    );
  }
  if (isCallbackRecordDetail.value) {
    return buildPaymentEngineCallbackErrorDetailSections(
      props.detail,
      activeTab.value,
      ui,
      props.menuItem,
      callbackExperience.value,
    );
  }
  if (isAmlRecordDetail.value) {
    return buildRiskControlAmlRecordDetailSections(
      props.detail,
      activeTab.value,
      ui,
    );
  }
  return buildPaymentEngineDetailSections(props.detail, props.menuItem, ui);
});

const sections = computed(() => {
  if (!props.detail) return [];

  let result = baseSections.value;

  if (expandedDetailItemKeys.value.size > 0) {
    const expandedEntriesByKey = new Map<
      string,
      ReturnType<typeof buildAutoRuleExpandedCurrencyValueEntries>
    >();

    if (
      isAutoRuleRecordDetail.value
      && expandedDetailItemKeys.value.has(AUTO_RULE_CURRENCIES_ITEM_KEY)
    ) {
      const detail = resolveRiskControlAutoRuleRecordDetail(props.detail);
      expandedEntriesByKey.set(
        AUTO_RULE_CURRENCIES_ITEM_KEY,
        buildAutoRuleExpandedCurrencyValueEntries(detail, ui),
      );
    }

    if (
      isLogsRecordDetail.value
      && expandedDetailItemKeys.value.has(LOG_CURRENCIES_ITEM_KEY)
    ) {
      const detail = resolveRiskControlLogRecordDetail(props.detail);
      expandedEntriesByKey.set(
        LOG_CURRENCIES_ITEM_KEY,
        buildLogExpandedCurrencyValueEntries(detail, ui),
      );
    }

    if (expandedEntriesByKey.size > 0) {
      result = applyDetailCurrencyExpand(
        result,
        expandedDetailItemKeys.value,
        expandedEntriesByKey,
      );
    }
  }

  result = applyDetailAmlSearchSectionOverlay(result, {
    resultsByKey: amlSearchResultsByKey.value,
    translate: ui,
  });

  if (isWalletTransactionRecordDetail.value) {
    result = applyWalletTransactionRecordDetailSectionsPolicy(result);
  } else if (applyPaymentEngineDetailChromePolicy.value) {
    result = applyPaymentEngineDetailSectionsPolicy(result);
  } else if (applyRiskControlAmlDetailChromePolicy.value) {
    result = applyRiskControlAmlDetailSectionsPolicy(result);
  }

  return result;
});

function onItemValueLinkClick(key: string) {
  if (key === AUTO_RULE_CURRENCIES_ITEM_KEY || key === LOG_CURRENCIES_ITEM_KEY) {
    expandedDetailItemKeys.value = new Set([key]);
  }
}

function onDetailClose() {
  popupOpen.value = false;
}
</script>

<template>
  <EgDetailPopup
    v-if="popupMounted"
    v-model:open="popupOpen"
    @close="onPopupClosed"
  >
    <div ref="detailHostRef" :class="detailChromeStyles.detailHost">
      <EgDetail
        v-if="detail"
        v-model:active-tab="activeTab"
        :toolbar-page-key="detailToolbarPageKey"
        :toolbar-current="activeTab"
        :eyebrow="detailEyebrow"
        :headline="headline"
        :show-eyebrow="showDetailEyebrow"
        :show-status-tag="showDetailHeadlineStatus"
        :status-tag="detailHeadlineStatus?.label ?? ''"
        status-tag-size="lg"
        :status-tag-status="detailHeadlineStatus?.status ?? 'success'"
        :show-tabs="showDetailTabs"
        :tab-labels="detailTabLabels"
        :sections="sections"
        :show-toolbar="showWaasTransactionRecordDetailToolbar"
        :show-toolbar-nav="showDetailToolbarNav"
        toolbar-tone="brand"
        toolbar-divider-pinned
        :value-copy-label="ui('Copy')"
        :value-address-book-label="ui('Add to address book')"
        :value-aml-search-label="ui('AML Search')"
        :value-browser-label="ui('Block explorer')"
        :value-device-info-label="ui('Device information')"
        :value-device-type-label="ui('Device Type')"
        :value-device-id-label="ui('Device ID')"
        :value-device-ip-label="ui('IP')"
        :aml-search-active-item-key="amlSearchActiveItemKey"
        @close="onDetailClose"
        @item-value-link-click="onItemValueLinkClick"
        @item-value-aml-search-click="onItemValueAmlSearchClick"
      >
        <template v-if="isAmlRecordDetail && amlRecordDetail" #headline-main>
          <RiskControlAmlRecordDetailHeadline :detail="amlRecordDetail" />
        </template>
        <template v-else #headline-text>
          {{ headlineParts.primary }}<span
            v-if="headlineParts.fiat"
            :class="detailChromeStyles.headlineFiat"
          >{{ headlineParts.fiat }}</span>
        </template>
        <template v-if="isAmlRecordDetail && amlRecordDetail" #append>
          <RiskControlAmlRecordDetailRiskProfileTabAppend
            v-if="amlRiskProfileTabAppendVisible"
            :detail="amlRecordDetail"
            :show-success-panel="amlQueryResultPanelVisible"
            :show-exception-handling="amlExceptionHandlingVisible"
          />
          <RiskControlAmlRecordDetailRiskTracePanel
            v-else-if="amlRiskTracePanelDetail"
            :key="props.detail?.id ?? 'aml-risk-trace'"
            :source-trace="amlRiskTracePanelDetail.sourceTrace"
            :destination-trace="amlRiskTracePanelDetail.destinationTrace"
            :service-provider="amlRiskTracePanelDetail.serviceProvider"
          />
        </template>
        <template v-if="showWaasTransactionRecordDetailToolbar" #toolbar>
          <DetailToolbarSlot :show-toolbar-nav="false" toolbar-divider-pinned>
            <template #leading>
              <span :class="remarkTriggerStyles.remarkTrigger">
                <EgButton
                  tone="subtle"
                  variant="outline"
                  size="md"
                  :aria-label="ui('Download Transaction Voucher')"
                >
                  <template #icon>
                    <EgIcon name="eds-arrow-download" fit size="md" />
                  </template>
                  {{ ui('Download Transaction Voucher') }}
                </EgButton>
              </span>
            </template>
            <template v-if="showWaasTransactionProcessingToolbarActions" #actions>
              <EgButton variant="text" tone="brand" size="md">
                {{ ui('Cancel') }}
              </EgButton>
              <EgButton variant="solid" tone="brand" size="md">
                {{ ui('Transaction Acceleration') }}
              </EgButton>
            </template>
          </DetailToolbarSlot>
        </template>
      </EgDetail>
      <RiskControlAmlRecordDetailHeadlinePortal
        v-if="isAmlRecordDetail && amlRecordDetail && popupOpen"
        :host-ref="detailHostRef"
        :detail="amlRecordDetail"
        :page-key="props.detail?.id"
      />
    </div>
    <DetailAmlSearchToastHost
      v-if="popupOpen"
      :keep-mounted="amlToastKeepMounted"
      :motion-active="amlToastMotionActive"
      :text="amlToastText"
    />
  </EgDetailPopup>
</template>
