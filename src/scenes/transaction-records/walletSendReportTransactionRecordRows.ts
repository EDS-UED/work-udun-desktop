import { formatGroupedTrimmedAmount, formatUsdFiatFixed2Decimals } from '@/utils/formatGroupedDisplay';
import { getWalletSendRecordByListRowIndex } from '@/scenes/wallet/walletSendPublishedRowData';
import { convertCryptoAmountToUsdAmount } from '@/scenes/wallet/walletCryptoUsdRates';
import { resolveVerifiedTxHashForRow } from '@/scenes/tasks/list-field/listFieldCryptoSampleAddresses';
import { buildTransactionRecordRow } from './transactionRecordData';
import { TRANSACTION_RECORD_DETAIL_MANUAL_WALLET_OUT } from './transactionRecordDetailTypes';
import type { TransactionRecordRow } from './transactionRecordTypes';
import {
  WALLET_SEND_REPORT_TRANSACTION_RECORD_INDEX_BASE,
} from './walletSendReportOnChain.constants';
import {
  getWalletSendReportOnChainVisibleAt,
  isWalletSendReportOnChainVisible,
  listWalletSendReportOnChainVisibleListRowIndexes,
  walletSendReportOnChainRevision,
} from './walletSendReportOnChainSchedule';

function formatRecordTimestamp(ms: number): string {
  const date = new Date(ms);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hour = String(date.getHours()).padStart(2, '0');
  const minute = String(date.getMinutes()).padStart(2, '0');
  const second = String(date.getSeconds()).padStart(2, '0');
  return `${year}-${month}-${day} ${hour}:${minute}:${second}`;
}

function resolveAddressFamily(networkLabel: string) {
  const networkLower = networkLabel.toLowerCase();
  if (networkLower.includes('stellar')) return 'xlm' as const;
  if (networkLower.includes('ledger') || networkLower.includes('xrp')) return 'xrp' as const;
  return 'evm' as const;
}

export function walletSendReportTransactionRecordIndexFromListRow(
  listRowIndex: number,
): number {
  return WALLET_SEND_REPORT_TRANSACTION_RECORD_INDEX_BASE + listRowIndex;
}

export function isWalletSendReportTransactionRecordIndex(index: number): boolean {
  return index >= WALLET_SEND_REPORT_TRANSACTION_RECORD_INDEX_BASE;
}

export function walletSendListRowIndexFromReportTransactionRecordIndex(
  index: number,
): number {
  return index - WALLET_SEND_REPORT_TRANSACTION_RECORD_INDEX_BASE;
}

export function buildWalletSendReportTransactionRecordRow(
  listRowIndex: number,
): TransactionRecordRow | null {
  if (!isWalletSendReportOnChainVisible(listRowIndex)) return null;
  const record = getWalletSendRecordByListRowIndex(listRowIndex);
  if (!record) return null;

  const amountRaw = record.amountRaw.trim().replace(/,/g, '');
  const amountDisplay = formatGroupedTrimmedAmount(amountRaw);
  const usd = convertCryptoAmountToUsdAmount(amountRaw, record.symbol);
  const addressFamily = resolveAddressFamily(record.networkLabel);
  const visibleAt = getWalletSendReportOnChainVisibleAt(listRowIndex) ?? Date.now();
  const completionTime = formatRecordTimestamp(visibleAt);

  return {
    id: `WST-${listRowIndex}`,
    createdTime: record.applicationTime,
    transactionTime: completionTime,
    symbol: record.symbol,
    cryptoName: record.cryptoName,
    showNetwork: true,
    networkLabel: record.networkLabel,
    fromAlias: record.senderAlias || 'laocl',
    fromAddress: record.senderAddress,
    toAlias: record.recipientAlias || undefined,
    toAddress: record.recipientAddress,
    txHash: resolveVerifiedTxHashForRow(listRowIndex + 61, addressFamily),
    walletName: record.senderAlias.trim() || 'test_single_1',
    transactionType: TRANSACTION_RECORD_DETAIL_MANUAL_WALLET_OUT,
    directionLabel: '转出',
    transactionCount: '1',
    minerFeeDisplay: `0.00266 ${record.symbol} ≈ $1.87`,
    thirdPartyRef: record.thirdPartyRef,
    initiatorDisplay: 'laocl',
    signerDisplay: 'laocl',
    remark: record.remark || undefined,
    amount: `${amountDisplay} ${record.symbol}`.trim(),
    fiatAmount: usd ? formatUsdFiatFixed2Decimals(usd) : formatUsdFiatFixed2Decimals('0'),
  };
}

export function listWalletSendReportTransactionRecordIndices(): number[] {
  void walletSendReportOnChainRevision.value;
  return listWalletSendReportOnChainVisibleListRowIndexes().map(
    walletSendReportTransactionRecordIndexFromListRow,
  );
}

export function resolveTransactionRecordRow(index: number): TransactionRecordRow {
  if (isWalletSendReportTransactionRecordIndex(index)) {
    const listRowIndex = walletSendListRowIndexFromReportTransactionRecordIndex(index);
    const row = buildWalletSendReportTransactionRecordRow(listRowIndex);
    if (row) return row;
  }
  return buildTransactionRecordRow(index);
}

export function resolveTransactionRecordRowById(id: string): TransactionRecordRow | null {
  const wstMatch = /^WST-(\d+)$/.exec(id.trim());
  if (wstMatch) {
    const listRowIndex = Number.parseInt(wstMatch[1]!, 10);
    return buildWalletSendReportTransactionRecordRow(listRowIndex);
  }
  const txMatch = /^tx-(\d+)$/.exec(id.trim());
  if (txMatch) {
    const parsed = Number.parseInt(txMatch[1], 10);
    if (Number.isFinite(parsed) && parsed > 0) {
      return buildTransactionRecordRow(parsed - 1);
    }
  }
  return null;
}