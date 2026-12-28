<script setup lang="ts">
import { computed } from 'vue';
import {
  EgIcon,
  EgListFieldHashLikeLine,
  EgListFieldOverflowText,
} from '@eds/desktop-components';
import { useAppI18n } from '@/composables/useAppI18n';
import type { PaymentEngineRecordRow } from '@/scenes/payment-engine/paymentEngineRecordConfigs';
import { AML_EXCEPTION_HANDLED_RISK_LABEL_KEY } from '../riskControlAmlQueryRecordStore';
import {
  formatAmlProviderRiskRatingValue,
  resolveAmlProviderRatingDisplayTone,
} from '../resolveAmlProviderRiskRatingDisplay';
import { resolveAmlServiceProviderKind } from '../resolveAmlServiceProviderKind';
import { resolveAmlRiskRatingVisual } from './resolveAmlRiskRatingVisual';
import styles from './RiskControlListFieldAmlRiskScore.module.css';

const props = defineProps<{
  row: PaymentEngineRecordRow;
  alignEnd?: boolean;
}>();

const { ui } = useAppI18n();

const isQueryFailed = computed(() => Boolean(props.row.amlQueryFailed));
const isUnresolvedException = computed(
  () => Boolean(props.row.amlQueryException) && !props.row.amlExceptionHandlingResolved,
);

const failedDisplayText = computed(() => ui('NA'));

const riskLabelKey = computed(() => props.row.amlRiskLabelKey ?? 'Safe');
const isExceptionHandledRating = computed(
  () => riskLabelKey.value === AML_EXCEPTION_HANDLED_RISK_LABEL_KEY,
);
const riskLabel = computed(() => ui(riskLabelKey.value));
const riskVisual = computed(() => {
  if (isUnresolvedException.value) return resolveAmlRiskRatingVisual('aml-suspicious');
  return resolveAmlRiskRatingVisual(props.row.amlRiskCustomStyle);
});
const riskScore = computed(() =>
  formatAmlProviderRiskRatingValue({
    serviceProvider: props.row.amlServiceProvider?.trim() || 'Elliptic',
    rawScore: props.row.amlRiskScore ?? '0.0',
    riskLabelKey: props.row.amlRiskLabelKey ?? 'Safe',
    isQueryFailed: isQueryFailed.value,
    translate: ui,
  }),
);

const riskToneClass = computed(() => {
  if (riskVisual.value.tone === 'danger') return styles.riskToneDanger;
  if (riskVisual.value.tone === 'warning') return styles.riskToneWarning;
  return styles.riskToneSuccess;
});

const providerRatingToneClass = computed(() => {
  if (isQueryFailed.value || isExceptionHandledRating.value) return undefined;
  if (resolveAmlServiceProviderKind(props.row.amlServiceProvider ?? '') !== 'chainalysis') {
    return undefined;
  }
  const tone = resolveAmlProviderRatingDisplayTone({
    serviceProvider: props.row.amlServiceProvider?.trim() || 'Elliptic',
    rawScore: props.row.amlRiskScore ?? '0.0',
    displayValue: riskScore.value,
    isQueryFailed: isQueryFailed.value,
    riskScoreCustomStyle: props.row.amlRiskScoreCustomStyle ?? props.row.amlRiskCustomStyle,
  });
  if (tone === 'na') return styles.providerRatingToneNa;
  if (tone === 'danger') return styles.providerRatingToneDanger;
  if (tone === 'warning') return styles.providerRatingToneWarning;
  return styles.providerRatingToneSuccess;
});
</script>

<template>
  <div
    class="desktopTokens list-field-general-structure"
    :class="[styles.host, alignEnd && styles.hostAlignEnd]"
  >
    <span
      v-if="isQueryFailed"
      class="hash-like-combo"
      :class="styles.hashLikeCombo"
    >
      <EgListFieldHashLikeLine
        :text="failedDisplayText"
        variant="primary"
        tooltip-trigger="hover"
        :copy-on-row-hover="false"
      />
    </span>
    <span v-else class="hash-like-combo" :class="styles.hashLikeCombo">
      <div :class="[styles.titleRow, riskToneClass]">
        <span :class="styles.riskIcon">
          <EgIcon :name="riskVisual.iconName" size="sm" fit fill-tone="primary" />
        </span>
        <EgListFieldOverflowText
          :text="riskLabel"
          variant="primary"
          :class="styles.riskLabel"
        />
      </div>
      <EgListFieldHashLikeLine
        v-if="!isExceptionHandledRating"
        :class="[styles.scoreLine, providerRatingToneClass]"
        :text="riskScore"
        variant="secondary"
        tooltip-trigger="hover"
        :copy-on-row-hover="false"
      />
    </span>
  </div>
</template>
