<script setup lang="ts">
import { toRef } from 'vue';
import {
  EgBusinessDialog,
  EgButton,
  EgDivider,
  EgPopup,
} from '@eds/desktop-components';
import comboActionStyles from '@eds/desktop-components/molecules/combo/ComboAction.module.css';
import { useAppI18n } from '@/composables/useAppI18n';
import { usePopupShellLifecycle } from '@/scenes/tasks/shared/usePopupShellLifecycle';
import type { TeamApiConfigRecord } from './teamApiMockData';
import TeamApiKeyRevealBody from './TeamApiKeyRevealBody.vue';
import styles from '@/scenes/manage/webhook/WebhookKeyRevealDialog.module.css';

const props = defineProps<{
  open: boolean;
  record: TeamApiConfigRecord | null;
}>();

const emit = defineEmits<{
  'update:open': [value: boolean];
}>();

const { ui } = useAppI18n();

const { popupMounted, popupOpen, onPopupClosed } = usePopupShellLifecycle({
  open: toRef(props, 'open'),
  onClosed: () => {
    emit('update:open', false);
  },
});

function onConfirm() {
  popupOpen.value = false;
}

function onCancel() {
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
      :title="ui('View API Key')"
      :show-secondary-text="false"
    >
      <template #default>
        <TeamApiKeyRevealBody :record="record" :active="open" />
      </template>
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
