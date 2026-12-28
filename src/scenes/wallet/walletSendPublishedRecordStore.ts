import { ref } from 'vue';
import type { CryptoName } from '@eds/desktop-components';
import { WALLET_SEND_LIST_ROW_BASE } from './walletSendPublishedConstants';
import type { WalletSendInitiationModule } from './walletSendInitiationModule';

export type WalletSendPublishedRecord = {
  listRowIndex: number;
  applicationTime: string;
  signingId: string;
  approvalId: string;
  thirdPartyRef: string;
  currencyId: string;
  networkId: string;
  symbol: string;
  cryptoName: CryptoName;
  networkLabel: string;
  senderAddress: string;
  senderAlias: string;
  recipientAddress: string;
  recipientAlias: string;
  amountRaw: string;
  remark: string;
  memo: string;
  /** 缺省视为钱包模块发起（旧数据兼容）。 */
  initiationModule?: WalletSendInitiationModule;
};

export type WalletSendPersistedState = {
  nextListRowIndex: number;
  nextSequence: number;
  records: WalletSendPublishedRecord[];
};

// @state user-data wallet-send-transfer
export const walletSendRecordsRevision = ref(0);

// @state user-data wallet-send-transfer
const recordsByListRowIndex = new Map<number, WalletSendPublishedRecord>();
// @state user-data wallet-send-transfer
const recordsBySigningId = new Map<string, WalletSendPublishedRecord>();
// @state user-data wallet-send-transfer
const recordsByApprovalId = new Map<string, WalletSendPublishedRecord>();

let nextListRowIndex = WALLET_SEND_LIST_ROW_BASE;
let nextSequence = 0;

export function walletSendStoreTouchRevision() {
  walletSendRecordsRevision.value += 1;
}

export function walletSendStoreAllocateListRowIndex(): number {
  const listRowIndex = nextListRowIndex;
  nextListRowIndex += 1;
  return listRowIndex;
}

export function walletSendStoreBumpSequence(): number {
  nextSequence += 1;
  return nextSequence;
}

export function walletSendStoreIndexRecord(record: WalletSendPublishedRecord) {
  recordsByListRowIndex.set(record.listRowIndex, record);
  recordsBySigningId.set(record.signingId, record);
  recordsByApprovalId.set(record.approvalId, record);
}

export function walletSendStoreExportState(): WalletSendPersistedState {
  return {
    nextListRowIndex,
    nextSequence,
    records: [...recordsByListRowIndex.values()],
  };
}

export function walletSendStoreImportState(state: WalletSendPersistedState) {
  recordsByListRowIndex.clear();
  recordsBySigningId.clear();
  recordsByApprovalId.clear();
  nextListRowIndex =
    typeof state.nextListRowIndex === 'number'
    && state.nextListRowIndex >= WALLET_SEND_LIST_ROW_BASE
      ? state.nextListRowIndex
      : WALLET_SEND_LIST_ROW_BASE;
  nextSequence = typeof state.nextSequence === 'number' && state.nextSequence >= 0
    ? state.nextSequence
    : 0;
  for (const record of state.records ?? []) {
    if (record?.listRowIndex != null) {
      walletSendStoreIndexRecord(record);
    }
  }
  walletSendRecordsRevision.value += 1;
}

export function walletSendStoreClearRecords() {
  recordsByListRowIndex.clear();
  recordsBySigningId.clear();
  recordsByApprovalId.clear();
  nextListRowIndex = WALLET_SEND_LIST_ROW_BASE;
  nextSequence = 0;
  walletSendRecordsRevision.value += 1;
}

export function listWalletSendListRowIndexes(): number[] {
  return [...recordsByListRowIndex.keys()].sort((a, b) => b - a);
}

export function getWalletSendRecordByListRowIndex(
  rowIndex: number,
): WalletSendPublishedRecord | null {
  return recordsByListRowIndex.get(rowIndex) ?? null;
}

export function getWalletSendRecordBySigningId(
  signingId: string,
): WalletSendPublishedRecord | null {
  return recordsBySigningId.get(signingId) ?? null;
}

export function getWalletSendRecordByApprovalId(
  approvalId: string,
): WalletSendPublishedRecord | null {
  return recordsByApprovalId.get(approvalId) ?? null;
}