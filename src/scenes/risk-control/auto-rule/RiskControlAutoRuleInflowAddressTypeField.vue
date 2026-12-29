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
  type InflowAddressTypeOptionId,
  inflowAddressTypeTriggerLabel,
  isInflowAddressTypeOptionId,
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

const allOptionIds: InflowAddressTypeOptionId[] = INFLOW_ADDRESS_TYPE_OPTIONS.map(
  (option) => option.id,
);

const selectAllChecked = computed(
  () =>
    allOptionIds.length > 0
    && allOptionIds.every((id) => props.modelValue.includes(id)),
);

const selectAllIndeterminate = computed(() => {
  const selectedCount = props.modelValue.filter(isInflowAddressTypeOptionId).length;
  return selectedCount > 0 && selectedCount < allOptionIds.length;
});

function onSelectAllToggle() {
  emit('update:modelValue', selectAllChecked.value ? [] : [...allOptionIds]);
}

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
          key="inflow-address-type-all"
          box-type="text"
          :label="ui('All')"
          :show-checkbox="true"
          :checked="selectAllChecked"
          :checkbox-indeterminate="selectAllIndeterminate"
          @click="onSelectAllToggle"
          @update:checked="onSelectAllToggle"
        />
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