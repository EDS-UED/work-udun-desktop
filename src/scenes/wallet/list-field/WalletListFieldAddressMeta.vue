<script setup lang="ts">
import { computed } from 'vue';
import { EgDivider, EgIcon, EgTag } from '@eds/desktop-components';
import WalletListFieldAddressLine from './WalletListFieldAddressLine.vue';
import { useAppI18n } from '@/composables/useAppI18n';
import { useWalletAddressRefreshFunds } from '@/scenes/wallet/useWalletAddressRefreshFunds';
import styles from './WalletListFieldAddressMeta.module.css';

const props = defineProps<{
  rowId: string;
  address: string;
  availableAmount: string;
  processingAmount: string;
  tagLabel?: string;
  showDefaultPayout?: boolean;
  showDefaultPayment?: boolean;
  segwitTagKey?: 'Nested SegWit' | 'Native SegWit';
  showInactiveTag?: boolean;
  showTrustlineMissingTag?: boolean;
}>();

const { ui } = useAppI18n();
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
    <div :class="styles.balanceMetaRow">
      <EgIcon
        v-if="balanceMetaLoading"
        name="eds-load"
        size="sm"
        :class="styles.balanceRefreshSpin"
        aria-hidden="true"
      />
      <template v-else>
        <span :class="styles.assetStatusSegment">
          {{ availableAmount }} {{ ui('Wallet Asset Available Short') }}
        </span>
        <EgDivider type="navigator" direction="vertical" />
        <span :class="styles.assetStatusSegment">
          {{ processingAmount }} {{ ui('Wallet Asset Processing Short') }}
        </span>
      </template>
    </div>
  </div>
</template>