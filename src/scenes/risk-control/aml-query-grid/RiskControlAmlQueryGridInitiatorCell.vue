<script setup lang="ts">
import { computed } from 'vue';
import { EgIcon, EgTooltipOverflow } from '@eds/desktop-components';
import { useAppI18n } from '@/composables/useAppI18n';
import type { PaymentEngineRecordRow } from '@/scenes/payment-engine/paymentEngineRecordConfigs';
import { resolveRiskControlAmlQueryRecordDetail } from '@/scenes/risk-control/riskControlAmlQueryRecordDetailData';
import styles from './RiskControlAmlQueryGridInitiatorCell.module.css';

const props = defineProps<{
  row: PaymentEngineRecordRow;
}>();

const { ui } = useAppI18n();

const detail = computed(() => resolveRiskControlAmlQueryRecordDetail(props.row, ui));

const isApi = computed(() => props.row.amlTriggerModeKey?.trim() === 'Automatic');

const primary = computed(() => {
  if (isApi.value) return ui('API');
  return detail.value.requesterName.trim() || props.row.id;
});

const secondary = computed(() => {
  if (isApi.value) {
    return (
      props.row.amlCollaborationNumber?.trim()
      || props.row.amlWaasProject?.trim()
      || props.row.merchantOrderId?.trim()
      || props.row.id
    );
  }
  return detail.value.requesterEmailMasked.trim();
});

const copyValue = computed(() => secondary.value || primary.value);

const copyLabel = computed(() => `Copy ${copyValue.value}`);
</script>

<template>
  <EgTooltipOverflow
    :tooltip-text="primary"
    :menu-secondary-text="secondary"
    menu-copy-inline
    show-tooltip-copy
    :copy-value="copyValue"
    :copy-label="copyLabel"
    semantic-truncated
    boundary-selector=".eds-data-grid"
    host-flex
  >
    <span :class="styles.body">
      <EgIcon
        v-if="isApi"
        name="eds-api-box"
        size="sm"
        :class="styles.apiIcon"
      />
      <span :class="styles.name">{{ primary }}</span>
    </span>
  </EgTooltipOverflow>
</template>