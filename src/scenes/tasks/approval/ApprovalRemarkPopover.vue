<script setup lang="ts">
import { computed, ref, toRef } from 'vue';
import {
  EgAnchoredPopover,
  EgGasFeePopover,
  EgMinerFeeBatchStubPanel,
  EgRemarkPopover,
  REMARK_POPOVER_MAX_LENGTH,
  type GasFeeNetwork,
} from '@eds/desktop-components';
import { useAppI18n } from '@/composables/useAppI18n';
import {
  resolveMinerFeePopoverTitleKey,
  type MinerFeeProfile,
  type MinerFeeSelection,
} from '../shared/minerFeeProfile';
import {
  isMinerFeeBatchStubProfile,
  resolveMinerFeeBatchTransactionCount,
} from '../shared/minerFeeProfile';
import {
  resolveGasFeeDisplaySymbol,
  resolveGasFeeNetworkFromProfile,
} from '../shared/resolveGasFeeNetwork';
import {
  resolveAppEvmPaymentDemoQuote,
  resolveAppEvmSponsoredPaymentEnabled,
  resolveAppTronMinerFeeQuote,
} from '../shared/resolveAppMinerFeeQuotes';
import { readEdsFlotationLeaveMs } from '../shared/useEdsToastMotion';
import { useMinerFeeRemarkGasAnchoredFlow } from '../shared/useMinerFeeRemarkGasAnchoredFlow';

const props = withDefaults(
  defineProps<{
    remark: string;
    selectedCount?: number;
    title: string;
    minerFeeProfile?: MinerFeeProfile | null;
    boundarySelector?: string;
    onBeforeOpen?: () => void | Promise<void>;
    placeholderKey?: string;
    feedbackKey?: string;
    skipRemarkStep?: boolean;
    /** 多接收方 / 多笔订单等：与批签 pending 笔数同语义，驱动总矿工费统计。 */
    pendingTransactionCount?: number;
    /** 多发送方且多接收方：走整页 batch stub，而非档位 + 汇总。 */
    preferFullBatchStub?: boolean;
    batchStubTransactionCount?: number;
  }>(),
  {
    selectedCount: 1,
    pendingTransactionCount: 0,
    preferFullBatchStub: false,
    batchStubTransactionCount: 1,
    boundarySelector: '.eds-data-list',
    placeholderKey: 'Please enter remark',
    feedbackKey: 'Optional, Max. 256 characters',
    skipRemarkStep: false,
  },
);

const emit = defineEmits<{
  'update:remark': [value: string];
  confirm: [selection: MinerFeeSelection | null];
  dismiss: [];
}>();

const { ui } = useAppI18n();

const gasFeePopoverRef = ref<{ close?: () => void; open?: () => void } | null>(null);
const batchStubAnchoredRef = ref<{ close?: () => void; open?: () => void } | null>(null);
const draftRemark = ref('');

const {
  gasFeePopoverSessionKey,
  resetGasFeeLayer,
  openGasFeeAfterRemarkLayerLeft,
  showRemarkMinerFeeLayer,
  showGasFeeMinerFeeLayer,
  clearRemarkToGasTimer,
} = useMinerFeeRemarkGasAnchoredFlow(toRef(props, 'skipRemarkStep'));

const resolvedMinerFeeProfile = computed<MinerFeeProfile | null>(
  () => props.minerFeeProfile ?? null,
);

const hasMinerFeeStep = computed(() => resolvedMinerFeeProfile.value != null);

const minerFeeTransactionCount = computed(() => {
  if (props.preferFullBatchStub) {
    return resolveMinerFeeBatchTransactionCount(1, props.batchStubTransactionCount ?? 2);
  }
  return resolveMinerFeeBatchTransactionCount(
    props.selectedCount ?? 1,
    props.pendingTransactionCount ?? 0,
  );
});

const preferBatchTotalSummary = computed(
  () => !props.preferFullBatchStub && (props.pendingTransactionCount ?? 0) > 1,
);

const showBatchStubOnly = computed(() => {
  const profile = resolvedMinerFeeProfile.value;
  if (!profile) return false;
  if (!props.preferFullBatchStub && (props.pendingTransactionCount ?? 0) > 1) {
    return false;
  }
  return isMinerFeeBatchStubProfile(profile, minerFeeTransactionCount.value);
});

const gasFeeNetwork = computed<GasFeeNetwork | null>(() => {
  const profile = resolvedMinerFeeProfile.value;
  if (!profile || showBatchStubOnly.value) return null;
  return resolveGasFeeNetworkFromProfile(profile);
});

const gasFeeTronQuote = computed(() => {
  const profile = resolvedMinerFeeProfile.value;
  if (!profile || gasFeeNetwork.value !== 'tron') return undefined;
  return resolveAppTronMinerFeeQuote(profile.rowIndex);
});

const gasFeeEvmPaymentQuote = computed(() => {
  const profile = resolvedMinerFeeProfile.value;
  if (!profile || gasFeeNetwork.value !== 'ethereum') return undefined;
  return resolveAppEvmPaymentDemoQuote(ui, profile.rowIndex, profile.symbol);
});

const gasFeeEvmSponsoredPaymentEnabled = computed(() => {
  const profile = resolvedMinerFeeProfile.value;
  if (!profile || gasFeeNetwork.value !== 'ethereum') return true;
  return resolveAppEvmSponsoredPaymentEnabled(profile.rowIndex);
});

const remarkModel = computed({
  get: () => props.remark,
  set: (value: string) => emit('update:remark', value.slice(0, REMARK_POPOVER_MAX_LENGTH)),
});

const minerFeeTopToolTitle = computed(() => {
  if (!resolvedMinerFeeProfile.value) {
    return ui('Miner Fee');
  }
  return ui(resolveMinerFeePopoverTitleKey(resolvedMinerFeeProfile.value));
});

const gasFeeSymbol = computed(() => {
  const profile = resolvedMinerFeeProfile.value;
  if (!profile) return undefined;
  return resolveGasFeeDisplaySymbol(profile, gasFeeNetwork.value);
});

const showIntegratedRemarkBeforeGas = computed(
  () =>
    hasMinerFeeStep.value &&
    Boolean(gasFeeNetwork.value) &&
    showRemarkMinerFeeLayer(),
);

const showIntegratedGasFee = computed(
  () =>
    hasMinerFeeStep.value &&
    Boolean(gasFeeNetwork.value) &&
    showGasFeeMinerFeeLayer(),
);

function onDismiss() {
  clearRemarkToGasTimer();
  resetGasFeeLayer();
  batchStubAnchoredRef.value?.close?.();
  gasFeePopoverRef.value?.close?.();
  emit('update:remark', '');
  emit('dismiss');
}

function prepareRemarkDraft() {
  draftRemark.value = props.remark;
}

function openGasFeePopoverNow() {
  gasFeePopoverRef.value?.open?.();
}

function onRemarkStepConfirm() {
  remarkModel.value = draftRemark.value;
  openGasFeeAfterRemarkLayerLeft(openGasFeePopoverNow);
}

function onRemarkStepConfirmBatchStub() {
  remarkModel.value = draftRemark.value;
  clearRemarkToGasTimer();
  const leaveMs = readEdsFlotationLeaveMs();
  setTimeout(() => {
    batchStubAnchoredRef.value?.open?.();
  }, leaveMs);
}

function onMinerFeeStepConfirm(selection: MinerFeeSelection | null) {
  batchStubAnchoredRef.value?.close?.();
  gasFeePopoverRef.value?.close?.();
  emit('confirm', selection);
}

function onMinerFeePopoverDismiss() {
  clearRemarkToGasTimer();
  resetGasFeeLayer();
  batchStubAnchoredRef.value?.close?.();
  gasFeePopoverRef.value?.close?.();
}

function onGasFeeConfirm(payload: { displayValue: string }) {
  if (!resolvedMinerFeeProfile.value) return;
  onMinerFeeStepConfirm({
    profileKind: resolvedMinerFeeProfile.value.kind,
    displayValue: payload.displayValue,
  });
}

function onRemarkDismissRestore() {
  draftRemark.value = props.remark;
}

function onRemarkOnlyConfirm() {
  emit('confirm', null);
}
</script>

<template>
  <EgAnchoredPopover
    v-if="hasMinerFeeStep && showBatchStubOnly"
    ref="batchStubAnchoredRef"
    :boundary-selector="boundarySelector"
    :top-tool-title="minerFeeTopToolTitle"
    top-tool
    top-tool-closable
    width-mode="fixed"
    height-mode="adaptive"
    @dismiss="onMinerFeePopoverDismiss"
  >
    <template #trigger="anchorTrigger">
      <EgRemarkPopover
        v-if="!skipRemarkStep"
        v-model="draftRemark"
        :title="title"
        :placeholder="ui(placeholderKey)"
        :paste-label="ui('Paste')"
        :clear-label="ui('Clear')"
        :feedback-text="ui(feedbackKey)"
        :confirm-label="ui('Confirm')"
        :boundary-selector="boundarySelector"
        :on-before-open="prepareRemarkDraft"
        @confirm="onRemarkStepConfirmBatchStub"
        @dismiss="onRemarkDismissRestore"
      >
        <template #trigger>
          <slot name="trigger" v-bind="anchorTrigger" />
        </template>
      </EgRemarkPopover>
      <slot v-else name="trigger" v-bind="anchorTrigger" />
    </template>
    <EgMinerFeeBatchStubPanel
      v-if="resolvedMinerFeeProfile"
      :translate="ui"
      :symbol="resolvedMinerFeeProfile.symbol"
      :profile-kind="resolvedMinerFeeProfile.kind"
      :transaction-count="minerFeeTransactionCount"
      @confirm="onGasFeeConfirm"
    />
  </EgAnchoredPopover>

  <template v-else-if="hasMinerFeeStep && gasFeeNetwork">
    <EgRemarkPopover
      v-if="showIntegratedRemarkBeforeGas"
      v-model="draftRemark"
      :title="title"
      :placeholder="ui(placeholderKey)"
      :paste-label="ui('Paste')"
      :clear-label="ui('Clear')"
      :feedback-text="ui(feedbackKey)"
      :confirm-label="ui('Confirm')"
      :boundary-selector="boundarySelector"
      :on-before-open="prepareRemarkDraft"
      @confirm="onRemarkStepConfirm"
      @dismiss="onRemarkDismissRestore"
    >
      <template #trigger="remarkTrigger">
        <slot name="trigger" v-bind="remarkTrigger" />
      </template>
    </EgRemarkPopover>

    <EgGasFeePopover
      v-if="showIntegratedGasFee"
      :key="`gas-fee-${gasFeePopoverSessionKey}-${gasFeeNetwork}`"
      ref="gasFeePopoverRef"
      :network="gasFeeNetwork"
      :translate="ui"
      :symbol="gasFeeSymbol"
      :title="minerFeeTopToolTitle"
      :transaction-count="minerFeeTransactionCount"
      :prefer-batch-total-summary="preferBatchTotalSummary"
      :tron-quote="gasFeeTronQuote"
      :evm-payment-quote="gasFeeEvmPaymentQuote"
      :evm-sponsored-payment-enabled="gasFeeEvmSponsoredPaymentEnabled"
      :boundary-selector="boundarySelector"
      @confirm="onGasFeeConfirm"
      @dismiss="onMinerFeePopoverDismiss"
    >
      <template #trigger="gasTrigger">
        <slot name="trigger" v-bind="gasTrigger" />
      </template>
    </EgGasFeePopover>
  </template>

  <EgRemarkPopover
    v-else
    v-model="remarkModel"
    :title="title"
    :placeholder="ui(placeholderKey)"
    :paste-label="ui('Paste')"
    :clear-label="ui('Clear')"
    :feedback-text="ui(feedbackKey)"
    :confirm-label="ui('Confirm')"
    :boundary-selector="boundarySelector"
    :on-before-open="onBeforeOpen"
    @confirm="onRemarkOnlyConfirm"
    @dismiss="onDismiss"
  >
    <template #trigger="triggerSlot">
      <slot name="trigger" v-bind="triggerSlot" />
    </template>
  </EgRemarkPopover>
</template>