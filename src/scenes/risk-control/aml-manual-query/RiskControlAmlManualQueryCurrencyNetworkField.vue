<script setup lang="ts">
import { EgCryptoTooltip } from '@eds/desktop-components';
import { buildWalletSendCurrencyNetworkFilterOptions } from '@/scenes/wallet/buildWalletReceiveCurrencyFilterOptions';
import { useAppI18n } from '@/composables/useAppI18n';
import styles from './RiskControlAmlManualQueryFormPage.module.css';

/** 交易查询 · EgCryptoTooltip v-model（currencyId 或 currencyId:networkKey），勿再折成网络名回填。 */
const pickerValue = defineModel<string>({ required: true, default: '' });

const { ui } = useAppI18n();

const currencyOptions = buildWalletSendCurrencyNetworkFilterOptions();
</script>

<template>
  <div :class="styles.currencyNetworkPickerHost">
    <EgCryptoTooltip
      v-model="pickerValue"
      :class="styles.currencyNetworkPicker"
      :currency-options="currencyOptions"
      :placeholder="ui('Please Select')"
      trigger-style="subtle"
      trigger-width-mode="trigger"
      menu-height-mode="adaptive"
      boundary-selector=".app-preview"
      cascade-placement="auto"
      picker-align="start"
      :close-on-scroll="false"
    />
  </div>
</template>