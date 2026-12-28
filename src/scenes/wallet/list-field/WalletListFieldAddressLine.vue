<script setup lang="ts">
import { computed } from 'vue';
import {
  EgColorfulTag,
  EgIcon,
  EgIconButton,
  EgListFieldOverflowText,
  EgTag,
} from '@eds/desktop-components';
import { useAppI18n } from '@/composables/useAppI18n';
import { useWalletAddressRowCopy } from '@/scenes/wallet/useWalletAddressRowCopy';
import WalletSendEndpointAddressFitText from '@/scenes/wallet/WalletSendEndpointAddressFitText.vue';
import styles from './WalletListFieldAddressMeta.module.css';

const props = withDefaults(
  defineProps<{
    rowId: string;
    address: string;
    aliasLabel?: string;
    showDefaultPayout?: boolean;
    showDefaultPayment?: boolean;
    segwitTagKey?: 'Nested SegWit' | 'Native SegWit';
    showInactiveTag?: boolean;
    showTrustlineMissingTag?: boolean;
    tooltipTrigger?: 'hover' | 'focus';
    boundarySelector?: string;
    showCopy?: boolean;
    /** 地址列表尾省略；发送方触发器/下拉与发送页一致的中部省略。 */
    addressDisplayMode?: 'list' | 'send-middle';
  }>(),
  {
    showDefaultPayout: false,
    showDefaultPayment: false,
    showInactiveTag: false,
    showTrustlineMissingTag: false,
    tooltipTrigger: 'hover',
    boundarySelector: '.eds-data-list',
    showCopy: true,
    addressDisplayMode: 'list',
  },
);

const { ui } = useAppI18n();
const { copyAddressForRow, isRowCopyActive } = useWalletAddressRowCopy();

const copyLabel = computed(() => `${ui('Copy address')} ${props.address}`.trim());
const cellCopied = computed(() => isRowCopyActive(props.rowId));

async function onCopy(event: Event) {
  event.stopPropagation();
  event.preventDefault();
  await copyAddressForRow(props.rowId, props.address);
}
</script>

<template>
  <div :class="styles.addressLineHost">
    <div :class="styles.addressCellLine">
      <EgTag
        v-if="aliasLabel"
        :class="styles.addressInlineTag"
        family="system"
        system-type="solid-brand"
        size="sm"
      >
        {{ aliasLabel }}
      </EgTag>
      <WalletSendEndpointAddressFitText
        v-if="addressDisplayMode === 'send-middle'"
        :class="styles.addressOverflow"
        :address="address"
      />
      <EgListFieldOverflowText
        v-else
        :class="styles.addressOverflow"
        :text="address"
        variant="primary"
        tabular
        :tooltip-trigger="tooltipTrigger"
        :boundary-selector="boundarySelector"
      />
      <EgTag
        v-if="showInactiveTag"
        :class="styles.addressInlineTag"
        family="system"
        system-type="gray"
        size="sm"
      >
        {{ ui('Address Not Activated') }}
      </EgTag>
      <EgTag
        v-if="showTrustlineMissingTag"
        :class="styles.addressInlineTag"
        family="system"
        system-type="stroke-subtle"
        size="sm"
      >
        {{ ui('Trustline Not Established') }}
      </EgTag>
      <EgColorfulTag
        v-if="showDefaultPayout"
        :class="styles.addressInlineTag"
        colorful-style="apricot"
        size="sm"
      >
        ★{{ ui('Default Receiving') }}
      </EgColorfulTag>
      <EgColorfulTag
        v-if="showDefaultPayment"
        :class="styles.addressInlineTag"
        colorful-style="grass"
        size="sm"
      >
        ★{{ ui('Default Payment') }}
      </EgColorfulTag>
      <EgTag
        v-if="segwitTagKey"
        :class="styles.addressInlineTag"
        family="system"
        system-type="stroke-subtle"
        size="sm"
      >
        {{ ui(segwitTagKey) }}
      </EgTag>
      <EgIconButton
        v-if="showCopy"
        :class="[styles.addressRowCopyButton, cellCopied && styles.addressRowCopyButtonCopied]"
        shape="square"
        size="xs"
        :label="copyLabel"
        @click.stop="onCopy($event)"
      >
        <EgIcon :name="cellCopied ? 'eds-enable-fill' : 'eds-copy'" fit />
      </EgIconButton>
    </div>
  </div>
</template>