<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import {
  EgButton,
  EgCrypto,
  EgDivider,
  EgLinkButton,
  EgSkid,
  closeAllAnchoredTooltips,
} from '@eds/desktop-components';
import type { CryptoName } from '@eds/desktop-components';
import comboActionStyles from '@eds/desktop-components/molecules/combo/ComboAction.module.css';
import { useAppI18n } from '@/composables/useAppI18n';
import { useSkidPanelActionDivider } from '@/scenes/manage/overview/useSkidPanelActionDivider';
import { resolveEstablishTrustlineToken } from './resolveEstablishTrustlineToken';
import { useStellarXrplTrustlineConfirmFlow } from './useStellarXrplTrustlineConfirmFlow';
import { useStellarXrplOverlayFlow } from './useStellarXrplOverlayFlow';
import styles from './StellarXrplTrustlineSkidHost.module.css';

const emit = defineEmits<{
  close: [];
}>();

const { ui } = useAppI18n();
const flow = useStellarXrplOverlayFlow();

const session = computed(() =>
  flow.session.value?.kind === 'trustline' ? flow.session.value : null,
);

const { beginVerify } = useStellarXrplTrustlineConfirmFlow({
  onSettled: () => {
    emit('close');
  },
});

const skidActionRootRef = ref<HTMLElement | null>(null);
const { actionDividerVisible, scheduleActionDividerCheck } =
  useSkidPanelActionDivider(skidActionRootRef);

watch(
  () => flow.session.value,
  (next) => {
    if (next?.kind !== 'trustline') return;
    closeAllAnchoredTooltips();
    scheduleActionDividerCheck();
  },
);

const trustToken = computed(() => {
  const context = session.value?.context;
  if (!context) return null;
  return resolveEstablishTrustlineToken(context) ?? null;
});

function trustlineTokenHumanName(cryptoName: CryptoName): string {
  const stripped = String(cryptoName).replace(/^eds-[a-z0-9]+-/, '');
  return stripped
    .split(/[- ]/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

function onCancel() {
  emit('close');
}

function onSkidConfirm() {
  if (!trustToken.value) return;
  beginVerify();
}
</script>

<template>
  <div :class="styles.skidHost">
    <EgSkid
      :title="ui('Establish Trustline')"
      show-button
      action-tone="brand"
      :confirm-label="ui('Confirm')"
      @close="onCancel"
    >
      <template #action>
        <div ref="skidActionRootRef" :class="comboActionStyles.skidRoot">
          <EgDivider :hide="!actionDividerVisible" />
          <div :class="comboActionStyles.skidActions">
            <EgButton
              :class="comboActionStyles.fullWidth"
              tone="brand"
              variant="solid"
              size="md"
              :disabled="!trustToken"
              @click="onSkidConfirm"
            >
              {{ ui('Confirm') }}
            </EgButton>
          </div>
        </div>
      </template>
      <div :class="styles.skidBody">
        <section :class="styles.section">
          <p :class="styles.hint">
            {{ ui('Stellar Xrpl Trustline Select Hint') }}
          </p>
          <div
            v-if="trustToken"
            :class="styles.trustTokenRow"
          >
            <EgCrypto
              :name="trustToken.cryptoName"
              fit
              :class="styles.trustTokenCrypto"
            />
            <div :class="styles.trustTokenCopy">
              <span class="typography-body-medium">{{ trustToken.symbol }}</span>
              <span :class="styles.trustTokenName">
                {{ trustlineTokenHumanName(trustToken.cryptoName) }}
              </span>
            </div>
          </div>
        </section>
        <p :class="styles.reserveHint">
          {{ ui('Stellar Establish Trustline Xlm Reserve Hint') }}
          <EgLinkButton
            tone="brand"
            size="sm"
            href="#"
            @click.prevent
          >
            {{ ui('Learn more') }}
          </EgLinkButton>
        </p>
      </div>
    </EgSkid>
  </div>
</template>