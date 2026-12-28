<script setup lang="ts">
import { EgDivider, EgIcon, EgIconButton, EgTooltip } from '@eds/desktop-components';
import { useAppI18n } from '@/composables/useAppI18n';
import styles from './WalletAssetsTotalInfoTooltip.module.css';

const { ui } = useAppI18n();

const statusHints = [
  { tone: 'available', key: 'Wallet Total Assets Hint Available' },
  { tone: 'processing', key: 'Wallet Total Assets Hint Processing' },
  { tone: 'collectible', key: 'Wallet Total Assets Hint Collectible' },
] as const;
</script>

<template>
  <EgTooltip
    :class="styles.tooltip"
    trigger="hover"
    placement="bottom"
    align="start"
    panel-kind="flotation"
    width-mode="adaptive"
    :max-width="328"
    height-mode="adaptive"
    boundary-selector=".app-preview"
    close-on-scroll
    :scrollable="false"
    :open-delay="120"
    :close-delay="80"
    :token-scope-class="styles.tooltipPanelScope"
  >
    <EgIconButton
      shape="square"
      size="xs"
      :class="styles.infoButton"
      :label="ui('Overview Account Description')"
      @click.stop
    >
      <EgIcon :class="styles.iconOutline" name="eds-information" fit />
      <EgIcon :class="styles.iconFill" name="eds-information-fill" fit />
    </EgIconButton>

    <template #content>
      <div :class="styles.panel">
        <p class="typography-body-medium" :class="styles.panelTitle">
          {{ ui('Wallet Total Assets Include Title') }}
        </p>
        <EgDivider type="page" direction="horizontal" />
        <ul :class="styles.hintList">
          <li
            v-for="hint in statusHints"
            :key="hint.key"
            :class="styles.hintRow"
          >
            <span
              :class="[
                styles.statusDot,
                hint.tone === 'available' && styles.statusDotAvailable,
                hint.tone === 'processing' && styles.statusDotProcessing,
                hint.tone === 'collectible' && styles.statusDotCollectible,
              ]"
              aria-hidden="true"
            />
            <span :class="styles.hintText">
              {{ ui(hint.key) }}
            </span>
          </li>
        </ul>
      </div>
    </template>
  </EgTooltip>
</template>