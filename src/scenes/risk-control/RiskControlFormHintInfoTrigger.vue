<script setup lang="ts">
import { computed } from 'vue';
import {
  EgFieldOvfTooltip,
  EgIcon,
  EgIconButton,
  EgTooltip,
  TEXT_OVERFLOW_TOOLTIP_TOKEN_SCOPE,
} from '@eds/desktop-components';
import fieldOvfPanelStyles from '@eds/desktop-components/molecules/tooltip/TextOverflowTooltip.module.css';
import { useAppI18n } from '@/composables/useAppI18n';
import type { AmlServiceProviderKind } from './resolveAmlServiceProviderKind';
import styles from './RiskControlAmlRecordDetailRiskScoreInfoTrigger.module.css';

const props = withDefaults(
  defineProps<{
    buttonLabelKey: string;
    hintKeys?: readonly string[];
    bulletHints?: boolean;
    /** 服务商风险评价说明（Elliptic 评分 / Chainalysis 等级）。 */
    richRiskScoreHint?: boolean;
    riskScoreHintProvider?: AmlServiceProviderKind;
    boundarySelector?: string;
  }>(),
  {
    hintKeys: () => [],
    bulletHints: false,
    richRiskScoreHint: false,
    riskScoreHintProvider: 'elliptic',
    boundarySelector: '.app-preview',
  },
);

const { ui } = useAppI18n();

const fieldOvfTokenScopeClass = computed(
  () => `${TEXT_OVERFLOW_TOOLTIP_TOKEN_SCOPE} ${fieldOvfPanelStyles.panel}`,
);

const richRiskScoreHintTextKey = computed(() =>
  props.riskScoreHintProvider === 'chainalysis'
    ? 'Risk score provider hint chainalysis'
    : 'Risk score provider hint elliptic',
);

const resolvedTooltipText = computed(() => {
  if (props.richRiskScoreHint) return '';
  if (props.bulletHints && props.hintKeys.length > 1) {
    return props.hintKeys.map((key) => `· ${ui(key)}`).join('\n');
  }
  if (props.hintKeys.length === 1) {
    return ui(props.hintKeys[0]);
  }
  return '';
});
</script>

<template>
  <EgTooltip
    v-if="richRiskScoreHint"
    :class="styles.tooltip"
    trigger="hover"
    placement="bottom"
    align="start"
    panel-kind="flotation"
    width-mode="adaptive"
    :max-width="328"
    height-mode="adaptive"
    :boundary-selector="boundarySelector"
    close-on-scroll
    :scrollable="false"
    :open-delay="120"
    :close-delay="80"
    :token-scope-class="fieldOvfTokenScopeClass"
  >
    <EgIconButton
      shape="square"
      size="xs"
      :class="styles.infoButton"
      :label="ui(buttonLabelKey)"
      @click.stop
    >
      <EgIcon :class="styles.iconOutline" name="eds-information" fit />
      <EgIcon :class="styles.iconFill" name="eds-information-fill" fit />
    </EgIconButton>

    <template #content>
      <div :class="styles.hintContent">
        <p :class="styles.hintLine">{{ ui(richRiskScoreHintTextKey) }}</p>
      </div>
    </template>
  </EgTooltip>

  <EgFieldOvfTooltip
    v-else
    :class="styles.tooltip"
    :tooltip-text="resolvedTooltipText"
    semantic-truncated
    trigger="hover"
    target-tone="inherit"
    :boundary-selector="boundarySelector"
    :max-width="328"
    :host-class="styles.fieldOvfHintHost"
  >
    <EgIconButton
      shape="square"
      size="xs"
      :class="styles.infoButton"
      :label="ui(buttonLabelKey)"
      @click.stop
    >
      <EgIcon :class="styles.iconOutline" name="eds-information" fit />
      <EgIcon :class="styles.iconFill" name="eds-information-fill" fit />
    </EgIconButton>
  </EgFieldOvfTooltip>
</template>
