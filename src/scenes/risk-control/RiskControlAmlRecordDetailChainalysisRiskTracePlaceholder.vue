<script setup lang="ts">
import { computed } from 'vue';
import { EgIcon, EgListFieldOverflowText } from '@eds/desktop-components';
import { resolveAmlRiskRatingVisual } from './list-field/resolveAmlRiskRatingVisual';
import detailChromeStyles from '@/scenes/tasks/shared/detailPopupChrome.module.css';
import batchStyles from '@/scenes/tasks/signing/batch/batchSigning.shared.module.css';
import { amlChainalysisCounterpartyRiskTraceQaKindRef } from './riskControlAmlChainalysisRiskTraceQaSession';
import { AML_EMBEDDED_DATA_LIST_EMPTY_BODY_HEIGHT } from './riskControlAmlEmbeddedDataListLayout';
import emptyListStyles from './RiskControlAmlRecordDetailDataListEmpty.module.css';
import type { AmlRiskTraceTableRow } from './riskControlAmlRiskTraceTableRows';
import styles from './RiskControlAmlRecordDetailChainalysisRiskTracePlaceholder.module.css';

const props = defineProps<{
  rows: readonly AmlRiskTraceTableRow[];
}>();

const listHeightPx = AML_EMBEDDED_DATA_LIST_EMPTY_BODY_HEIGHT;
const amlSafeRiskIcon = resolveAmlRiskRatingVisual('aml-safe');

const displayRows = computed(() => {
  const kind =
    amlChainalysisCounterpartyRiskTraceQaKindRef.value ?? 'provider-unavailable';
  if (kind === 'no-transaction-risk') {
    return props.rows.filter((row) => row.exposureTypeIconTone === 'success');
  }
  return props.rows.filter((row) => row.exposureTypeIconTone === 'disable');
});

</script>

<template>
  <section :class="[detailChromeStyles.sectionContent, styles.section]">
    <div
      :class="[
        batchStyles.batchDetailDataList,
        batchStyles.batchDetailDataListSized,
        emptyListStyles.listWrap,
        styles.listShell,
      ]"
      :style="{ height: `${listHeightPx}px` }"
      data-aml-chainalysis-risk-trace-placeholder
    >
      <div :class="styles.body">
        <div
          v-for="row in displayRows"
          :key="row.id"
          :class="styles.messageColumn"
        >
          <EgIcon
            v-if="row.exposureTypeIconTone === 'success'"
            :name="amlSafeRiskIcon.iconName"
            size="lg"
            fit
            fill-tone="primary"
            :class="styles.riskIconSuccess"
          />
          <EgIcon
            v-else-if="row.exposureTypeIconTone === 'disable'"
            name="eds-warning-fill"
            size="lg"
            fit
            fill-tone="primary"
            :class="styles.riskIconDisable"
          />
          <EgListFieldOverflowText
            :text="row.exposureTypeLabel"
            variant="primary"
            :class="styles.messageText"
          />
        </div>
      </div>
    </div>
  </section>
</template>