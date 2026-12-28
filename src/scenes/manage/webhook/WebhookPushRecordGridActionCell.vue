<script setup lang="ts">
import { computed } from 'vue';
import { EgIcon, EgIconButton, EgTooltip } from '@eds/desktop-components';
import { useAppI18n } from '@/composables/useAppI18n';
import type { PaymentEngineRecordRow } from '@/scenes/payment-engine/paymentEngineRecordConfigs';
import { RISK_CONTROL_LOG_ACTION_PLACEHOLDER } from '@/scenes/risk-control/riskControlLogRowHasActionButton';
import { isWebhookPushRecordRepushEligible } from './webhookPushRecordRepush';
import styles from './WebhookPushRecordGridActionCell.module.css';

const TOOLTIP_PROPS = {
  trigger: 'hover' as const,
  placement: 'bottom' as const,
  align: 'center' as const,
  panelKind: 'flotation' as const,
  widthMode: 'adaptive' as const,
  heightMode: 'adaptive' as const,
  scrollable: false,
  closeOnScroll: true,
  boundarySelector: '.eds-data-grid',
  openDelay: 120,
  closeDelay: 80,
  tokenScopeClass: 'desktopTokens',
};

const props = defineProps<{
  row: PaymentEngineRecordRow;
}>();

const emit = defineEmits<{
  ignore: [];
  repush: [];
}>();

const { ui } = useAppI18n();

const isFailedPush = computed(() => props.row.webhookPushStatusKey === 'failed');
const repushEnabled = computed(() => isWebhookPushRecordRepushEligible(props.row));

function onIgnoreClick() {
  if (!isFailedPush.value) return;
  emit('ignore');
}

function onRepushClick() {
  if (!repushEnabled.value) return;
  emit('repush');
}
</script>

<template>
  <div :class="styles.actionCell" @click.stop>
    <template v-if="isFailedPush">
      <EgTooltip v-bind="TOOLTIP_PROPS">
        <EgIconButton
          shape="round"
          size="sm"
          tone="brand"
          :label="ui('Ignore')"
          @click="onIgnoreClick"
        >
          <EgIcon name="eds-prohibited" fit />
        </EgIconButton>
        <template #content>
          <span :class="styles.tooltipLabel">{{ ui('Ignore') }}</span>
        </template>
      </EgTooltip>
      <EgTooltip v-bind="TOOLTIP_PROPS" :disabled="!repushEnabled">
        <EgIconButton
          shape="round"
          size="sm"
          tone="brand"
          :label="ui('Repush')"
          :disabled="!repushEnabled"
          @click="onRepushClick"
        >
          <EgIcon name="eds-arrow-send-all-email" fit />
        </EgIconButton>
        <template #content>
          <span :class="styles.tooltipLabel">{{ ui('Repush') }}</span>
        </template>
      </EgTooltip>
    </template>
    <span v-else :class="styles.placeholder">{{ RISK_CONTROL_LOG_ACTION_PLACEHOLDER }}</span>
  </div>
</template>