<script setup lang="ts">
import { computed, toRef } from 'vue';
import {
  EgButton,
  EgDialog,
  EgDialogPopup,
  EgDivider,
} from '@eds/desktop-components';
import comboActionStyles from '@eds/desktop-components/molecules/combo/ComboAction.module.css';
import { useAppI18n } from '@/composables/useAppI18n';
import { usePopupShellLifecycle } from '@/scenes/tasks/shared/usePopupShellLifecycle';
import type { AmlManualQueryOutcome } from './riskControlAmlManualQueryOutcome';

const props = defineProps<{
  open: boolean;
  outcome: Exclude<AmlManualQueryOutcome, { kind: 'result' } | { kind: 'query-failed' }>;
}>();

const emit = defineEmits<{
  'update:open': [value: boolean];
  closed: [];
  confirm: [];
  cancel: [];
}>();

const { ui } = useAppI18n();

const message = computed(() => {
  switch (props.outcome.kind) {
    case 'timeout':
      return ui('AML manual query timeout message');
    case 'subscription-required':
      return ui('AML manual query subscription required message').replace(
        '{fee}',
        '$2',
      );
    case 'subscription-expired':
      return ui('AML manual query subscription expired message').replace(
        '{fee}',
        '$2',
      );
    case 'insufficient-balance':
      return ui('AML manual query insufficient balance message');
    case 'awaiting-background':
      return '';
    default:
      return '';
  }
});

const title = computed(() => {
  switch (props.outcome.kind) {
    case 'subscription-required':
      return ui('AML manual query subscription required title');
    case 'subscription-expired':
      return ui('AML manual query subscription expired title');
    default:
      return ui('Warm reminder');
  }
});

const confirmLabelKey = computed(() => {
  switch (props.outcome.kind) {
    case 'timeout':
      return 'Confirm';
    case 'subscription-required':
      return 'Upgrade';
    case 'subscription-expired':
      return 'Renewal';
    case 'insufficient-balance':
      return 'Recharge';
    default:
      return 'Confirm';
  }
});

const showCancel = computed(() => props.outcome.kind !== 'timeout');

const { popupMounted, popupOpen, onPopupClosed } = usePopupShellLifecycle({
  open: toRef(props, 'open'),
  onClosed: () => {
    emit('update:open', false);
    emit('closed');
  },
});

function onConfirm() {
  emit('confirm');
  popupOpen.value = false;
}

function onCancel() {
  emit('cancel');
  popupOpen.value = false;
}
</script>

<template>
  <EgDialogPopup
    v-if="popupMounted"
    v-model:open="popupOpen"
    dialog-type="standard"
    alert-vertical-align="offset-top"
    @close="onPopupClosed"
  >
    <EgDialog
      type="standard"
      :title="title"
      :secondary-text="message"
      :show-secondary-text="true"
    >
      <template #actions>
        <div :class="comboActionStyles.flotationRoot">
          <EgDivider
            :class="[
              comboActionStyles.divider,
              comboActionStyles.dividerAnimated,
              comboActionStyles.dividerAnimatedHidden,
            ]"
            type="module"
            direction="horizontal"
            hide
          />
          <div
            :class="[
              comboActionStyles.flotationBar,
              comboActionStyles.flotationBarEnd,
              comboActionStyles.flotationBarInset5,
            ]"
          >
            <div :class="comboActionStyles.flotationActions">
              <EgButton
                v-if="showCancel"
                tone="brand"
                variant="text"
                size="md"
                @click="onCancel"
              >
                {{ ui('Cancel') }}
              </EgButton>
              <EgButton
                tone="brand"
                variant="solid"
                size="md"
                @click="onConfirm"
              >
                {{ ui(confirmLabelKey) }}
              </EgButton>
            </div>
          </div>
        </div>
      </template>
    </EgDialog>
  </EgDialogPopup>
</template>