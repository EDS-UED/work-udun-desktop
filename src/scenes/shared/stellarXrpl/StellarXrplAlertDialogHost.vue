<script setup lang="ts">
import { computed } from 'vue';
import {
  EgButton,
  EgDialog,
  EgDialogPopup,
  EgDivider,
  EgLinkButton,
} from '@eds/desktop-components';
import comboActionStyles from '@eds/desktop-components/molecules/combo/ComboAction.module.css';
import { useAppI18n } from '@/composables/useAppI18n';
import { usePopupShellLifecycle } from '@/scenes/tasks/shared/usePopupShellLifecycle';
import {
  stellarXrplActivationReserveAmount,
  stellarXrplActivationReserveUnit,
} from './stellarXrplCurrencyContext';
import { useStellarXrplOverlayFlow } from './useStellarXrplOverlayFlow';
import styles from './StellarXrplAlertDialogHost.module.css';

const { ui } = useAppI18n();
const flow = useStellarXrplOverlayFlow();

function isAlertSessionKind(kind: string | undefined): boolean {
  return kind === 'receive' || kind === 'inactiveAlert';
}

const alertOpen = computed(() => isAlertSessionKind(flow.session.value?.kind));

const session = computed(() => flow.session.value);

const { popupMounted, popupOpen, onPopupClosed } = usePopupShellLifecycle({
  open: alertOpen,
  onClosed: () => {
    // 会话与信任线 Skid 共用；出场结束时若已切到其它 kind，不能把新会话一起清掉。
    if (isAlertSessionKind(flow.session.value?.kind)) flow.clearSession();
  },
});

const receiveHintKey = computed(() => {
  const ctx = session.value?.context;
  if (!ctx) return '';
  if (ctx.activation === 'inactive') {
    return ctx.kind === 'native'
      ? 'Stellar Xrpl Receive Native Inactive Hint'
      : 'Stellar Xrpl Receive Token Inactive Hint';
  }
  if (ctx.kind === 'token' && ctx.trustline === 'missing') {
    return 'Stellar Xrpl Receive Token Trustline Hint';
  }
  return ctx.kind === 'native'
    ? 'Stellar Xrpl Receive Native Active Hint'
    : 'Stellar Xrpl Receive Token Active Hint';
});

const showLearnMoreLink = computed(() => {
  if (session.value?.kind === 'inactiveAlert') return true;
  const key = receiveHintKey.value;
  return (
    key === 'Stellar Xrpl Receive Token Inactive Hint' ||
    key === 'Stellar Xrpl Receive Token Trustline Hint'
  );
});

const dialogTitle = computed(() => {
  if (session.value?.kind === 'inactiveAlert') return ui('Warm reminder');
  const ctx = session.value?.context;
  if (!ctx) return ui('Receive');
  if (ctx.activation === 'inactive') return ui('Warm reminder');
  if (ctx.kind === 'token' && ctx.trustline === 'missing') return ui('Warm reminder');
  return ui('Receive');
});

const dialogMessage = computed(() => {
  if (session.value?.kind === 'inactiveAlert') {
    const ledger = session.value.context.ledger ?? 'stellar';
    const amount = stellarXrplActivationReserveAmount(ledger);
    const unit = stellarXrplActivationReserveUnit(ledger);
    return ui('Stellar Xrpl Trustline Inactive Alert')
      .replace('{amount}', amount)
      .replace('{unit}', unit);
  }
  return ui(receiveHintKey.value);
});

function onConfirm() {
  popupOpen.value = false;
}
</script>

<template>
  <EgDialogPopup
    v-if="popupMounted && session"
    v-model:open="popupOpen"
    dialog-type="standard"
    alert-vertical-align="offset-top"
    @close="onPopupClosed"
  >
    <EgDialog
      type="standard"
      :title="dialogTitle"
      :secondary-text="dialogMessage"
      :show-secondary-text="true"
    >
      <template v-if="showLearnMoreLink" #body>
        <EgLinkButton
          :class="styles.learnMoreLink"
          tone="brand"
          size="md"
          href="#"
          @click.prevent
        >
          {{ ui('Learn more') }}
        </EgLinkButton>
      </template>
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
              <EgButton tone="brand" variant="solid" size="md" @click="onConfirm">
                {{ ui('Confirm') }}
              </EgButton>
            </div>
          </div>
        </div>
      </template>
    </EgDialog>
  </EgDialogPopup>
</template>