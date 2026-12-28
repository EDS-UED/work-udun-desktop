<script setup lang="ts">
import { computed } from 'vue';
import RiskControlFormHintInfoTrigger from './RiskControlFormHintInfoTrigger.vue';
import { resolveAmlServiceProviderKind } from './resolveAmlServiceProviderKind';

const props = withDefaults(
  defineProps<{
    serviceProvider?: string;
  }>(),
  {
    serviceProvider: '',
  },
);

const riskScoreHintProvider = computed(() =>
  resolveAmlServiceProviderKind(props.serviceProvider),
);
</script>

<template>
  <RiskControlFormHintInfoTrigger
    button-label-key="Risk score information"
    rich-risk-score-hint
    :risk-score-hint-provider="riskScoreHintProvider"
    boundary-selector=".eds-popup"
  />
</template>