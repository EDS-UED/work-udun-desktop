<script setup lang="ts">
import { computed } from 'vue';
import {
  EgFlotation,
  EgFlotationMenu,
  EgFlotationMenuItem,
  EgFlotationTrigger,
} from '@eds/desktop-components';
import { useAppI18n } from '@/composables/useAppI18n';
import {
  INFLOW_ADDRESS_TYPE_OPTIONS,
  inflowAddressTypeTriggerLabel,
} from './riskControlAutoRuleInflowAddressTypeOptions';
import styles from './RiskControlAutoRuleFormPage.module.css';

const props = defineProps<{
  modelValue: readonly string[];
}>();

const emit = defineEmits<{
  'update:modelValue': [value: string[]];
}>();

const { ui } = useAppI18n();

const triggerLabel = computed(() =>
  inflowAddressTypeTriggerLabel(props.modelValue, ui),
);

function setChecked(id: string, checked: boolean) {
  const next = new Set(props.modelValue);
  if (checked) next.add(id);
  else next.delete(id);
  emit('update:modelValue', [...next]);
}

function onRowClick(id: string) {
  setChecked(id, !props.modelValue.includes(id));
}
</script>

<template>
  <EgFlotation
    :class="styles.scopeFlotationHost"
    placement="bottom"
    align="start"
    width-mode="trigger"
    :show-add="false"
    :show-menu-divider="false"
    close-on-scroll
  >
    <template #trigger="{ expanded }">
      <EgFlotationTrigger
        :class="styles.scopeFlotationTrigger"
        trigger-style="subtle"
        size="md"
        width-mode="adaptive"
        :label="triggerLabel"
        :expanded="expanded"
      />
    </template>
    <template #content="{ menuWidth, menuWidthMode }">
      <EgFlotationMenu
        panel-radius="radius-md"
        :width-mode="menuWidthMode"
        :width="menuWidth"
        height-mode="adaptive"
        :show-add="false"
        :show-divider="false"
      >
        <EgFlotationMenuItem
          v-for="option in INFLOW_ADDRESS_TYPE_OPTIONS"
          :key="option.id"
          box-type="text"
          :label="ui(option.labelKey)"
          :show-checkbox="true"
          :checked="modelValue.includes(option.id)"
          @click="onRowClick(option.id)"
          @update:checked="setChecked(option.id, $event)"
        />
      </EgFlotationMenu>
    </template>
  </EgFlotation>
</template>