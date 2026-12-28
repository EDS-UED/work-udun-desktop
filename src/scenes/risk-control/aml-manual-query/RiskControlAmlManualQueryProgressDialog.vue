<script setup lang="ts">
import { toRef } from 'vue';
import { EgDialog, EgDialogPopup, EgMnemonicVerify } from '@eds/desktop-components';
import { useAppI18n } from '@/composables/useAppI18n';
import { usePopupShellLifecycle } from '@/scenes/tasks/shared/usePopupShellLifecycle';
import styles from './RiskControlAmlManualQueryProgressDialog.module.css';

const props = defineProps<{
  open: boolean;
}>();

const emit = defineEmits<{
  'update:open': [value: boolean];
  closed: [];
}>();

const { ui } = useAppI18n();

const { popupMounted, popupOpen, onPopupClosed } = usePopupShellLifecycle({
  open: toRef(props, 'open'),
  onClosed: () => {
    emit('update:open', false);
    emit('closed');
  },
});
</script>

<template>
  <EgDialogPopup
    v-if="popupMounted"
    :class="styles.progressPopup"
    v-model:open="popupOpen"
    dialog-type="symbol"
    alert-vertical-align="offset-top"
    @close="onPopupClosed"
  >
    <EgDialog
      :class="styles.dialogHost"
      type="symbol"
      :title="ui('AML Querying')"
      :show-secondary-text="false"
    >
      <template #symbol>
        <EgMnemonicVerify :active="popupOpen" :class="styles.mnemonicVerify" />
      </template>
      <template #actions />
    </EgDialog>
  </EgDialogPopup>
</template>