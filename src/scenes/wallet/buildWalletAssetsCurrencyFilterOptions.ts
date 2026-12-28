import type { EgFilterFieldCurrencyOption } from '@eds/desktop-components';
import {
  FILTER_CURRENCY_PRESETS,
  type FilterCurrencyPreset,
} from '@eds/desktop-components/organisms/filter/filterCurrencyPresets';
import {
  mapRowNetworkLabelToFilterKey,
  resolveCanonicalEgFilterNetworkKey,
} from '@/scenes/shared/mapRowNetworkLabelToFilterKey';
import {
  WALLET_ASSETS_LIST_ROWS,
  resolveWalletAssetAvailabilityDisplay,
  type WalletAssetListRow,
  type WalletAssetNetworkBreakdown,
} from './walletAssetsMockData';

const WALLET_ASSET_CURRENCY_ID_PREFIX = 'wallet-asset-';

function resolveFilterPresetForAssetRow(row: WalletAssetListRow): FilterCurrencyPreset | undefined {
  const normalizedSymbol = row.symbol.trim().toUpperCase();
  if (normalizedSymbol) {
    const bySymbol = FILTER_CURRENCY_PRESETS.find(
      (preset) => preset.label.trim().toUpperCase() === normalizedSymbol,
    );
    if (bySymbol) return bySymbol;
  }
  return FILTER_CURRENCY_PRESETS.find((preset) => preset.cryptoName === row.cryptoName);
}

/** 与 EgCryptoTooltip v-model 的 currencyId 对齐；无 Filter catalog 行时回落资产 row id。 */
export function resolveWalletAssetCurrencyId(row: WalletAssetListRow): string {
  const preset = resolveFilterPresetForAssetRow(row);
  if (preset) return preset.id;
  return `${WALLET_ASSET_CURRENCY_ID_PREFIX}${row.id}`;
}

function isWalletAssetCurrencyId(currencyId: string): boolean {
  return currencyId.startsWith(WALLET_ASSET_CURRENCY_ID_PREFIX);
}

function resolveWalletAssetRowIdFromCurrencyId(currencyId: string): string | undefined {
  const trimmed = currencyId.trim();
  if (!isWalletAssetCurrencyId(trimmed)) return undefined;
  return trimmed.slice(WALLET_ASSET_CURRENCY_ID_PREFIX.length) || undefined;
}

type WalletAssetFilterNetwork = NonNullable<EgFilterFieldCurrencyOption['networks']>[number];

function mapAssetNetworksToFilterOptions(
  networks: readonly WalletAssetNetworkBreakdown[],
): WalletAssetFilterNetwork[] {
  const seenNetworkKeys = new Set<string>();
  return networks
    .map((network) => mapAssetNetworkToFilterOption(network))
    .filter((network): network is WalletAssetFilterNetwork => {
      if (!network || seenNetworkKeys.has(network.key)) return false;
      seenNetworkKeys.add(network.key);
      return true;
    });
}

function mapAssetNetworkToFilterOption(
  network: WalletAssetNetworkBreakdown,
): WalletAssetFilterNetwork | null {
  const mappedKey = mapRowNetworkLabelToFilterKey(network.networkLabel);
  if (!mappedKey) return null;
  const key = resolveCanonicalEgFilterNetworkKey(mappedKey);
  return {
    key,
    label: network.networkLabel,
    cryptoName: network.networkCryptoName ?? 'eds-btc-bitcoin',
  };
}

/** 资产页子网络行 → 发送 / 接收预填 networkId（与 EgCryptoTooltip 级联一致）。 */
export function resolveWalletAssetNetworkFilterKey(
  network: Pick<WalletAssetNetworkBreakdown, 'networkLabel' | 'networkCryptoName'>,
): string | null {
  const mapped = mapAssetNetworkToFilterOption({
    networkLabel: network.networkLabel,
    amountText: '',
    fiatApprox: '',
    networkCryptoName: network.networkCryptoName,
  });
  return mapped?.key ?? null;
}

/**
 * 钱包资产列表种子 → EgCryptoTooltip / 发送币种+网络级联选项（与资产页币种区一致）。
 */
export function buildWalletAssetsCurrencyFilterOptions(
  rows: readonly WalletAssetListRow[] = WALLET_ASSETS_LIST_ROWS,
): EgFilterFieldCurrencyOption[] {
  const options: EgFilterFieldCurrencyOption[] = [];

  for (const row of rows) {
    const preset = resolveFilterPresetForAssetRow(row);
    const currencyId = resolveWalletAssetCurrencyId(row);
    const mappedNetworks =
      row.multichain && row.networks?.length
        ? mapAssetNetworksToFilterOptions(row.networks)
        : [];

    if (mappedNetworks.length > 1) {
      options.push({
        id: currencyId,
        label: row.symbol,
        cryptoName: row.cryptoName,
        multiChain: true,
        modeTag: preset?.modeTag ?? '多链',
        messageText: String(mappedNetworks.length),
        networks: mappedNetworks,
      });
      continue;
    }

    options.push({
      id: currencyId,
      label: row.symbol,
      cryptoName: row.cryptoName,
    });
  }

  return options;
}

export function resolveWalletAssetsCurrencyFilterOptionById(
  currencyId: string | null | undefined,
  rows: readonly WalletAssetListRow[] = WALLET_ASSETS_LIST_ROWS,
): EgFilterFieldCurrencyOption | undefined {
  const trimmed = currencyId?.trim() ?? '';
  if (!trimmed) return undefined;
  return buildWalletAssetsCurrencyFilterOptions(rows).find((option) => option.id === trimmed);
}

export function walletAssetsCurrencyFilterOptionToPreset(
  option: EgFilterFieldCurrencyOption,
): FilterCurrencyPreset {
  return {
    id: option.id,
    label: option.label,
    cryptoName: option.cryptoName,
    multiChain: option.multiChain,
    modeTag: option.modeTag,
    messageText: option.messageText,
    networks: option.networks,
  };
}

function stripGroupedAvailabilityAmount(display: string): string {
  const normalized = display.trim().replace(/,/g, '');
  return normalized || '0';
}

/** 发送页「可用」与资产页同币种+网络行的可用币量一致（无千分位，供再 format）。 */
export function resolveWalletAssetAvailableBalanceForSend(
  currencyId: string | null | undefined,
  networkId: string | null | undefined,
  rows: readonly WalletAssetListRow[] = WALLET_ASSETS_LIST_ROWS,
): string | null {
  const cid = currencyId?.trim() ?? '';
  const nid = networkId?.trim() ?? '';
  if (!cid || !nid) return null;

  const assetRow = resolveWalletAssetRowByFilterCurrencyId(cid, rows);
  if (!assetRow) return null;

  if (assetRow.multichain && assetRow.networks?.length) {
    const network = assetRow.networks.find(
      (row) => resolveWalletAssetNetworkFilterKey(row) === nid,
    );
    if (!network) return null;
    return stripGroupedAvailabilityAmount(
      resolveWalletAssetAvailabilityDisplay(network).available,
    );
  }

  const option = resolveWalletAssetsCurrencyFilterOptionById(cid, rows);
  const mappedNetworks = option?.networks;
  if (mappedNetworks?.length && !mappedNetworks.some((row) => row.key === nid)) {
    return null;
  }

  return stripGroupedAvailabilityAmount(
    resolveWalletAssetAvailabilityDisplay(assetRow).available,
  );
}

export function resolveWalletAssetRowByFilterCurrencyId(
  currencyId: string,
  rows: readonly WalletAssetListRow[] = WALLET_ASSETS_LIST_ROWS,
): WalletAssetListRow | undefined {
  const trimmed = currencyId.trim();
  if (!trimmed) return undefined;

  const assetRowId = resolveWalletAssetRowIdFromCurrencyId(trimmed);
  if (assetRowId) {
    return rows.find((row) => row.id === assetRowId);
  }

  return rows.find((row) => resolveWalletAssetCurrencyId(row) === trimmed);
}