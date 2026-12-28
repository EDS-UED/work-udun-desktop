import {
  registerWalletSendApprovalBypassEntry,
  registerWalletSendApprovalEntry,
  resolveWalletSendApprovalListStatus,
} from '@/scenes/tasks/approval/approvalStore';
import {
  isWalletSendAwaitingSignature,
  registerWalletSendSigningEntry,
  resolveWalletSendSigningListStatus,
} from '@/scenes/tasks/signing/signingStore';
import { isWalletSendPublishedRow } from './walletSendPublishedFlags';
import {
  getWalletSendRecordByListRowIndex,
  listWalletSendListRowIndexes,
} from './walletSendPublishedRowData';
import { walletSendPublishedRowSkipsApproval } from './walletSendSkipApprovalFlow';

/** 审批通过后：钱包发送才进入待签名队列（发布时仅注册待审批）。 */
export function promoteWalletSendToSigningQueue(listRowIndex: number) {
  if (!isWalletSendPublishedRow(listRowIndex)) return;
  const record = getWalletSendRecordByListRowIndex(listRowIndex);
  if (!record) return;
  registerWalletSendSigningEntry(record.signingId, record.listRowIndex);
}

/**
 * 用户发送记录已水合、审批/签名 entry 可能未持久化时，把队列内存态补回与列表 Status 一致。
 */
export function reconcileWalletSendCollaborationQueues(): void {
  for (const listRowIndex of listWalletSendListRowIndexes()) {
    const record = getWalletSendRecordByListRowIndex(listRowIndex);
    if (!record) continue;

    if (walletSendPublishedRowSkipsApproval(listRowIndex)) {
      if (resolveWalletSendApprovalListStatus(listRowIndex) !== 'approved') {
        registerWalletSendApprovalBypassEntry(record.approvalId, listRowIndex);
      }
      if (isWalletSendAwaitingSignature(listRowIndex)) {
        registerWalletSendSigningEntry(record.signingId, listRowIndex);
      }
      continue;
    }

    const approvalStatus = resolveWalletSendApprovalListStatus(listRowIndex);
    if (approvalStatus === 'pending') {
      registerWalletSendApprovalEntry(record.approvalId, listRowIndex);
      continue;
    }

    if (
      approvalStatus === 'approved'
      && resolveWalletSendSigningListStatus(listRowIndex) === 'pending'
    ) {
      registerWalletSendSigningEntry(record.signingId, listRowIndex);
    }
  }
}