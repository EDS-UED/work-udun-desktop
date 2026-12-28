import type { PaymentEngineRecordRow } from '@/scenes/payment-engine/paymentEngineRecordConfigs';
import {
  approvalStoreRevision,
  resolveWalletSendApprovalListStatus,
} from '@/scenes/tasks/approval/approvalStore';
import {
  resolveWalletSendSigningListStatus,
  signingStoreRevision,
} from '@/scenes/tasks/signing/signingStore';
import { buildDemoHexRecordId } from '@/scenes/shared/egDataListMockData';
import { resolveVerifiedTxHashForRow } from '@/scenes/tasks/list-field/listFieldCryptoSampleAddresses';
import { convertCryptoAmountToUsdAmount } from './walletCryptoUsdRates';
import { formatUsdFiatFixed2Decimals } from '@/utils/formatGroupedDisplay';
import {
  getWalletSendRecordByListRowIndex,
  listWalletSendListRowIndexes,
  walletSendRecordsRevision,
} from './walletSendPublishedRowData';
import {
  resolveWalletSendInitiationModule,
  type WalletSendInitiationModule,
} from './walletSendInitiationModule';
import {
  isWalletSendReportOnChainVisible,
  walletSendReportOnChainRevision,
} from '@/scenes/transaction-records/walletSendReportOnChainSchedule';

export type WalletSendTransactionRecordPhase = 'processing' | 'history';

function touchWalletSendTransactionRecordDeps() {
  void walletSendRecordsRevision.value;
  void approvalStoreRevision.value;
  void signingStoreRevision.value;
  void walletSendReportOnChainRevision.value;
}

/** 列表 id `WST-{listRowIndex}` → 协作 listRowIndex（与 tasks 用户行同源）。 */
export function resolveWalletSendTransactionListRowIndexFromRecordId(
  recordId: string,
): number | null {
  const match = /^WST-(\d+)$/.exec(recordId);
  if (!match) return null;
  const index = Number(match[1]);
  return Number.isFinite(index) ? index : null;
}

export function resolveWalletSendTransactionRecordStatus(
  listRowIndex: number,
): PaymentEngineRecordRow['status'] {
  const approval = resolveWalletSendApprovalListStatus(listRowIndex);
  if (approval === 'pending') return 'approving';
  if (approval === 'rejected') return 'rejected';
  const signing = resolveWalletSendSigningListStatus(listRowIndex);
  if (signing === 'pending') return 'signature-pending';
  if (signing === 'signed') {
    return isWalletSendReportOnChainVisible(listRowIndex)
      ? 'success'
      : 'signed-pending-confirmation';
  }
  if (signing === 'rejected') return 'failed';
  return 'signature-pending';
}

export function isWalletSendTransactionProcessingPhase(listRowIndex: number): boolean {
  const signing = resolveWalletSendSigningListStatus(listRowIndex);
  if (signing === 'rejected') return false;
  if (signing === 'signed') {
    return !isWalletSendReportOnChainVisible(listRowIndex);
  }
  return true;
}

export function isWalletSendTransactionHistoryPhase(listRowIndex: number): boolean {
  const signing = resolveWalletSendSigningListStatus(listRowIndex);
  if (signing === 'rejected') return true;
  if (signing === 'signed') {
    return isWalletSendReportOnChainVisible(listRowIndex);
  }
  return false;
}

export function buildWalletSendTransactionRecordRow(
  listRowIndex: number,
): PaymentEngineRecordRow | null {
  const record = getWalletSendRecordByListRowIndex(listRowIndex);
  if (!record) return null;

  const amountRaw = record.amountRaw.trim().replace(/,/g, '');
  const usd = convertCryptoAmountToUsdAmount(amountRaw, record.symbol);
  const signing = resolveWalletSendSigningListStatus(listRowIndex);
  const networkLower = record.networkLabel.toLowerCase();
  const addressFamily = networkLower.includes('stellar')
    ? ('xlm' as const)
    : networkLower.includes('ledger')
      ? ('xrp' as const)
      : ('evm' as const);

  return {
    id: `WST-${listRowIndex}`,
    merchantOrderId: buildDemoHexRecordId(listRowIndex, 902),
    status: resolveWalletSendTransactionRecordStatus(listRowIndex),
    createdAt: record.applicationTime,
    receivedAmount: amountRaw,
    receivedSymbol: record.symbol,
    orderAmount: amountRaw,
    orderSymbol: record.symbol,
    orderFiat: usd
      ? formatUsdFiatFixed2Decimals(usd)
      : formatUsdFiatFixed2Decimals('0'),
    transactionTypeKey: 'Send',
    thirdPartyBusinessNo: record.thirdPartyRef,
    walletFromAddress: record.senderAddress,
    walletFromAlias: record.senderAlias,
    walletToAddress: record.recipientAddress,
    walletToAlias: record.recipientAlias,
    currencySymbol: record.symbol,
    currencyNetwork: record.networkLabel,
    currencyShowNetwork: true,
    currencyCryptoName: record.cryptoName,
    payoutTypeKey: 'Manual Operation',
  ...((signing === 'signed' && isWalletSendReportOnChainVisible(listRowIndex))
    || signing === 'rejected'
    ? {
      txHash: resolveVerifiedTxHashForRow(listRowIndex + 61, addressFamily),
    }
    : {}),
  };
}

function sortPublishedTransactionRows(
  rows: PaymentEngineRecordRow[],
): PaymentEngineRecordRow[] {
  return [...rows].sort((a, b) =>
    String(b.createdAt ?? '').localeCompare(String(a.createdAt ?? '')),
  );
}

export function listWalletSendTransactionRecordRows(
  phase: WalletSendTransactionRecordPhase,
  initiationModule: WalletSendInitiationModule,
): PaymentEngineRecordRow[] {
  touchWalletSendTransactionRecordDeps();
  const predicate =
    phase === 'processing'
      ? isWalletSendTransactionProcessingPhase
      : isWalletSendTransactionHistoryPhase;

  const rows = listWalletSendListRowIndexes()
    .filter((listRowIndex) => {
      const record = getWalletSendRecordByListRowIndex(listRowIndex);
      return resolveWalletSendInitiationModule(record) === initiationModule;
    })
    .filter(predicate)
    .map((listRowIndex) => buildWalletSendTransactionRecordRow(listRowIndex))
    .filter((row): row is PaymentEngineRecordRow => row != null);

  return sortPublishedTransactionRows(rows);
}

export function mergeWalletSendTransactionRecordRows(
  baseRows: PaymentEngineRecordRow[],
  phase: WalletSendTransactionRecordPhase,
  initiationModule: WalletSendInitiationModule,
): PaymentEngineRecordRow[] {
  return [
    ...listWalletSendTransactionRecordRows(phase, initiationModule),
    ...baseRows,
  ];
}