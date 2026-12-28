<script setup lang="ts">
import { ref } from 'vue';
import {
  closeAllAnchoredTooltips,
  createFilterTranslate,
  EgTooltip,
} from '@eds/desktop-components';
import { provideFilterTranslate } from '@eds/desktop-components/organisms/filter/filterTranslate';
import { useAppI18n } from '@/composables/useAppI18n';
import RiskControlAutoRuleOutflowCurrencyAddPickerMenu from '@/scenes/risk-control/auto-rule/RiskControlAutoRuleOutflowCurrencyAddPickerMenu.vue';
import {
  AUTO_RULE_FILTER_PICKER_MAX_HEIGHT,
  AUTO_RULE_FILTER_PICKER_MENU_WIDTH,
} from '@/scenes/risk-control/auto-rule/riskControlAutoRuleFilterPickerConstants';
import styles from './WalletAssetsCurrencyManagementPicker.module.css';

const APP_PREVIEW_BOUNDARY = '.app-preview';

const props = defineProps<{
  committedValueKeys: readonly string[];
  triggerClass?: string;
}>();

const emit = defineEmits<{
  confirm: [valueKeys: readonly string[]];
}>();

const { locale, ui } = useAppI18n();

provideFilterTranslate((text: string) => {
  const appText = ui(text);
  if (appText !== text) return appText;
  return createFilterTranslate(locale.value)(text);
});

const pickerTooltipRef = ref<{ close?: () => void } | null>(null);
const menuRef = ref<InstanceType<typeof RiskControlAutoRuleOutflowCurrencyAddPickerMenu> | null>(
  null,
);
const pickerOpen = ref(false);

function closePickerPanel() {
  pickerTooltipRef.value?.close?.();
}

function onTriggerPointerDown() {
  closeAllAnchoredTooltips({ exceptAncestorsOf: pickerTooltipRef.value as unknown as HTMLElement });
}

function onPickerOpen() {
  pickerOpen.value = true;
  menuRef.value?.onPickerOpened();
}

function onPickerClose() {
  pickerOpen.value = false;
  menuRef.value?.onPickerClosed();
}

function onMenuConfirm(raw: string) {
  const valueKeys = raw
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
  emit('confirm', valueKeys);
}
</script>

<template>
  <EgTooltip
    ref="pickerTooltipRef"
    trigger="click"
    placement="bottom"
    align="start"
    :wrap-tooltip="false"
    width-mode="fixed"
    :width="AUTO_RULE_FILTER_PICKER_MENU_WIDTH"
    height-mode="adaptive"
    :max-height="AUTO_RULE_FILTER_PICKER_MAX_HEIGHT"
    :scrollable="false"
    :boundary-selector="APP_PREVIEW_BOUNDARY"
    :teleport-to="APP_PREVIEW_BOUNDARY"
    flip
    :close-on-scroll="false"
    @open="onPickerOpen"
    @close="onPickerClose"
  >
    <button
      type="button"
      data-eds-trigger-metrics
      :class="[styles.trigger, props.triggerClass]"
      :aria-expanded="pickerOpen"
      :aria-label="ui('Currency Management')"
      @pointerdown.capture="onTriggerPointerDown"
    >
      <slot />
    </button>

    <template #content>
      <RiskControlAutoRuleOutflowCurrencyAddPickerMenu
        ref="menuRef"
        :committed-value-keys="props.committedValueKeys"
        catalog-mode="wallet-assets"
        :menu-width="AUTO_RULE_FILTER_PICKER_MENU_WIDTH"
        menu-width-mode="fixed"
        parent-message-mode="networkTotal"
        :close-panel="closePickerPanel"
        @confirm="onMenuConfirm"
      />
    </template>
  </EgTooltip>
</template>