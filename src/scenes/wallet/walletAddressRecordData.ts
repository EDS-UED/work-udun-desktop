import type { PaymentEngineRecordRow } from '@/scenes/payment-engine/paymentEngineRecordConfigs';
import { formatGroupedTrimmedAmount } from '@/utils/formatGroupedDisplay';
import {
  buildWaasStandardRecordRows,
  resolveWaasStandardRecordRowCount,
} from '@/scenes/waas-project/waasStandardRecordData';
import type { WaasSubAddressCurrencySelection } from '@/scenes/waas-project/waasSubAddressCurrencyPickerData';
import type { WalletAddressCurrencySelection } from './walletAddressCurrencyPickerData';

export type AddressToolbarCurrencySelection =
  | WalletAddressCurrencySelection
  | WaasSubAddressCurrencySelection;
import { applyStellarXrplRecordRowVariants } from '@/scenes/shared/stellarXrpl/applyStellarXrplRecordRowVariants';

const SUB_ADDRESS_LIST_MENU_ITEM = 'Sub-Address' as const;

/**
 * 比特币三形态地址（主网 P2PKH / P2SH / bech32，区块浏览器可查）。
 * 仅列表第 2、3 行展示 3… / bc1…，其余 BTC 行用 legacy 1…。
 */
const WALLET_BTC_ADDRESS_LEGACY = '1BvBMSEYstWetqTFn5Au4m4GFg7xJaNVN2';
const WALLET_BTC_ADDRESS_NESTED_SEGWIT = '3J98t1WpEZ73CNmYviecrnyiWrnqRhWNLy';
const WALLET_BTC_ADDRESS_NATIVE_SEGWIT =
  'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh';

/** 主网 legacy（1…）真实样本：bitcoin.design / Bitcoin.com Explorer 等文档常用地址。 */
const WALLET_BTC_LEGACY_ADDRESS_POOL: readonly string[] = [
  WALLET_BTC_ADDRESS_LEGACY,
  '1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa',
  '1FeexV6bAHiv8ubZqqoyW9OakTGGxtHDZ',
  '1P5ZEDWTKTFGxQjZphgWPpegbPDgkRycGu',
  '1Cd8nZHAYFH7ZG8aJ1wfhCXhHuxzeRtqoB',
];

function resolveWalletBtcLegacyAddress(rowIndex: number): string {
  if (rowIndex === 0) return WALLET_BTC_LEGACY_ADDRESS_POOL[0];
  const slot = Math.max(0, rowIndex - 3);
  return WALLET_BTC_LEGACY_ADDRESS_POOL[(slot + 1) % WALLET_BTC_LEGACY_ADDRESS_POOL.length];
}

export function resolveWalletAddressRecordRowCount(): number {
  return resolveWaasStandardRecordRowCount(SUB_ADDRESS_LIST_MENU_ITEM);
}

function resolveWalletAddressDefaultTags(
  rowIndex: number,
  currency?: AddressToolbarCurrencySelection,
): {
  walletAddressDefaultPayout: boolean;
  walletAddressDefaultPayment: boolean;
} {
  const isBtc = currency?.symbol?.toUpperCase() === 'BTC';
  if (isBtc) {
    if (rowIndex === 0) {
      return { walletAddressDefaultPayout: true, walletAddressDefaultPayment: true };
    }
    return { walletAddressDefaultPayout: false, walletAddressDefaultPayment: false };
  }
  if (rowIndex === 0) {
    return { walletAddressDefaultPayout: true, walletAddressDefaultPayment: true };
  }
  return { walletAddressDefaultPayout: false, walletAddressDefaultPayment: false };
}

function resolveWalletAddressAvailabilityAmounts(
  rowIndex: number,
  balanceRaw: string,
): { available: string; processing: string } {
  const balance = balanceRaw.trim() || '0';
  if (rowIndex === 0) {
    return {
      available: formatGroupedTrimmedAmount(balance),
      processing: formatGroupedTrimmedAmount('0.00012'),
    };
  }
  if (rowIndex === 1) {
    return {
      available: formatGroupedTrimmedAmount(balance),
      processing: formatGroupedTrimmedAmount('0.00005'),
    };
  }
  return {
    available: formatGroupedTrimmedAmount(balance),
    processing: formatGroupedTrimmedAmount('0'),
  };
}

function applyWalletBtcAddressVariants(
  row: PaymentEngineRecordRow,
  rowIndex: number,
  currency?: AddressToolbarCurrencySelection,
): PaymentEngineRecordRow {
  if (currency?.symbol?.toUpperCase() !== 'BTC') {
    return row;
  }
  if (rowIndex === 1) {
    return {
      ...row,
      walletFromAddress: WALLET_BTC_ADDRESS_NESTED_SEGWIT,
      walletAddressSegwitTagKey: 'Nested SegWit',
    };
  }
  if (rowIndex === 2) {
    return {
      ...row,
      walletFromAddress: WALLET_BTC_ADDRESS_NATIVE_SEGWIT,
      walletAddressSegwitTagKey: 'Native SegWit',
    };
  }
  return {
    ...row,
    walletFromAddress: resolveWalletBtcLegacyAddress(rowIndex),
    walletAddressSegwitTagKey: undefined,
  };
}

function applyWalletStellarXrplVariants(
  row: PaymentEngineRecordRow,
  rowIndex: number,
  currency?: AddressToolbarCurrencySelection,
): PaymentEngineRecordRow {
  const symbol = currency?.symbol?.trim().toUpperCase() ?? '';
  const network = currency?.networkLabel?.trim() ?? '';
  return applyStellarXrplRecordRowVariants(row, rowIndex, symbol, network);
}

/** 钱包 · 地址列表 mock。 */
/** 钱包 · 地址与 WaaS · 子地址管理列表 mock（默认 Tag、BTC/Stellar 变体一致）。 */
export function buildWalletAddressRecordRows(
  count = resolveWalletAddressRecordRowCount(),
  currency?: AddressToolbarCurrencySelection,
): PaymentEngineRecordRow[] {
  const rows = buildWaasStandardRecordRows(SUB_ADDRESS_LIST_MENU_ITEM, count, currency);
  return rows.map((row, rowIndex) => {
    const withBtc = applyWalletBtcAddressVariants(row, rowIndex, currency);
    const withNonEvm = applyWalletStellarXrplVariants(withBtc, rowIndex, currency);
    const balance = withNonEvm.subAddressBalance ?? withNonEvm.orderAmount;
    const { available, processing } = resolveWalletAddressAvailabilityAmounts(rowIndex, balance);
    const defaultTags = resolveWalletAddressDefaultTags(rowIndex, currency);
    return {
      ...withNonEvm,
      subAddressAvailableAmount: available,
      subAddressProcessingAmount: processing,
      ...defaultTags,
    };
  });
}