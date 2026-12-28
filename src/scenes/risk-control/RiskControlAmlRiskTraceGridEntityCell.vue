<script setup lang="ts">
import { EgBusinessTag, EgListFieldOverflowText } from '@eds/desktop-components';
import entityCellStyles from '@/scenes/risk-control/aml-query-grid/RiskControlAmlQueryGridEntityCell.module.css';
import type { AmlRiskTraceTableRow } from './riskControlAmlRiskTraceTableRows';

const props = defineProps<{
  row: AmlRiskTraceTableRow;
}>();
</script>

<template>
  <span :class="entityCellStyles.host">
    <span :class="entityCellStyles.entityRow">
      <EgListFieldOverflowText
        :text="props.row.entityLabel"
        boundary-selector=".eds-data-grid"
      />
    </span>
    <EgBusinessTag
      v-if="props.row.entityTagLabel"
      :class="entityCellStyles.tagsRow"
      :custom-style="props.row.entityTagCustomStyle"
      size="sm"
      truncate
    >
      {{ props.row.entityTagLabel }}
    </EgBusinessTag>
  </span>
</template>