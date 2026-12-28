<script setup lang="ts">
import { EgCrypto, EgDivider } from '@eds/desktop-components';
import type { CryptoName } from '@eds/desktop-components';
import styles from './WalletTransactionTrustlineTokensDetailValue.module.css';

defineProps<{
  tokens: ReadonlyArray<{ symbol: string; cryptoName: CryptoName }>;
}>();
</script>

<template>
  <div :class="styles.host">
    <template v-for="(token, index) in tokens" :key="`${token.symbol}-${index}`">
      <span :class="styles.segment">
        <span :class="styles.crypto">
          <EgCrypto :name="token.cryptoName" fit />
        </span>
        <span :class="styles.symbol">{{ token.symbol }}</span>
      </span>
      <EgDivider
        v-if="index < tokens.length - 1"
        type="navigator"
        direction="vertical"
        :class="styles.divider"
      />
    </template>
  </div>
</template>