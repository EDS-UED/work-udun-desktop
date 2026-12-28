<script setup lang="ts">
import { computed } from 'vue';
import { useAppI18n } from '@/composables/useAppI18n';
import PaymentEngineListFieldMeta from '@/scenes/payment-engine/list-field/PaymentEngineListFieldMeta.vue';
import type { PaymentEngineRecordRow } from '@/scenes/payment-engine/paymentEngineRecordConfigs';
import { autoRuleListScopeDisplayText } from '@/scenes/risk-control/auto-rule/formatAutoRuleListScopeDisplay';

const props = defineProps<{
  row: PaymentEngineRecordRow;
}>();

const { ui } = useAppI18n();

const primary = computed(
  () => props.row.autoRuleServiceProvider?.trim() || 'Elliptic',
);
const secondary = computed(() => autoRuleListScopeDisplayText(props.row, ui));
</script>

<template>
  <PaymentEngineListFieldMeta :primary="primary" :secondary="secondary" />
</template>