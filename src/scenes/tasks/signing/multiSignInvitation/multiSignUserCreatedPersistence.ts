import { USER_CREATED_BUCKET_MULTI_SIGN } from '@/utils/appUserCreatedDataBuckets';
import {
  deleteUserCreatedBucket,
  readUserCreatedBucket,
  writeUserCreatedBucket,
} from '@/utils/appUserCreatedDataPersistence';
import { defineUserCreatedDataModule } from '@/utils/userCreatedDataModuleRegistry';
import {
  clearMultiSignUserSession,
  exportMultiSignUserSession,
  importMultiSignUserSession,
  type MultiSignUserSessionPersistedState,
} from './multiSignInvitationStore';

defineUserCreatedDataModule({
  id: 'tasks.multi-sign-invitation',
  buckets: [USER_CREATED_BUCKET_MULTI_SIGN],
  hydrate() {
    importMultiSignUserSession(
      readUserCreatedBucket<MultiSignUserSessionPersistedState>(USER_CREATED_BUCKET_MULTI_SIGN),
    );
  },
  sync() {
    const snapshot = exportMultiSignUserSession();
    if (!snapshot.removedInvitationIds.length && snapshot.walletShardImported) {
      deleteUserCreatedBucket(USER_CREATED_BUCKET_MULTI_SIGN);
      return;
    }
    writeUserCreatedBucket(USER_CREATED_BUCKET_MULTI_SIGN, snapshot);
  },
  clearInMemory: clearMultiSignUserSession,
});