<script setup lang="ts">
import { computed } from 'vue';
import {
  EgButton,
  EgDivider,
  EgFlotation,
  EgFlotationMenu,
  EgFlotationMenuItem,
  EgToast,
} from '@eds/desktop-components';
import { useEdsToastMotion } from '@/scenes/tasks/shared/useEdsToastMotion';
import { useAppI18n } from '@/composables/useAppI18n';
import styles from './WaasListFieldSubAddressActions.module.css';
import {
  resolveWaasSubAddressMoreMenuPrimary,
  WAAS_SUB_ADDRESS_MORE_MENU_SECONDARY,
  type WaasSubAddressMoreMenuItem,
} from './waasSubAddressMoreMenuItems';
import { resolveStellarXrplContextFromRecordRow } from '@/scenes/shared/stellarXrpl/resolveStellarXrplRecordContext';
import { requestEstablishTrustline } from '@/scenes/shared/stellarXrpl/establishTrustlineGate';
import type { PaymentEngineRecordRow } from '@/scenes/payment-engine/paymentEngineRecordConfigs';
import { useWaasSubAddressCurrencySelection } from '@/scenes/waas-project/useWaasSubAddressCurrencySelection';
import { useWalletAddressRefreshFunds } from '@/scenes/wallet/useWalletAddressRefreshFunds';
import { buildWalletDefaultAddressScopeKey } from '@/scenes/wallet/walletDefaultAddressScopeKey';
import { useWalletAddressDefaultTags } from '@/scenes/wallet/useWalletAddressDefaultTags';
import { useWalletAddressRowCopy } from '@/scenes/wallet/useWalletAddressRowCopy';
import {
  buildWalletReceivePrefillFromAddressToolbar,
  buildWalletSendPrefillFromAddressToolbar,
  navigateToWalletReceive,
  navigateToWalletSend,
} from '@/scenes/wallet/walletShellNavigation';

const props = withDefaults(
  defineProps<{
    rowId: string;
    currencySymbol?: string;
    networkLabel?: string;
    address?: string;
    alias?: string;
    recordRow?: PaymentEngineRecordRow;
    boundarySelector?: string;
  }>(),
  {
    currencySymbol: 'BTC',
    networkLabel: '',
    address: '',
    alias: '',
    boundarySelector: '.eds-data-list',
  },
);

const { ui } = useAppI18n();
const { selection: waasSubAddressCurrencySelection } = useWaasSubAddressCurrencySelection();

const waasDefaultAddressScopeKey = computed(() =>
  buildWalletDefaultAddressScopeKey(waasSubAddressCurrencySelection.value),
);
const { startRefreshFunds } = useWalletAddressRefreshFunds();
const { copyAddressForRow } = useWalletAddressRowCopy();
const {
  setDefaultPaymentAddress,
  setDefaultReceivingAddress,
  resolveWalletAddressShowDefaultPayment,
  resolveWalletAddressShowDefaultPayout,
} = useWalletAddressDefaultTags();
const {
  text: defaultAddressToastText,
  keepMounted: defaultAddressToastKeepMounted,
  motionActive: defaultAddressToastMotionActive,
  show: showDefaultAddressToast,
} = useEdsToastMotion();

function walletAddressDefaultPaymentSeed(): boolean {
  return Boolean(props.recordRow?.walletAddressDefaultPayment);
}

function walletAddressDefaultReceivingSeed(): boolean {
  return Boolean(props.recordRow?.walletAddressDefaultPayout);
}

const primaryMenuItems = computed(() =>
  resolveWaasSubAddressMoreMenuPrimary(props.currencySymbol, props.networkLabel),
);

function resolveStellarContext() {
  if (!props.recordRow) return undefined;
  return resolveStellarXrplContextFromRecordRow(
    props.recordRow,
    props.currencySymbol,
    props.networkLabel,
  );
}

async function onMoreMenuItemClick(action: WaasSubAddressMoreMenuItem, close: () => void) {
  if (action.key === 'copy-address') {
    await copyAddressForRow(props.rowId, props.address);
  } else if (action.key === 'refresh-funds') {
    startRefreshFunds(props.rowId);
  } else if (action.key === 'receive') {
    navigateToWalletReceive(
      buildWalletReceivePrefillFromAddressToolbar(waasSubAddressCurrencySelection.value, {
        stellarXrplContext: resolveStellarContext(),
        depositAddress: props.address,
        initiationModule: 'waas',
      }),
    );
  } else if (action.key === 'establish-trustline') {
    const context = resolveStellarContext();
    if (context && props.address) {
      requestEstablishTrustline({
        rowId: props.rowId,
        address: props.address,
        alias: props.alias,
        context,
      });
    }
  } else if (action.key === 'set-default-payment-address') {
    if (
      resolveWalletAddressShowDefaultPayment(
        props.rowId,
        waasDefaultAddressScopeKey.value,
        walletAddressDefaultPaymentSeed(),
      )
    ) {
      showDefaultAddressToast(ui('Wallet Address Already Default Payment'));
    } else {
      setDefaultPaymentAddress(props.rowId, waasDefaultAddressScopeKey.value);
    }
  } else if (action.key === 'set-default-receiving-address') {
    if (
      resolveWalletAddressShowDefaultPayout(
        props.rowId,
        waasDefaultAddressScopeKey.value,
        walletAddressDefaultReceivingSeed(),
      )
    ) {
      showDefaultAddressToast(ui('Wallet Address Already Default Receiving'));
    } else {
      setDefaultReceivingAddress(props.rowId, waasDefaultAddressScopeKey.value);
    }
  }
  close();
}

function onSendClick() {
  navigateToWalletSend(
    buildWalletSendPrefillFromAddressToolbar(waasSubAddressCurrencySelection.value, {
      senderAddress: props.address,
      senderAlias: props.alias,
      stellarXrplContext: resolveStellarContext(),
      initiationModule: 'waas',
    }),
  );
}
</script>

<template>
  <div :class="styles.actionCell" @click.stop>
    <EgFlotation
      placement="bottom"
      align="center"
      flip
      :boundary-selector="boundarySelector"
      width-mode="adaptive"
      height-mode="adaptive"
      :show-add="false"
      :show-menu-divider="false"
      close-on-scroll
    >
      <template #trigger="{ expanded }">
        <EgButton variant="text" tone="brand" size="md" :active="expanded" :aria-expanded="expanded">
          {{ ui('More') }}
        </EgButton>
      </template>
      <template #content="{ close }">
        <EgFlotationMenu
          panel-radius="radius-md"
          width-mode="adaptive"
          height-mode="adaptive"
          :scrollable="false"
          :show-add="false"
          :show-divider="false"
        >
          <EgFlotationMenuItem
            v-for="action in primaryMenuItems"
            :key="action.key"
            box-type="symbol-text"
            :label="ui(action.labelKey)"
            :symbol-icon="action.symbolIcon"
            :show-cascader="action.showCascader"
            :show-tag="false"
            @click="onMoreMenuItemClick(action, close)"
          />
          <div :class="styles.menuDivider">
            <EgDivider type="page" direction="horizontal" />
          </div>
          <EgFlotationMenuItem
            v-for="action in WAAS_SUB_ADDRESS_MORE_MENU_SECONDARY"
            :key="action.key"
            box-type="symbol-text"
            :label="ui(action.labelKey)"
            :symbol-icon="action.symbolIcon"
            :show-tag="false"
            @click="onMoreMenuItemClick(action, close)"
          />
        </EgFlotationMenu>
      </template>
    </EgFlotation>

    <EgButton variant="solid" size="md" tone="brand" @click="onSendClick">
      {{ ui('Send') }}
    </EgButton>

    <Teleport to=".app-preview">
      <div
        v-if="defaultAddressToastKeepMounted"
        :class="['autoRuleScopeToastHost', defaultAddressToastMotionActive && 'is-active']"
      >
        <div class="motion-flotation desktopTokens">
          <EgToast type="result" :text="defaultAddressToastText" />
        </div>
      </div>
    </Teleport>
  </div>
</template>