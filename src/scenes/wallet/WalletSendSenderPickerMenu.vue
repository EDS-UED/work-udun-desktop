<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue';
import type { TooltipWidthMode } from '@eds/desktop-components';
import {
  EgDivider,
  EgFlotationMenu,
  EgFlotationMenuItem,
  EgSearchInput,
} from '@eds/desktop-components';
import comboActionStyles from '@eds/desktop-components/molecules/combo/ComboAction.module.css';
import { FILTER_CURRENCY_PICKER_HEIGHT } from '@eds/desktop-components/organisms/filter/filterCurrencyPresets';
import FilterSearchPickerEmpty from '@eds/desktop-components/organisms/filter/FilterSearchPickerEmpty.vue';
import { useScrollChromeScrim } from '@/scenes/tasks/shared/useScrollChromeScrim';
import { useAppI18n } from '@/composables/useAppI18n';
import {
  resolveWalletSendShowDefaultPayoutTag,
  type WalletSendEndpoint,
} from './walletSendMockData';
import WalletListFieldAddressLine from './list-field/WalletListFieldAddressLine.vue';
import shellStyles from './walletFilterSearchPickerShell.module.css';
import styles from './WalletSendSenderPickerMenu.module.css';

const props = defineProps<{
  senders: readonly WalletSendEndpoint[];
  selectedSenderId: string | null;
  menuWidth?: number;
  menuWidthMode: TooltipWidthMode;
  closeMenu: () => void;
}>();

const emit = defineEmits<{
  select: [senderId: string];
}>();

const { ui } = useAppI18n();

const searchQuery = ref('');
const searchInputRef = ref<{ focus: () => void } | null>(null);
const scrollRef = ref<HTMLElement | null>(null);
const optionListRef = ref<HTMLElement | null>(null);

const {
  canScroll: pickerCanScroll,
  topScrim: pickerTopScrim,
  bottomScrim: pickerBottomScrim,
  update: updatePickerScroll,
} = useScrollChromeScrim(scrollRef, { contentRef: optionListRef });

const filteredSenders = computed(() => {
  const query = searchQuery.value.trim().toLowerCase();
  if (!query) return props.senders;
  return props.senders.filter((row) => {
    const haystack = `${row.alias} ${row.address}`.toLowerCase();
    return haystack.includes(query);
  });
});

const showSearchEmpty = computed(
  () => Boolean(searchQuery.value.trim()) && filteredSenders.value.length === 0,
);

watch(
  () => [filteredSenders.value.length, searchQuery.value, showSearchEmpty.value],
  () => {
    updatePickerScroll();
  },
);

function resetSearch() {
  searchQuery.value = '';
}

function onPickerOpened() {
  resetSearch();
  void nextTick(() => {
    updatePickerScroll();
  });
}

function onPickerClosed() {
  resetSearch();
}

function pickSender(senderId: string) {
  const id = senderId.trim();
  if (!id) return;
  emit('select', id);
  resetSearch();
  props.closeMenu();
}

function onSenderItemClick(senderId: string, event: MouseEvent) {
  event.preventDefault();
  event.stopPropagation();
  pickSender(senderId);
}

function onSenderRowPointerDown(event: PointerEvent) {
  if (event.button !== 0) return;
  const target = event.target;
  if (!(target instanceof Element)) return;
  const rowEl = target.closest('[data-wallet-send-sender-id]');
  if (!rowEl || !optionListRef.value?.contains(rowEl)) return;
  const senderId = rowEl.getAttribute('data-wallet-send-sender-id');
  if (!senderId) return;
  event.preventDefault();
  event.stopPropagation();
  pickSender(senderId);
}

defineExpose({
  onPickerOpened,
  onPickerClosed,
});
</script>

<template>
  <EgFlotationMenu
    :class="[
      shellStyles.menu,
      styles.menu,
      menuWidthMode === 'adaptive' && shellStyles.menuAdaptive,
      'desktopTokens',
      'eds-crypto-address-tooltip-menu',
    ]"
    data-eds-anchored-tooltip-dismiss-safe
    data-no-corner-smoothing
    panel-flush
    panel-radius="radius-md"
    :width-mode="menuWidthMode"
    :width="menuWidth"
    height-mode="adaptive"
    :max-height="FILTER_CURRENCY_PICKER_HEIGHT"
    :show-add="false"
    :show-divider="false"
    :scrollable="false"
  >
    <div
      :class="shellStyles.pickerRows"
      data-eds-anchored-tooltip-dismiss-safe
      @pointerdown.capture="onSenderRowPointerDown"
    >
      <div :class="shellStyles.searchHeader">
        <EgSearchInput
          v-model="searchQuery"
          :placeholder="ui('Search')"
          width-mode="full"
        />
      </div>

      <EgDivider
        v-if="pickerCanScroll"
        type="module"
        direction="horizontal"
        :class="[
          comboActionStyles.divider,
          comboActionStyles.dividerAnimated,
          !pickerTopScrim && comboActionStyles.dividerAnimatedHidden,
          shellStyles.headerDivider,
        ]"
        :hide="!pickerTopScrim"
      />

      <div
        ref="scrollRef"
        :class="[
          shellStyles.optionListScroll,
          showSearchEmpty && shellStyles.optionListScrollEmpty,
          pickerBottomScrim && !showSearchEmpty && shellStyles.listScrollFadeBottom,
        ]"
        data-eds-anchored-tooltip-dismiss-safe
      >
        <FilterSearchPickerEmpty v-if="showSearchEmpty" />
        <div
          v-else
          ref="optionListRef"
          :class="shellStyles.optionList"
          data-eds-anchored-tooltip-dismiss-safe
        >
          <EgFlotationMenuItem
            v-for="sender in filteredSenders"
            :key="sender.id"
            :data-wallet-send-sender-id="sender.id"
            box-type="text"
            label-wrap
            host-tag="div"
            :label="sender.address"
            :focused="selectedSenderId === sender.id"
            @click="onSenderItemClick(sender.id, $event)"
          >
            <WalletListFieldAddressLine
              :class="styles.menuAddressLine"
              :row-id="sender.id"
              :address="sender.address"
              :alias-label="sender.alias || undefined"
              :show-default-payout="resolveWalletSendShowDefaultPayoutTag(sender)"
              :show-default-payment="Boolean(sender.showDefaultPayment)"
              :segwit-tag-key="sender.segwitTagKey"
              :show-inactive-tag="Boolean(sender.showInactiveTag)"
              :show-trustline-missing-tag="Boolean(sender.showTrustlineMissingTag)"
              address-display-mode="send-middle"
              boundary-selector=".app-preview"
              :show-copy="false"
            />
          </EgFlotationMenuItem>
        </div>
      </div>
    </div>
  </EgFlotationMenu>
</template>