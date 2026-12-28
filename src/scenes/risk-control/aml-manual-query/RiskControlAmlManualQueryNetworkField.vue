<script setup lang="ts">
import { computed } from 'vue';
import { EgNetworkTooltip } from '@eds/desktop-components';
import { useAppI18n } from '@/composables/useAppI18n';
import {
  resolveAmlQueryFilterNetworkKeyFromLabel,
  resolveAmlQueryNetworkLabelFromFilterKey,
} from '@/scenes/risk-control/riskControlAmlQueryOptions';
import styles from './RiskControlAmlManualQueryFormPage.module.css';

/** 地址查询网络 · EgNetworkTooltip（Showcase network-picker）；v-model 仍为 AML 展示名。 */
const networkLabel = defineModel<string>({ required: true, default: '' });

const { ui } = useAppI18n();

const pickerNetworkKey = computed({
  get: () => resolveAmlQueryFilterNetworkKeyFromLabel(networkLabel.value),
  set: (key: string) => {
    const trimmed = key.trim();
    networkLabel.value = trimmed ? resolveAmlQueryNetworkLabelFromFilterKey(trimmed) : '';
  },
});
</script>

<template>
  <div :class="styles.currencyNetworkPickerHost">
    <EgNetworkTooltip
      v-model="pickerNetworkKey"
      :class="styles.currencyNetworkPicker"
      :placeholder="ui('Please Select')"
      trigger-style="subtle"
      trigger-width-mode="trigger"
      menu-height-mode="adaptive"
      boundary-selector=".app-preview"
      cascade-placement="auto"
      picker-align="start"
      :close-on-scroll="false"
      show-remark
    />
  </div>
</template>