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
import { formatGroupedDecimalAmount } from '@/utils/formatGroupedDisplay';
import { usePopupShellLifecycle } from '../../shared/usePopupShellLifecycle';

const props = defineProps<{
  open: boolean;
  remainingUsd: number;
  overageFeeUsd: number;
}>();

const emit = defineEmits<{
  'update:open': [value: boolean];
  continue: [];
  close: [];
}>();

const { ui } = useAppI18n();

const { popupMounted, popupOpen, onPopupClosed } = usePopupShellLifecycle({
  open: toRef(props, 'open'),
  onClosed: () => {
    emit('update:open', false);
    emit('close');
  },
});

const formattedRemaining = computed(() =>
  `$${formatGroupedDecimalAmount(String(props.remainingUsd))}`,
);
const formattedOverageFee = computed(() =>
  `$${formatGroupedDecimalAmount(String(props.overageFeeUsd))}`,
);

const message = computed(() =>
  ui(
    'Team withdrawal quota remaining ${remaining}. A 0.1% over-quota service fee applies to the excess. This transaction will incur ${overageFee} in over-quota service fees. We recommend upgrading your team plan or expanding your withdrawal package to waive over-quota fees and enjoy a higher withdrawal limit.',
  )
    .replace('${remaining}', formattedRemaining.value)
    .replace('${overageFee}', formattedOverageFee.value),
);

function onIncreaseQuota() {
  popupOpen.value = false;
}

function onContinueSending() {
  emit('continue');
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
      :title="ui('Withdrawal quota exceeded')"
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
              <EgButton tone="brand" variant="text" size="md" @click="onIncreaseQuota">
                {{ ui('Increase quota') }}
              </EgButton>
              <EgButton tone="brand" variant="solid" size="md" @click="onContinueSending">
                {{ ui('Continue sending') }}
              </EgButton>
            </div>
          </div>
        </div>
      </template>
    </EgDialog>
  </EgDialogPopup>
</template>
