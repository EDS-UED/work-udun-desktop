<script setup lang="ts">
import { EgConfirmPopover } from '@eds/desktop-components';
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useAppI18n } from '@/composables/useAppI18n';
import {
  STELLAR_XRPL_SEND_RISK_CONFIRM_WIDTH,
  type StellarXrplSendRiskIntercept,
} from '@/scenes/shared/stellarXrpl/stellarXrplSendRiskIntercept';
import type { SigningReceiverSignIntercept } from '../shared/receiverAddressAnomaly';
import {
  querySigningDetailSignButton,
  querySigningDetailSignRiskMountTarget,
} from './querySigningDetailSignButton';
import styles from './SigningDetailSignRiskConfirmHost.module.css';

const props = defineProps<{
  activateToken: number;
  intercept: SigningReceiverSignIntercept | StellarXrplSendRiskIntercept;
  signLabel: string;
}>();

const emit = defineEmits<{
  confirm: [];
  dismiss: [];
}>();

const { ui } = useAppI18n();

const openPopoverFromTrigger = ref<(event: MouseEvent) => void>(() => {});
const closingAfterConfirm = ref(false);
const pendingOpenWhenTriggerReady = ref(false);
const triggerRegistered = ref(false);

const triggerStyle = ref<Record<string, string>>({
  position: 'absolute',
  left: '0px',
  top: '0px',
  width: '1px',
  height: '1px',
});

let triggerSyncObserver: ResizeObserver | undefined;

function syncTriggerToSignButton() {
  const el = querySigningDetailSignButton(props.signLabel);
  const mount = querySigningDetailSignRiskMountTarget();
  if (!el || !mount) return;

  const rect = el.getBoundingClientRect();
  const mountRect = mount.getBoundingClientRect();
  triggerStyle.value = {
    position: 'absolute',
    left: `${rect.left - mountRect.left}px`,
    top: `${rect.top - mountRect.top}px`,
    width: `${Math.max(rect.width, 1)}px`,
    height: `${Math.max(rect.height, 1)}px`,
  };
}

function observeTriggerSyncTargets() {
  triggerSyncObserver?.disconnect();
  triggerSyncObserver = new ResizeObserver(() => {
    syncTriggerToSignButton();
  });

  const anchor = querySigningDetailSignButton(props.signLabel);
  const mount = querySigningDetailSignRiskMountTarget();
  if (anchor) {
    triggerSyncObserver.observe(anchor);
  }
  if (mount) {
    triggerSyncObserver.observe(mount);
  }
  syncTriggerToSignButton();
}

function waitForLayoutPaint(): Promise<void> {
  return new Promise((resolve) => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => resolve());
    });
  });
}

async function openConfirmAlignedToSignButton() {
  syncTriggerToSignButton();
  await nextTick();
  await waitForLayoutPaint();
  syncTriggerToSignButton();
  openPopoverFromTrigger.value(
    new MouseEvent('click', { bubbles: true, cancelable: true }),
  );
}

function scheduleOpenWhenReady() {
  pendingOpenWhenTriggerReady.value = true;
  if (triggerRegistered.value) {
    pendingOpenWhenTriggerReady.value = false;
    void openConfirmAlignedToSignButton();
  }
}

function registerPopoverTrigger(onClick: (event: MouseEvent) => void) {
  openPopoverFromTrigger.value = onClick;
  triggerRegistered.value = true;
  if (pendingOpenWhenTriggerReady.value) {
    pendingOpenWhenTriggerReady.value = false;
    void openConfirmAlignedToSignButton();
  }
}

function onConfirm() {
  closingAfterConfirm.value = true;
  emit('confirm');
}

function onDismiss() {
  if (closingAfterConfirm.value) {
    closingAfterConfirm.value = false;
    return;
  }
  emit('dismiss');
}

watch(
  () => props.activateToken,
  (token) => {
    if (token <= 0) return;
    observeTriggerSyncTargets();
    scheduleOpenWhenReady();
  },
);

function onViewportScrollOrResize() {
  syncTriggerToSignButton();
}

onMounted(() => {
  window.addEventListener('scroll', onViewportScrollOrResize, true);
  window.addEventListener('resize', onViewportScrollOrResize);
  if (props.activateToken > 0) {
    observeTriggerSyncTargets();
    scheduleOpenWhenReady();
  }
});

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onViewportScrollOrResize, true);
  window.removeEventListener('resize', onViewportScrollOrResize);
  triggerSyncObserver?.disconnect();
  triggerSyncObserver = undefined;
});
</script>

<template>
  <div :class="styles.host">
    <EgConfirmPopover
      :title="ui(intercept.titleKey)"
      :message="intercept.message"
      :confirm-label="ui(intercept.confirmLabelKey)"
      :confirm-tone="intercept.confirmTone"
      :close-label="ui('Close')"
      placement="top"
      align="center"
      height-mode="adaptive"
      :width="STELLAR_XRPL_SEND_RISK_CONFIRM_WIDTH"
      boundary-selector=".eds-popup"
      teleport-to=".app-preview"
      @confirm="onConfirm"
      @dismiss="onDismiss"
    >
      <template #trigger="{ onClick, active }">
        {{ registerPopoverTrigger(onClick) }}
        <span
          data-eds-trigger-metrics
          :class="[styles.autoTrigger, active && styles.autoTriggerActive]"
          :style="triggerStyle"
          tabindex="-1"
          aria-hidden="true"
          @click="onClick"
        />
      </template>
    </EgConfirmPopover>
  </div>
</template>