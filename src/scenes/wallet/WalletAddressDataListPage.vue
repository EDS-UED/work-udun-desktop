<script setup lang="ts">
import PaymentEngineDataListPage from '@/scenes/payment-engine/PaymentEngineDataListPage.vue';
import type { PaymentEngineRecordRow } from '@/scenes/payment-engine/paymentEngineRecordConfigs';
import { resolveWalletAddressRecordConfig } from './walletAddressRecordConfigs';
import { useWalletAddressRowCopy } from './useWalletAddressRowCopy';

const { copyAddressForRow } = useWalletAddressRowCopy();

function onWalletAddressRowClick(row: PaymentEngineRecordRow): boolean {
  const address = String(row.walletFromAddress ?? row.id ?? '').trim();
  if (!address) return true;
  void copyAddressForRow(row.id, address);
  return true;
}
</script>

<template>
  <PaymentEngineDataListPage
    menu-item="Address"
    waas-eg-filter-list-mode="standard"
    :resolve-config="resolveWalletAddressRecordConfig"
    :open-detail-on-row-click="false"
    :row-click-handler="onWalletAddressRowClick"
  />
</template>