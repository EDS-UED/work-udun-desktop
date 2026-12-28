<script setup lang="ts">
import { computed } from 'vue';
import { EgListFieldOverflowText, EgTooltipOverflow } from '@eds/desktop-components';
import listFieldStyles from '@eds/desktop-components/molecules/list-field/ListFieldOverflowText.module.css';
import { useAppI18n } from '@/composables/useAppI18n';

const props = withDefaults(
  defineProps<{
    tooltipText: string;
    displayText?: string;
    variant?: 'primary' | 'secondary';
    tooltipTrigger?: 'hover' | 'focus';
    showCopy?: boolean;
    copyValue?: string;
    boundarySelector?: string;
  }>(),
  {
    displayText: undefined,
    variant: 'primary',
    tooltipTrigger: 'hover',
    showCopy: false,
    copyValue: undefined,
    boundarySelector: '.eds-data-list',
  },
);

const { ui } = useAppI18n();

const resolvedCopyValue = computed(() => props.copyValue?.trim() ?? '');
const usesCopyMenu = computed(
  () => props.showCopy && resolvedCopyValue.value.length > 0,
);

const resolvedDisplay = computed(() => props.displayText?.trim() || props.tooltipText);

const targetTone = computed(() =>
  props.variant === 'secondary' ? 'secondary' : 'primary',
);

const textTypographyClass = computed((): string[] => [
  props.variant === 'primary'
    ? listFieldStyles.textPrimary
    : listFieldStyles.textSecondary,
]);

const copyLabel = computed(
  () => `${ui('Copy')} ${resolvedCopyValue.value}`.trim(),
);
</script>

<template>
  <EgTooltipOverflow
    v-if="usesCopyMenu"
    :tooltip-text="tooltipText"
    menu-copy-inline
    show-tooltip-copy
    :copy-value="resolvedCopyValue"
    :copy-label="copyLabel"
    semantic-truncated
    :trigger="tooltipTrigger"
    :target-tone="targetTone"
    :typography-class="textTypographyClass"
    :measure-class="listFieldStyles.text"
    :boundary-selector="boundarySelector"
    host-flex
  >
    {{ resolvedDisplay }}
  </EgTooltipOverflow>
  <EgListFieldOverflowText
    v-else
    :text="tooltipText"
    :display-text="displayText"
    :variant="variant"
    :tooltip-trigger="tooltipTrigger"
    :boundary-selector="boundarySelector"
  />
</template>