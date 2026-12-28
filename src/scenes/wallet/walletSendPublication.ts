import {
  registerWalletSendApprovalBypassEntry,
  registerWalletSendApprovalEntry,
} from '@/scenes/tasks/approval/approvalStore';
import { promoteWalletSendToSigningQueue } from './walletSendCollaborationLifecycle';
import {
  prependWalletSendPublishedRecord,
  type WalletSendPublishPayload,
} from './walletSendPublishedRowData';
import { walletSendPublishSkipsApproval } from './walletSendSkipApprovalFlow';

export function publishWalletSendCollaborationRow(
  payload: WalletSendPublishPayload,
): void {
  const record = prependWalletSendPublishedRecord(payload);
  if (!record) {
    if (import.meta.env.DEV) {
      console.warn('[wallet-send] publish skipped: incomplete send payload');
    }
    return;
  }

  if (walletSendPublishSkipsApproval(payload)) {
    registerWalletSendApprovalBypassEntry(record.approvalId, record.listRowIndex);
    promoteWalletSendToSigningQueue(record.listRowIndex);
    return;
  }

  registerWalletSendApprovalEntry(record.approvalId, record.listRowIndex);
}