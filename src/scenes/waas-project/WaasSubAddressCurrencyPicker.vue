<script setup lang="ts">
import { computed } from 'vue';
import { EgCryptoTooltip } from '@eds/desktop-components';
import { buildToolbarCryptoPickerModelValue } from '@/scenes/shared/buildToolbarCryptoPickerModelValue';
import { parseWaasSubAddressCurrencyPickerValue } from './buildWaasSubAddressCurrencyFilterOptions';
import { DEFAULT_MULTICHAIN_NETWORK_KEY } from '@/scenes/shared/defaultMultichainNetworkKey';
import { resolveWalletReceiveNativeNetworkForPreset } from '@/scenes/wallet/walletReceiveNativeNetworkRegistry';
import { resolveWalletAssetRowByFilterCurrencyId } from '@/scenes/wallet/buildWalletAssetsCurrencyFilterOptions';
import { WALLET_ASSETS_CURRENCY_PICKER_OPTIONS } from '@/scenes/wallet/walletAssetsCurrencyPickerOptions';
import {
  normalizeWalletAddressCurrencySelection,
  resolveWalletAddressCurrencyOption,
} from '@/scenes/wallet/walletAddressCurrencyPickerData';
import { useWaasSubAddressCurrencySelection } from './useWaasSubAddressCurrencySelection';
import styles from './WaasSubAddressCurrencyPicker.module.css';

const currencyOptions = WALLET_ASSETS_CURRENCY_PICKER_OPTIONS;

const { selection, setSelection } = useWaasSubAddressCurrencySelection();

const pickerValue = computed({
  get: () =>
    buildToolbarCryptoPickerModelValue(
      selection.value.currencyKey,
      selection.value.networkKey,
    ),
  set: (raw: string) => {
    const { currencyKey, networkKey } = parseWaasSubAddressCurrencyPickerValue(raw);
    const option = currencyOptions.find((item) => item.id === currencyKey);
    if (!option) return;

    const network = networkKey
      ? option.networks?.find((item) => item.key === networkKey)
      : option.multiChain
        ? option.networks?.find((item) => item.key === DEFAULT_MULTICHAIN_NETWORK_KEY)
          ?? option.networks?.[0]
        : undefined;

    const filterPreset = resolveWalletAddressCurrencyOption(currencyKey);
    const native =
      !network && !option.multiChain && filterPreset
        ? resolveWalletReceiveNativeNetworkForPreset(filterPreset)
        : null;

    const assetRow = resolveWalletAssetRowByFilterCurrencyId(currencyKey);
    setSelection(
      normalizeWalletAddressCurrencySelection({
        currencyKey: option.id,
        symbol: assetRow?.symbol ?? option.label,
        cryptoName: (assetRow?.cryptoName ?? option.cryptoName) as typeof selection.value.cryptoName,
        networkKey: network?.key ?? native?.id ?? '',
        networkLabel: network?.label ?? native?.label ?? '',
      }),
    );
  },
});
</script>

<template>
  <div :class="styles.root">
    <EgCryptoTooltip
      v-model="pickerValue"
      :class="styles.toolbarPicker"
      :currency-options="currencyOptions"
      trigger-style="text"
      trigger-width-mode="trigger"
      module-menu-title
      menu-height-mode="adaptive"
      boundary-selector=".app-preview"
      cascade-placement="auto"
      picker-align="start"
      :close-on-scroll="false"
    />
  </div>
</template>