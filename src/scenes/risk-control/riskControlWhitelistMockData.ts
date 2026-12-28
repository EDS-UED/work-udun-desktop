import { FILTER_CURRENCY_PRESETS } from '@eds/desktop-components/organisms/filter/filterCurrencyPresets';
import type { PaymentEngineRecordRow } from '@/scenes/payment-engine/paymentEngineRecordConfigs';
import {
  resolveDemoWalletAddress,
  sideAddressPoolIndex,
} from '@/scenes/shared/egDataListMockData';
import { applyStellarXrplRecordRowVariants } from '@/scenes/shared/stellarXrpl/applyStellarXrplRecordRowVariants';
import type { CurrencyRowPreset } from '@/scenes/tasks/list-field/tasksListFieldCurrencyRowPresets';
import {
  resolveSampleAddressForSymbol,
  resolveSubAddressAddressFamily,
} from '@/scenes/tasks/list-field/listFieldCryptoSampleAddresses';
import { compareDataListFilterCurrencyLabels } from '@/scenes/shared/dataListFilterOptionUtils';
import { resolveWalletReceiveNativeNetworkForPreset } from '@/scenes/wallet/walletReceiveNativeNetworkRegistry';

/** 每个「币种 + 网络」槽至少展示的地址条数（与钱包 · 地址列表 toolbar 选项同源）。 */
export const RISK_CONTROL_WHITELIST_ADDRESSES_PER_SLOT = 5;

export type RiskControlWhitelistCurrencyNetworkSlot = {
  currencyId: string;
  symbol: string;
  cryptoName: CurrencyRowPreset['cryptoName'];
  networkKey: string;
  networkLabel: string;
  /** 与钱包地址 toolbar 一致：仅多链（USDT / USDC / MNT）列表展示网络 Tag。 */
  showNetworkInList: boolean;
};

/** 与钱包 · 地址 EgCryptoTooltip 选项一致：FILTER_CURRENCY_PRESETS × 多链网络 / 原生主网。 */
export function listRiskControlWhitelistCurrencyNetworkSlots(): readonly RiskControlWhitelistCurrencyNetworkSlot[] {
  const slots: RiskControlWhitelistCurrencyNetworkSlot[] = [];

  for (const option of FILTER_CURRENCY_PRESETS) {
    if (option.multiChain && option.networks && option.networks.length > 0) {
      for (const network of option.networks) {
        slots.push({
          currencyId: option.id,
          symbol: option.label,
          cryptoName: option.cryptoName,
          networkKey: network.key,
          networkLabel: network.label,
          showNetworkInList: true,
        });
      }
      continue;
    }

    const native = resolveWalletReceiveNativeNetworkForPreset(option);
    slots.push({
      currencyId: option.id,
      symbol: option.label,
      cryptoName: option.cryptoName,
      networkKey: native.id,
      networkLabel: native.label,
      showNetworkInList: false,
    });
  }

  return slots;
}

function compareWhitelistSlotOrder(
  left: RiskControlWhitelistCurrencyNetworkSlot,
  right: RiskControlWhitelistCurrencyNetworkSlot,
): number {
  const bySymbol = compareDataListFilterCurrencyLabels(left.symbol, right.symbol);
  if (bySymbol !== 0) return bySymbol;
  return left.networkLabel.localeCompare(right.networkLabel, undefined, {
    sensitivity: 'base',
    numeric: true,
  });
}

const WHITELIST_CURRENCY_NETWORK_SLOTS = listRiskControlWhitelistCurrencyNetworkSlots()
  .slice()
  .sort(compareWhitelistSlotOrder);

export const RISK_CONTROL_WHITELIST_RECORD_ROW_COUNT =
  WHITELIST_CURRENCY_NETWORK_SLOTS.length * RISK_CONTROL_WHITELIST_ADDRESSES_PER_SLOT;

function buildAddressBookRecordId(rowIndex: number): string {
  return `WL-${String(rowIndex + 1).padStart(5, '0')}`;
}

function resolveAddressBookAlias(globalRowIndex: number): string | undefined {
  if (globalRowIndex % 11 === 0) return 'Mr. Wang';
  if (globalRowIndex % 13 === 4) return '王总';
  if (globalRowIndex % 17 === 8) return '赵总';
  return undefined;
}

function buildWhitelistRowForSlot(
  slotIndex: number,
  slot: RiskControlWhitelistCurrencyNetworkSlot,
  variantIndex: number,
): PaymentEngineRecordRow {
  const globalRowIndex = slotIndex * RISK_CONTROL_WHITELIST_ADDRESSES_PER_SLOT + variantIndex;
  const addressFamily = resolveSubAddressAddressFamily(slot.symbol, slot.networkLabel);
  const poolIndex = sideAddressPoolIndex('to', globalRowIndex + 1 + slotIndex * 3);
  const address =
    resolveSampleAddressForSymbol(slot.symbol, poolIndex, addressFamily)
    || resolveDemoWalletAddress(
      globalRowIndex,
      {
        symbol: slot.symbol,
        cryptoName: slot.cryptoName,
        showNetwork: Boolean(slot.networkLabel),
        networkLabel: slot.networkLabel,
        addressFamily,
      },
      'to',
    );

  const id = buildAddressBookRecordId(globalRowIndex);
  const base: PaymentEngineRecordRow = {
    id,
    merchantOrderId: id,
    status: 'success',
    createdAt: '2032-10-23 12:22:54',
    receivedAmount: '0',
    orderAmount: '0',
    orderSymbol: slot.symbol,
    receivedSymbol: slot.symbol,
    currencySymbol: slot.symbol,
    currencyCryptoName: slot.cryptoName,
    currencyShowNetwork: slot.showNetworkInList,
    currencyNetwork: slot.networkLabel,
    networkLabel: slot.networkLabel,
    walletToAddress: address,
    walletToAlias: resolveAddressBookAlias(globalRowIndex),
  };

  return applyStellarXrplRecordRowVariants(
    base,
    variantIndex,
    slot.symbol,
    slot.networkLabel,
  );
}

let cachedWhitelistRows: PaymentEngineRecordRow[] | null = null;

export function buildRiskControlWhitelistRows(
  requestedCount = RISK_CONTROL_WHITELIST_RECORD_ROW_COUNT,
): PaymentEngineRecordRow[] {
  if (!cachedWhitelistRows) {
    cachedWhitelistRows = WHITELIST_CURRENCY_NETWORK_SLOTS.flatMap((slot, slotIndex) =>
      Array.from({ length: RISK_CONTROL_WHITELIST_ADDRESSES_PER_SLOT }, (_, variantIndex) =>
        buildWhitelistRowForSlot(slotIndex, slot, variantIndex),
      ),
    );
  }

  const safeCount = Math.max(0, Math.min(requestedCount, cachedWhitelistRows.length));
  return cachedWhitelistRows.slice(0, safeCount);
}