<script setup lang="ts">
import { computed } from 'vue';
import { EgIcon, EgListFieldOverflowText } from '@eds/desktop-components';
import WalletListFieldAddressLine from '@/scenes/wallet/list-field/WalletListFieldAddressLine.vue';
import { useWalletAddressRefreshFunds } from '@/scenes/wallet/useWalletAddressRefreshFunds';
import styles from './WaasListFieldSubAddressMeta.module.css';

const props = defineProps<{
  rowId: string;
  address: string;
  balance: string;
  symbol: string;
  tagLabel?: string;
  showDefaultPayout?: boolean;
  showDefaultPayment?: boolean;
  segwitTagKey?: 'Nested SegWit' | 'Native SegWit';
  showInactiveTag?: boolean;
  showTrustlineMissingTag?: boolean;
}>();

const { refreshingRowIds } = useWalletAddressRefreshFunds();

const balanceMetaLoading = computed(() => refreshingRowIds.value.has(props.rowId.trim()));
</script>

<template>
  <div :class="styles.host">
    <div :class="styles.addressRow">
      <WalletListFieldAddressLine
        :class="styles.addressLine"
        :row-id="rowId"
        :address="address"
        :alias-label="tagLabel"
        :show-default-payout="showDefaultPayout"
        :show-default-payment="showDefaultPayment"
        :segwit-tag-key="segwitTagKey"
        :show-inactive-tag="showInactiveTag"
        :show-trustline-missing-tag="showTrustlineMissingTag"
        tooltip-trigger="hover"
      />
    </div>
    <div class="motion-ease is-paint" :class="styles.balanceRow">
      <EgIcon
        v-if="balanceMetaLoading"
        name="eds-load"
        size="sm"
        :class="styles.balanceRefreshSpin"
        aria-hidden="true"
      />
      <EgListFieldOverflowText
        v-else
        :text="`${balance} ${symbol}`"
        variant="secondary"
        tabular
      />
    </div>
  </div>
</template>