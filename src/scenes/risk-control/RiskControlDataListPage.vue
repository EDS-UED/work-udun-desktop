<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, provide, ref, watch } from 'vue';
import { EgIcon, EgIconProButton } from '@eds/desktop-components';
import { useAppI18n } from '@/composables/useAppI18n';
import RiskControlAmlManualQueryFormPage from './aml-manual-query/RiskControlAmlManualQueryFormPage.vue';
import RiskControlAmlManualQueryPageShell from './aml-manual-query/RiskControlAmlManualQueryPageShell.vue';
import { riskControlAmlManualQueryPageStackKey } from './aml-manual-query/riskControlAmlManualQueryPageStackContext';
import { registerRiskControlAmlManualQueryOverlay } from './aml-manual-query/riskControlAmlManualQueryOverlayContext';
import { useRiskControlAmlManualQueryFlow } from './aml-manual-query/useRiskControlAmlManualQueryFlow';
import RiskControlBlacklistCreateFormPage from './blacklist/RiskControlBlacklistCreateFormPage.vue';
import RiskControlBlacklistCreatePageShell from './blacklist/RiskControlBlacklistCreatePageShell.vue';
import { consumeRiskControlBlacklistCreateIntent } from './blacklist/riskControlBlacklistCreateIntent';
import { riskControlBlacklistPageStackKey } from './blacklist/riskControlBlacklistPageStackContext';
import { useRiskControlBlacklistCreateFlow } from './blacklist/useRiskControlBlacklistCreateFlow';
import PaymentEngineDataListPage from '@/scenes/payment-engine/PaymentEngineDataListPage.vue';
import RiskControlAmlQueryDataGridPage from '@/scenes/risk-control/aml-query-grid/RiskControlAmlQueryDataGridPage.vue';
import type { PaymentEngineRecordRow } from '@/scenes/payment-engine/paymentEngineRecordConfigs';
import { registerRiskControlAutoRuleFlow } from './auto-rule/riskControlAutoRuleFlowContext';
import {
  registerRiskControlAutoRuleOverlay,
  riskControlAutoRuleOverlayRegistry,
} from './auto-rule/riskControlAutoRuleOverlayContext';
import { resolveRiskControlAutoRuleCreatePermission } from './auto-rule/riskControlAutoRulePermission';
import RiskControlAutoRuleCreatePageShell from './auto-rule/RiskControlAutoRuleCreatePageShell.vue';
import RiskControlAutoRuleFormPage from './auto-rule/RiskControlAutoRuleFormPage.vue';
import { riskControlAutoRulePageStackKey } from './auto-rule/riskControlAutoRulePageStackContext';
import { useRiskControlAutoRuleFlow } from './auto-rule/useRiskControlAutoRuleFlow';
import { riskControlAutoRuleRowsRef } from './auto-rule/riskControlAutoRuleStore';
import { buildRiskControlAutoRuleListRows } from './riskControlAutoRuleListRows';
import { buildRiskControlRecordRows } from './riskControlRecordData';
import { buildRiskControlAmlQueryListRows } from './riskControlAmlQueryListRows';
import { riskControlAmlQueryRecordPatchesRef } from './riskControlAmlQueryRecordStore';
import { resolveRiskControlRecordConfig } from './riskControlRecordConfigs';
import {
  isRiskControlAmlMenuItem,
  isRiskControlAutoRulesMenuItem,
  isRiskControlBlacklistMenuItem,
  shouldOpenRiskControlDetailOnRowClick,
} from './riskControlMenuData';

const props = defineProps<{
  menuItem: string;
}>();

const { ui } = useAppI18n();

const amlManualQueryFlow = useRiskControlAmlManualQueryFlow();
const amlManualQueryFormRef = ref<InstanceType<typeof RiskControlAmlManualQueryFormPage> | null>(
  null,
);

provide(riskControlAmlManualQueryPageStackKey, {
  configFormOpen: amlManualQueryFlow.formOpen,
  closeConfigForm: amlManualQueryFlow.closeForm,
  onConfigFormPageSettled: amlManualQueryFlow.onConfigFormPageSettled,
});

const amlManualQueryCanSubmit = computed(
  () => amlManualQueryFormRef.value?.canSubmit ?? false,
);

const amlManualQueryContentRevision = computed(
  () => amlManualQueryFormRef.value?.contentRevision ?? '',
);

const amlManualQuerySubmitConfirmPreviewPulse = computed(
  () => amlManualQueryFlow.submitConfirmPreviewPulse.value,
);

const blacklistCreateFlow = useRiskControlBlacklistCreateFlow();
const blacklistCreateFormRef = ref<InstanceType<typeof RiskControlBlacklistCreateFormPage> | null>(
  null,
);

provide(riskControlBlacklistPageStackKey, {
  configFormOpen: blacklistCreateFlow.formOpen,
  closeConfigForm: blacklistCreateFlow.closeForm,
  onConfigFormPageSettled: blacklistCreateFlow.onConfigFormPageSettled,
});

const blacklistCreateCanSubmit = computed(
  () => blacklistCreateFormRef.value?.canSubmit ?? false,
);

const blacklistCreateContentRevision = computed(
  () => blacklistCreateFormRef.value?.contentRevision ?? '',
);

const autoRuleFlow = useRiskControlAutoRuleFlow();
const autoRuleSurface = autoRuleFlow.overlaySurface;

provide(riskControlAutoRulePageStackKey, {
  configFormOpen: autoRuleSurface.formOpen,
  closeConfigForm: autoRuleSurface.closeForm,
  onConfigFormPageSettled: autoRuleSurface.onConfigFormPageSettled,
});

const autoRuleFormToolbarTitleKey = computed(() => {
  const isEdit = autoRuleSurface.formMode.value === 'edit';
  const isOutflow = autoRuleSurface.formDraft.value.direction === 'outflow';
  if (isEdit) {
    return isOutflow ? 'Edit Outflow Rule' : 'Edit Inflow Rule';
  }
  return isOutflow ? 'Create Outflow Rule' : 'Create AML Rule';
});

watch(
  () => props.menuItem,
  () => {
    if (!isRiskControlAutoRulesMenuItem(props.menuItem) && autoRuleSurface.formOpen.value) {
      autoRuleSurface.closeForm();
    }
    if (!isRiskControlAmlMenuItem(props.menuItem) && amlManualQueryFlow.formOpen.value) {
      amlManualQueryFlow.closeForm();
    }
    if (!isRiskControlBlacklistMenuItem(props.menuItem) && blacklistCreateFlow.formOpen.value) {
      blacklistCreateFlow.closeForm();
    }
  },
);

function tryOpenBlacklistCreateFromIntent() {
  if (!isRiskControlBlacklistMenuItem(props.menuItem)) return;
  const preset = consumeRiskControlBlacklistCreateIntent();
  if (!preset) return;
  blacklistCreateFlow.openForm(preset);
}

watch(() => props.menuItem, tryOpenBlacklistCreateFromIntent, { immediate: true });

const autoRuleFormPageRef = ref<InstanceType<typeof RiskControlAutoRuleFormPage> | null>(null);

const autoRuleFormCanSubmit = computed(() => autoRuleFormPageRef.value?.canSubmit ?? false);

const autoRuleFormConfirmLabel = computed(
  () => autoRuleFormPageRef.value?.confirmLabel ?? ui('Create'),
);

const autoRuleFormContentRevision = computed(() => {
  const draft = autoRuleSurface.formDraft.value;
  return [
    autoRuleSurface.formMode.value,
    draft.direction,
    draft.withdrawalTypeKey,
    draft.exceptionHandlingKey,
    draft.exceptionHandlerMemberIds.join(','),
    draft.riskAlertRecipientKeys.join(','),
    draft.riskAlertInAppRecipientIds.join(','),
    draft.riskAlertEmailTeamMemberIds.join(','),
    draft.riskAlertOtherEmails.join(','),
  ].join(':');
});

onMounted(() => {
  registerRiskControlAutoRuleFlow({
    startEdit: autoRuleFlow.startEdit,
    requestDelete: autoRuleFlow.requestDelete,
    requestStatusToggle: autoRuleFlow.requestStatusToggle,
  });
  registerRiskControlAutoRuleOverlay(autoRuleFlow.overlaySurface);
  registerRiskControlAmlManualQueryOverlay({
    ...amlManualQueryFlow.overlaySurface,
    applyQaAddressQueryPreset: () => {
      amlManualQueryFormRef.value?.applyQaAddressQueryPreset();
    },
    getManualQueryCanSubmit: () => amlManualQueryFormRef.value?.canSubmit ?? false,
  });
});

onBeforeUnmount(() => {
  registerRiskControlAutoRuleFlow(null);
  registerRiskControlAutoRuleOverlay(null);
  registerRiskControlAmlManualQueryOverlay(null);
});

function onAmlManualQueryRequestSubmit() {
  const form = amlManualQueryFormRef.value;
  const queryType = form?.queryTypeForResult;
  if (queryType !== 'address' && queryType !== 'transaction-hash') return;
  amlManualQueryFlow.requestSubmit({
    queryTarget: form?.queryTargetForResult?.trim() ?? '',
    queryType,
    network: form?.queryNetworkForResult?.trim() ?? '',
    serviceProvider: form?.serviceProviderForResult?.trim() ?? 'Elliptic',
    directionId: form?.directionIdForResult ?? '',
  });
}

function onToolbarAction(key: string): boolean {
  if (key === 'addNew' && isRiskControlAmlMenuItem(props.menuItem)) {
    amlManualQueryFlow.openForm();
    return true;
  }
  if (key === 'addNew' && isRiskControlBlacklistMenuItem(props.menuItem)) {
    blacklistCreateFlow.openForm();
    return true;
  }
  if (key === 'addNew' && isRiskControlAutoRulesMenuItem(props.menuItem)) {
    openAutoRuleInflowCreate();
    return true;
  }
  return false;
}

function openAutoRuleInflowCreate() {
  if (!resolveRiskControlAutoRuleCreatePermission()) {
    const surface = riskControlAutoRuleOverlayRegistry.value;
    if (surface) surface.noPermissionDialogOpen.value = true;
    return;
  }
  autoRuleSurface.confirmCreateDirection('inflow');
}

function canOpenDetailOnRowClick(row: PaymentEngineRecordRow, menuItem: string): boolean {
  return shouldOpenRiskControlDetailOnRowClick(menuItem, row);
}

function buildRows(menuItem: string, count: number) {
  void riskControlAutoRuleRowsRef.value;
  void riskControlAmlQueryRecordPatchesRef.value;
  if (isRiskControlAmlMenuItem(menuItem)) {
    return buildRiskControlAmlQueryListRows(count);
  }
  if (isRiskControlAutoRulesMenuItem(menuItem)) {
    return buildRiskControlAutoRuleListRows(count);
  }
  return buildRiskControlRecordRows(menuItem, count);
}
</script>

<template>
  <RiskControlAmlQueryDataGridPage
    v-if="isRiskControlAmlMenuItem(menuItem)"
    :toolbar-action-handler="onToolbarAction"
  >
    <template #module-stack-create>
      <RiskControlAmlManualQueryPageShell
        :title="ui('AML Query')"
        :confirm-label="ui('Confirm')"
        :can-submit="amlManualQueryCanSubmit"
        :content-revision="amlManualQueryContentRevision"
        :submit-confirm-preview-pulse="amlManualQuerySubmitConfirmPreviewPulse"
        @back="amlManualQueryFlow.closeForm()"
        @cancel="amlManualQueryFlow.closeForm()"
        @confirm="onAmlManualQueryRequestSubmit"
      >
        <RiskControlAmlManualQueryFormPage
          ref="amlManualQueryFormRef"
        />
      </RiskControlAmlManualQueryPageShell>
    </template>

    <template #toolbar-add-new="{ button }">
      <EgIconProButton
        :label="ui('Manual Query')"
        :disabled="button.item.disabled"
        @click="onToolbarAction('addNew')"
      >
        <EgIcon :name="button.item.icon" size="sm" />
      </EgIconProButton>
    </template>
  </RiskControlAmlQueryDataGridPage>

  <PaymentEngineDataListPage
    v-else
    :menu-item="menuItem"
    :module-layout-page-stack="
      isRiskControlAutoRulesMenuItem(menuItem)
        || isRiskControlBlacklistMenuItem(menuItem)
    "
    :resolve-config="resolveRiskControlRecordConfig"
    :build-rows="buildRows"
    :open-detail-on-row-click="false"
    :can-open-detail-on-row-click="canOpenDetailOnRowClick"
    :toolbar-action-handler="onToolbarAction"
  >
    <template v-if="isRiskControlBlacklistMenuItem(menuItem)" #module-stack-create>
      <RiskControlBlacklistCreatePageShell
        :title="ui('Add Blacklist')"
        :confirm-label="ui('Confirm')"
        :can-submit="blacklistCreateCanSubmit"
        :content-revision="blacklistCreateContentRevision"
        @back="blacklistCreateFlow.closeForm()"
        @cancel="blacklistCreateFlow.closeForm()"
        @confirm="blacklistCreateFormRef?.submitForm()"
      >
        <RiskControlBlacklistCreateFormPage
          ref="blacklistCreateFormRef"
          :draft="blacklistCreateFlow.draft.value"
          @update:draft="(value) => { blacklistCreateFlow.draft.value = value }"
          @submit="blacklistCreateFlow.requestSubmit()"
        />
      </RiskControlBlacklistCreatePageShell>
    </template>

    <template v-if="isRiskControlAutoRulesMenuItem(menuItem)" #module-stack-create>
      <RiskControlAutoRuleCreatePageShell
        :title="ui(autoRuleFormToolbarTitleKey)"
        :confirm-label="autoRuleFormConfirmLabel"
        :can-submit="autoRuleFormCanSubmit"
        :content-revision="autoRuleFormContentRevision"
        @back="autoRuleSurface.closeForm()"
        @cancel="autoRuleSurface.closeForm()"
        @confirm="autoRuleFormPageRef?.submitForm()"
      >
        <RiskControlAutoRuleFormPage
          ref="autoRuleFormPageRef"
          :mode="autoRuleSurface.formMode.value"
          :draft="autoRuleSurface.formDraft.value"
          :exclude-rule-id="autoRuleSurface.editingRow.value?.id"
          :name-exists="autoRuleSurface.autoRuleNameExists"
          :scope-taken="autoRuleSurface.autoRuleScopeTaken"
          :request-skip-disable-confirm="autoRuleSurface.requestSkipDisableConfirm"
          @update:draft="(value) => { autoRuleSurface.formDraft.value = value }"
          @submit="autoRuleSurface.requestSubmit()"
        />
      </RiskControlAutoRuleCreatePageShell>
    </template>

    <template
      v-if="isRiskControlAutoRulesMenuItem(menuItem)"
      #toolbar-add-new="{ button }"
    >
      <EgIconProButton
        :label="ui(button.item.label)"
        :disabled="button.item.disabled"
        @click="openAutoRuleInflowCreate()"
      >
        <EgIcon :name="button.item.icon" size="sm" />
      </EgIconProButton>
    </template>
  </PaymentEngineDataListPage>
</template>
