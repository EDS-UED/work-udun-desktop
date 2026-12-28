import { USER_CREATED_BUCKET_WALLET_SEND_TRANSFER } from '@/utils/appUserCreatedDataBuckets';
import {
  deleteUserCreatedBucket,
  readUserCreatedBucket,
  writeUserCreatedBucket,
} from '@/utils/appUserCreatedDataPersistence';
import { defineUserCreatedDataModule } from '@/utils/userCreatedDataModuleRegistry';
import {
  clearWalletSendPublishedRecords,
  exportWalletSendPublishedState,
  importWalletSendPublishedState,
  type WalletSendPersistedState,
} from './walletSendPublishedRowData';

defineUserCreatedDataModule({
  id: 'wallet-send-transfer',
  buckets: [USER_CREATED_BUCKET_WALLET_SEND_TRANSFER],
  hydrate() {
    const saved = readUserCreatedBucket<WalletSendPersistedState>(
      USER_CREATED_BUCKET_WALLET_SEND_TRANSFER,
    );
    if (!saved?.records?.length) {
      clearWalletSendPublishedRecords({ persist: false });
      return;
    }
    importWalletSendPublishedState(saved);
  },
  sync() {
    const snapshot = exportWalletSendPublishedState();
    if (!snapshot.records.length) {
      deleteUserCreatedBucket(USER_CREATED_BUCKET_WALLET_SEND_TRANSFER);
      return;
    }
    writeUserCreatedBucket(USER_CREATED_BUCKET_WALLET_SEND_TRANSFER, snapshot);
  },
  clearInMemory() {
    clearWalletSendPublishedRecords({ persist: false });
  },
});