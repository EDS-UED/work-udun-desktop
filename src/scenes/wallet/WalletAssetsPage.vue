<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { walletAssetsBalanceVisible } from '@/scenes/shared/balanceVisibilityPreferences';
import {
  EgCrypto,
  EgDivider,
  EgIcon,
  EgIconButton,
  EgIconProButton,
  EgLayout,
  EgOdometer,
  EgTag,
  EgToolBar,
  closeAllAnchoredTooltips,
} from '@eds/desktop-components';
import { useAppI18n } from '@/composables/useAppI18n';
import { useScrollChromeScrim } from '@/scenes/tasks/shared/useScrollChromeScrim';
import {
  formatFiatUsdDisplayFromApprox,
  formatWalletAssetsTotalFiatDisplay,
  isWalletAssetAmountZero,
  resolveWalletAssetAvailabilityDisplay,
  resolveWalletAssetNetworkCollectEnabled,
  walletAssetNetworkCollectibleCents,
  WALLET_ASSETS_LIST_ROWS,
  type WalletAssetListRow,
  type WalletAssetNetworkBreakdown,
} from './walletAssetsMockData';
import WalletAssetNetworkActions from './WalletAssetNetworkActions.vue';
import WalletAssetsCurrencyManagementPicker from './WalletAssetsCurrencyManagementPicker.vue';
import WalletAssetsTotalInfoTooltip from './WalletAssetsTotalInfoTooltip.vue';
import { buildWalletAssetsCurrencyManagementCommittedValueKeys } from './walletAssetsCurrencyManagementData';
import {
  buildWalletSendPrefillFromAssetRow,
  navigateToWalletSend,
} from './walletShellNavigation';
import styles from './WalletAssetsPage.module.css';

const { ui } = useAppI18n();

const walletTotalBalanceDisplay = computed(() =>
  formatWalletAssetsTotalFiatDisplay(WALLET_ASSETS_LIST_ROWS),
);
const WALLET_BALANCE_MASK = '************';
const WALLET_ROW_AMOUNT_MASK = '****';

const listRefreshKey = ref(0);
const balanceAmountVisible = walletAssetsBalanceVisible;
const odometerPlayKey = ref(0);
/** 多链币种行互斥展开：同时仅一行展开。 */
const expandedRowId = ref<string | null>(null);

const currencyManagementCommittedKeys = ref<string[]>(
  buildWalletAssetsCurrencyManagementCommittedValueKeys(WALLET_ASSETS_LIST_ROWS),
);

function onCurrencyManagementConfirm(valueKeys: readonly string[]) {
  if (!valueKeys.length) return;
  const merged = new Set(currencyManagementCommittedKeys.value);
  valueKeys.forEach((key) => merged.add(key));
  currencyManagementCommittedKeys.value = [...merged];
}

function replayOdometer() {
  odometerPlayKey.value += 1;
}

function showBalanceAmount() {
  if (balanceAmountVisible.value) return;
  balanceAmountVisible.value = true;
  replayOdometer();
}

function hideBalanceAmount() {
  if (!balanceAmountVisible.value) return;
  balanceAmountVisible.value = false;
}

function toggleBalanceAmountVisibility() {
  if (balanceAmountVisible.value) {
    hideBalanceAmount();
    return;
  }
  showBalanceAmount();
}

function maskableAmountText(amount: string): string {
  return balanceAmountVisible.value ? amount : WALLET_ROW_AMOUNT_MASK;
}

function assetAvailabilityLabels(row: WalletAssetListRow) {
  return resolveWalletAssetAvailabilityDisplay(row);
}

function networkAvailabilityLabels(network: WalletAssetNetworkBreakdown) {
  return resolveWalletAssetAvailabilityDisplay(network);
}

const scrollRef = ref<HTMLElement | null>(null);
const contentRef = ref<HTMLElement | null>(null);
const { canScroll, topScrim, update } = useScrollChromeScrim(scrollRef, {
  contentRef,
});

const toolbarScrimActive = computed(() => canScroll.value && topScrim.value);

watch(listRefreshKey, () => {
  update();
});

function onRefresh() {
  closeAllAnchoredTooltips();
  listRefreshKey.value += 1;
  if (balanceAmountVisible.value) {
    replayOdometer();
  }
}

function isRowExpanded(row: WalletAssetListRow): boolean {
  return expandedRowId.value === row.id;
}

function toggleRowExpanded(row: WalletAssetListRow) {
  if (!row.multichain) return;
  expandedRowId.value = expandedRowId.value === row.id ? null : row.id;
}

function expandIconName(row: WalletAssetListRow): string {
  return isRowExpanded(row) ? 'eds-arrow-up-mini-ios' : 'eds-arrow-down-mini-ios';
}

function onCurrencyRowTrailingClick(row: WalletAssetListRow, event: MouseEvent) {
  if (row.showSendCollect) {
    event.stopPropagation();
  }
}

function onAssetSend(
  row: WalletAssetListRow,
  network?: WalletAssetNetworkBreakdown,
) {
  closeAllAnchoredTooltips();
  const prefill = buildWalletSendPrefillFromAssetRow(row, network);
  if (!prefill) return;
  navigateToWalletSend(prefill);
}
</script>

<template>
  <div :class="styles.pageNest">
    <EgLayout type="empty" show-toolbar class="eds-layout-chrome-overlay">
      <template #toolbar>
        <EgToolBar
          :title="ui('Assets')"
          :show-operation="true"
          :show-divider="toolbarScrimActive"
          :frosted="toolbarScrimActive"
        >
          <template #functional>
            <EgIconProButton :label="ui('Refresh')" @click="onRefresh">
              <EgIcon name="eds-arrow-refresh" size="sm" />
            </EgIconProButton>
          </template>
        </EgToolBar>
      </template>

      <div ref="scrollRef" :class="styles.scrollBody">
        <main
          ref="contentRef"
          :key="listRefreshKey"
          class="desktopTokens"
          :class="styles.content"
        >
          <section :class="styles.assetHeader">
            <div :class="styles.assetLabelRow">
              <span class="typography-body-medium">{{ ui('Total Assets') }}</span>
              <div :class="styles.assetLabelActions">
                <WalletAssetsTotalInfoTooltip />
                <EgIconButton
                  shape="square"
                  size="xs"
                  :class="styles.visibilityButton"
                  :label="
                    ui(
                      balanceAmountVisible
                        ? 'Hide balance valuation'
                        : 'Show balance valuation',
                    )
                  "
                  @click="toggleBalanceAmountVisibility"
                >
                  <EgIcon
                    :name="balanceAmountVisible ? 'eds-eye' : 'eds-uneye'"
                    fit
                  />
                </EgIconButton>
              </div>
            </div>
            <div :class="styles.totalBalanceRow">
              <button
                type="button"
                :class="styles.totalBalanceButton"
                :aria-label="
                  ui(
                    balanceAmountVisible
                      ? 'Hide balance valuation'
                      : 'Show balance valuation',
                  )
                "
                @click="toggleBalanceAmountVisibility"
              >
                <EgOdometer
                  v-if="balanceAmountVisible"
                  :key="odometerPlayKey"
                  :value="walletTotalBalanceDisplay"
                />
                <span
                  v-else
                  class="typography-display"
                  :class="styles.totalBalanceMask"
                >
                  {{ WALLET_BALANCE_MASK }}
                </span>
              </button>
            </div>
          </section>

          <div :class="styles.sectionDividerInset">
            <EgDivider type="page" direction="horizontal" />
          </div>

          <section :class="styles.currencySection">
            <div :class="styles.sectionHeadingRow">
              <h2 class="typography-body-small-strong" :class="styles.sectionTitle">
                {{ ui('Currency') }}
              </h2>
              <WalletAssetsCurrencyManagementPicker
                :committed-value-keys="currencyManagementCommittedKeys"
                :trigger-class="styles.sectionHeadingAction"
                @confirm="onCurrencyManagementConfirm"
              >
                <span :class="styles.sectionHeadingActionLabel">
                  {{ ui('Currency Management') }}
                </span>
                <EgIcon
                  :class="styles.sectionHeadingActionIcon"
                  name="eds-list-editor"
                  size="sm"
                  aria-hidden="true"
                />
              </WalletAssetsCurrencyManagementPicker>
            </div>

            <div :class="styles.currencyAccountRows">
              <div
                v-for="row in WALLET_ASSETS_LIST_ROWS"
                :key="row.id"
                :class="styles.currencyAccountRowGroup"
              >
              <article
                :class="[
                  styles.currencyAccountRow,
                  row.multichain && styles.currencyAccountRowExpandable,
                  row.multichain && isRowExpanded(row) && styles.currencyAccountRowExpanded,
                ]"
                :role="row.multichain ? 'button' : undefined"
                :tabindex="row.multichain ? 0 : undefined"
                :aria-expanded="row.multichain ? isRowExpanded(row) : undefined"
                @click="row.multichain ? toggleRowExpanded(row) : undefined"
                @keydown.enter.prevent="row.multichain ? toggleRowExpanded(row) : undefined"
                @keydown.space.prevent="row.multichain ? toggleRowExpanded(row) : undefined"
              >
                <div :class="styles.currencyAccountLeading">
                  <span :class="styles.currencyCryptoHost">
                    <EgCrypto :name="row.cryptoName" size="md" fit />
                  </span>
                  <div :class="styles.currencyAccountCopy">
                    <div :class="styles.currencyAccountTextStack">
                      <div :class="styles.currencyAccountTitleRow">
                        <span class="typography-body-medium">{{ row.displayName }}</span>
                        <EgTag
                          v-if="row.multichain"
                          size="sm"
                          system-type="stroke-subtle"
                          truncate
                        >
                          {{ ui('Multi-chain') }}
                        </EgTag>
                      </div>
                      <div :class="styles.balanceMetaRow">
                        <p :class="styles.balanceLine">
                          <template v-if="balanceAmountVisible">
                            {{ row.amountText }} ≈
                            {{ formatFiatUsdDisplayFromApprox(row.fiatApprox) }}
                          </template>
                          <template v-else>{{ WALLET_ROW_AMOUNT_MASK }}</template>
                        </p>
                        <span :class="styles.assetStatusSegment" @click.stop>
                          {{ maskableAmountText(assetAvailabilityLabels(row).available) }}
                          {{ ui('Wallet Asset Available Short') }}
                        </span>
                        <EgDivider type="navigator" direction="vertical" />
                        <span :class="styles.assetStatusSegment" @click.stop>
                          {{ maskableAmountText(assetAvailabilityLabels(row).processing) }}
                          {{ ui('Wallet Asset Processing Short') }}
                        </span>
                        <EgDivider type="navigator" direction="vertical" />
                        <span :class="styles.assetStatusSegment" @click.stop>
                          {{ maskableAmountText(assetAvailabilityLabels(row).collectible) }}
                          {{ ui('Wallet Asset Collectible Short') }}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div
                  :class="styles.currencyAccountTrailing"
                  @click="onCurrencyRowTrailingClick(row, $event)"
                >
                  <WalletAssetNetworkActions
                    v-if="row.showSendCollect"
                    :collect-enabled="row.collectEnabled !== false"
                    @send="onAssetSend(row)"
                  />
                  <EgIcon
                    v-else-if="row.multichain"
                    :class="styles.expandIcon"
                    :name="expandIconName(row)"
                    size="md"
                    aria-hidden="true"
                  />
                </div>
              </article>

                <ul
                  v-if="row.multichain && isRowExpanded(row) && row.networks?.length"
                  :class="styles.networkList"
                >
                  <li
                    v-for="(network, networkIndex) in row.networks"
                    :key="`${row.id}-${networkIndex}`"
                    :class="styles.networkRow"
                  >
                    <div :class="styles.networkLeading">
                      <span :class="styles.networkCryptoHost">
                        <EgCrypto
                          :name="network.networkCryptoName ?? row.cryptoName"
                          fit
                        />
                      </span>
                      <div :class="styles.networkCopy">
                        <span :class="styles.networkTitle">
                          {{ network.networkLabel }}
                        </span>
                        <div :class="styles.balanceMetaRow">
                          <p :class="styles.balanceLine">
                            <template v-if="balanceAmountVisible">
                              <template v-if="isWalletAssetAmountZero(network.amountText)">
                                {{ network.amountText }}
                              </template>
                              <template v-else>
                                {{ network.amountText }} ≈
                                {{ formatFiatUsdDisplayFromApprox(network.fiatApprox) }}
                              </template>
                            </template>
                            <template v-else>{{ WALLET_ROW_AMOUNT_MASK }}</template>
                          </p>
                          <span :class="styles.assetStatusSegment" @click.stop>
                            {{
                              maskableAmountText(networkAvailabilityLabels(network).available)
                            }}
                            {{ ui('Wallet Asset Available Short') }}
                          </span>
                          <EgDivider type="navigator" direction="vertical" />
                          <span :class="styles.assetStatusSegment" @click.stop>
                            {{
                              maskableAmountText(networkAvailabilityLabels(network).processing)
                            }}
                            {{ ui('Wallet Asset Processing Short') }}
                          </span>
                          <EgDivider type="navigator" direction="vertical" />
                          <span :class="styles.assetStatusSegment" @click.stop>
                            {{
                              maskableAmountText(networkAvailabilityLabels(network).collectible)
                            }}
                            {{ ui('Wallet Asset Collectible Short') }}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div
                      :class="styles.networkTrailing"
                      @click.stop
                    >
                      <WalletAssetNetworkActions
                        button-size="sm"
                        :collect-enabled="resolveWalletAssetNetworkCollectEnabled(network)"
                        @send="onAssetSend(row, network)"
                      />
                    </div>
                  </li>
                </ul>
              </div>
            </div>
          </section>
        </main>
      </div>
    </EgLayout>
  </div>
</template>