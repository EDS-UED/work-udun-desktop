<script setup lang="ts">
import { computed } from 'vue';
import { EgListFieldOverflowText } from '@eds/desktop-components';
import { useAppI18n } from '@/composables/useAppI18n';
import type { PaymentEngineRecordRow } from '@/scenes/payment-engine/paymentEngineRecordConfigs';
import { isInflowTriggerTypeKey } from '@/scenes/risk-control/auto-rule/riskControlAutoRuleInflowTriggerOptions';
import styles from './RiskControlListFieldAutoRuleScope.module.css';

const props = defineProps<{
  row: PaymentEngineRecordRow;
}>();

const { ui } = useAppI18n();

const scopeText = computed(() => {
  const scopeKey = props.row.autoRuleScopeKey?.trim();
  if (scopeKey && isInflowTriggerTypeKey(scopeKey)) {
    return ui(scopeKey);
  }
  return ui('Screen inflow funds');
});
</script>

<template>
  <div :class="styles.host">
    <EgListFieldOverflowText :text="scopeText" variant="primary" />
  </div>
</template>
