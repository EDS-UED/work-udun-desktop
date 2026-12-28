import { USER_CREATED_BUCKET_ESTABLISH_TRUSTLINE } from '@/utils/appUserCreatedDataBuckets';
import {
  deleteUserCreatedBucket,
  readUserCreatedBucket,
  writeUserCreatedBucket,
} from '@/utils/appUserCreatedDataPersistence';
import { defineUserCreatedDataModule } from '@/utils/userCreatedDataModuleRegistry';
import {
  clearEstablishTrustlinePublishedRecords,
  exportEstablishTrustlinePublishedState,
  importEstablishTrustlinePublishedState,
  type EstablishTrustlinePersistedState,
} from './establishTrustlinePublishedRowData';

defineUserCreatedDataModule({
  id: 'establish-trustline',
  buckets: [USER_CREATED_BUCKET_ESTABLISH_TRUSTLINE],
  hydrate() {
    const saved = readUserCreatedBucket<EstablishTrustlinePersistedState>(
      USER_CREATED_BUCKET_ESTABLISH_TRUSTLINE,
    );
    if (!saved?.records?.length) {
      clearEstablishTrustlinePublishedRecords({ persist: false });
      return;
    }
    importEstablishTrustlinePublishedState(saved);
  },
  sync() {
    const snapshot = exportEstablishTrustlinePublishedState();
    if (!snapshot.records.length) {
      deleteUserCreatedBucket(USER_CREATED_BUCKET_ESTABLISH_TRUSTLINE);
      return;
    }
    writeUserCreatedBucket(USER_CREATED_BUCKET_ESTABLISH_TRUSTLINE, snapshot);
  },
  clearInMemory() {
    clearEstablishTrustlinePublishedRecords({ persist: false });
  },
});