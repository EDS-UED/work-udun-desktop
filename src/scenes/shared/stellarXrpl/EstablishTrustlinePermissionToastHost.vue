<script setup lang="ts">
import { onBeforeUnmount, onMounted } from 'vue';
import { EgToast } from '@eds/desktop-components';
import { useAppI18n } from '@/composables/useAppI18n';
import { useEdsToastMotion } from '@/scenes/tasks/shared/useEdsToastMotion';
import { subscribeEstablishTrustlinePermissionToast } from './establishTrustlineGate';

const { ui } = useAppI18n();
const { text, keepMounted, motionActive, show } = useEdsToastMotion();

function playPermissionToast(catalogKey: string) {
  const key = catalogKey.trim();
  if (!key) return;
  show(ui(key));
}

let unsubscribePermissionToast: (() => void) | undefined;

onMounted(() => {
  unsubscribePermissionToast = subscribeEstablishTrustlinePermissionToast(
    playPermissionToast,
  );
});

onBeforeUnmount(() => {
  unsubscribePermissionToast?.();
  unsubscribePermissionToast = undefined;
});
</script>

<template>
  <div
    v-if="keepMounted"
    :class="['establishTrustlinePermissionToastHost', motionActive && 'is-active']"
  >
    <div class="motion-flotation desktopTokens">
      <EgToast type="result" :text="text" />
    </div>
  </div>
</template>