<script setup lang="ts">
import { ref, toRef, watch } from 'vue';
import {
  EgButton,
  EgDialog,
  EgDialogPopup,
  EgDivider,
} from '@eds/desktop-components';
import comboActionStyles from '@eds/desktop-components/molecules/combo/ComboAction.module.css';
import RiskControlAmlRecordDetailManualReviewForm from './RiskControlAmlRecordDetailManualReviewForm.vue';
import { useAppI18n } from '@/composables/useAppI18n';
import { usePopupShellLifecycle } from '@/scenes/tasks/shared/usePopupShellLifecycle';

const props = defineProps<{
  open: boolean;
}>();

const emit = defineEmits<{
  'update:open': [value: boolean];
  submit: [level: 'danger' | 'safe'];
}>();

const { ui } = useAppI18n();

const formSessionKey = ref(0);
const formRef = ref<{
  submit: () => void;
} | null>(null);
const canSubmit = ref(false);

const { popupMounted, popupOpen, onPopupClosed } = usePopupShellLifecycle({
  open: toRef(props, 'open'),
  onClosed: () => {
    emit('update:open', false);
  },
});

watch(
  () => props.open,
  (open) => {
    if (!open) return;
    canSubmit.value = false;
    formSessionKey.value += 1;
  },
);

function onFormSubmit(level: 'danger' | 'safe') {
  emit('submit', level);
  popupOpen.value = false;
}

function onCancel() {
  popupOpen.value = false;
}

function onConfirm() {
  formRef.value?.submit();
}
</script>

<template>
  <EgDialogPopup
    v-if="popupMounted"
    v-model:open="popupOpen"
    dialog-type="standard"
    @close="onPopupClosed"
  >
    <EgDialog
      type="standard"
      :title="ui('AML manual review dialog title')"
      :show-secondary-text="false"
    >
      <RiskControlAmlRecordDetailManualReviewForm
        v-if="formSessionKey > 0"
        :key="formSessionKey"
        ref="formRef"
        hide-submit
        @submit="onFormSubmit"
        @can-submit-change="canSubmit = $event"
      />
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
              <EgButton tone="brand" variant="text" size="md" @click="onCancel">
                {{ ui('Cancel') }}
              </EgButton>
              <EgButton
                tone="brand"
                variant="solid"
                size="md"
                :disabled="!canSubmit"
                @click="onConfirm"
              >
                {{ ui('Confirm') }}
              </EgButton>
            </div>
          </div>
        </div>
      </template>
    </EgDialog>
  </EgDialogPopup>
</template>
