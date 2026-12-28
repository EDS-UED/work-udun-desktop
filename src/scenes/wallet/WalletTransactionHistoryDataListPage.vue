<script setup lang="ts">
import PaymentEngineDataListPage from '@/scenes/payment-engine/PaymentEngineDataListPage.vue';
import {
  WALLET_TRANSACTION_HISTORY_MENU_ITEM,
  resolveWalletTransactionHistoryRecordConfig,
} from './walletTransactionHistoryRecordConfigs';
import { buildWalletTransactionHistoryRecordRows } from './walletTransactionHistoryRecordData';

function buildRows(menuItem: string, count: number) {
  void menuItem;
  return buildWalletTransactionHistoryRecordRows(count);
}
</script>

<template>
  <PaymentEngineDataListPage
    :menu-item="WALLET_TRANSACTION_HISTORY_MENU_ITEM"
    :resolve-config="resolveWalletTransactionHistoryRecordConfig"
    :build-rows="buildRows"
    :open-detail-on-row-click="true"
  />
</template>