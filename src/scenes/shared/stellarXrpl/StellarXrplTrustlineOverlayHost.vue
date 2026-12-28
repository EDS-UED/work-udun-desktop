<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import GoogleVerifyPopup from '@/scenes/manage/webhook/GoogleVerifyPopup.vue';
import TradePasswordVerifyPopup from '@/scenes/tasks/shared/TradePasswordVerifyPopup.vue';
import {
  applyEstablishTrustlineGateState,
  establishTrustlineGateQaRegistry,
  resetEstablishTrustlineGateBaseline,
} from './establishTrustlineGate';
import { useStellarXrplOverlayFlow } from './useStellarXrplOverlayFlow';
import WalletShardMissingDialog from './WalletShardMissingDialog.vue';

const flow = useStellarXrplOverlayFlow();

const tradePasswordVerifyOpen = computed({
  get: () => flow.trustlineTradePasswordVerifyOpen.value,
  set: (value: boolean) => {
    flow.trustlineTradePasswordVerifyOpen.value = value;
  },
});

const googleVerifyOpen = computed({
  get: () => flow.trustlineGoogleVerifyOpen.value,
  set: (value: boolean) => {
    flow.trustlineGoogleVerifyOpen.value = value;
  },
});

const googleVerifyAccepted = ref(false);

function onTradePasswordClosed(accepted: boolean) {
  flow.onTrustlineTradePasswordClosed(accepted);
}

function onGoogleVerified() {
  googleVerifyAccepted.value = true;
  void flow.onTrustlineGoogleVerifyClosed(true);
}

function onGooglePopupClosed() {
  if (!googleVerifyAccepted.value) {
    flow.onTrustlineGoogleVerifyClosed(false);
  }
  googleVerifyAccepted.value = false;
}

onMounted(() => {
  establishTrustlineGateQaRegistry.value = {
    resetEstablishTrustlineGateBaseline,
    applyGateState: applyEstablishTrustlineGateState,
  };
});

onBeforeUnmount(() => {
  establishTrustlineGateQaRegistry.value = null;
});
</script>

<template>
  <EstablishTrustlinePermissionToastHost />
  <WalletShardMissingDialog />
  <TradePasswordVerifyPopup
    v-model:open="tradePasswordVerifyOpen"
    :submit="(code) => flow.submitTrustlineTradePassword(code)"
    @closed="onTradePasswordClosed"
  />
  <GoogleVerifyPopup
    v-model:open="googleVerifyOpen"
    @verified="onGoogleVerified"
    @closed="onGooglePopupClosed"
  />
</template>