import type { EgFilterFieldCurrencyOption } from '@eds/desktop-components';
import { FILTER_CURRENCY_PRESETS } from '@eds/desktop-components/organisms/filter/filterCurrencyPresets';
import { FILTER_NETWORK_TOOLTIP_OPTIONS } from '@eds/desktop-components/organisms/filter/filterNetworkTooltipPresets';
import { WALLET_ASSETS_CURRENCY_PICKER_OPTIONS } from './walletAssetsCurrencyPickerOptions';
import {
  resolveWalletReceiveNativeNetworkForPreset,
  WALLET_RECEIVE_MULTICHAIN_NETWORKS,
} from './walletReceiveNativeNetworkRegistry';

/**
 * 发送页 · 币种+网络一步 · EgCryptoTooltip 级联（与 Filter / WaaS 工具栏同源 networks）。
 */
/** 接收页 EgNetworkTooltip · 与 Showcase network-picker 同源（勿改用 AML_QUERY_NETWORK 手写浮层）。 */
export function buildWalletSendNetworkTooltipOptions(): readonly EgFilterFieldCurrencyOption[] {
  return FILTER_NETWORK_TOOLTIP_OPTIONS;
}

/** 仅选网络时派生币种：多链行默认 USDT；单链币对齐 native network key。 */
export function resolveWalletSendCurrencyIdForNetworkKey(networkKey: string): string | null {
  const trimmed = networkKey.trim();
  if (!trimmed) return null;

  const usdtPreset = FILTER_CURRENCY_PRESETS.find((preset) => preset.label === 'USDT');
  if (
    usdtPreset
    && WALLET_RECEIVE_MULTICHAIN_NETWORKS.some((network) => network.key === trimmed)
  ) {
    return usdtPreset.id;
  }

  for (const preset of FILTER_CURRENCY_PRESETS) {
    if (preset.multiChain) continue;
    const native = resolveWalletReceiveNativeNetworkForPreset(preset);
    if (native.id === trimmed) return preset.id;
  }

  return usdtPreset?.id ?? null;
}

export function buildWalletSendCurrencyNetworkFilterOptions(): EgFilterFieldCurrencyOption[] {
  return WALLET_ASSETS_CURRENCY_PICKER_OPTIONS;
}

/**
 * 其它场景（如筛选演示）· 仅币种、不含 networks 级联。
 * 接收第一步用 {@link buildWalletSendNetworkTooltipOptions} + EgNetworkTooltip；
 * 发送第一步用 {@link buildWalletSendCurrencyNetworkFilterOptions} + EgCryptoTooltip。
 */
export function buildWalletReceiveCurrencyFilterOptions(): EgFilterFieldCurrencyOption[] {
  return FILTER_CURRENCY_PRESETS.map((preset) => {
    if (preset.multiChain) {
      return {
        id: preset.id,
        label: preset.label,
        cryptoName: preset.cryptoName,
        multiChain: true,
        modeTag: preset.modeTag,
        messageText: String(WALLET_RECEIVE_MULTICHAIN_NETWORKS.length),
      };
    }
    return {
      id: preset.id,
      label: preset.label,
      cryptoName: preset.cryptoName,
      chainTagLabel: preset.chainTagLabel,
    };
  });
}