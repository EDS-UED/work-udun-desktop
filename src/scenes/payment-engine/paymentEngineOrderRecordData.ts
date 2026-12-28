import {
  buildDemoHexRecordId,
  resolveCurrencyRowPreset,
  resolveDemoAmountRowValues,
  resolveDemoWalletAddress,
  resolveEgDataListDemoRowIndex,
  EG_DATA_GRID_DEFAULT_ROW_COUNT,
  resolveShowcaseThenCompletedStatus,
} from '@/scenes/shared/egDataListMockData';
import { formatOrderFiatUsdApprox } from '@/scenes/shared/formatCryptoOrderFiatUsd';
import { formatGroupedDecimalAmount } from '@/utils/formatGroupedDisplay';
import type {
  PaymentEngineCallbackEventType,
  PaymentEngineCallbackStatus,
  PaymentEngineCallbackTriggerMode,
  PaymentEngineOrderStatus,
  PaymentEngineRecordRow,
} from './paymentEngineRecordConfigs';
import { resolveCallbackEventLabelKey } from './paymentEngineListFieldCustomize';
import { buildPaymentExceptionId } from './paymentEnginePaymentExceptionDetailData';
import { buildWalletPayoutThirdPartyBusinessNo } from './paymentEngineWalletPayoutDetailData';
import { RISK_CONTROL_WHITELIST_RECORD_ROW_COUNT } from '@/scenes/risk-control/riskControlWhitelistMockData';
/** @deprecated 使用 resolveEgDataListDemoRowIndex */
export const resolvePaymentEngineDemoRowIndex = resolveEgDataListDemoRowIndex;

/** WaaS / 支付引擎列表演示行数（分页 Total N Results）。 */
export const PAYMENT_ENGINE_RECORD_ROW_COUNT = EG_DATA_GRID_DEFAULT_ROW_COUNT;

/** @deprecated 回调列表与 WaaS 其它 EgDataList 同行数，使用 PAYMENT_ENGINE_RECORD_ROW_COUNT。 */
export const PAYMENT_ENGINE_CALLBACK_RECORD_ROW_COUNT = PAYMENT_ENGINE_RECORD_ROW_COUNT;

/** @deprecated 使用 PAYMENT_ENGINE_RECORD_ROW_COUNT */
export const PAYMENT_ORDER_RECORD_ROW_COUNT = PAYMENT_ENGINE_RECORD_ROW_COUNT;

/** 前 6 行依次展示完整订单状态；第 7 行起均为已转账。 */
export const PAYMENT_ORDER_RECORD_STATUS_SHOWCASE_COUNT = 6;

export const PAYMENT_ORDER_RECORD_MENU_ITEMS = new Set([
  'Order Record',
  'Payment Record',
]);

export const PAYMENT_EXCEPTION_RECORD_MENU_ITEMS = new Set(['Payment Exception Record']);

export const PAYMENT_CALLBACK_RECORD_MENU_ITEMS = new Set([
  'Callback Error',
  'History Callback',
]);

export const PAYMENT_SETTLEMENT_RECORD_MENU_ITEMS = new Set(['Settlement Record']);

export const PAYMENT_BULK_TRANSFER_RECORD_MENU_ITEMS = new Set(['Bulk Transfer Record']);

/** 列表「金额｜地址」合并列（EgListFieldAmount amount-address）。 */
export const PAYMENT_ENGINE_AMOUNT_ADDRESS_MENU_ITEMS = new Set([
  'Bulk Transfer Record',
  'Payment Exception Record',
  'Wallet Payout',
]);

export const PAYMENT_REFUND_RECORD_MENU_ITEMS = new Set([
  'Refund Record',
]);

export const PAYMENT_WALLET_PAYOUT_RECORD_MENU_ITEMS = new Set([
  'Wallet Payout',
  'Sub-Address Payout',
]);

export const PAYMENT_TRANSACTION_RECORD_MENU_ITEMS = new Set([
  'History',
  'Processing',
  'Wallet Transaction History',
  'Wallet Transaction Processing',
]);

/** WaaS / 钱包交易历史、交易中列表：详情顶栏「下载凭证」等（Processing 另含加速操作）。 */
export function isTransactionRecordDetailToolbarMenuItem(menuItem: string): boolean {
  return (
    menuItem === 'History'
    || menuItem === 'Processing'
    || menuItem === 'Wallet Transaction History'
    || menuItem === 'Wallet Transaction Processing'
  );
}

export function isTransactionRecordProcessingDetailMenuItem(menuItem: string): boolean {
  return menuItem === 'Processing' || menuItem === 'Wallet Transaction Processing';
}

export const PAYMENT_RULE_CONFIGURATION_MENU_ITEMS = new Set(['Rule Configuration']);

export const PAYMENT_API_COLLECTION_MENU_ITEMS = new Set(['API Collection']);

export const PAYMENT_COLLECTION_DETAIL_MENU_ITEMS = new Set(['Task Record']);

export const PAYMENT_COLLECTION_RECORD_MENU_ITEMS = new Set([
  'Collection History',
  'Collection Processing',
]);

/** 订单记录 showcase 行 index（0-based，与列表前 6 行状态 showcase 对齐）。 */
export const PAYMENT_ORDER_RECORD_INITIATED_SHOWCASE_ROW_INDEX = 0;
export const PAYMENT_ORDER_RECORD_ADDITIONAL_PAYMENT_SHOWCASE_ROW_INDEX = 1;
export const PAYMENT_ORDER_RECORD_PAID_SHOWCASE_ROW_INDEX = 2;
/** 第 4 行：已转账 + 退款信息第三 Tab。 */
export const PAYMENT_ORDER_RECORD_REFUND_SHOWCASE_ROW_INDEX = 3;
export const PAYMENT_ORDER_RECORD_CANCELLED_SHOWCASE_ROW_INDEX = 4;
export const PAYMENT_ORDER_RECORD_EXPIRED_SHOWCASE_ROW_INDEX = 5;
/** 第 7 行：已转账 + 批量转账详情第三 Tab。 */
export const PAYMENT_ORDER_RECORD_BULK_TRANSFER_SHOWCASE_ROW_INDEX = 6;

/** 支付记录：前 2 行结算中，其余均为已结算。 */
const SETTLEMENT_STATUS_SHOWCASE: readonly PaymentEngineRecordRow['status'][] = [
  'pending',
  'pending',
];

/** 批量转账：前 4 行展示未转账 / 转账中 / 转账失败 / 转账成功，其余均为转账成功。 */
const BULK_TRANSFER_STATUS_SHOWCASE: readonly PaymentEngineRecordRow['status'][] = [
  'initiated',
  'pending',
  'failed',
  'success',
];

/** 钱包提币：前 7 行依次展示完整状态；第 8 行起均为已完成。 */
const WALLET_PAYOUT_STATUS_SHOWCASE: readonly PaymentEngineRecordRow['status'][] = [
  'external-pending',
  'approving',
  'signature-pending',
  'signed-pending-confirmation',
  'transaction-failed',
  'rejected',
  'completed',
];

/** 退款：前 4 行展示发起 / 退款中 / 失败 / 已退款，其余均为已退款。 */
const REFUND_STATUS_SHOWCASE: readonly PaymentEngineRecordRow['status'][] = [
  'initiated',
  'pending',
  'failed',
  'success',
];

const WALLET_PAYOUT_ALIASES = [
  { from: 'Mr. Wang', to: 'Binance. User' },
  { from: '0x55e8...d31c38', to: '0xf30b...d25f12' },
] as const;

/** 异常支付单：前 4 行展示未转账 / 转账中 / 转账失败 / 转账成功，其余均为转账成功。 */
const PAYMENT_EXCEPTION_STATUS_SHOWCASE: readonly PaymentEngineRecordRow['status'][] = [
  'initiated',
  'pending',
  'failed',
  'success',
];

/** 异常支付单目标地址别名（按行 index；无别名则展示地址）。 */
const PAYMENT_EXCEPTION_TO_ALIASES: readonly (string | undefined)[] = [
  undefined,
  undefined,
  'Mr. Wang',
  'Binance. User',
  'Coinbase. Deposit_3',
  undefined,
  undefined,
  'Gate. Withdraw',
];

export type PaymentOrderRecordRowSeed = {
  orderIdSuffix: number | null;
  merchantOrderId: string;
  status: PaymentEngineRecordRow['status'];
  orderCryptoAmount: string;
  orderFiatAmount: string;
  orderFiatSymbol: 'USDT' | 'USD';
  networkLabel?: string;
};

type CallbackRecordSeed = {
  eventType: PaymentEngineCallbackEventType;
  triggerMode: PaymentEngineCallbackTriggerMode;
  eventId: string;
  amount: string;
  symbol: string;
  networkLabel?: string;
  callbackStatus: PaymentEngineCallbackStatus;
  callbackUrl: string;
};

/** 历史回调：前 2 行展示忽略 / 正常，第 3 行起均为正常（§7.8）。 */
const HISTORY_CALLBACK_STATUS_SHOWCASE: readonly PaymentEngineCallbackStatus[] = [
  'ignore',
  'normal',
];

/** WaaS 订单模式 · 回调事件：前 4 行依次展示提币 / 订单 / 异常支付单 / WaaS 推单；第 5 行起均为订单。 */
const ORDER_MODE_CALLBACK_EVENT_TYPE_SHOWCASE: readonly PaymentEngineCallbackEventType[] = [
  'wallet-payout',
  'waas-order',
  'payment-exception',
  'waas-refund',
];

function resolveOrderModeCallbackEventType(index: number): PaymentEngineCallbackEventType {
  if (index < ORDER_MODE_CALLBACK_EVENT_TYPE_SHOWCASE.length) {
    return ORDER_MODE_CALLBACK_EVENT_TYPE_SHOWCASE[index]!;
  }
  return 'waas-order';
}

/** 支付引擎 · 回调事件仅订单与异常支付单。 */
const PAYMENT_ENGINE_CALLBACK_EVENT_TYPE_SHOWCASE: readonly PaymentEngineCallbackEventType[] = [
  'waas-order',
  'payment-exception',
];

export type CallbackRecordDataset = 'standard' | 'order-mode' | 'payment-engine';

function resolveCallbackEventTypeShowcase(
  dataset: CallbackRecordDataset,
): readonly PaymentEngineCallbackEventType[] {
  if (dataset === 'payment-engine') {
    return PAYMENT_ENGINE_CALLBACK_EVENT_TYPE_SHOWCASE;
  }
  return ORDER_MODE_CALLBACK_EVENT_TYPE_SHOWCASE;
}

function resolveCallbackRecordSeed(
  eventType: PaymentEngineCallbackEventType,
): CallbackRecordSeed {
  return (
    CALLBACK_RECORD_SEEDS.find((seed) => seed.eventType === eventType)
    ?? CALLBACK_RECORD_SEEDS[0]!
  );
}

/** 支付引擎 · 前 5 行订单、接着 4 行异常支付单，其后均为订单。 */
export const PAYMENT_ENGINE_CALLBACK_ERROR_ORDER_ROW_COUNT = 5;
export const PAYMENT_ENGINE_CALLBACK_ERROR_PAYMENT_EXCEPTION_ROW_COUNT = 4;

const PAYMENT_ENGINE_ORDER_CALLBACK_EVENT_STATUS_LABEL_KEYS = [
  'Paid',
  'Partial Paid',
  'Overpaid',
  'Canceled',
  'Expired',
] as const;

const PAYMENT_ENGINE_ORDER_CALLBACK_EVENT_STATUSES: readonly PaymentEngineOrderStatus[] = [
  'paid',
  'paid',
  'paid',
  'cancelled',
  'expired',
];

const PAYMENT_ENGINE_ORDER_CALLBACK_EVENT_STATUS_TAG_STATUSES = [
  'success',
  'warning',
  'warning',
  'invalid',
  'invalid',
] as const;

const PAYMENT_ENGINE_PAYMENT_EXCEPTION_CALLBACK_EVENT_STATUS_LABEL_KEYS = [
  'Not Transferred',
  'Transferring',
  'Transfer Successful',
  'Transfer Failed',
] as const;

const PAYMENT_ENGINE_PAYMENT_EXCEPTION_CALLBACK_EVENT_STATUSES: readonly PaymentEngineOrderStatus[] = [
  'pending',
  'approving',
  'success',
  'failed',
];

const PAYMENT_ENGINE_PAYMENT_EXCEPTION_CALLBACK_EVENT_STATUS_TAG_STATUSES = [
  'invalid',
  'warning',
  'success',
  'danger',
] as const;

function resolvePaymentEngineCallbackEventType(rowIndex: number): PaymentEngineCallbackEventType {
  if (rowIndex < PAYMENT_ENGINE_CALLBACK_ERROR_ORDER_ROW_COUNT) {
    return 'waas-order';
  }
  const exceptionBlockEnd = PAYMENT_ENGINE_CALLBACK_ERROR_ORDER_ROW_COUNT
    + PAYMENT_ENGINE_CALLBACK_ERROR_PAYMENT_EXCEPTION_ROW_COUNT;
  if (rowIndex < exceptionBlockEnd) {
    return 'payment-exception';
  }
  return 'waas-order';
}

function resolvePaymentEngineCallbackDetailEventStatusFields(
  rowIndex: number,
): Pick<
  PaymentEngineRecordRow,
  | 'callbackDetailEventStatus'
  | 'callbackDetailEventStatusLabelKey'
  | 'callbackDetailEventStatusTagStatus'
> {
  const exceptionBlockStart = PAYMENT_ENGINE_CALLBACK_ERROR_ORDER_ROW_COUNT;
  const exceptionBlockEnd = exceptionBlockStart
    + PAYMENT_ENGINE_CALLBACK_ERROR_PAYMENT_EXCEPTION_ROW_COUNT;

  if (rowIndex < exceptionBlockStart) {
    return {
      callbackDetailEventStatus: PAYMENT_ENGINE_ORDER_CALLBACK_EVENT_STATUSES[rowIndex],
      callbackDetailEventStatusLabelKey:
        PAYMENT_ENGINE_ORDER_CALLBACK_EVENT_STATUS_LABEL_KEYS[rowIndex],
      callbackDetailEventStatusTagStatus:
        PAYMENT_ENGINE_ORDER_CALLBACK_EVENT_STATUS_TAG_STATUSES[rowIndex],
    };
  }

  if (rowIndex < exceptionBlockEnd) {
    const exceptionIndex = rowIndex - exceptionBlockStart;
    return {
      callbackDetailEventStatus:
        PAYMENT_ENGINE_PAYMENT_EXCEPTION_CALLBACK_EVENT_STATUSES[exceptionIndex],
      callbackDetailEventStatusLabelKey:
        PAYMENT_ENGINE_PAYMENT_EXCEPTION_CALLBACK_EVENT_STATUS_LABEL_KEYS[exceptionIndex],
      callbackDetailEventStatusTagStatus:
        PAYMENT_ENGINE_PAYMENT_EXCEPTION_CALLBACK_EVENT_STATUS_TAG_STATUSES[exceptionIndex],
    };
  }

  const trailingOrderIndex = (rowIndex - exceptionBlockEnd)
    % PAYMENT_ENGINE_ORDER_CALLBACK_EVENT_STATUS_LABEL_KEYS.length;

  return {
    callbackDetailEventStatus:
      PAYMENT_ENGINE_ORDER_CALLBACK_EVENT_STATUSES[trailingOrderIndex],
    callbackDetailEventStatusLabelKey:
      PAYMENT_ENGINE_ORDER_CALLBACK_EVENT_STATUS_LABEL_KEYS[trailingOrderIndex],
    callbackDetailEventStatusTagStatus:
      PAYMENT_ENGINE_ORDER_CALLBACK_EVENT_STATUS_TAG_STATUSES[trailingOrderIndex],
  };
}

/** 标准 WaaS 回调 · 业务类型：第 1 行充值、第 2 行提币、第 3 行子地址提币，其后均为提币。 */
const STANDARD_CALLBACK_BUSINESS_TYPE_SHOWCASE: readonly string[] = [
  'Deposit',
  'Withdrawal',
  'Sub-Address Payout',
];

function resolveStandardCallbackBusinessTypeKey(index: number): string {
  return STANDARD_CALLBACK_BUSINESS_TYPE_SHOWCASE[index] ?? 'Withdrawal';
}

const CALLBACK_RECORD_SEEDS: readonly CallbackRecordSeed[] = [
  {
    eventType: 'wallet-payout',
    triggerMode: 'auto',
    eventId: '897bfc89f49640cca5553ad26883c612',
    amount: '5000',
    symbol: 'ZEC',
    callbackStatus: 'normal',
    callbackUrl: 'https://www.udun.com/callback',
  },
  {
    eventType: 'waas-order',
    triggerMode: 'auto',
    eventId: '897bfc89f49640cca5553ad26883c612',
    amount: '61282.9627',
    symbol: 'TRX',
    callbackStatus: 'normal',
    callbackUrl: 'https://www.x.com',
  },
  {
    eventType: 'payment-exception',
    triggerMode: 'manual',
    eventId: '897bfc89f49640cca5553ad26883c612',
    amount: '0.0699',
    symbol: 'USDT',
    networkLabel: 'Base',
    callbackStatus: 'ignore',
    callbackUrl: 'https://www.udun.com/callback',
  },
  {
    eventType: 'waas-refund',
    triggerMode: 'manual',
    eventId: '897bfc89f49640cca5553ad26883c612',
    amount: '6.7668',
    symbol: 'USDT',
    callbackStatus: 'normal',
    callbackUrl: 'https://www.x.com',
  },
];

/** 第 1–6 行：新订单 → 需补款 → 已支付 → 已转账 → 已取消 → 已过期。 */
const PAYMENT_ORDER_RECORD_SHOWCASE_SEEDS: readonly PaymentOrderRecordRowSeed[] = [
  {
    orderIdSuffix: 528,
    merchantOrderId: '897bfc89f49640cca5553ad0e8f1a2b3c4d5e6f7890abcdef123456',
    status: 'initiated',
    orderCryptoAmount: '5000',
    orderFiatAmount: '195373.26',
    orderFiatSymbol: 'USDT',
  },
  {
    orderIdSuffix: null,
    merchantOrderId: '897bfc89f49640cca5553ad1f2a3b4c5d6e7f8091abcdef234567',
    status: 'additional-payment-required',
    orderCryptoAmount: '330',
    orderFiatAmount: '194172.76',
    orderFiatSymbol: 'USDT',
  },
  {
    orderIdSuffix: 530,
    merchantOrderId: '897bfc89f49640cca5553ad2a3b4c5d6e7f8091abcdef345678',
    status: 'paid',
    orderCryptoAmount: '0.0699',
    orderFiatAmount: '192972.26',
    orderFiatSymbol: 'USDT',
  },
  {
    orderIdSuffix: 531,
    merchantOrderId: '897bfc89f49640cca5553ad3b4c5d6e7f8091abcdef456789',
    status: 'transferred',
    orderCryptoAmount: '20.55',
    orderFiatAmount: '191771.76',
    orderFiatSymbol: 'USDT',
  },
  {
    orderIdSuffix: 532,
    merchantOrderId: '897bfc89f49640cca5553ad4c5d6e7f8091abcdef567890',
    status: 'cancelled',
    orderCryptoAmount: '0.0699',
    orderFiatAmount: '190571.26',
    orderFiatSymbol: 'USDT',
  },
  {
    orderIdSuffix: 533,
    merchantOrderId: '897bfc89f49640cca5553ad5d6e7f8091abcdef678901',
    status: 'expired',
    orderCryptoAmount: '0.0699',
    orderFiatAmount: '189370.76',
    orderFiatSymbol: 'USDT',
  },
];

function mapPaymentEngineCryptoPreset(index: number) {
  const preset = resolveCurrencyRowPreset(index);

  return {
    symbol: preset.symbol,
    network: preset.networkLabel ?? '',
    cryptoName: preset.cryptoName,
    showNetwork: preset.showNetwork,
  };
}

function formatAmount(value: string): string {
  return formatGroupedDecimalAmount(value);
}

function bulkCryptoPreset(index: number) {
  return mapPaymentEngineCryptoPreset(index);
}

function refundCryptoPreset(index: number) {
  return mapPaymentEngineCryptoPreset(index);
}

function parseOrderRecordDecimalAmount(value: string): number {
  const parsed = Number.parseFloat(value.replace(/,/g, ''));
  return Number.isFinite(parsed) ? parsed : 0;
}

function resolveOrderRecordListReceivedAmount(
  seed: PaymentOrderRecordRowSeed,
  orderAmount: string,
): string {
  const totalCrypto = parseOrderRecordDecimalAmount(seed.orderCryptoAmount);

  if (
    seed.status === 'initiated'
    || seed.status === 'cancelled'
    || seed.status === 'expired'
  ) {
    return '';
  }

  if (seed.status === 'additional-payment-required') {
    return formatAmount(String(totalCrypto * 0.55));
  }

  if (seed.status === 'paid' || seed.status === 'transferred') {
    return orderAmount;
  }

  return '';
}

function resolveOrderRecordListReceivedFiat(
  seed: PaymentOrderRecordRowSeed,
  receivedAmount: string,
  orderFiat: string,
): string | undefined {
  if (!receivedAmount.trim()) return undefined;

  const match = /^([\d,.]+)\s+(\S+)$/.exec(orderFiat.trim());
  if (!match) return undefined;

  const totalFiat = parseOrderRecordDecimalAmount(match[1]!);
  const fiatSymbol = match[2]!;
  const totalCrypto = parseOrderRecordDecimalAmount(seed.orderCryptoAmount);
  const receivedCrypto = parseOrderRecordDecimalAmount(receivedAmount);
  if (totalCrypto <= 0 || receivedCrypto <= 0) return undefined;

  const receivedFiat = totalFiat * (receivedCrypto / totalCrypto);
  return `${formatAmount(String(receivedFiat))} ${fiatSymbol}`;
}

function mapPaymentOrderRecordSeed(
  seed: PaymentOrderRecordRowSeed,
  rowIndex: number,
): PaymentEngineRecordRow {
  const preset = resolveCurrencyRowPreset(rowIndex);
  const orderAmount = formatAmount(seed.orderCryptoAmount);
  const fiatAmount = formatAmount(seed.orderFiatAmount);
  const orderFiat = `${fiatAmount} ${seed.orderFiatSymbol}`;
  const networkLabel = String(seed.networkLabel ?? preset.networkLabel ?? '').trim();
  const showNetwork = Boolean(preset.showNetwork && networkLabel);
  const receivedAmount = resolveOrderRecordListReceivedAmount(seed, orderAmount);
  const receivedFiat = receivedAmount
    ? resolveOrderRecordListReceivedFiat(seed, receivedAmount, orderFiat)
    : undefined;

  return {
    id: seed.orderIdSuffix === null ? '--' : `po1442856738070${seed.orderIdSuffix}`,
    merchantOrderId: seed.merchantOrderId,
    status: seed.status,
    createdAt: '2032-10-23 12:22:54',
    receivedAmount,
    receivedSymbol: preset.symbol,
    receivedFiat,
    orderAmount,
    orderSymbol: preset.symbol,
    orderFiat,
    networkLabel: showNetwork ? networkLabel : undefined,
    currencySymbol: preset.symbol,
    currencyNetwork: showNetwork ? networkLabel : undefined,
    currencyCryptoName: preset.cryptoName,
    currencyShowNetwork: showNetwork,
  };
}

export function resolvePaymentOrderRecordSeedByIndex(
  rowIndex: number,
): PaymentOrderRecordRowSeed {
  if (rowIndex < PAYMENT_ORDER_RECORD_SHOWCASE_SEEDS.length) {
    return PAYMENT_ORDER_RECORD_SHOWCASE_SEEDS[rowIndex]!;
  }
  return buildTransferredOrderRecordSeed(rowIndex);
}

/** 订单记录行 index；showcase 第 2 行 id 为 `--`，不能仅靠 id 后缀反推。 */
export function resolvePaymentOrderRecordRowIndex(
  row: Pick<PaymentEngineRecordRow, 'id' | 'merchantOrderId'>,
): number {
  if (row.merchantOrderId) {
    const showcaseIndex = PAYMENT_ORDER_RECORD_SHOWCASE_SEEDS.findIndex(
      (seed) => seed.merchantOrderId === row.merchantOrderId,
    );
    if (showcaseIndex >= 0) {
      return showcaseIndex;
    }
  }

  return resolveEgDataListDemoRowIndex(row);
}

function buildTransferredOrderRecordSeed(index: number): PaymentOrderRecordRowSeed {
  const orderIdSuffix = 534 + (index - PAYMENT_ORDER_RECORD_STATUS_SHOWCASE_COUNT);
  const amountRow = resolveDemoAmountRowValues(index);

  return {
    orderIdSuffix,
    merchantOrderId: buildDemoHexRecordId(index + 528),
    status: 'transferred',
    orderCryptoAmount: amountRow.cryptoValue.replace(/,/g, ''),
    orderFiatAmount: amountRow.fiatValue.replace(/[^\d.]/g, ''),
    orderFiatSymbol: 'USDT',
  };
}

function buildPaymentOrderRecordRows(count = PAYMENT_ENGINE_RECORD_ROW_COUNT): PaymentEngineRecordRow[] {
  const rows = PAYMENT_ORDER_RECORD_SHOWCASE_SEEDS.map((seed, rowIndex) =>
    mapPaymentOrderRecordSeed(seed, rowIndex),
  );

  for (let index = rows.length; index < count; index += 1) {
    rows.push(mapPaymentOrderRecordSeed(buildTransferredOrderRecordSeed(index), index));
  }

  return rows.slice(0, count);
}

function buildSettlementRecordRow(rowIndex: number): PaymentEngineRecordRow {
  const preset = resolveCurrencyRowPreset(rowIndex);
  const amountRow = resolveDemoAmountRowValues(rowIndex);
  const status = resolveShowcaseThenCompletedStatus(rowIndex, SETTLEMENT_STATUS_SHOWCASE, 'success');
  const fiatNumeric = amountRow.fiatValue.replace(/[^\d.]/g, '');

  const walletToAddress = resolveDemoWalletAddress(rowIndex, preset, 'to');
  const receivedNumeric = Number.parseFloat(amountRow.cryptoValue.replace(/,/g, ''));
  const settlementFee = 0.125 + (rowIndex % 5) * 0.025;
  const settlementTotal = Number.isFinite(receivedNumeric)
    ? receivedNumeric + settlementFee
    : receivedNumeric;
  const settlementAmount = formatGroupedDecimalAmount(
    Number.isFinite(settlementTotal) ? settlementTotal.toFixed(4) : amountRow.cryptoValue,
  );

  return {
    id: `po1442856738070${528 - rowIndex}`,
    merchantOrderId: buildDemoHexRecordId(rowIndex),
    status,
    createdAt: '2032-10-23 12:22:54',
    receivedAmount: amountRow.cryptoValue,
    receivedSymbol: preset.symbol,
    receivedFiat: `${formatAmount(fiatNumeric)} USDT`,
    orderAmount: settlementAmount,
    walletToAddress,
    orderSymbol: preset.symbol,
    orderFiat: `${formatAmount(fiatNumeric)} USDT`,
    networkLabel: preset.showNetwork ? preset.networkLabel : undefined,
    currencySymbol: preset.symbol,
    currencyCryptoName: preset.cryptoName,
    currencyNetwork: preset.networkLabel,
    currencyShowNetwork: preset.showNetwork,
  };
}

function buildSettlementRecordRows(
  count = PAYMENT_ENGINE_RECORD_ROW_COUNT,
): PaymentEngineRecordRow[] {
  return Array.from({ length: count }, (_, index) => buildSettlementRecordRow(index));
}

function buildBulkTransferRows(
  menuItem: string,
  count = PAYMENT_ENGINE_RECORD_ROW_COUNT,
): PaymentEngineRecordRow[] {
  const transferIdPrefix = menuItem === 'Wallet Payout' ? 'WP' : 'BT';

  return Array.from({ length: count }, (_, index) => {
    const preset = resolveCurrencyRowPreset(index);
    const crypto = bulkCryptoPreset(index);
    const amountRow = resolveDemoAmountRowValues(index);
    const amount = amountRow.cryptoValue;
    const aliases = WALLET_PAYOUT_ALIASES[index % WALLET_PAYOUT_ALIASES.length];
    const walletFromAddress = resolveDemoWalletAddress(index, preset, 'from');
    const walletToAddress = resolveDemoWalletAddress(index, preset, 'to');

    const status = menuItem === 'Wallet Payout'
      ? resolveShowcaseThenCompletedStatus(index, WALLET_PAYOUT_STATUS_SHOWCASE, 'completed')
      : resolveShowcaseThenCompletedStatus(index, BULK_TRANSFER_STATUS_SHOWCASE, 'success');
    return {
      id: `${transferIdPrefix}-${88001 + index}`,
      merchantOrderId: buildDemoHexRecordId(index),
      status,
      createdAt: '2032-10-23 12:22:54',
      receivedAmount: amount,
      receivedSymbol: crypto.symbol,
      orderAmount: amount,
      orderSymbol: crypto.symbol,
      orderFiat: formatOrderFiatUsdApprox(amount, crypto.symbol),
      currencySymbol: crypto.symbol,
      currencyNetwork: crypto.network,
      currencyShowNetwork: crypto.showNetwork,
      currencyCryptoName: crypto.cryptoName,
      walletFromAddress,
      walletToAddress,
      bulkTransferId: buildDemoHexRecordId(index + 17),
      walletFromAlias: menuItem === 'Wallet Payout' ? aliases.from : undefined,
      walletToAlias: menuItem === 'Wallet Payout' ? aliases.to : undefined,
      thirdPartyBusinessNo:
        menuItem === 'Wallet Payout'
          ? buildWalletPayoutThirdPartyBusinessNo(index)
          : undefined,
    };
  });
}

function buildPaymentExceptionRows(
  count = PAYMENT_ENGINE_RECORD_ROW_COUNT,
): PaymentEngineRecordRow[] {
  return Array.from({ length: count }, (_, index) => {
    const preset = resolveCurrencyRowPreset(index);
    const crypto = mapPaymentEngineCryptoPreset(index);
    const amountRow = resolveDemoAmountRowValues(index);
    const amount = amountRow.cryptoValue;
    const walletFromAddress = resolveDemoWalletAddress(index, preset, 'from');
    const walletToAddress = resolveDemoWalletAddress(index, preset, 'to');
    const walletToAlias = PAYMENT_EXCEPTION_TO_ALIASES[index % PAYMENT_EXCEPTION_TO_ALIASES.length];

    return {
      id: `PE-${88001 + index}`,
      merchantOrderId: buildDemoHexRecordId(index + 60),
      paymentExceptionId: buildPaymentExceptionId(index),
      status: resolveShowcaseThenCompletedStatus(
        index,
        PAYMENT_EXCEPTION_STATUS_SHOWCASE,
        'success',
      ),
      createdAt: '2032-10-23 12:22:54',
      receivedAmount: amount,
      receivedSymbol: crypto.symbol,
      orderAmount: amount,
      orderSymbol: crypto.symbol,
      orderFiat: formatOrderFiatUsdApprox(amount, crypto.symbol),
      currencySymbol: crypto.symbol,
      currencyNetwork: crypto.network,
      currencyShowNetwork: crypto.showNetwork,
      currencyCryptoName: crypto.cryptoName,
      walletFromAddress,
      walletToAddress,
      walletToAlias,
    };
  });
}

function buildRefundRecordRows(count = PAYMENT_ENGINE_RECORD_ROW_COUNT): PaymentEngineRecordRow[] {
  return Array.from({ length: count }, (_, index) => {
    const crypto = refundCryptoPreset(index);
    const amountRow = resolveDemoAmountRowValues(index);
    const amount = amountRow.cryptoValue;

    return {
      id: `RF-${77001 + index}`,
      merchantOrderId: buildDemoHexRecordId(index + 40),
      status: resolveShowcaseThenCompletedStatus(index, REFUND_STATUS_SHOWCASE, 'success'),
      createdAt: '2032-10-23 12:22:54',
      receivedAmount: amount,
      receivedSymbol: crypto.symbol,
      receivedFiat: amountRow.fiatValue,
      orderAmount: amount,
      orderSymbol: crypto.symbol,
      orderFiat: formatOrderFiatUsdApprox(amount, crypto.symbol),
      currencySymbol: crypto.symbol,
      currencyNetwork: crypto.network,
      currencyShowNetwork: crypto.showNetwork,
      currencyCryptoName: crypto.cryptoName,
      refundId: `RFD-${55001 + index}`,
    };
  });
}

export function buildCallbackRecordRows(
  count = PAYMENT_ENGINE_RECORD_ROW_COUNT,
  dataset: CallbackRecordDataset = 'payment-engine',
): PaymentEngineRecordRow[] {
  const eventShowcase = resolveCallbackEventTypeShowcase(dataset);

  return Array.from({ length: count }, (_, index) => {
    const eventType = dataset === 'payment-engine'
      ? resolvePaymentEngineCallbackEventType(index)
      : dataset === 'order-mode'
        ? resolveOrderModeCallbackEventType(index)
        : eventShowcase[index % eventShowcase.length]!;
    const seed = resolveCallbackRecordSeed(eventType);
    const paymentEngineStatusFields = dataset === 'payment-engine'
      ? resolvePaymentEngineCallbackDetailEventStatusFields(index)
      : {};
    const preset = resolveCurrencyRowPreset(index);
    const crypto = mapPaymentEngineCryptoPreset(index);
    const amountRow = resolveDemoAmountRowValues(index);
    const amount = amountRow.cryptoValue;
    const walletFromAddress = resolveDemoWalletAddress(index, preset, 'from');
    const walletToAddress = resolveDemoWalletAddress(index, preset, 'to');
    /** 接收方别名：仅第 1 行 showcase（0-based 0）；其余行只展示地址。 */
    const walletToAlias = index === 0 ? 'Alex Mah.' : undefined;

    return {
      id: `CB-${91001 + index}`,
      merchantOrderId: buildDemoHexRecordId(index + 90),
      status: 'success',
      createdAt: '2032-10-23 12:22:54',
      receivedAmount: amount,
      receivedSymbol: crypto.symbol,
      orderAmount: amount,
      orderSymbol: crypto.symbol,
      orderFiat: formatOrderFiatUsdApprox(amount, crypto.symbol),
      networkLabel: crypto.showNetwork ? crypto.network : seed.networkLabel,
      currencySymbol: crypto.symbol,
      currencyCryptoName: crypto.cryptoName,
      currencyNetwork: crypto.network,
      currencyShowNetwork: crypto.showNetwork,
      walletFromAddress,
      walletToAddress,
      walletToAlias,
      businessTypeKey: dataset === 'standard'
        ? resolveStandardCallbackBusinessTypeKey(index)
        : resolveCallbackEventLabelKey(eventType),
      callbackEventType: eventType,
      callbackTriggerMode: seed.triggerMode,
      callbackEventId: buildDemoHexRecordId(index + 100),
      callbackUrl: seed.callbackUrl,
      callbackStatus: resolveShowcaseThenCompletedStatus(
        index,
        HISTORY_CALLBACK_STATUS_SHOWCASE,
        'normal',
      ),
      ...paymentEngineStatusFields,
    };
  });
}

export function isPaymentOrderRecordMenuItem(menuItem: string): boolean {
  return PAYMENT_ORDER_RECORD_MENU_ITEMS.has(menuItem);
}

export function isPaymentExceptionRecordMenuItem(menuItem: string): boolean {
  return PAYMENT_EXCEPTION_RECORD_MENU_ITEMS.has(menuItem);
}

export function isPaymentCallbackRecordMenuItem(menuItem: string): boolean {
  return PAYMENT_CALLBACK_RECORD_MENU_ITEMS.has(menuItem);
}

export function isCallbackErrorRecordMenuItem(menuItem: string): boolean {
  return menuItem === 'Callback Error';
}

export function isHistoryCallbackRecordMenuItem(menuItem: string): boolean {
  return menuItem === 'History Callback';
}

export function isCallbackRecordDetailMenuItem(menuItem: string): boolean {
  return isCallbackErrorRecordMenuItem(menuItem) || isHistoryCallbackRecordMenuItem(menuItem);
}

/** WaaS 订单模式 · 异常回调 showcase 行：提币 / 订单 / 异常支付单 / WaaS 推单。 */
export const CALLBACK_ERROR_WALLET_PAYOUT_SHOWCASE_ROW_INDEX = 0;
/** 第 1 行提币 showcase · 发送方主行钱包名（非地址别名）。 */
export const CALLBACK_ERROR_WALLET_PAYOUT_SENDER_WALLET_NAME = 'Mr. Wang';
export const CALLBACK_ERROR_WAAS_ORDER_SHOWCASE_ROW_INDEX = 1;
export const CALLBACK_ERROR_PAYMENT_EXCEPTION_SHOWCASE_ROW_INDEX = 2;
export const CALLBACK_ERROR_WAAS_REFUND_SHOWCASE_ROW_INDEX = 3;

/** 支付引擎 · 异常回调 showcase：前 5 行订单、第 6–9 行异常支付单、第 10 行起订单。 */
export const PAYMENT_ENGINE_CALLBACK_ERROR_ORDER_SHOWCASE_ROW_INDEX = 0;
export const PAYMENT_ENGINE_CALLBACK_ERROR_PAYMENT_EXCEPTION_SHOWCASE_ROW_INDEX = 5;

export function isPaymentSettlementRecordMenuItem(menuItem: string): boolean {
  return PAYMENT_SETTLEMENT_RECORD_MENU_ITEMS.has(menuItem);
}

export function isPaymentBulkTransferRecordMenuItem(menuItem: string): boolean {
  return PAYMENT_BULK_TRANSFER_RECORD_MENU_ITEMS.has(menuItem);
}

export function isPaymentEngineAmountAddressMenuItem(menuItem: string): boolean {
  return PAYMENT_ENGINE_AMOUNT_ADDRESS_MENU_ITEMS.has(menuItem);
}

export function isPaymentRefundRecordMenuItem(menuItem: string): boolean {
  return PAYMENT_REFUND_RECORD_MENU_ITEMS.has(menuItem);
}

export function isWaasTransactionHistoryMenuItem(menuItem: string): boolean {
  return menuItem === 'History';
}

export function isWaasTransactionRecordListMenuItem(menuItem: string): boolean {
  return menuItem === 'History' || menuItem === 'Processing';
}

export function isWalletPayoutRecordMenuItem(menuItem: string): boolean {
  return PAYMENT_WALLET_PAYOUT_RECORD_MENU_ITEMS.has(menuItem);
}

export function isTransactionRecordDetailMenuItem(menuItem: string): boolean {
  return PAYMENT_TRANSACTION_RECORD_MENU_ITEMS.has(menuItem);
}

export function isRuleConfigurationRecordMenuItem(menuItem: string): boolean {
  return PAYMENT_RULE_CONFIGURATION_MENU_ITEMS.has(menuItem);
}

export function isApiCollectionRecordMenuItem(menuItem: string): boolean {
  return PAYMENT_API_COLLECTION_MENU_ITEMS.has(menuItem);
}

export function isPaymentCollectionDetailMenuItem(menuItem: string): boolean {
  return PAYMENT_COLLECTION_DETAIL_MENU_ITEMS.has(menuItem);
}

export function isCollectionRecordDetailMenuItem(menuItem: string): boolean {
  return PAYMENT_COLLECTION_RECORD_MENU_ITEMS.has(menuItem);
}

export function resolvePaymentEngineRecordRowCount(menuItem?: string): number {
  if (menuItem === 'Whitelist') {
    return RISK_CONTROL_WHITELIST_RECORD_ROW_COUNT;
  }
  return PAYMENT_ENGINE_RECORD_ROW_COUNT;
}

export function buildPaymentEngineRecordRows(
  menuItem: string,
  count = resolvePaymentEngineRecordRowCount(menuItem),
): PaymentEngineRecordRow[] {
  if (PAYMENT_ORDER_RECORD_MENU_ITEMS.has(menuItem)) {
    return buildPaymentOrderRecordRows(count);
  }

  if (PAYMENT_CALLBACK_RECORD_MENU_ITEMS.has(menuItem)) {
    return buildCallbackRecordRows(count, 'payment-engine');
  }

  if (menuItem === 'Settlement Record') {
    return buildSettlementRecordRows(count);
  }

  if (menuItem === 'Bulk Transfer Record' || menuItem === 'Wallet Payout') {
    return buildBulkTransferRows(menuItem, count);
  }

  if (menuItem === 'Refund Record') {
    return buildRefundRecordRows(count);
  }

  if (menuItem === 'Payment Exception Record') {
    return buildPaymentExceptionRows(count);
  }

  return buildPaymentOrderRecordRows(count);
}
