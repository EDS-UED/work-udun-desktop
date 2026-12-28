<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue';
import type { TooltipWidthMode } from '@eds/desktop-components';
import {
  ADDRESS_DROPDOWN_MENU_MAX_HEIGHT,
  ADDRESS_DROPDOWN_MENU_MAX_WIDTH,
  EgAddressDropdownMenu,
  EgAddressDropdownMenuBody,
  EgAddressDropdownMenuItem,
  EgDivider,
  EgIcon,
} from '@eds/desktop-components';
import { useAppI18n } from '@/composables/useAppI18n';
import FilterSearchPickerEmpty from '@eds/desktop-components/organisms/filter/FilterSearchPickerEmpty.vue';
import {
  listWalletSendRecipientAddressBookRows,
  WALLET_SEND_RECIPIENT_INTERNAL_GROUPS,
  WALLET_SEND_RECIPIENT_PICKER_TABS,
  WALLET_SEND_RECIPIENT_RECENT_ROWS,
  type WalletSendRecipientPickerRow,
  type WalletSendRecipientPickerTabId,
} from './walletSendRecipientPickerMockData';
import styles from './WalletSendRecipientAddressPickerMenu.module.css';

const props = defineProps<{
  menuWidth?: number;
  menuWidthMode: TooltipWidthMode;
  closeMenu: () => void;
  currencyId: string | null;
  networkId: string | null;
}>();

const emit = defineEmits<{
  select: [
    payload: {
      address: string;
      alias?: string;
      showEndpointStatusTags?: boolean;
      trailingLabelCatalogKey?: string;
    },
  ];
  /** 切换 Tab 时保持接收方输入框聚焦（光标闪烁）。 */
  retainInputFocus: [];
}>();

const { ui } = useAppI18n();

const activeTabIndex = ref(0);

const pickerTabs = computed(() =>
  WALLET_SEND_RECIPIENT_PICKER_TABS.map((tab) => ({
    id: tab.id,
    icon: tab.icon,
    label: ui(tab.labelCatalogKey),
  })),
);

const activeTabId = computed((): WalletSendRecipientPickerTabId => {
  const tab = WALLET_SEND_RECIPIENT_PICKER_TABS[activeTabIndex.value];
  return tab?.id ?? 'address-book';
});

const addressBookRows = computed(() =>
  listWalletSendRecipientAddressBookRows(props.currencyId, props.networkId),
);

const activeTabRows = computed((): readonly WalletSendRecipientPickerRow[] => {
  if (activeTabId.value === 'address-book') return addressBookRows.value;
  if (activeTabId.value === 'recent') return WALLET_SEND_RECIPIENT_RECENT_ROWS;
  return WALLET_SEND_RECIPIENT_INTERNAL_GROUPS.flatMap((group) => group.rows);
});

const showListEmpty = computed(() => activeTabRows.value.length === 0);

const inactiveTagLabel = computed(() => ui('Address Not Activated'));
const trustlineTagLabel = computed(() => ui('Trustline Not Established'));

/** trigger 等宽：maxWidth 须与 width 一致，否则 scene-address 壳走 max-content 撑破触发器宽。 */
const resolvedMenuMaxWidth = computed(() => {
  if (
    props.menuWidthMode === 'fixed'
    && props.menuWidth != null
    && props.menuWidth > 0
  ) {
    return props.menuWidth;
  }
  return ADDRESS_DROPDOWN_MENU_MAX_WIDTH;
});

let recipientPickInFlight = false;

const internalAddressTrailingCatalogKey = 'Wallet Send Internal Address';

function resolvePickerTrailingLabelCatalogKey(
  row: WalletSendRecipientPickerRow,
): string | undefined {
  if (activeTabId.value === 'internal') return internalAddressTrailingCatalogKey;
  return row.trailingLabelCatalogKey;
}

function pickRow(row: WalletSendRecipientPickerRow) {
  const address = row.address.trim();
  if (!address || recipientPickInFlight) return;
  recipientPickInFlight = true;
  const showEndpointStatusTags =
    activeTabId.value === 'address-book'
    && Boolean(row.showInactiveTag || row.showTrustlineMissingTag);
  const trailingLabelCatalogKey = resolvePickerTrailingLabelCatalogKey(row);
  emit('select', {
    address,
    alias: row.alias,
    showEndpointStatusTags,
    ...(trailingLabelCatalogKey ? { trailingLabelCatalogKey } : {}),
  });
  void nextTick(() => {
    props.closeMenu();
    recipientPickInFlight = false;
  });
}

function onRecipientItemActivate(row: WalletSendRecipientPickerRow, event: MouseEvent) {
  event.preventDefault();
  event.stopPropagation();
  pickRow(row);
}

function onPickerOpened() {
  activeTabIndex.value = 0;
}

watch(activeTabIndex, () => {
  emit('retainInputFocus');
});

defineExpose({
  onPickerOpened,
});
</script>

<template>
  <EgAddressDropdownMenu
    :class="[styles.menu, 'desktopTokens']"
    data-eds-anchored-tooltip-dismiss-safe
    data-no-corner-smoothing
    panel-flush
    panel-radius="radius-md"
    :width-mode="menuWidthMode"
    :width="menuWidth"
    :max-width="resolvedMenuMaxWidth"
    height-mode="adaptive"
    :max-height="ADDRESS_DROPDOWN_MENU_MAX_HEIGHT"
    :show-add="false"
    :show-divider="false"
    scrollable
    list-scroll
    @pointerdown.stop
  >
    <EgAddressDropdownMenuBody
      v-model:active-tab-index="activeTabIndex"
      :tabs="pickerTabs"
    >
      <FilterSearchPickerEmpty v-if="showListEmpty" />
      <template v-else-if="activeTabId === 'internal'">
        <div
          v-for="(group, groupIndex) in WALLET_SEND_RECIPIENT_INTERNAL_GROUPS"
          :key="group.id"
          :class="styles.groupBlock"
        >
          <div :class="styles.groupHeader">
            <span :class="styles.groupHeaderIcon" aria-hidden="true">
              <EgIcon name="eds-wallet" size="sm" fit />
            </span>
            <span :class="styles.groupHeaderLabel">{{ group.walletLabel }}</span>
          </div>
          <EgAddressDropdownMenuItem
            v-for="row in group.rows"
            :key="row.id"
            :data-wallet-send-recipient-row-id="row.id"
            :address="row.address"
            :alias="row.alias"
            @click="onRecipientItemActivate(row, $event)"
          />
          <div
            v-if="groupIndex < WALLET_SEND_RECIPIENT_INTERNAL_GROUPS.length - 1"
            :class="styles.groupDivider"
          >
            <EgDivider type="page" direction="horizontal" />
          </div>
        </div>
      </template>
      <EgAddressDropdownMenuItem
        v-for="row in activeTabRows"
        v-else
        :key="row.id"
        :data-wallet-send-recipient-row-id="row.id"
        :address="row.address"
        :alias="row.alias"
        :trailing-label="
          row.trailingLabelCatalogKey ? ui(row.trailingLabelCatalogKey) : undefined
        "
        :show-inactive-tag="Boolean(row.showInactiveTag)"
        :show-trustline-missing-tag="Boolean(row.showTrustlineMissingTag)"
        :inactive-tag-label="inactiveTagLabel"
        :trustline-missing-tag-label="trustlineTagLabel"
        @click="onRecipientItemActivate(row, $event)"
      />
    </EgAddressDropdownMenuBody>
  </EgAddressDropdownMenu>
</template>