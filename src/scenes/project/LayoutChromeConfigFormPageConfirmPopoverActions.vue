<script setup lang="ts">
import {
  EgButton,
  EgConfirmPopover,
  POPOVER_PRESET_WIDTH_BASE,
  type ButtonVariant,
} from '@eds/desktop-components';
import { useAppI18n } from '@/composables/useAppI18n';
import triggerStyles from '@/scenes/risk-control/riskControlAmlActionPopoverTrigger.module.css';

type ComboTone = 'brand';

defineProps<{
  tone: ComboTone;
  variant?: ButtonVariant;
  confirmDisabled: boolean;
  confirmLabel: string;
  cancelLabel: string;
  popoverTitle: string;
  popoverMessage: string;
}>();

const emit = defineEmits<{
  confirm: [];
  cancel: [];
}>();

const { ui } = useAppI18n();
</script>

<template>
  <EgConfirmPopover
    :title="popoverTitle"
    :message="popoverMessage"
    :confirm-label="ui('Confirm')"
    confirm-tone="brand"
    :close-label="ui('Close')"
    placement="top"
    :width="POPOVER_PRESET_WIDTH_BASE"
    @confirm="emit('confirm')"
  >
    <template #trigger="{ onClick, active }">
      <span
        :class="[
          triggerStyles.triggerHost,
          active && triggerStyles.triggerDecorSolidPressed,
        ]"
      >
        <EgButton
          :tone="tone"
          :variant="variant ?? 'solid'"
          size="md"
          :disabled="confirmDisabled"
          :aria-expanded="active"
          @click="onClick"
        >
          {{ confirmLabel }}
        </EgButton>
      </span>
    </template>
  </EgConfirmPopover>
  <EgButton tone="brand" variant="text" size="md" @click="emit('cancel')">
    {{ cancelLabel }}
  </EgButton>
</template>