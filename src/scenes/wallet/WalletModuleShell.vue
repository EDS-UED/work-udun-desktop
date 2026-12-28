<script setup lang="ts">
import ManagePlaceholderPage from '@/scenes/manage/ManagePlaceholderPage.vue';
import {
  isWalletAddressMenuItem,
  isWalletAssetsMenuItem,
  isWalletReceiveMenuItem,
  isWalletSendMenuItem,
  isWalletSettingsMenuItem,
  isWalletTransactionHistoryMenuItem,
  isWalletTransactionProcessingMenuItem,
} from './walletMenuData';
import WalletAddressDataListPage from './WalletAddressDataListPage.vue';
import WalletAssetsPage from './WalletAssetsPage.vue';
import WalletReceivePage from './WalletReceivePage.vue';
import WalletSendPage from './WalletSendPage.vue';
import WalletSettingsPage from './WalletSettingsPage.vue';
import WalletTransactionHistoryDataListPage from './WalletTransactionHistoryDataListPage.vue';
import WalletTransactionProcessingDataListPage from './WalletTransactionProcessingDataListPage.vue';
defineProps<{
  menuItem: string | null;
}>();
</script>

<template>
  <WalletAssetsPage v-if="menuItem && isWalletAssetsMenuItem(menuItem)" />
  <WalletSendPage v-else-if="menuItem && isWalletSendMenuItem(menuItem)" />
  <WalletReceivePage v-else-if="menuItem && isWalletReceiveMenuItem(menuItem)" />
  <WalletAddressDataListPage v-else-if="menuItem && isWalletAddressMenuItem(menuItem)" />
  <WalletTransactionHistoryDataListPage
    v-else-if="menuItem && isWalletTransactionHistoryMenuItem(menuItem)"
  />
  <WalletTransactionProcessingDataListPage
    v-else-if="menuItem && isWalletTransactionProcessingMenuItem(menuItem)"
  />
  <WalletSettingsPage v-else-if="menuItem && isWalletSettingsMenuItem(menuItem)" />
  <ManagePlaceholderPage v-else-if="menuItem" :menu-item="menuItem" />
</template>