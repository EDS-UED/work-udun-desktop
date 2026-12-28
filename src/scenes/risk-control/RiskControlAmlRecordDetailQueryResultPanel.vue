<script setup lang="ts">
import { computed } from 'vue';
import { EgIcon } from '@eds/desktop-components';
import { useAppI18n } from '@/composables/useAppI18n';
import detailChromeStyles from '@/scenes/tasks/shared/detailPopupChrome.module.css';
import type { RiskControlAmlQueryRecordDetail } from './riskControlAmlQueryRecordDetailData';
import { resolveAmlServiceProviderKind } from './resolveAmlServiceProviderKind';
import RiskControlAmlRecordDetailExposureBar from './RiskControlAmlRecordDetailExposureBar.vue';
import RiskControlAmlRecordDetailRiskTracePanel from './RiskControlAmlRecordDetailRiskTracePanel.vue';
import styles from './RiskControlAmlRecordDetailQueryResultPanel.module.css';

const props = withDefaults(
  defineProps<{
    detail: RiskControlAmlQueryRecordDetail;
    /** 由 RiskProfileTabAppend 提供外层 append 壳时设为 true。 */
    embedded?: boolean;
  }>(),
  { embedded: false },
);

const { ui } = useAppI18n();

const isChainalysisProvider = computed(
  () => resolveAmlServiceProviderKind(props.detail.serviceProvider) === 'chainalysis',
);

const chainalysisCompositionExposure = computed(
  () => props.detail.compositionExposure ?? props.detail.destinationExposure,
);

function formatDirectionHighRiskPercent(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}
</script>

<template>
  <div
    :class="[
      !embedded && detailChromeStyles.appendSection,
      !embedded && styles.queryResultAppendSection,
      embedded && styles.queryResultEmbeddedStack,
    ]"
  >
    <section :class="detailChromeStyles.sectionContent">
      <div :class="detailChromeStyles.sectionTitleRow">
        <h3 :class="['typography-body-small-strong', detailChromeStyles.sectionTitle]">
          {{ ui('AML risk composition title') }}
        </h3>
      </div>

      <div :class="styles.sectionBody">
        <div :class="styles.shallowSubsectionCard">
          <div :class="styles.compositionStack">
            <template v-if="isChainalysisProvider">
              <div :class="styles.directionBlock">
                <div :class="styles.directionLabelRow">
                  <span :class="['typography-body-medium', styles.directionLabel]">
                    {{ ui('Risk Exposure') }}
                    <span :class="styles.directionLabelPercent">
                      ({{ formatDirectionHighRiskPercent(chainalysisCompositionExposure.highRiskPercent) }}%)
                    </span>
                  </span>
                </div>
                <RiskControlAmlRecordDetailExposureBar
                  :exposure="chainalysisCompositionExposure"
                />
              </div>
            </template>
            <template v-else>
              <div :class="styles.directionBlock">
                <div :class="styles.directionLabelRow">
                  <span
                    :class="[
                      styles.directionSectionIcon,
                      styles.directionSectionIconSource,
                    ]"
                  >
                    <span :class="styles.directionSectionIconGlyph">
                      <EgIcon name="eds-arrow-entry" fit />
                    </span>
                  </span>
                  <span :class="['typography-body-medium', styles.directionLabel]">
                    {{ ui('Inbound direction') }}
                    <span :class="styles.directionLabelPercent">
                      ({{ formatDirectionHighRiskPercent(detail.sourceExposure.highRiskPercent) }}%)
                    </span>
                  </span>
                </div>
                <RiskControlAmlRecordDetailExposureBar :exposure="detail.sourceExposure" />
              </div>

              <div :class="styles.directionBlock">
                <div :class="styles.directionLabelRow">
                  <span
                    :class="[
                      styles.directionSectionIcon,
                      styles.directionSectionIconDestination,
                    ]"
                  >
                    <span :class="styles.directionSectionIconGlyph">
                      <EgIcon name="eds-arrow-outflow" fit />
                    </span>
                  </span>
                  <span :class="['typography-body-medium', styles.directionLabel]">
                    {{ ui('Outbound direction') }}
                    <span :class="styles.directionLabelPercent">
                      ({{ formatDirectionHighRiskPercent(detail.destinationExposure.highRiskPercent) }}%)
                    </span>
                  </span>
                </div>
                <RiskControlAmlRecordDetailExposureBar :exposure="detail.destinationExposure" />
              </div>
            </template>

            <div v-if="detail.riskSummaryText.trim()" :class="styles.compositionSummaryBlock">
              <p :class="['typography-footnote', styles.compositionSummaryText]">
                <span :class="['typography-footnote-strong', styles.compositionSummaryLabel]">
                  {{ ui('Risk Summary') }}
                </span>
                {{ detail.riskSummaryText }}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <RiskControlAmlRecordDetailRiskTracePanel
      embedded
      :source-trace="detail.sourceTrace"
      :destination-trace="detail.destinationTrace"
      :service-provider="detail.serviceProvider"
    />
  </div>
</template>
