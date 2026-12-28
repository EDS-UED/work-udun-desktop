<script setup lang="ts">
import PaymentEngineDataListPage from '@/scenes/payment-engine/PaymentEngineDataListPage.vue';
import { buildAutoSigningRecordRows } from './autoSigningRecordData';
import { resolveAutoSigningRecordConfig } from './autoSigningRecordConfigs';
import { isAutoSigningRuleConfigurationMenuItem } from './autoSigningMenuData';

defineProps<{
  menuItem: string;
}>();
</script>

<template>
  <PaymentEngineDataListPage
    :menu-item="menuItem"
    :resolve-config="resolveAutoSigningRecordConfig"
    :build-rows="buildAutoSigningRecordRows"
    :keep-data-list="isAutoSigningRuleConfigurationMenuItem(menuItem)"
    :open-detail-on-row-click="!isAutoSigningRuleConfigurationMenuItem(menuItem)"
  />
</template>
