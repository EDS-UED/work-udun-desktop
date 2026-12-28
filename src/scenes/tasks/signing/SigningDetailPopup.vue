<script setup lang="ts">
import { computed, ref, toRef, watch } from 'vue';
import {
  EgButton,
  EgDetail,
  EgDetailPopup,
  type TagStatus,
} from '@eds/desktop-components';
import { resolveSigningReceiverSignIntercept } from '../shared/receiverAddressAnomaly';
import { useAppI18n } from '@/composables/useAppI18n';
import {
  formatGroupedAmountText,
  formatGroupedThresholdString,
} from '@/utils/formatGroupedDisplay';
import { splitDetailAmountHeadline } from '../shared/splitDetailAmountHeadline';
import {
  applyDetailAddressExpand,
  isDetailAddressExpandKey,
} from '../shared/detailAddressExpand';
import { findDetailItemByKey } from '../shared/findDetailItemByKey';
import { buildDetailApprovalProgressSteps } from '../shared/buildDetailApprovalProgressSteps';
import { resolveDetailProgressStepBuildOptions } from '../shared/resolveDetailProgressStepBuildOptions';
import DetailApprovalProgressAppend from '../shared/DetailApprovalProgressAppend.vue';
import { resolveDetailHeadlineStatus } from '../shared/resolveDetailHeadlineStatus';
import { usePopupShellLifecycle } from '../shared/usePopupShellLifecycle';
import { useDetailToolbarPageMotion } from '../shared/useDetailToolbarPageMotion';
import { isTaskAmlRiskDemoRowIndex } from '../list-field/tasksListFieldStatusRowData';
import { buildSigningDetailSections } from './buildSigningDetailSections';
import { parseRowIndexFromSigningId } from './signingStore';
import {
  resolveDetailMinerFeePopoverContext,
  resolveMinerFeeProfileFromDetail,
} from '../shared/minerFeeProfile';
import type { MinerFeeSelection } from '../shared/minerFeeProfile';
import { isMultiSignSigningDetail } from './signingStore';
import type { SigningDetail } from './types';
import DetailHeadlineGroupPortal from '../shared/DetailHeadlineGroupPortal.vue';
import detailChromeStyles from '../shared/detailPopupChrome.module.css';
import DetailToolbarSlot from '../shared/DetailToolbarSlot.vue';
import DetailToolbarRemarkTrigger from '../shared/DetailToolbarRemarkTrigger.vue';
import ExpiryCountdown from '../shared/ExpiryCountdown.vue';
import ApprovalRemarkPopover from '../approval/ApprovalRemarkPopover.vue';
import remarkTriggerStyles from '../shared/remarkPopoverTrigger.module.css';
import { useDetailAmlSearchFlow } from '../shared/useDetailAmlSearchFlow';
import { applyDetailAmlSearchSectionOverlay } from '../shared/applyDetailAmlSearchSectionOverlay';
import DetailAmlSearchToastHost from '../shared/DetailAmlSearchToastHost.vue';
import SigningDetailReceiverItemValue from './SigningDetailReceiverItemValue.vue';
import TasksDetailEmptyReceiverValue from '../shared/TasksDetailEmptyReceiverValue.vue';
import { tasksPublishedDetailUsesEmptyReceiver } from '../shared/tasksPublishedDetailPresentation';
import { signingDetailRowHasReceiverAnomalyTags } from './signingDetailReceiverAnomalyTags';
import SigningDetailSignRiskConfirmHost from './SigningDetailSignRiskConfirmHost.vue';
import {
  detailHasUserProgressSnapshot,
  withPendingSigningActorRemarkPreview,
} from '../shared/detailProgressActionRemark';

const props = withDefaults(
  defineProps<{
    open: boolean;
    shellSuspended?: boolean;
    detail: SigningDetail | null;
    currentIndex: number;
    totalCount: number;
    prevDisabled: boolean;
    nextDisabled: boolean;
    readOnly?: boolean;
    listStatusLabel?: string;
    listStatusKind?: TagStatus;
    progressListStatusLabel?: string;
    progressListStatusKind?: TagStatus;
    remark?: string;
    onRemarkBeforeOpen?: () => void | Promise<void>;
  }>(),
  {
    shellSuspended: false,
    readOnly: false,
    remark: '',
  },
);

const emit = defineEmits<{
  'update:open': [value: boolean];
  'popup-closed': [];
  'shell-opened': [];
  prev: [];
  next: [];
  passConfirm: [selection: MinerFeeSelection | null];
  rejectConfirm: [];
  'view-more': [side: 'sender' | 'receiver'];
  'update:remark': [value: string];
}>();

const { ui, locale } = useAppI18n();

const { popupMounted, popupOpen, onPopupClosed } = usePopupShellLifecycle({
  open: toRef(props, 'open'),
  suspended: toRef(props, 'shellSuspended'),
  onShellOpened: () => emit('shell-opened'),
  onClosed: () => {
    emit('update:open', false);
    emit('popup-closed');
  },
});

const detailId = computed(() => props.detail?.id);
const { detailToolbarPageKey } = useDetailToolbarPageMotion({
  detailId,
  currentIndex: computed(() => props.currentIndex),
});

const headline = computed(() =>
  formatGroupedAmountText(props.detail?.amountHeadline ?? ''),
);
const headlineParts = computed(() => splitDetailAmountHeadline(headline.value));
const signingThresholdDisplay = computed(() =>
  formatGroupedThresholdString(props.detail?.signingThreshold ?? ''),
);
const isMultiSign = computed(() => isMultiSignSigningDetail(props.detail));
const showDetailToolbar = computed(() => !props.readOnly);

const signingReceiverRowIndex = computed(() =>
  props.detail ? parseRowIndexFromSigningId(props.detail.id) : 0,
);

const signRiskAcknowledgedDetailId = ref<string | null>(null);
const signRiskGateToken = ref(0);
let pendingSignAfterRiskAck: (() => void) | null = null;

const signRiskIntercept = computed(() => {
  if (!props.detail) return null;
  return resolveSigningReceiverSignIntercept(
    props.detail,
    signingReceiverRowIndex.value,
    ui,
  );
});

const showSignRiskPopover = computed(() => {
  const intercept = signRiskIntercept.value;
  if (!intercept) return false;
  if (!intercept.continueAfterConfirm) return true;
  return props.detail?.id !== signRiskAcknowledgedDetailId.value;
});

function onSignActionClick(continueSign: () => void) {
  if (showSignRiskPopover.value && signRiskIntercept.value) {
    pendingSignAfterRiskAck = continueSign;
    signRiskGateToken.value += 1;
    return;
  }
  continueSign();
}

function onSignRiskHostConfirm() {
  const intercept = signRiskIntercept.value;
  if (!intercept?.continueAfterConfirm) {
    pendingSignAfterRiskAck = null;
    return;
  }
  signRiskAcknowledgedDetailId.value = props.detail?.id ?? null;
  const run = pendingSignAfterRiskAck;
  pendingSignAfterRiskAck = null;
  run?.();
}

function onSignRiskHostDismiss() {
  pendingSignAfterRiskAck = null;
}

const detailHostRef = ref<HTMLElement | null>(null);
const expandedAddressKeys = ref(new Set<string>());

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

watch(
  () => props.detail?.id,
  () => {
    signRiskAcknowledgedDetailId.value = null;
    pendingSignAfterRiskAck = null;
    expandedAddressKeys.value = new Set();
  },
);

const signingReceiverUsesCustomValue = computed(() =>
  props.detail
    ? signingDetailRowHasReceiverAnomalyTags(
        parseRowIndexFromSigningId(props.detail.id),
      )
    : false,
);

function onReceiverAmlSearchClick() {
  onItemValueAmlSearchClick('receiver');
}

const sections = computed(() => {
  void locale.value;
  const base = props.detail
    ? buildSigningDetailSections(props.detail, ui, locale.value)
    : [];
  const expanded = applyDetailAddressExpand(base, expandedAddressKeys.value);
  return applyDetailAmlSearchSectionOverlay(expanded, {
    resultsByKey: amlSearchResultsByKey.value,
    translate: ui,
  });
});
const detailForProgress = computed(() => {
  if (!props.detail) return null;
  if (props.readOnly) return props.detail;
  return withPendingSigningActorRemarkPreview(props.detail, props.remark);
});

const progressSteps = computed(() => {
  const detail = detailForProgress.value;
  if (!detail) return [];

  const thresholdSubtitle = detail.signingThreshold
    ? `${ui('Signing threshold')}: ${signingThresholdDisplay.value}`
    : undefined;

  const actorRemarkDraft = props.remark?.trim();
  const allowDemoApprovalRemarks =
    !detailHasUserProgressSnapshot(detail) && !actorRemarkDraft;

  return buildDetailApprovalProgressSteps(
    detail,
    resolveDetailProgressStepBuildOptions({
      readOnly: props.readOnly,
      listStatusLabel: props.listStatusLabel,
      progressListStatusLabel: props.progressListStatusLabel,
      thresholdSubtitle,
      amlRiskDemoRow: isTaskAmlRiskDemoRowIndex(parseRowIndexFromSigningId(detail.id)),
      allowDemoApprovalRemarks,
    }),
  );
});

const headlineStatus = computed(() => {
  if (!progressSteps.value.length) return null;
  const listStatus =
    props.listStatusLabel && props.listStatusKind
      ? { label: props.listStatusLabel, status: props.listStatusKind }
      : undefined;
  const progressListStatus =
    props.progressListStatusLabel && props.progressListStatusKind
      ? { label: props.progressListStatusLabel, status: props.progressListStatusKind }
      : undefined;
  return resolveDetailHeadlineStatus(progressSteps.value, ui, listStatus, {
    readOnly: props.readOnly,
    progressListStatus,
  });
});
const showStatusTag = computed(() => headlineStatus.value != null);
const statusTag = computed(() => headlineStatus.value?.label ?? '');
const statusTagStatus = computed(() => headlineStatus.value?.status ?? 'ready');

function onItemValueLinkClick(key: string) {
  const item = findDetailItemByKey(sections.value, key);
  if (item?.addressLayout === 'multi-orders' && isDetailAddressExpandKey(key)) {
    emit('view-more', key);
    return;
  }
  if (isDetailAddressExpandKey(key)) {
    expandedAddressKeys.value = new Set([...expandedAddressKeys.value, key]);
  }
}
const minerFeeProfile = computed(() =>
  props.detail ? resolveMinerFeeProfileFromDetail(props.detail) : null,
);

const detailMinerFeePopover = computed(() =>
  props.detail ? resolveDetailMinerFeePopoverContext(props.detail) : null,
);

async function executeMultiSignPass() {
  try {
    await props.onRemarkBeforeOpen?.();
    emit('passConfirm', null);
  } catch {
    // prepareDetailRemarkOpen rejected (processed / disabled).
  }
}

function onMultiSignPassClick() {
  onSignActionClick(() => {
    void executeMultiSignPass();
  });
}

async function onRejectClick() {
  try {
    await props.onRemarkBeforeOpen?.();
    emit('rejectConfirm');
  } catch {
    // prepareDetailRemarkOpen rejected (processed / disabled).
  }
}

async function executePassClick() {
  try {
    await props.onRemarkBeforeOpen?.();
    emit('passConfirm', null);
  } catch {
    // prepareDetailRemarkOpen rejected (processed / disabled).
  }
}

function onPassClick() {
  void executePassClick();
}

async function onMinerFeeSignTriggerClick(openMinerFeePanel: () => void) {
  try {
    await props.onRemarkBeforeOpen?.();
  } catch {
    return;
  }
  openMinerFeePanel();
}

async function onMultiSignRejectClick() {
  try {
    await props.onRemarkBeforeOpen?.();
    emit('rejectConfirm');
  } catch {
    // prepareDetailRemarkOpen rejected (processed / disabled).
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
    <div
      ref="detailHostRef"
      :class="detailChromeStyles.detailHost"
      data-signing-detail-sign-risk-host
    >
    <EgDetail
      v-if="detail"
      :toolbar-page-key="detailToolbarPageKey"
      :headline="headline"
      :show-eyebrow="false"
      :show-status-tag="showStatusTag"
      :status-tag="statusTag"
      status-tag-size="lg"
      :status-tag-status="statusTagStatus"
      :show-tabs="false"
      :sections="sections"
      :show-toolbar="showDetailToolbar"
      :show-toolbar-nav="false"
      toolbar-divider-pinned
      :value-copy-label="ui('Copy')"
      :value-address-book-label="ui('Add to address book')"
      :value-aml-search-label="ui('AML Search')"
      :value-browser-label="ui('Block explorer')"
      :aml-search-active-item-key="amlSearchActiveItemKey"
      toolbar-tone="brand"
      @close="onDetailClose"
      @item-value-link-click="onItemValueLinkClick"
      @item-value-aml-search-click="onItemValueAmlSearchClick"
    >
      <template v-if="showDetailToolbar" #toolbar>
        <DetailToolbarSlot :show-toolbar-nav="false" toolbar-divider-pinned>
          <template v-if="!readOnly" #leading>
            <DetailToolbarRemarkTrigger
              :page-key="detail?.id"
              :model-value="remark"
              @update:model-value="emit('update:remark', $event)"
            />
          </template>
          <template v-if="!readOnly" #actions>
            <EgButton
              v-if="isMultiSign"
              tone="danger"
              variant="text"
              size="md"
              @click="onMultiSignRejectClick"
            >
              {{ ui('Reject') }}
            </EgButton>
            <EgButton
              v-else
              tone="danger"
              variant="text"
              size="md"
              @click="onRejectClick"
            >
              {{ ui('Reject') }}
            </EgButton>

            <EgButton
              v-if="isMultiSign"
              tone="brand"
              variant="solid"
              size="md"
              @click="onMultiSignPassClick"
            >
              {{ ui('Sign') }}
            </EgButton>

            <ApprovalRemarkPopover
              v-else-if="minerFeeProfile"
              skip-remark-step
              boundary-selector=".eds-popup"
              :title="ui('Miner Fee')"
              :remark="remark"
              @update:remark="emit('update:remark', $event)"
              :miner-fee-profile="minerFeeProfile"
              :pending-transaction-count="detailMinerFeePopover?.pendingTransactionCount ?? 0"
              :prefer-full-batch-stub="detailMinerFeePopover?.preferFullBatchStub ?? false"
              :batch-stub-transaction-count="detailMinerFeePopover?.batchStubTransactionCount ?? 1"
              @confirm="emit('passConfirm', $event)"
            >
              <template #trigger="{ active, onClick: openMinerFeePanel }">
                <span
                  :class="[
                    remarkTriggerStyles.remarkTrigger,
                    active && remarkTriggerStyles.remarkTriggerPassPressed,
                  ]"
                >
                  <EgButton
                    tone="brand"
                    variant="solid"
                    size="md"
                    :aria-expanded="active"
                    @click.stop="
                      onSignActionClick(() =>
                        onMinerFeeSignTriggerClick(openMinerFeePanel),
                      )
                    "
                  >
                    {{ ui('Sign') }}
                  </EgButton>
                </span>
              </template>
            </ApprovalRemarkPopover>

            <span
              v-else
              :class="remarkTriggerStyles.remarkTrigger"
            >
              <EgButton
                tone="brand"
                variant="solid"
                size="md"
                @click="onSignActionClick(() => onPassClick())"
              >
                {{ ui('Sign') }}
              </EgButton>
            </span>
          </template>
        </DetailToolbarSlot>
      </template>

      <template
        v-if="detail && (tasksPublishedDetailUsesEmptyReceiver(signingReceiverRowIndex) || signingReceiverUsesCustomValue)"
        #item-value-receiver="{ item }"
      >
        <TasksDetailEmptyReceiverValue
          v-if="tasksPublishedDetailUsesEmptyReceiver(signingReceiverRowIndex)"
        />
        <SigningDetailReceiverItemValue
          v-else
          :item="item"
          :detail="detail"
          :row-index="signingReceiverRowIndex"
          :copy-label="ui('Copy')"
          :address-book-label="ui('Add to address book')"
          :aml-search-label="ui('AML Search')"
          @aml-search="onReceiverAmlSearchClick"
        />
      </template>

      <template v-if="detail?.expiryCountdownMinutes" #item-value-expiry>
        <ExpiryCountdown
          :minutes="detail.expiryCountdownMinutes"
          :seconds="detail.expiryCountdownSeconds ?? '00'"
        />
      </template>

      <template #headline-text>
        {{ headlineParts.primary }}<span
          v-if="headlineParts.fiat"
          :class="detailChromeStyles.headlineFiat"
        >{{ headlineParts.fiat }}</span>
      </template>

      <template #append>
        <DetailApprovalProgressAppend :steps="progressSteps" />
      </template>
    </EgDetail>
    <DetailHeadlineGroupPortal
      v-if="detail"
      :host-ref="detailHostRef"
      :business-type-key="detail.businessType"
      :page-key="detail.id"
      :show-quota-streamer="!readOnly"
    />
    <DetailAmlSearchToastHost
      :keep-mounted="amlToastKeepMounted"
      :motion-active="amlToastMotionActive"
      :text="amlToastText"
    />
    <SigningDetailSignRiskConfirmHost
      v-if="signRiskIntercept"
      :activate-token="signRiskGateToken"
      :intercept="signRiskIntercept"
      :sign-label="ui('Sign')"
      @confirm="onSignRiskHostConfirm"
      @dismiss="onSignRiskHostDismiss"
    />
    </div>
  </EgDetailPopup>
</template>
