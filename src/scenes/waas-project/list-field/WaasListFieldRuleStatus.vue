<script setup lang="ts">
import { computed } from 'vue';
import { EgSwitch } from '@eds/desktop-components';
import { waasRuleEnabledOverrides } from './waasRuleEnabledOverrides';
import styles from './WaasListFieldRuleStatus.module.css';

const props = defineProps<{
  enabled: boolean;
  /** 覆盖持久化 key：`${menuItem}:${rowId}`。 */
  ruleKey: string;
}>();

const localEnabled = computed({
  get: () => waasRuleEnabledOverrides.value[props.ruleKey] ?? props.enabled,
  set: (next: boolean) => {
    const { [props.ruleKey]: _previous, ...rest } = waasRuleEnabledOverrides.value;
    waasRuleEnabledOverrides.value = next === props.enabled ? rest : { ...rest, [props.ruleKey]: next };
  },
});
</script>

<template>
  <div :class="styles.host" @click.stop>
    <EgSwitch v-model="localEnabled" :class="styles.switch" size="md" />
  </div>
</template>
