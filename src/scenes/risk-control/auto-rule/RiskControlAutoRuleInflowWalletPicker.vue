<script setup lang="ts">
import { computed, ref } from 'vue';
import {
  EgFlotation,
  EgFlotationMenu,
  EgFlotationMenuItem,
  EgFlotationTrigger,
} from '@eds/desktop-components';
import { useAppI18n } from '@/composables/useAppI18n';
import { AUTO_RULE_INFLOW_WALLET_ITEMS } from './riskControlAutoRuleInflowWalletOptions';
import styles from './RiskControlAutoRuleInflowWalletPicker.module.css';

const MENU_MAX_HEIGHT = 310;

const props = defineProps<{
  modelValue: string;
  isOptionDisabled?: (label: string) => boolean;
}>();

const emit = defineEmits<{
  'update:modelValue': [value: string];
}>();

const { ui } = useAppI18n();
const flotationRef = ref<{ close?: () => void } | null>(null);

const triggerLabel = computed(() => {
  const trimmed = props.modelValue.trim();
  if (!trimmed) return ui('Please Select');
  const matched = AUTO_RULE_INFLOW_WALLET_ITEMS.find(
    (item) => item.label === trimmed || item.label.toLowerCase() === trimmed.toLowerCase(),
  );
  return matched ? ui(matched.label) : trimmed;
});

function isOptionDisabled(catalogLabel: string): boolean {
  return props.isOptionDisabled?.(catalogLabel) ?? false;
}

function onOptionClick(catalogLabel: string, close: () => void) {
  if (isOptionDisabled(catalogLabel)) return;
  emit('update:modelValue', catalogLabel);
  close();
  flotationRef.value?.close?.();
}
</script>

<template>
  <div :class="styles.root">
    <EgFlotation
      ref="flotationRef"
      placement="bottom"
      align="start"
      width-mode="trigger"
      :show-add="false"
      :show-menu-divider="false"
      close-on-scroll
    >
      <template #trigger="{ expanded }">
        <EgFlotationTrigger
          trigger-style="subtle"
          size="md"
          width-mode="adaptive"
          :label="triggerLabel"
          :expanded="expanded"
        />
      </template>
      <template #content="{ menuWidth, menuWidthMode, close }">
        <EgFlotationMenu
          panel-radius="radius-md"
          :width-mode="menuWidthMode"
          :width="menuWidth"
          height-mode="adaptive"
          :max-height="MENU_MAX_HEIGHT"
          :scrollable="true"
          :list-scroll="true"
          :show-add="false"
          :show-divider="false"
        >
          <EgFlotationMenuItem
            v-for="(item, index) in AUTO_RULE_INFLOW_WALLET_ITEMS"
            :key="`${item.label}-${index}`"
            box-type="text"
            :label="ui(item.label)"
            :show-tag="false"
            :disabled="isOptionDisabled(item.label)"
            :focused="modelValue === item.label"
            @click="onOptionClick(item.label, close)"
          />
        </EgFlotationMenu>
      </template>
    </EgFlotation>
  </div>
</template>