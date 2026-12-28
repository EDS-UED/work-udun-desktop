import { USER_CREATED_BUCKET_SIGNING_STORE } from '@/utils/appUserCreatedDataBuckets';
import {
  deleteUserCreatedBucket,
  readUserCreatedBucket,
  writeUserCreatedBucket,
} from '@/utils/appUserCreatedDataPersistence';
import { reconcileWalletSendOnChainReportFromSigningState } from '@/scenes/transaction-records/walletSendReportOnChainSchedule';
import { reconcileWalletSendCollaborationQueues } from '@/scenes/wallet/walletSendCollaborationLifecycle';
import { defineUserCreatedDataModule } from '@/utils/userCreatedDataModuleRegistry';
import {
  clearUserCreatedSigningEntriesInMemory,
  exportUserCreatedSigningEntries,
  importUserCreatedSigningEntries,
} from './signingStore';
import type { SigningDetail } from './types';

type SigningPersistedState = {
  entries: Array<SigningDetail & { processedAt?: number }>;
};

defineUserCreatedDataModule({
  id: 'tasks.signing',
  buckets: [USER_CREATED_BUCKET_SIGNING_STORE],
  hydrate() {
    const saved = readUserCreatedBucket<SigningPersistedState>(USER_CREATED_BUCKET_SIGNING_STORE);
    if (!saved?.entries?.length) {
      clearUserCreatedSigningEntriesInMemory();
    } else {
      importUserCreatedSigningEntries(saved.entries);
    }
    reconcileWalletSendCollaborationQueues();
    reconcileWalletSendOnChainReportFromSigningState();
  },
  sync() {
    const entries = exportUserCreatedSigningEntries();
    if (!entries.length) {
      deleteUserCreatedBucket(USER_CREATED_BUCKET_SIGNING_STORE);
      return;
    }
    writeUserCreatedBucket(USER_CREATED_BUCKET_SIGNING_STORE, { entries } satisfies SigningPersistedState);
  },
  clearInMemory: clearUserCreatedSigningEntriesInMemory,
});