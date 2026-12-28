<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import type { RiskControlAmlRiskTraceSection } from '@/scenes/payment-engine/paymentEngineRecordConfigs';
import SigningBatchDataListPaginerBar from '@/scenes/tasks/signing/batch/SigningBatchDataListPaginerBar.vue';
import detailChromeStyles from '@/scenes/tasks/shared/detailPopupChrome.module.css';
import { buildAmlRiskTraceTableRows, type AmlRiskTraceTableRow } from './riskControlAmlRiskTraceTableRows';
import { useAppI18n } from '@/composables/useAppI18n';
import { resolveAmlServiceProviderKind } from './resolveAmlServiceProviderKind';
import RiskControlAmlRecordDetailChainalysisRiskTracePlaceholder from './RiskControlAmlRecordDetailChainalysisRiskTracePlaceholder.vue';
import RiskControlAmlRecordDetailRiskTraceDataList from './RiskControlAmlRecordDetailRiskTraceDataList.vue';
import styles from './RiskControlAmlRecordDetailRiskTracePanel.module.css';
import queryResultStyles from './RiskControlAmlRecordDetailQueryResultPanel.module.css';

const props = withDefaults(
  defineProps<{
    sourceTrace: RiskControlAmlRiskTraceSection;
    destinationTrace: RiskControlAmlRiskTraceSection;
    serviceProvider?: string;
    /** 嵌在风险画像 QueryResultPanel 内时为 true。 */
    embedded?: boolean;
  }>(),
  { embedded: false },
);

const { ui } = useAppI18n();

const traceRows = computed(() =>
  buildAmlRiskTraceTableRows(props.sourceTrace, props.destinationTrace, ui),
);

const isChainalysisProvider = computed(
  () => resolveAmlServiceProviderKind(props.serviceProvider ?? '') === 'chainalysis',
);

const displayRows = ref<AmlRiskTraceTableRow[]>([]);

/** 首屏与 trace 变更同步；分页由底栏 paginated-change 接管。 */
watch(
  traceRows,
  (rows) => {
    displayRows.value = [...rows];
  },
  { immediate: true },
);

function onPaginatedChange(rows: AmlRiskTraceTableRow[]) {
  displayRows.value = rows;
}
</script>

<template>
  <section
    v-if="embedded"
    :class="detailChromeStyles.sectionContent"
    data-aml-risk-trace-embedded
  >
    <div :class="detailChromeStyles.sectionTitleRow">
      <h3 :class="['typography-body-small-strong', detailChromeStyles.sectionTitle]">
        {{ ui('AML counterparty risk title') }}
      </h3>
    </div>

    <div :class="queryResultStyles.sectionBody">
      <div :class="queryResultStyles.shallowSubsectionCardCounterpartyTable">
        <div :class="styles.embeddedCardStack">
          <RiskControlAmlRecordDetailChainalysisRiskTracePlaceholder
            v-if="isChainalysisProvider"
            :rows="traceRows"
          />
          <div
            v-else
            :class="[styles.dataListTable, styles.embeddedDataListShell]"
            data-aml-risk-trace-embedded-shell
          >
            <RiskControlAmlRecordDetailRiskTraceDataList embedded :rows="traceRows" />
          </div>
        </div>
      </div>
    </div>
  </section>

  <div
    v-else
    :class="[
      detailChromeStyles.appendSection,
      detailChromeStyles.appendSectionTabFlushTop,
      isChainalysisProvider
        ? queryResultStyles.queryResultAppendEmptyFill
        : styles.dataListRegion,
    ]"
    data-aml-risk-trace-append
  >
    <RiskControlAmlRecordDetailChainalysisRiskTracePlaceholder
      v-if="isChainalysisProvider"
      :rows="traceRows"
    />
    <div
      v-else
      :class="styles.dataListTable"
      data-aml-risk-trace-list-shell
    >
      <RiskControlAmlRecordDetailRiskTraceDataList :rows="displayRows" />
    </div>
    <SigningBatchDataListPaginerBar
      v-if="!isChainalysisProvider"
      :class="styles.paginerBar"
      :items="traceRows"
      @paginated-change="onPaginatedChange"
    />
  </div>
</template>
