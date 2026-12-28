<script setup lang="ts">
import { computed } from 'vue';
import {
  EgFormSubmission,
  EgIcon,
  EgListFieldOverflowText,
  EgTag,
} from '@eds/desktop-components';
import { useAppI18n } from '@/composables/useAppI18n';
import type { AmlQueryTypeId } from '@/scenes/risk-control/riskControlAmlQueryOptions';
import { resolveAmlRiskRatingVisual } from '@/scenes/risk-control/list-field/resolveAmlRiskRatingVisual';
import type { AmlManualQueryResultTier } from './riskControlAmlManualQueryOutcome';
import styles from './RiskControlAmlManualQueryResultDialog.module.css';

const props = defineProps<{
  tier: AmlManualQueryResultTier;
  queryTarget: string;
  queryType: AmlQueryTypeId;
  queryNetwork: string;
}>();

const { ui } = useAppI18n();

const COPY_BOUNDARY = '.app-preview';

const tierStyleKey = computed(
  (): 'aml-safe' | 'aml-suspicious' | 'aml-danger' =>
    props.tier === 'safe'
      ? 'aml-safe'
      : props.tier === 'suspicious'
        ? 'aml-suspicious'
        : 'aml-danger',
);

const visual = computed(() => resolveAmlRiskRatingVisual(tierStyleKey.value));

const headlineIconToneClass = computed(() => {
  if (visual.value.tone === 'danger') return styles.resultHeadlineIconDanger;
  if (visual.value.tone === 'warning') return styles.resultHeadlineIconWarning;
  return styles.resultHeadlineIconSuccess;
});

const titleKey = computed(() => {
  if (props.tier === 'safe') return 'AML manual query result safe title';
  if (props.tier === 'suspicious') return 'AML manual query result suspicious title';
  return 'AML manual query result dangerous title';
});

const hintKey = computed(() => {
  if (props.tier === 'safe') return 'AML manual query result safe hint';
  if (props.tier === 'suspicious') return 'AML manual query result suspicious hint';
  return 'AML manual query result dangerous hint';
});

const targetLabelKey = computed(() =>
  props.queryType === 'transaction-hash' ? 'Transaction Hash' : 'Address',
);

const displayTarget = computed(() => props.queryTarget.trim());

const networkLabel = computed(() => props.queryNetwork.trim());
</script>

<template>
  <div :class="styles.resultBody">
    <div :class="styles.resultHeadline">
      <span :class="[styles.resultHeadlineIcon, headlineIconToneClass]">
        <EgIcon :name="visual.iconName" size="lg" fit fill-tone="primary" />
      </span>
      <p :class="styles.resultTitle">{{ ui(titleKey) }}</p>
    </div>
    <div :class="styles.row">
      <div :class="styles.keyStack">
        <span :class="styles.keyLabel">{{ ui(targetLabelKey) }}</span>
        <div :class="styles.keyValueLine">
          <div :class="styles.keyValueMain">
            <div :class="styles.keyValue">
              <EgListFieldOverflowText
                :text="displayTarget || '—'"
                variant="primary"
                tabular
                :boundary-selector="COPY_BOUNDARY"
              />
            </div>
            <EgTag
              v-if="networkLabel"
              family="system"
              system-type="stroke-subtle"
              size="sm"
            >
              {{ networkLabel }}
            </EgTag>
          </div>
        </div>
      </div>
    </div>
    <EgFormSubmission type="notes" :show-link="false" :text="ui(hintKey)" />
  </div>
</template>