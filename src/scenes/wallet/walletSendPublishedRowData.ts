import type { CurrencyRowPreset } from '@/scenes/tasks/list-field/tasksListFieldCurrencyRowPresets';
import { resolveCryptoNameFromSymbol } from '@/scenes/tasks/list-field/listFieldCryptoResolve';
import {
  formatGroupedTrimmedAmount,
  formatUsdFiatFixed2Decimals,
} from '@/utils/formatGroupedDisplay';
import { flushUserCreatedDataSync } from '@/utils/appUserCreatedDataSync';
import { convertCryptoAmountToUsdAmount } from './walletCryptoUsdRates';
import {
  resolveWalletSendAddressCurrencySelection,
  type WalletSendEndpoint,
} from './walletSendMockData';
import { WALLET_SEND_LIST_ROW_BASE } from './walletSendPublishedConstants';
import type { WalletSendInitiationModule } from './walletSendInitiationModule';
import { isWalletSendPublishedRow } from './walletSendPublishedFlags';
import {
  getWalletSendRecordByApprovalId,
  getWalletSendRecordByListRowIndex,
  getWalletSendRecordBySigningId,
  listWalletSendListRowIndexes,
  walletSendRecordsRevision,
  walletSendStoreAllocateListRowIndex,
  walletSendStoreBumpSequence,
  walletSendStoreClearRecords,
  walletSendStoreExportState,
  walletSendStoreImportState,
  walletSendStoreIndexRecord,
  walletSendStoreTouchRevision,
  type WalletSendPersistedState,
  type WalletSendPublishedRecord,
} from './walletSendPublishedRecordStore';

export type { WalletSendPersistedState, WalletSendPublishedRecord } from './walletSendPublishedRecordStore';
export { WALLET_SEND_LIST_ROW_BASE } from './walletSendPublishedConstants';
export { walletSendRecordsRevision };

export type WalletSendPublishPayload = {
  currencyId: string;
  networkId: string;
  sender: WalletSendEndpoint;
  recipientAddress: string;
  recipientAlias?: string;
  amountRaw: string;
  remark?: string;
  memo?: string;
  initiationModule?: WalletSendInitiationModule;
};

function touchRecords() {
  walletSendStoreTouchRevision();
  flushUserCreatedDataSync();
}

function formatApplicationTimestamp(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

function buildThirdPartyRef(applicationTime: string, sequence: number): string {
  const datePart = applicationTime.slice(0, 10).replace(/-/g, '');
  return `TP-${datePart}-${String(sequence).padStart(7, '0')}`;
}

export function prependWalletSendPublishedRecord(
  payload: WalletSendPublishPayload,
): WalletSendPublishedRecord | null {
  const selection = resolveWalletSendAddressCurrencySelection(
    payload.currencyId,
    payload.networkId,
  );
  const senderAddress = payload.sender.address.trim();
  const recipientAddress = payload.recipientAddress.trim();
  if (!selection || !senderAddress || !recipientAddress) return null;

  const sequence = walletSendStoreBumpSequence();
  const listRowIndex = walletSendStoreAllocateListRowIndex();
  const applicationTime = formatApplicationTimestamp(new Date());
  const signingId = `SIG-W-${String(sequence).padStart(6, '0')}`;
  const approvalId = `APR-W-${String(sequence).padStart(6, '0')}`;
  const symbol = selection.symbol.trim().toUpperCase();
  const cryptoName =
    selection.cryptoName
    ?? resolveCryptoNameFromSymbol(symbol)
    ?? ('eds-usdt-tether usd' as WalletSendPublishedRecord['cryptoName']);

  const record: WalletSendPublishedRecord = {
    listRowIndex,
    applicationTime,
    signingId,
    approvalId,
    thirdPartyRef: buildThirdPartyRef(applicationTime, sequence),
    currencyId: payload.currencyId,
    networkId: payload.networkId,
    symbol,
    cryptoName,
    networkLabel: selection.networkLabel,
    senderAddress,
    senderAlias: payload.sender.alias?.trim() ?? '',
    recipientAddress,
    recipientAlias: payload.recipientAlias?.trim() ?? '',
    amountRaw: payload.amountRaw.trim().replace(/,/g, ''),
    remark: payload.remark?.trim() ?? '',
    memo: payload.memo?.trim() ?? '',
    initiationModule: payload.initiationModule === 'waas' ? 'waas' : 'wallet',
  };

  walletSendStoreIndexRecord(record);
  touchRecords();
  return record;
}

export function exportWalletSendPublishedState(): WalletSendPersistedState {
  return walletSendStoreExportState();
}

export function importWalletSendPublishedState(state: WalletSendPersistedState) {
  walletSendStoreImportState(state);
}

export function clearWalletSendPublishedRecords(options?: { persist?: boolean }) {
  const persist = options?.persist !== false;
  walletSendStoreClearRecords();
  if (persist) {
    flushUserCreatedDataSync();
  }
}

export function buildWalletSendDataListRows(): Record<string, unknown>[] {
  return listWalletSendListRowIndexes().map((listRowIndex) => ({
    id: listRowIndex,
  }));
}

export {
  getWalletSendRecordByApprovalId,
  getWalletSendRecordByListRowIndex,
  getWalletSendRecordBySigningId,
  listWalletSendListRowIndexes,
};

export function walletSendThirdPartyRefForRow(rowIndex: number): string | null {
  return getWalletSendRecordByListRowIndex(rowIndex)?.thirdPartyRef ?? null;
}

export function walletSendCollaborationNumberForRow(rowIndex: number): string | null {
  return getWalletSendRecordByListRowIndex(rowIndex)?.signingId ?? null;
}

/** 协作 / 签名详情 progress 字段：与用户发送表单同源（memo、备注、单号等）。 */
export function applyWalletSendPublishedProgressOverrides<T extends Record<string, unknown>>(
  rowIndex: number,
  fields: T,
): T {
  if (!isWalletSendPublishedRow(rowIndex)) return fields;
  const record = getWalletSendRecordByListRowIndex(rowIndex);
  if (!record) return fields;
  const remark = record.remark.trim();
  return {
    ...fields,
    thirdPartyRef: record.thirdPartyRef,
    collaborationNumber: record.signingId,
    memo: record.memo.trim(),
    ...(remark ? { remark } : {}),
  };
}

export function walletSendPublishedApplicationTimeForRow(rowIndex: number): string | null {
  return getWalletSendRecordByListRowIndex(rowIndex)?.applicationTime ?? null;
}

export function walletSendPublishedCurrencyPreset(rowIndex: number): CurrencyRowPreset | null {
  const record = getWalletSendRecordByListRowIndex(rowIndex);
  if (!record) return null;
  const networkLower = record.networkLabel.toLowerCase();
  const addressFamily = networkLower.includes('stellar')
    ? 'xlm'
    : networkLower.includes('ledger')
      ? 'xrp'
      : 'evm';
  return {
    symbol: record.symbol,
    cryptoName: record.cryptoName,
    showNetwork: true,
    networkLabel: record.networkLabel,
    addressFamily,
  };
}

export function walletSendPublishedAmountRowValues(rowIndex: number) {
  const record = getWalletSendRecordByListRowIndex(rowIndex);
  if (!record) return null;
  const cryptoValue = formatGroupedTrimmedAmount(record.amountRaw);
  const usd = convertCryptoAmountToUsdAmount(record.amountRaw, record.symbol);
  const fiatValue = usd
    ? formatUsdFiatFixed2Decimals(usd)
    : formatUsdFiatFixed2Decimals('0');
  return {
    cryptoSymbol: record.symbol,
    cryptoValue,
    fiatValue,
  };
}

export function applyWalletSendPublishedCurrencyCustomize(
  rowIndex: number,
  customize: Record<string, unknown>,
): Record<string, unknown> {
  const record = getWalletSendRecordByListRowIndex(rowIndex);
  if (!record) return customize;

  return {
    ...customize,
    symbol: record.symbol,
    cryptoName: record.cryptoName,
    showNetwork: true,
    networkLabel: record.networkLabel,
    fromAddress1: record.senderAddress,
    fromAlias1: record.senderAlias,
    fromAddressCount: '1',
    toAddress1: record.recipientAddress,
    toAlias1: record.recipientAlias,
    toAddressCount: '1',
    fromSideVisible: true,
    toSideVisible: true,
  };
}