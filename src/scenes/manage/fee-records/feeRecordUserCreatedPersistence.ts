import { USER_CREATED_BUCKET_FEE_RECORD_SESSION } from '@/utils/appUserCreatedDataBuckets';
import {
  deleteUserCreatedBucket,
  readUserCreatedBucket,
  writeUserCreatedBucket,
} from '@/utils/appUserCreatedDataPersistence';
import { defineUserCreatedDataModule } from '@/utils/userCreatedDataModuleRegistry';
import {
  clearFeeRecordSessionState,
  exportFeeRecordSessionState,
  importFeeRecordSessionState,
  type FeeRecordSessionPersistedState,
} from './feeRecordSessionStore';

defineUserCreatedDataModule({
  id: 'manage.fee-record-session',
  buckets: [USER_CREATED_BUCKET_FEE_RECORD_SESSION],
  hydrate() {
    const saved = readUserCreatedBucket<FeeRecordSessionPersistedState>(
      USER_CREATED_BUCKET_FEE_RECORD_SESSION,
    );
    if (!saved) {
      clearFeeRecordSessionState();
      return;
    }
    importFeeRecordSessionState(saved);
  },
  sync() {
    const snapshot = exportFeeRecordSessionState();
    if (!snapshot.rows.length && snapshot.nextTransferSessionId === 0) {
      deleteUserCreatedBucket(USER_CREATED_BUCKET_FEE_RECORD_SESSION);
      return;
    }
    writeUserCreatedBucket(USER_CREATED_BUCKET_FEE_RECORD_SESSION, snapshot);
  },
  clearInMemory: clearFeeRecordSessionState,
});