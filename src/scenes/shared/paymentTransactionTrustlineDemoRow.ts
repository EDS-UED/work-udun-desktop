import type { PaymentEngineRecordRow } from '@/scenes/payment-engine/paymentEngineRecordConfigs';
import { formatOrderFiatUsdApprox } from '@/scenes/shared/formatCryptoOrderFiatUsd';
import { resolveDemoWalletAddress, resolveVerifiedTxHashForRow } from '@/scenes/shared/egDataListMockData';
import { applyStellarXrplRecordRowVariants } from '@/scenes/shared/stellarXrpl/applyStellarXrplRecordRowVariants';
import { buildStellarXrplPendingTrustlineTokens } from '@/scenes/shared/stellarXrpl/stellarXrplTrustlineDemoTokens';
import type { StellarXrplLedger } from '@/scenes/shared/stellarXrpl/stellarXrplTypes';
import type { CurrencyRowPreset } from '@/scenes/tasks/list-field/tasksListFieldCurrencyRowPresets';
import {
  resolvePaymentTransactionListContractAddress,
} from '@/scenes/shared/tokenContractCatalog';
import { resolveCryptoNameFromSymbol } from '@/scenes/tasks/list-field/listFieldCryptoResolve';
import { EMPTY_DISPLAY } from '@/utils/formatEmptyDisplay';

/** 交易记录 · 建立资产信任演示行（0-based 2 / 3 ↔ 链上操作场景 · 详情「建立信任币种」）。 */
export const PAYMENT_TRANSACTION_TRUSTLINE_DEMO_ROW_INDICES = [2, 3] as const;

const PAYMENT_TRANSACTION_USDT_STELLAR_ROW_INDEX = 0;
const PAYMENT_TRANSACTION_USDT_XRPL_ROW_INDEX = 4;

const PAYMENT_TRANSACTION_USDT_STELLAR_AMOUNT = '127339.0021';
const PAYMENT_TRANSACTION_USDT_XRPL_AMOUNT = '3.0072';

const PAYMENT_TRANSACTION_USDT_STELLAR_PRESET: CurrencyRowPreset = {
  symbol: 'USDT',
  cryptoName: 'eds-usdt-tether usd',
  showNetwork: true,
  networkLabel: 'Stellar',
  addressFamily: 'xlm',
};

const PAYMENT_TRANSACTION_USDT_XRPL_PRESET: CurrencyRowPreset = {
  symbol: 'USDT',
  cryptoName: 'eds-usdt-tether usd',
  showNetwork: true,
  networkLabel: 'XRP Ledger',
  addressFamily: 'xrp',
};

const PAYMENT_TRANSACTION_XLM_SHOWCASE_ROW_INDEX = 2;
const PAYMENT_TRANSACTION_XRP_SHOWCASE_ROW_INDEX = 3;

const PAYMENT_TRANSACTION_XLM_CURRENCY_PRESET: CurrencyRowPreset = {
  symbol: 'XLM',
  cryptoName: 'eds-xlm-stellar',
  showNetwork: false,
  networkLabel: 'Stellar',
  addressFamily: 'xlm',
};

const PAYMENT_TRANSACTION_XRP_CURRENCY_PRESET: CurrencyRowPreset = {
  symbol: 'XRP',
  cryptoName: 'eds-xrp-xrp-ledger',
  showNetwork: false,
  networkLabel: 'XRP Ledger',
  addressFamily: 'xrp',
};

const PAYMENT_TRANSACTION_XLM_SHOWCASE_AMOUNT = '0';
const PAYMENT_TRANSACTION_XRP_SHOWCASE_AMOUNT = '0';

type PaymentTransactionSpecialRow = {
  preset: CurrencyRowPreset;
  amount: string;
  nativeTrustlineLedger?: StellarXrplLedger;
};

function resolvePaymentTransactionSpecialRow(
  rowIndex: number,
): PaymentTransactionSpecialRow | undefined {
  if (rowIndex === PAYMENT_TRANSACTION_USDT_STELLAR_ROW_INDEX) {
    return {
      preset: PAYMENT_TRANSACTION_USDT_STELLAR_PRESET,
      amount: PAYMENT_TRANSACTION_USDT_STELLAR_AMOUNT,
    };
  }
  if (rowIndex === PAYMENT_TRANSACTION_USDT_XRPL_ROW_INDEX) {
    return {
      preset: PAYMENT_TRANSACTION_USDT_XRPL_PRESET,
      amount: PAYMENT_TRANSACTION_USDT_XRPL_AMOUNT,
    };
  }
  if (rowIndex === PAYMENT_TRANSACTION_XLM_SHOWCASE_ROW_INDEX) {
    return {
      preset: PAYMENT_TRANSACTION_XLM_CURRENCY_PRESET,
      amount: PAYMENT_TRANSACTION_XLM_SHOWCASE_AMOUNT,
      nativeTrustlineLedger: 'stellar',
    };
  }
  if (rowIndex === PAYMENT_TRANSACTION_XRP_SHOWCASE_ROW_INDEX) {
    return {
      preset: PAYMENT_TRANSACTION_XRP_CURRENCY_PRESET,
      amount: PAYMENT_TRANSACTION_XRP_SHOWCASE_AMOUNT,
      nativeTrustlineLedger: 'xrpl',
    };
  }
  return undefined;
}

function resolvePaymentTransactionTrustlineDemoSymbols(
  ledger: StellarXrplLedger,
  rowIndex: number,
): string[] {
  const tokenCount =
    rowIndex === PAYMENT_TRANSACTION_XLM_SHOWCASE_ROW_INDEX
      ? 1
      : rowIndex === PAYMENT_TRANSACTION_XRP_SHOWCASE_ROW_INDEX
        ? 2
        : 0;
  if (tokenCount <= 0) return [];
  return buildStellarXrplPendingTrustlineTokens(ledger)
    .slice(0, tokenCount)
    .map((token) => token.symbol);
}

export function isPaymentTransactionTrustlineDemoRowIndex(rowIndex: number): boolean {
  return (PAYMENT_TRANSACTION_TRUSTLINE_DEMO_ROW_INDICES as readonly number[]).includes(
    rowIndex,
  );
}

/** 建立资产信任 · 列表/详情无接收方（勿把 `—` 当地址展示）。 */
export function paymentTransactionRowShowsReceiverAddress(
  row: PaymentEngineRecordRow,
): boolean {
  if ((row.walletTrustlineTokenSymbols ?? []).length > 0) return false;
  const address = row.walletToAddress?.trim();
  return Boolean(address && address !== '—' && address !== '-' && address !== EMPTY_DISPLAY);
}

/** 列表接收方：无地址时显式 `--`，勿留空（否则会回填 Showcase 演示地址 / 别名）。 */
export function buildPaymentTransactionEmptyReceiverListFieldOverrides(): Record<string, string> {
  return {
    toAddress1: EMPTY_DISPLAY,
    toAlias1: '',
    toAddressCount: '1',
  };
}

/** 详情 / 列表币种：建立资产信任时展示被信任代币，而非链原生币（XLM / XRP）。 */
export function resolvePaymentTransactionTrustlineDetailCurrencyFields(
  row: PaymentEngineRecordRow,
): {
  amountCryptoSymbol: string;
  amountCryptoName: string;
  amountNetworkLabel: string;
} {
  const trustSymbols = (row.walletTrustlineTokenSymbols ?? [])
    .map((symbol) => symbol.trim())
    .filter(Boolean);
  const networkLabel = (row.currencyNetwork ?? row.networkLabel ?? '').trim();
  if (trustSymbols.length > 0) {
    const symbol = trustSymbols[0]!;
    return {
      amountCryptoSymbol: symbol,
      amountCryptoName: resolveCryptoNameFromSymbol(symbol) ?? symbol,
      amountNetworkLabel: networkLabel,
    };
  }
  const currencySymbol = row.currencySymbol ?? row.orderSymbol ?? '';
  return {
    amountCryptoSymbol: currencySymbol,
    amountCryptoName:
      row.currencyCryptoName?.trim()
      || resolveCryptoNameFromSymbol(currencySymbol)
      || '',
    amountNetworkLabel: row.currencyShowNetwork ? networkLabel : '',
  };
}

/** 详情接收方：钱包地址优先，否则代币合约地址。 */
export function resolvePaymentTransactionDetailReceiverAddress(
  row: PaymentEngineRecordRow,
): string {
  if (paymentTransactionRowShowsReceiverAddress(row)) {
    const wallet = row.walletToAddress?.trim();
    if (wallet && wallet !== EMPTY_DISPLAY) return wallet;
  }
  return resolvePaymentTransactionListContractAddress(row) ?? '';
}

/** 接收方列：钱包地址优先，否则代币合约地址（建立资产信任等）。 */
export function buildPaymentTransactionReceiverListFieldOverrides(
  row: PaymentEngineRecordRow,
): Record<string, string> {
  if ((row.walletTrustlineTokenSymbols ?? []).length > 0) {
    return buildPaymentTransactionEmptyReceiverListFieldOverrides();
  }

  if (paymentTransactionRowShowsReceiverAddress(row) && row.walletToAddress?.trim()) {
    return {
      toAddress1: row.walletToAddress.trim(),
      toAlias1: row.walletToAlias?.trim() ?? '',
      toAddressCount: '1',
    };
  }

  const contractAddress = resolvePaymentTransactionListContractAddress(row);
  if (contractAddress) {
    return {
      toAddress1: contractAddress,
      toAlias1: '',
      toAddressCount: '1',
    };
  }

  return buildPaymentTransactionEmptyReceiverListFieldOverrides();
}

/** Stellar / XRPL 原生币 + `walletTrustlineTokenSymbols`（详情「建立信任币种」）。 */
export function applyPaymentTransactionTrustlineDemoRow(
  row: PaymentEngineRecordRow,
  rowIndex: number,
): PaymentEngineRecordRow {
  const special = resolvePaymentTransactionSpecialRow(rowIndex);
  if (!special) return row;

  const { preset, amount, nativeTrustlineLedger } = special;
  const family = preset.addressFamily ?? 'evm';
  const withCurrency: PaymentEngineRecordRow = {
    ...row,
    currencySymbol: preset.symbol,
    currencyNetwork: preset.networkLabel,
    currencyShowNetwork: preset.showNetwork,
    currencyCryptoName: preset.cryptoName,
    orderSymbol: preset.symbol,
    receivedSymbol: preset.symbol,
    networkLabel: preset.networkLabel ?? '',
    walletFromAddress: resolveDemoWalletAddress(rowIndex, preset, 'from'),
    walletToAddress: nativeTrustlineLedger
      ? undefined
      : resolveDemoWalletAddress(rowIndex, preset, 'to'),
    txHash: resolveVerifiedTxHashForRow(rowIndex + 1, family),
  };

  const withNonEvm = applyStellarXrplRecordRowVariants(
    withCurrency,
    rowIndex,
    preset.symbol,
    preset.networkLabel,
  );

  const trustlineSymbols = nativeTrustlineLedger
    ? resolvePaymentTransactionTrustlineDemoSymbols(nativeTrustlineLedger, rowIndex)
    : [];

  const next: PaymentEngineRecordRow = {
    ...withNonEvm,
    orderAmount: amount,
    receivedAmount: amount,
    orderFiat: formatOrderFiatUsdApprox(amount, preset.symbol),
    ...(trustlineSymbols.length > 0
      ? { walletTrustlineTokenSymbols: trustlineSymbols }
      : {}),
  };

  if (!paymentTransactionRowShowsReceiverAddress(next)) {
    return { ...next, walletToAlias: undefined };
  }

  return next;
}