<script setup lang="ts">
import { computed } from 'vue';
import { EgIcon, EgIconButton, EgTooltip } from '@eds/desktop-components';
import { useAppI18n } from '@/composables/useAppI18n';
import type { PaymentEngineRecordRow } from '@/scenes/payment-engine/paymentEngineRecordConfigs';
import { RISK_CONTROL_LOG_ACTION_PLACEHOLDER } from '@/scenes/risk-control/riskControlLogRowHasActionButton';
import { isWebhookPushRecordRepushEligible } from './webhookPushRecordRepush';
import styles from './WebhookPushRecordGridActionCell.module.css';

const props = defineProps<{
  row: PaymentEngineRecordRow;
}>();

const showRepush = computed(() => isWebhookPushRecordRepushEligible(props.row));

const emit = defineEmits<{
  repush: [];
}>();

const { ui } = useAppI18n();

function onRepushClick() {
  if (!showRepush.value) return;
  emit('repush');
}
</script>

<template>
  <div :class="styles.actionCell" @click.stop>
    <EgTooltip
      v-if="showRepush"
      trigger="hover"
      placement="bottom"
      align="center"
      panel-kind="flotation"
      width-mode="adaptive"
      height-mode="adaptive"
      :scrollable="false"
      close-on-scroll
      boundary-selector=".eds-data-grid"
      :open-delay="120"
      :close-delay="80"
      token-scope-class="desktopTokens"
    >
      <EgIconButton
        shape="round"
        size="sm"
        tone="brand"
        :label="ui('Repush')"
        @click="onRepushClick"
      >
        <EgIcon name="eds-text-push" fit />
      </EgIconButton>
      <template #content>
        <span :class="styles.tooltipLabel">{{ ui('Repush') }}</span>
      </template>
    </EgTooltip>
    <span v-else :class="styles.placeholder">{{ RISK_CONTROL_LOG_ACTION_PLACEHOLDER }}</span>
  </div>
</template>