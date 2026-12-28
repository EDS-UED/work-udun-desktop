<script setup lang="ts">
import { ref, toRef, watch } from 'vue';
import {
  EgBusinessDialog,
  EgButton,
  EgComboInput,
  EgDivider,
  EgInput,
  EgPopup,
} from '@eds/desktop-components';
import comboActionStyles from '@eds/desktop-components/molecules/combo/ComboAction.module.css';
import { useAppI18n } from '@/composables/useAppI18n';
import { usePopupShellLifecycle } from '@/scenes/tasks/shared/usePopupShellLifecycle';
import styles from './CallbackPushOrderDialog.module.css';

const props = defineProps<{
  open: boolean;
  callbackUrl: string;
}>();

const emit = defineEmits<{
  'update:open': [value: boolean];
  confirm: [callbackUrl: string];
  cancel: [];
}>();

const { ui } = useAppI18n();

const callbackUrlDraft = ref('');

watch(
  () => [props.open, props.callbackUrl] as const,
  ([open, url]) => {
    if (open) {
      callbackUrlDraft.value = url;
    }
  },
  { immediate: true },
);

const { popupMounted, popupOpen, onPopupClosed } = usePopupShellLifecycle({
  open: toRef(props, 'open'),
  onClosed: () => {
    emit('update:open', false);
  },
});

function onConfirm() {
  emit('confirm', callbackUrlDraft.value.trim());
  popupOpen.value = false;
}

function onCancel() {
  emit('cancel');
  popupOpen.value = false;
}
</script>

<template>
  <EgPopup
    v-if="popupMounted"
    v-model:open="popupOpen"
    uses="dialog"
    dialog-type="compose"
    alert-vertical-align="offset-top"
    @close="onPopupClosed"
  >
    <EgBusinessDialog
      :class="styles.dialogHost"
      toolbar-divider-pinned
      :title="ui('Push Order')"
      :show-secondary-text="true"
      :secondary-text="ui('Callback push order confirm message')"
    >
      <EgComboInput :label="ui('Callback URL')">
        <EgInput
          v-model="callbackUrlDraft"
          width-mode="full"
          :placeholder="ui('Please Enter')"
        />
      </EgComboInput>
      <template #actions>
        <div :class="comboActionStyles.flotationRoot">
          <EgDivider
            :class="[
              comboActionStyles.divider,
              comboActionStyles.dividerAnimated,
            ]"
            type="module"
            direction="horizontal"
          />
          <div
            :class="[
              comboActionStyles.flotationBar,
              comboActionStyles.flotationBarEnd,
            ]"
          >
            <div :class="comboActionStyles.flotationActions">
              <EgButton tone="brand" variant="text" size="md" @click="onCancel">
                {{ ui('Cancel') }}
              </EgButton>
              <EgButton tone="brand" variant="solid" size="md" @click="onConfirm">
                {{ ui('Confirm') }}
              </EgButton>
            </div>
          </div>
        </div>
      </template>
    </EgBusinessDialog>
  </EgPopup>
</template>
