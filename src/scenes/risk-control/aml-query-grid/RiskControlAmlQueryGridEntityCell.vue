<script setup lang="ts">
import { computed } from 'vue';
import { EgListFieldOverflowText } from '@eds/desktop-components';
import type { PaymentEngineRecordRow } from '@/scenes/payment-engine/paymentEngineRecordConfigs';
import { resolveRiskControlAmlQueryRecordDetail } from '@/scenes/risk-control/riskControlAmlQueryRecordDetailData';
import RiskControlAmlRecordDetailEntityTags from '@/scenes/risk-control/RiskControlAmlRecordDetailEntityTags.vue';
import styles from './RiskControlAmlQueryGridEntityCell.module.css';

const props = defineProps<{
  row: PaymentEngineRecordRow;
}>();

const detail = computed(() => resolveRiskControlAmlQueryRecordDetail(props.row));
</script>

<template>
  <span :class="styles.host">
    <span :class="styles.entityRow">
      <EgListFieldOverflowText
        :text="detail.belongingEntity"
        boundary-selector=".eds-data-grid"
      />
    </span>
    <RiskControlAmlRecordDetailEntityTags
      v-if="detail.entityTags.length > 0"
      :class="styles.tagsRow"
      :tags="detail.entityTags"
      size="sm"
    />
  </span>
</template>