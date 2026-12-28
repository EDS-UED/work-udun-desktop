import { mapRowNetworkLabelToFilterKey } from '@/scenes/shared/mapRowNetworkLabelToFilterKey';
import type { StellarXrplAddressContext } from '@/scenes/shared/stellarXrpl/stellarXrplTypes';
import type { WalletAddressCurrencySelection } from './walletAddressCurrencyPickerData';
import {
  resolveWalletReceiveCurrencyPreset,
  resolveWalletReceiveNetworkOptions,
} from './walletReceiveMockData';
import { resolveWalletReceiveNativeNetworkForPreset } from './walletReceiveNativeNetworkRegistry';
import type { WalletAssetListRow, WalletAssetNetworkBreakdown } from './walletAssetsMockData';
import {
  resolveWalletAssetCurrencyId,
  resolveWalletAssetNetworkFilterKey,
} from './buildWalletAssetsCurrencyFilterOptions';
import type { WalletSendInitiationModule } from './walletSendInitiationModule';
import type { WalletSendPrefill } from './walletShellNavigation';

export function resolveWalletSendNetworkId(
  currencyId: string,
  networkLabel?: string,
): string | null {
  const preset = resolveWalletReceiveCurrencyPreset(currencyId);
  if (!preset) return null;

  const options = resolveWalletReceiveNetworkOptions(currencyId);

  if (networkLabel?.trim()) {
    const label = networkLabel.trim();
    const filterKey =
      mapRowNetworkLabelToFilterKey(label)
      ?? mapRowNetworkLabelToFilterKey(label.replace(/mantel/i, 'mantle'));
    if (filterKey && options.some((row) => row.id === filterKey)) {
      return filterKey;
    }
    if (filterKey) return filterKey;

    const normalized = label.toLowerCase();
    const byLabel = options.find((row) => row.label.trim().toLowerCase() === normalized);
    if (byLabel) return byLabel.id;

    const fuzzy = options.find((row) => {
      const candidate = row.label.trim().toLowerCase();
      return candidate.includes(normalized) || normalized.includes(candidate);
    });
    if (fuzzy) return fuzzy.id;
  }

  if (options.length === 1) {
    return options[0]?.id ?? null;
  }

  if (!preset.multiChain) {
    return resolveWalletReceiveNativeNetworkForPreset(preset).id;
  }

  return null;
}

export function buildWalletSendPrefillFromAssetRow(
  row: WalletAssetListRow,
  network?: WalletAssetNetworkBreakdown,
): WalletSendPrefill | null {
  const currencyId = resolveWalletAssetCurrencyId(row).trim();
  if (!currencyId) return null;

  const networkId = network
    ? resolveWalletAssetNetworkFilterKey(network)
      ?? resolveWalletSendNetworkId(currencyId, network.networkLabel)
    : resolveWalletSendNetworkId(currencyId, undefined);
  if (!networkId) return null;

  return {
    currencyId,
    networkId,
    initiationModule: 'wallet',
  };
}

export function buildWalletSendPrefillFromAddressToolbar(
  selection: Pick<WalletAddressCurrencySelection, 'currencyKey' | 'networkKey'>,
  options?: {
    senderAddress?: string;
    senderAlias?: string;
    stellarXrplContext?: StellarXrplAddressContext;
    initiationModule?: WalletSendInitiationModule;
  },
): WalletSendPrefill {
  const senderAddress = options?.senderAddress?.trim();
  const senderAlias = options?.senderAlias?.trim();
  return {
    currencyId: selection.currencyKey,
    networkId: selection.networkKey,
    stellarXrplContext: options?.stellarXrplContext,
    senderAddress: senderAddress || undefined,
    senderAlias: senderAlias || undefined,
    initiationModule:
      options?.initiationModule === 'waas' ? 'waas' : 'wallet',
  };
}