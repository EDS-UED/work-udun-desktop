<script setup lang="ts">
import { computed } from 'vue';
import TradePasswordVerifyPopup from '@/scenes/tasks/shared/TradePasswordVerifyPopup.vue';
import RiskControlAmlManualQueryExceptionDialog from './RiskControlAmlManualQueryExceptionDialog.vue';
import RiskControlAmlManualQueryProgressDialog from './RiskControlAmlManualQueryProgressDialog.vue';
import RiskControlAmlManualQueryResultDialog from './RiskControlAmlManualQueryResultDialog.vue';
import RiskControlAmlManualQueryStillInProgressDialog from './RiskControlAmlManualQueryStillInProgressDialog.vue';
import RiskControlAmlManualQueryFailedDialog from './RiskControlAmlManualQueryFailedDialog.vue';
import { riskControlAmlManualQueryOverlayRegistry } from './riskControlAmlManualQueryOverlayContext';

const surface = computed(() => riskControlAmlManualQueryOverlayRegistry.value);

const verifyOpen = computed({
  get: () => surface.value?.verifyOpen.value ?? false,
  set: (value: boolean) => {
    if (surface.value) surface.value.verifyOpen.value = value;
  },
});

const queryProgressOpen = computed({
  get: () => surface.value?.queryProgressOpen.value ?? false,
  set: (value: boolean) => {
    if (surface.value) surface.value.queryProgressOpen.value = value;
  },
});

const resultDialogOpen = computed({
  get: () => surface.value?.resultDialogOpen.value ?? false,
  set: (value: boolean) => {
    if (surface.value) surface.value.resultDialogOpen.value = value;
  },
});

const resultTier = computed(() => surface.value?.resultTier.value ?? 'safe');

const resultQueryTarget = computed(
  () => surface.value?.resultQueryTarget.value ?? '',
);

const resultQueryType = computed(
  () => surface.value?.resultQueryType.value ?? 'address',
);

const resultQueryNetwork = computed(
  () => surface.value?.resultQueryNetwork.value ?? '',
);

const exceptionDialogOpen = computed({
  get: () => surface.value?.exceptionDialogOpen.value ?? false,
  set: (value: boolean) => {
    if (surface.value) surface.value.exceptionDialogOpen.value = value;
  },
});

const exceptionOutcome = computed(
  () =>
    surface.value?.exceptionOutcome.value ?? {
      kind: 'timeout' as const,
    },
);

const stillInProgressDialogOpen = computed({
  get: () => surface.value?.stillInProgressDialogOpen.value ?? false,
  set: (value: boolean) => {
    if (surface.value) surface.value.stillInProgressDialogOpen.value = value;
  },
});

const queryFailedDialogOpen = computed({
  get: () => surface.value?.queryFailedDialogOpen.value ?? false,
  set: (value: boolean) => {
    if (surface.value) surface.value.queryFailedDialogOpen.value = value;
  },
});

function onVerifyClosed(accepted: boolean) {
  surface.value?.onVerifyClosed(accepted);
}

function onQueryProgressClosed() {
  surface.value?.onQueryProgressClosed();
}

function onResultDialogClosed() {
  surface.value?.onResultDialogClosed();
}

function onExceptionDialogClosed() {
  surface.value?.onExceptionDialogClosed();
}

function onExceptionConfirm() {
  surface.value?.onExceptionConfirm();
}

function onStillInProgressDialogClosed() {
  surface.value?.onStillInProgressDialogClosed();
}

function onStillInProgressConfirm() {
  surface.value?.onStillInProgressConfirm();
}

function onQueryFailedDialogClosed() {
  surface.value?.onQueryFailedDialogClosed();
}

function onQueryFailedConfirm() {
  surface.value?.onQueryFailedConfirm();
}
</script>

<template>
  <TradePasswordVerifyPopup
    v-if="surface"
    v-model:open="verifyOpen"
    :submit="(code) => surface?.submitTradePassword(code) ?? false"
    @closed="onVerifyClosed"
  />
  <RiskControlAmlManualQueryProgressDialog
    v-if="surface"
    v-model:open="queryProgressOpen"
    @closed="onQueryProgressClosed"
  />
  <RiskControlAmlManualQueryResultDialog
    v-if="surface"
    v-model:open="resultDialogOpen"
    :tier="resultTier"
    :query-target="resultQueryTarget"
    :query-type="resultQueryType"
    :query-network="resultQueryNetwork"
    @closed="onResultDialogClosed"
  />
  <RiskControlAmlManualQueryExceptionDialog
    v-if="surface"
    v-model:open="exceptionDialogOpen"
    :outcome="exceptionOutcome"
    @closed="onExceptionDialogClosed"
    @confirm="onExceptionConfirm"
    @cancel="onExceptionDialogClosed"
  />
  <RiskControlAmlManualQueryStillInProgressDialog
    v-if="surface"
    v-model:open="stillInProgressDialogOpen"
    @closed="onStillInProgressDialogClosed"
    @confirm="onStillInProgressConfirm"
  />
  <RiskControlAmlManualQueryFailedDialog
    v-if="surface"
    v-model:open="queryFailedDialogOpen"
    @closed="onQueryFailedDialogClosed"
    @confirm="onQueryFailedConfirm"
  />
</template>