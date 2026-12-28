<script setup lang="ts">
import { computed } from 'vue';
import { EgListFieldOverflowText } from '@eds/desktop-components';
import type { PaymentEngineRecordRow } from '@/scenes/payment-engine/paymentEngineRecordConfigs';
import { useAppI18n } from '@/composables/useAppI18n';
import { autoRuleListScopeDisplayText } from '@/scenes/risk-control/auto-rule/formatAutoRuleListScopeDisplay';
import fieldStyles from './RiskControlListFieldAutoRuleScope.module.css';

const props = defineProps<{
  row: PaymentEngineRecordRow;
}>();

const { ui } = useAppI18n();

const scopeText = computed(() => autoRuleListScopeDisplayText(props.row, ui));
</script>

<template>
  <div :class="fieldStyles.host">
    <EgListFieldOverflowText :text="scopeText" variant="primary" />
  </div>
</template>
