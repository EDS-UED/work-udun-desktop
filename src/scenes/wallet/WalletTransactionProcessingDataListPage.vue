<script setup lang="ts">
import PaymentEngineDataListPage from '@/scenes/payment-engine/PaymentEngineDataListPage.vue';
import {
  WALLET_TRANSACTION_PROCESSING_MENU_ITEM,
  resolveWalletTransactionProcessingRecordConfig,
} from './walletTransactionHistoryRecordConfigs';
import { buildWalletTransactionProcessingRecordRows } from './walletTransactionHistoryRecordData';

function buildRows(menuItem: string, count: number) {
  void menuItem;
  return buildWalletTransactionProcessingRecordRows(count);
}
</script>

<template>
  <PaymentEngineDataListPage
    :menu-item="WALLET_TRANSACTION_PROCESSING_MENU_ITEM"
    :resolve-config="resolveWalletTransactionProcessingRecordConfig"
    :build-rows="buildRows"
    :open-detail-on-row-click="true"
  />
</template>