import { USER_CREATED_BUCKET_APPROVAL_STORE } from '@/utils/appUserCreatedDataBuckets';
import {
  deleteUserCreatedBucket,
  readUserCreatedBucket,
  writeUserCreatedBucket,
} from '@/utils/appUserCreatedDataPersistence';
import { reconcileWalletSendCollaborationQueues } from '@/scenes/wallet/walletSendCollaborationLifecycle';
import { defineUserCreatedDataModule } from '@/utils/userCreatedDataModuleRegistry';
import {
  clearPersistedApprovalEntriesInMemory,
  exportPersistedApprovalEntries,
  importPersistedApprovalEntries,
} from './approvalStore';
import type { ApprovalDetail } from './types';

type ApprovalPersistedState = {
  entries: Array<ApprovalDetail & { processedAt?: number }>;
};

defineUserCreatedDataModule({
  id: 'tasks.approval',
  buckets: [USER_CREATED_BUCKET_APPROVAL_STORE],
  hydrate() {
    const saved = readUserCreatedBucket<ApprovalPersistedState>(USER_CREATED_BUCKET_APPROVAL_STORE);
    if (!saved?.entries?.length) {
      clearPersistedApprovalEntriesInMemory();
    } else {
      importPersistedApprovalEntries(saved.entries);
    }
    reconcileWalletSendCollaborationQueues();
  },
  sync() {
    const entries = exportPersistedApprovalEntries();
    if (!entries.length) {
      deleteUserCreatedBucket(USER_CREATED_BUCKET_APPROVAL_STORE);
      return;
    }
    writeUserCreatedBucket(USER_CREATED_BUCKET_APPROVAL_STORE, { entries } satisfies ApprovalPersistedState);
  },
  clearInMemory: clearPersistedApprovalEntriesInMemory,
});