<script setup lang="ts">
import { computed, toRef } from 'vue';
import { EgButton, EgDialog, EgDialogPopup } from '@eds/desktop-components';
import comboActionStyles from '@eds/desktop-components/molecules/combo/ComboAction.module.css';
import { useAppI18n } from '@/composables/useAppI18n';
import { usePopupShellLifecycle } from '@/scenes/tasks/shared/usePopupShellLifecycle';
import type { AmlQueryTypeId } from '@/scenes/risk-control/riskControlAmlQueryOptions';
import type { AmlManualQueryResultTier } from './riskControlAmlManualQueryOutcome';
import RiskControlAmlManualQueryResultDialogBody from './RiskControlAmlManualQueryResultDialogBody.vue';
import styles from './RiskControlAmlManualQueryResultDialog.module.css';

const props = defineProps<{
  open: boolean;
  tier: AmlManualQueryResultTier;
  queryTarget: string;
  queryType: AmlQueryTypeId;
  queryNetwork: string;
}>();

const emit = defineEmits<{
  'update:open': [value: boolean];
  closed: [];
}>();

const { ui } = useAppI18n();

const titleKey = computed(() => {
  if (props.tier === 'safe') return 'AML manual query result safe title';
  if (props.tier === 'suspicious') return 'AML manual query result suspicious title';
  return 'AML manual query result dangerous title';
});

const { popupMounted, popupOpen, onPopupClosed } = usePopupShellLifecycle({
  open: toRef(props, 'open'),
  onClosed: () => {
    emit('update:open', false);
    emit('closed');
  },
});

function onConfirm() {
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
      :class="styles.dialogHost"
      type="standard"
      :title="ui(titleKey)"
      :show-secondary-text="false"
      :confirm-label="ui('Got it')"
      :cancel-label="ui('Cancel')"
      @confirm="onConfirm"
      @cancel="onConfirm"
    >
      <template #body>
        <RiskControlAmlManualQueryResultDialogBody
          :tier="tier"
          :query-target="queryTarget"
          :query-type="queryType"
          :query-network="queryNetwork"
        />
      </template>
      <template #actions>
        <div :class="comboActionStyles.flotationRoot">
          <div
            :class="[
              comboActionStyles.flotationBar,
              comboActionStyles.flotationBarEnd,
              comboActionStyles.flotationBarInset5,
            ]"
          >
            <div :class="comboActionStyles.flotationActions">
              <EgButton tone="brand" variant="solid" size="md" @click="onConfirm">
                {{ ui('Got it') }}
              </EgButton>
            </div>
          </div>
        </div>
      </template>
    </EgDialog>
  </EgDialogPopup>
</template>