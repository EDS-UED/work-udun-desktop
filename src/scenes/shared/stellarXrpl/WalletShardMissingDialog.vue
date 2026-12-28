<script setup lang="ts">
import { computed } from 'vue';
import { EgBusinessDialog, EgButton, EgDialogPopup } from '@eds/desktop-components';
import comboActionStyles from '@eds/desktop-components/molecules/combo/ComboAction.module.css';
import { useAppI18n } from '@/composables/useAppI18n';
import { useCopyableValue } from '@/composables/useCopyableValue';
import { usePopupShellLifecycle } from '@/scenes/tasks/shared/usePopupShellLifecycle';
import {
  walletShardMissingDialogOpen,
  walletShardMissingDialogVariant,
} from './establishTrustlineGate';
import { buildEstablishTrustlineDeviceInfoCopyText } from './establishTrustlineDeviceMock';
import WalletShardMissingDialogBody from './WalletShardMissingDialogBody.vue';
import styles from './WalletShardMissingDialog.module.css';

const { ui } = useAppI18n();
const { copied, copyValue } = useCopyableValue();

const { popupMounted, popupOpen, onPopupClosed } = usePopupShellLifecycle({
  open: walletShardMissingDialogOpen,
  onClosed: () => {
    walletShardMissingDialogOpen.value = false;
  },
});

const isSelfVariant = computed(
  () => walletShardMissingDialogVariant.value === 'self',
);

async function onCopyDeviceInfo() {
  await copyValue(buildEstablishTrustlineDeviceInfoCopyText());
}

function onAuthorizeOrReset() {
  popupOpen.value = false;
}
</script>

<template>
  <EgDialogPopup
    v-if="popupMounted"
    v-model:open="popupOpen"
    dialog-type="compose"
    alert-vertical-align="offset-top"
    @close="onPopupClosed"
  >
    <EgBusinessDialog
      :class="styles.dialogHost"
      toolbar-divider-pinned
      :title="ui('No Wallet Shard')"
      :show-secondary-text="true"
      :secondary-text="ui('No Wallet Shard Dialog Secondary')"
    >
      <template #default>
        <WalletShardMissingDialogBody
          :variant="walletShardMissingDialogVariant"
          :active="popupOpen"
        />
      </template>
      <template #actions>
        <div :class="comboActionStyles.flotationRoot">
          <div
            :class="[
              comboActionStyles.flotationBar,
              comboActionStyles.flotationBarInset5,
              styles.actionsBar,
            ]"
          >
            <EgButton
              :class="[
                isSelfVariant ? comboActionStyles.halfWidth : comboActionStyles.fullWidth,
              ]"
              tone="subtle"
              variant="outline"
              size="md"
              @click="onCopyDeviceInfo"
            >
              {{
                copied
                  ? ui('Copied')
                  : ui('Copy Device Information')
              }}
            </EgButton>
            <EgButton
              v-if="isSelfVariant"
              :class="comboActionStyles.halfWidth"
              tone="brand"
              variant="solid"
              size="md"
              @click="onAuthorizeOrReset"
            >
              {{ ui('Authorize or Reset') }}
            </EgButton>
          </div>
        </div>
      </template>
    </EgBusinessDialog>
  </EgDialogPopup>
</template>