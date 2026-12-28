<script setup lang="ts">
import LayoutChromeConfigFormPageChrome from '@/scenes/project/LayoutChromeConfigFormPageChrome.vue';
import { useAppI18n } from '@/composables/useAppI18n';
import RiskControlAmlManualQuerySubmitConfirmPopoverActions from './RiskControlAmlManualQuerySubmitConfirmPopoverActions.vue';

defineProps<{
  title: string;
  confirmLabel: string;
  canSubmit: boolean;
  contentRevision?: string;
  submitConfirmPreviewPulse?: number;
}>();

const emit = defineEmits<{
  back: [];
  cancel: [];
  confirm: [];
}>();

const { ui } = useAppI18n();
</script>

<template>
  <LayoutChromeConfigFormPageChrome
    :title="title"
    :confirm-label="confirmLabel"
    :can-submit="canSubmit"
    :content-revision="contentRevision"
    :confirm-popover-title="ui('Warm reminder')"
    @back="emit('back')"
    @cancel="emit('cancel')"
    @confirm="emit('confirm')"
  >
    <template
      #confirmPopoverActions="{
        confirmLabel: slotConfirmLabel,
        cancelLabel,
        popoverTitle,
        canSubmit: slotCanSubmit,
      }"
    >
      <RiskControlAmlManualQuerySubmitConfirmPopoverActions
        tone="brand"
        :confirm-disabled="!slotCanSubmit"
        :confirm-label="slotConfirmLabel"
        :cancel-label="cancelLabel"
        :popover-title="popoverTitle"
        :submit-confirm-preview-pulse="submitConfirmPreviewPulse"
        @confirm="emit('confirm')"
        @cancel="emit('cancel')"
      />
    </template>
    <slot />
  </LayoutChromeConfigFormPageChrome>
</template>