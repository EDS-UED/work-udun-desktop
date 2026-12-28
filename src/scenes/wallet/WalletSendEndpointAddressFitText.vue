<script setup lang="ts">
import { computed, ref, toRef, watch } from 'vue';
import { EgFieldOvfTooltip } from '@eds/desktop-components';
import { useWalletSendEndpointAddressMiddleFit } from './useWalletSendEndpointAddressMiddleFit';
import styles from './WalletSendEndpointAddressFitText.module.css';

const props = withDefaults(
  defineProps<{
    address: string;
    enableHoverTooltip?: boolean;
    tooltipDisabled?: boolean;
    boundarySelector?: string;
    tooltipPanelScopeClass?: string;
    tooltipPlacement?: 'top' | 'bottom';
  }>(),
  {
    tooltipPlacement: 'bottom',
    enableHoverTooltip: false,
    tooltipDisabled: false,
    boundarySelector: '.app-preview',
    tooltipPanelScopeClass: '',
  },
);

const hostRef = ref<HTMLElement | null>(null);
const fullAddress = toRef(props, 'address');
const { displayText, needsTooltip, scheduleUpdate } = useWalletSendEndpointAddressMiddleFit(
  fullAddress,
  hostRef,
);

const showHoverChrome = computed(
  () =>
    props.enableHoverTooltip
    && needsTooltip.value
    && !props.tooltipDisabled,
);

watch(
  () => [props.address, props.tooltipDisabled],
  () => {
    scheduleUpdate();
  },
);

defineExpose({ scheduleUpdate });
</script>

<template>
  <span ref="hostRef" :class="styles.host">
    <EgFieldOvfTooltip
      v-if="enableHoverTooltip"
      :tooltip-text="address"
      trigger="hover"
      :placement="tooltipPlacement"
      :disabled="tooltipDisabled"
      :semantic-truncated="showHoverChrome"
      target-tone="primary"
      :measure-class="styles.measure"
      :boundary-selector="boundarySelector"
      :panel-scope-class="tooltipPanelScopeClass"
      host-flex
    >
      <span
        :class="[
          styles.text,
          showHoverChrome && [
            'eds-hover-tooltip-trigger__target',
            'eds-hover-tooltip-trigger__target--primary',
            'motion-ease',
            'is-paint',
          ],
        ]"
      >
        {{ displayText }}
      </span>
    </EgFieldOvfTooltip>
    <span v-else :class="styles.text">{{ displayText }}</span>
  </span>
</template>