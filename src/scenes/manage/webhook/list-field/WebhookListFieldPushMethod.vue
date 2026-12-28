<script setup lang="ts">
import { computed } from 'vue';
import { EgListFieldOverflowText } from '@eds/desktop-components';
import { useAppI18n } from '@/composables/useAppI18n';
import type { PaymentEngineRecordRow } from '@/scenes/payment-engine/paymentEngineRecordConfigs';
import styles from './WebhookListFieldPushMethod.module.css';

const props = defineProps<{
  row: PaymentEngineRecordRow;
}>();

const { ui } = useAppI18n();

const label = computed(() => {
  if (props.row.callbackTriggerMode === 'manual') return ui('Manual');
  if (props.row.callbackTriggerMode === 'auto') return ui('Auto');
  return ui('Auto');
});
</script>

<template>
  <div :class="styles.host">
    <EgListFieldOverflowText :text="label" variant="primary" tabular />
  </div>
</template>