import { ref } from 'vue';
import {
  getEstablishTrustlineRecordByApprovalId,
  getEstablishTrustlineRecordByListRowIndex,
} from '@/scenes/shared/stellarXrpl/establishTrustlinePublishedRowData';
import {
  getWalletSendRecordByApprovalId,
  getWalletSendRecordByListRowIndex,
} from '@/scenes/wallet/walletSendPublishedRowData';
import { isEstablishTrustlinePublishedRow } from '@/scenes/shared/stellarXrpl/establishTrustlineSigningFlags';
import { isWalletSendPublishedRow } from '@/scenes/wallet/walletSendPublishedFlags';
import type { ApprovalDetail, ApprovalStatus } from './types';
import { flushUserCreatedDataSync } from '@/utils/appUserCreatedDataSync';
import { buildMockDetailProgressFields } from '../shared/buildMockDetailProgressFields';
import { applyApprovalProgressActionRemark } from '../shared/detailProgressActionRemark';
import { buildApprovalDetailRowFields } from './buildApprovalDetailRowFields';

const MOCK_PASSWORD = '111111';

// @state user-data tasks.approval
export const approvalStoreRevision = ref(0);

export function isUserCreatedApprovalId(id: string): boolean {
  return id.startsWith('APR-T-');
}

function isPersistedApprovalEntry(entry: StoreEntry): boolean {
  return (
    isUserCreatedApprovalId(entry.id)
    || entry.status !== 'pending'
    || entry.processedAt != null
    || entry.version > 1
  );
}

function touchApprovalStore() {
  approvalStoreRevision.value += 1;
  flushUserCreatedDataSync();
}

type StoreEntry = ApprovalDetail & {
  processedAt?: number;
  /** 用户审批/驳回后保留进度与成员备注，勿用种子 mock 覆盖。 */
  progressTouched?: boolean;
};

// @state user-data tasks.approval
const entries = new Map<string, StoreEntry>();

function buildCustomDetailFields(rowIndex: number) {
  return buildMockDetailProgressFields(rowIndex, {
    initiatorNote: 'Please approve before cutoff.',
    scenario: 'approval-workflow',
  });
}

function buildDetail(id: string, rowIndex: number, menuItem = 'Approval'): StoreEntry {
  return {
    id,
    status: 'pending',
    version: 1,
    ...buildApprovalDetailRowFields(rowIndex, menuItem),
    ...buildCustomDetailFields(rowIndex),
  };
}

function syncDetailFromRow(
  entry: StoreEntry,
  rowIndex: number,
  menuItem = 'Approval',
) {
  Object.assign(entry, buildApprovalDetailRowFields(rowIndex, menuItem));
  if (!entry.progressTouched) {
    Object.assign(
      entry,
      buildMockDetailProgressFields(rowIndex, {
        initiatorNote: 'Please approve before cutoff.',
        scenario: 'approval-workflow',
      }),
    );
  }
}

function ensureEntry(
  id: string,
  rowIndex: number,
  menuItem = 'Approval',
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

export function approvalIdFromRowIndex(index: number): string {
  const walletSend = getWalletSendRecordByListRowIndex(index);
  if (walletSend) return walletSend.approvalId;
  const trustline = getEstablishTrustlineRecordByListRowIndex(index);
  if (trustline) return trustline.approvalId;
  return `APR-${String(index + 1).padStart(6, '0')}`;
}

export function parseRowIndexFromApprovalId(id: string): number {
  const walletSend = getWalletSendRecordByApprovalId(id);
  if (walletSend) return walletSend.listRowIndex;
  const trustline = getEstablishTrustlineRecordByApprovalId(id);
  if (trustline) return trustline.listRowIndex;
  const match = /^APR-(\d+)$/.exec(id);
  if (!match) return 0;
  return Math.max(0, Number.parseInt(match[1], 10) - 1);
}

export function listPendingApprovalIds(allRowIndexes: number[]): string[] {
  return allRowIndexes
    .filter((index) => !isEstablishTrustlinePublishedRow(index))
    .map((index) => approvalIdFromRowIndex(index))
    .filter((id) => {
      const entry = entries.get(id);
      return !entry || entry.status === 'pending';
    });
}

export function countPendingApprovals(rowCount: number): number {
  const indexes = Array.from({ length: Math.max(0, rowCount) }, (_, index) => index);
  return listPendingApprovalIds(indexes).length;
}

export function checkApprovalPending(id: string, rowIndex: number): boolean {
  const entry = entries.get(id) ?? ensureEntry(id, rowIndex);
  return entry.status === 'pending';
}

/** 钱包发送发布行 · 列表 Status 列（不创建新 entry）。 */
export function resolveWalletSendApprovalListStatus(
  rowIndex: number,
): ApprovalStatus | null {
  if (!isWalletSendPublishedRow(rowIndex)) return null;
  const id = approvalIdFromRowIndex(rowIndex);
  return entries.get(id)?.status ?? 'pending';
}

export function getApprovalDetail(
  id: string,
  rowIndex: number,
  menuItem = 'Approval',
): ApprovalDetail {
  const entry = ensureEntry(id, rowIndex, menuItem);
  return { ...entry };
}

export function submitApprovalAction(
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
  applyApprovalProgressActionRemark(entry, action, remark);
  entry.progressTouched = true;
  entry.status = action === 'pass' ? 'approved' : 'rejected';
  entry.version += 1;
  entry.processedAt = Date.now();
  touchApprovalStore();
  return { ok: true };
}

export function submitBatchApprovalAction(
  ids: string[],
  action: 'pass' | 'reject',
  password: string,
  remark?: string,
): { ok: true; processedIds: string[] } | { ok: false; reason: 'processed' | 'invalid-password' } {
  if (password !== MOCK_PASSWORD) {
    return { ok: false, reason: 'invalid-password' };
  }
  const processedIds: string[] = [];
  for (const id of ids) {
    const rowIndex = parseRowIndexFromApprovalId(id);
    const entry = ensureEntry(id, rowIndex);
    if (entry.status !== 'pending') {
      return { ok: false, reason: 'processed' };
    }
  }
  for (const id of ids) {
    const rowIndex = parseRowIndexFromApprovalId(id);
    const entry = entries.get(id)!;
    applyApprovalProgressActionRemark(entry, action, remark);
    entry.progressTouched = true;
    entry.status = action === 'pass' ? 'approved' : 'rejected';
    entry.version += 1;
    entry.processedAt = Date.now();
    processedIds.push(id);
  }
  touchApprovalStore();
  return { ok: true, processedIds };
}

export function exportPersistedApprovalEntries(): StoreEntry[] {
  return [...entries.values()].filter(isPersistedApprovalEntry);
}

export function importPersistedApprovalEntries(list: StoreEntry[]) {
  for (const id of [...entries.keys()]) {
    if (isPersistedApprovalEntry(entries.get(id)!)) {
      entries.delete(id);
    }
  }
  for (const entry of list) {
    if (entry?.id) {
      entries.set(entry.id, { ...entry });
    }
  }
  approvalStoreRevision.value += 1;
}

export function clearPersistedApprovalEntriesInMemory() {
  for (const id of [...entries.keys()]) {
    const entry = entries.get(id);
    if (entry && isPersistedApprovalEntry(entry)) {
      entries.delete(id);
    }
  }
  approvalStoreRevision.value += 1;
}

export function resetApprovalStoreForDemo() {
  entries.clear();
  approvalStoreRevision.value += 1;
  flushUserCreatedDataSync();
}

/** 建立资产信任 · 我发起的待审批条目。 */
export function registerEstablishTrustlineApprovalEntry(
  approvalId: string,
  listRowIndex: number,
) {
  const entry = ensureEntry(approvalId, listRowIndex, 'Sent Request');
  entry.status = 'pending';
  entry.processedAt = undefined;
  touchApprovalStore();
}

/** 钱包发送 · 我发起的待审批条目。 */
export function registerWalletSendApprovalEntry(
  approvalId: string,
  listRowIndex: number,
) {
  const entry = ensureEntry(approvalId, listRowIndex, 'Sent Request');
  entry.status = 'pending';
  entry.processedAt = undefined;
  touchApprovalStore();
}

/** 钱包发送 · 未激活 / 未建信任：审批链路跳过，记为已通过（不进待审批队列）。 */
export function registerWalletSendApprovalBypassEntry(
  approvalId: string,
  listRowIndex: number,
) {
  const entry = ensureEntry(approvalId, listRowIndex, 'Sent Request');
  entry.status = 'approved';
  entry.version += 1;
  entry.processedAt = Date.now();
  touchApprovalStore();
}

export type { ApprovalStatus };
