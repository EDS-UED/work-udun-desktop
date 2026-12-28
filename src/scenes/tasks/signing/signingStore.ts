import { ref } from 'vue';
import {
  getEstablishTrustlineRecordByListRowIndex,
  getEstablishTrustlineRecordBySigningId,
} from '@/scenes/shared/stellarXrpl/establishTrustlinePublishedRowData';
import {
  getWalletSendRecordByListRowIndex,
  getWalletSendRecordBySigningId,
} from '@/scenes/wallet/walletSendPublishedRowData';
import { isWalletSendPublishedRow } from '@/scenes/wallet/walletSendPublishedFlags';
import { resolveWalletSendApprovalListStatus } from '../approval/approvalStore';
import { isMultiSignRow } from '../list-field/tasksListFieldBusinessTypeRowData';
import { buildMockDetailProgressFields } from '../shared/buildMockDetailProgressFields';
import { applySigningProgressActionRemark } from '../shared/detailProgressActionRemark';
import { buildSigningDetailRowFields } from './buildSigningDetailRowFields';
import type { SigningDetail, SigningStatus } from './types';
import { flushUserCreatedDataSync } from '@/utils/appUserCreatedDataSync';

const MOCK_PASSWORD = '111111';

export function isUserCreatedSigningId(id: string): boolean {
  return id.startsWith('SIG-T-');
}

export function verifyTradePassword(password: string): boolean {
  return password === MOCK_PASSWORD;
}

// @state user-data tasks.signing
export const signingStoreRevision = ref(0);

function touchSigningStore() {
  signingStoreRevision.value += 1;
  flushUserCreatedDataSync();
}

type StoreEntry = SigningDetail & {
  processedAt?: number;
  progressTouched?: boolean;
};

// @state user-data tasks.signing
const entries = new Map<string, StoreEntry>();

function buildCustomDetailFields(rowIndex: number) {
  return buildMockDetailProgressFields(rowIndex, {
    initiatorNote: 'Please sign before cutoff.',
    scenario: 'signing-workflow',
  });
}

function buildDetail(id: string, rowIndex: number, menuItem = 'Signing'): StoreEntry {
  return {
    id,
    status: 'pending',
    version: 1,
    ...buildSigningDetailRowFields(rowIndex, menuItem),
    ...buildCustomDetailFields(rowIndex),
  };
}

function syncDetailFromRow(
  entry: StoreEntry,
  rowIndex: number,
  menuItem = 'Signing',
) {
  Object.assign(entry, buildSigningDetailRowFields(rowIndex, menuItem));
  if (!entry.progressTouched) {
    Object.assign(
      entry,
      buildMockDetailProgressFields(rowIndex, {
        initiatorNote: 'Please sign before cutoff.',
        scenario: 'signing-workflow',
      }),
    );
  }
}

function ensureEntry(
  id: string,
  rowIndex: number,
  menuItem = 'Signing',
): StoreEntry {
  const existing = entries.get(id);
  if (existing) {
    syncDetailFromRow(existing, rowIndex, menuItem);
    return existing;
  }
  const created = buildDetail(id, rowIndex, menuItem);
  entries.set(id, created);
  return created;
}

export function signingIdFromRowIndex(index: number): string {
  const walletSend = getWalletSendRecordByListRowIndex(index);
  if (walletSend) return walletSend.signingId;
  const trustline = getEstablishTrustlineRecordByListRowIndex(index);
  if (trustline) return trustline.signingId;
  return `SIG-${String(index + 1).padStart(6, '0')}`;
}

export function parseRowIndexFromSigningId(id: string): number {
  const walletSend = getWalletSendRecordBySigningId(id);
  if (walletSend) return walletSend.listRowIndex;
  const trustline = getEstablishTrustlineRecordBySigningId(id);
  if (trustline) return trustline.listRowIndex;
  const match = /^SIG-(\d+)$/.exec(id);
  if (!match) return 0;
  return Math.max(0, Number.parseInt(match[1], 10) - 1);
}

/** 与列表 Payout Wallets 列「多签」Tag 同源（rightLabel === 'Multi-Sign'）。 */
export function isMultiSignSigningDetail(
  detail: Pick<SigningDetail, 'id'> | null | undefined,
): boolean {
  if (!detail) return false;
  return isMultiSignRow(parseRowIndexFromSigningId(detail.id));
}

export function isSigningRowEligibleForBatch(rowIndex: number): boolean {
  return !isMultiSignRow(rowIndex);
}

/** 审批已通过且尚未签完（含刷新后签名 entry 未落盘的进行中单）。 */
export function isWalletSendAwaitingSignature(rowIndex: number): boolean {
  if (!isWalletSendPublishedRow(rowIndex)) return false;
  if (resolveWalletSendApprovalListStatus(rowIndex) !== 'approved') return false;
  const entry = entries.get(signingIdFromRowIndex(rowIndex));
  if (!entry) return true;
  return entry.status === 'pending';
}

function isWalletSendSigningQueuePending(rowIndex: number, _id: string): boolean {
  return isWalletSendAwaitingSignature(rowIndex);
}

export function resolveWalletSendSigningListStatus(
  rowIndex: number,
): SigningStatus | null {
  if (!isWalletSendPublishedRow(rowIndex)) return null;
  const id = signingIdFromRowIndex(rowIndex);
  const entry = entries.get(id);
  if (entry) return entry.status;
  if (resolveWalletSendApprovalListStatus(rowIndex) === 'approved') {
    return 'pending';
  }
  return null;
}

export function getWalletSendSigningProcessedAt(listRowIndex: number): number | null {
  if (!isWalletSendPublishedRow(listRowIndex)) return null;
  const entry = entries.get(signingIdFromRowIndex(listRowIndex));
  const processedAt = entry?.processedAt;
  return typeof processedAt === 'number' && processedAt > 0 ? processedAt : null;
}

export function listPendingSigningIds(allRowIndexes: number[]): string[] {
  return allRowIndexes
    .filter((index) => isSigningRowEligibleForBatch(index))
    .map((index) => signingIdFromRowIndex(index))
    .filter((id) => {
      const rowIndex = parseRowIndexFromSigningId(id);
      if (isWalletSendPublishedRow(rowIndex)) {
        return isWalletSendSigningQueuePending(rowIndex, id);
      }
      const entry = entries.get(id);
      return !entry || entry.status === 'pending';
    });
}

/** 详情导航用：含单签与多签全部待签名项。 */
export function listAllPendingSigningIds(allRowIndexes: number[]): string[] {
  return allRowIndexes
    .map((index) => signingIdFromRowIndex(index))
    .filter((id) => {
      const rowIndex = parseRowIndexFromSigningId(id);
      if (isWalletSendPublishedRow(rowIndex)) {
        return isWalletSendSigningQueuePending(rowIndex, id);
      }
      const entry = entries.get(id);
      return !entry || entry.status === 'pending';
    });
}

export function countPendingSignings(rowCount: number): number {
  const indexes = Array.from({ length: Math.max(0, rowCount) }, (_, index) => index);
  return listAllPendingSigningIds(indexes).length;
}

export function checkSigningPending(id: string, rowIndex: number): boolean {
  const entry = entries.get(id) ?? ensureEntry(id, rowIndex);
  return entry.status === 'pending';
}

export function getSigningDetail(
  id: string,
  rowIndex: number,
  menuItem = 'Signing',
): SigningDetail {
  const entry = ensureEntry(id, rowIndex, menuItem);
  return { ...entry };
}

export function submitSigningAction(
  id: string,
  rowIndex: number,
  action: 'pass' | 'reject',
  password: string,
  remark?: string,
): { ok: true } | { ok: false; reason: 'processed' | 'invalid-password' } {
  const entry = ensureEntry(id, rowIndex);
  if (entry.status !== 'pending') {
    return { ok: false, reason: 'processed' };
  }
  if (password !== MOCK_PASSWORD) {
    return { ok: false, reason: 'invalid-password' };
  }
  applySigningProgressActionRemark(entry, action, remark);
  entry.progressTouched = true;
  entry.status = action === 'pass' ? 'signed' : 'rejected';
  entry.version += 1;
  entry.processedAt = Date.now();
  touchSigningStore();
  return { ok: true };
}

export function submitBatchSigningAction(
  ids: string[],
  action: 'pass' | 'reject',
  password: string,
  remark?: string,
): { ok: true; processedIds: string[] } | { ok: false; reason: 'processed' | 'invalid-password' | 'multi-sign' } {
  if (password !== MOCK_PASSWORD) {
    return { ok: false, reason: 'invalid-password' };
  }
  for (const id of ids) {
    const rowIndex = parseRowIndexFromSigningId(id);
    if (!isSigningRowEligibleForBatch(rowIndex)) {
      return { ok: false, reason: 'multi-sign' };
    }
    const entry = ensureEntry(id, rowIndex);
    if (entry.status !== 'pending') {
      return { ok: false, reason: 'processed' };
    }
  }
  const processedIds: string[] = [];
  for (const id of ids) {
    const rowIndex = parseRowIndexFromSigningId(id);
    const entry = entries.get(id)!;
    applySigningProgressActionRemark(entry, action, remark);
    entry.progressTouched = true;
    entry.status = action === 'pass' ? 'signed' : 'rejected';
    entry.version += 1;
    entry.processedAt = Date.now();
    processedIds.push(id);
  }
  touchSigningStore();
  return { ok: true, processedIds };
}

function isPersistedSigningEntry(entry: StoreEntry): boolean {
  return (
    isUserCreatedSigningId(entry.id)
    || entry.status !== 'pending'
    || entry.processedAt != null
    || entry.version > 1
  );
}

export function exportUserCreatedSigningEntries(): StoreEntry[] {
  return [...entries.values()].filter(isPersistedSigningEntry);
}

export function importUserCreatedSigningEntries(list: StoreEntry[]) {
  for (const id of [...entries.keys()]) {
    const entry = entries.get(id);
    if (entry && isPersistedSigningEntry(entry)) {
      entries.delete(id);
    }
  }
  for (const entry of list) {
    if (entry?.id) {
      entries.set(entry.id, { ...entry });
    }
  }
  signingStoreRevision.value += 1;
}

export function clearUserCreatedSigningEntriesInMemory() {
  let changed = false;
  for (const id of [...entries.keys()]) {
    const entry = entries.get(id);
    if (entry && isPersistedSigningEntry(entry)) {
      entries.delete(id);
      changed = true;
    }
  }
  if (changed) {
    signingStoreRevision.value += 1;
  }
}

export function resetSigningStoreForDemo() {
  entries.clear();
  signingStoreRevision.value += 1;
  flushUserCreatedDataSync();
}

/** 建立资产信任 · 我发起的 / 待签名共用待处理条目。 */
export function registerEstablishTrustlineSigningEntry(
  signingId: string,
  listRowIndex: number,
) {
  const entry = ensureEntry(signingId, listRowIndex, 'Signing');
  entry.status = 'pending';
  entry.processedAt = undefined;
  touchSigningStore();
}

/** 钱包发送 · 我发起的 / 待签名共用待处理条目。 */
export function registerWalletSendSigningEntry(
  signingId: string,
  listRowIndex: number,
) {
  const entry = ensureEntry(signingId, listRowIndex, 'Signing');
  entry.status = 'pending';
  entry.processedAt = undefined;
  touchSigningStore();
}

export type { SigningStatus };
