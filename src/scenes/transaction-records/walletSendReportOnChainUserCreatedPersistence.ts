import { USER_CREATED_BUCKET_WALLET_SEND_REPORT_ON_CHAIN } from '@/utils/appUserCreatedDataBuckets';
import {
  deleteUserCreatedBucket,
  readUserCreatedBucket,
  writeUserCreatedBucket,
} from '@/utils/appUserCreatedDataPersistence';
import { defineUserCreatedDataModule } from '@/utils/userCreatedDataModuleRegistry';
import {
  clearWalletSendReportOnChainState,
  exportWalletSendReportOnChainState,
  importWalletSendReportOnChainState,
  reconcileWalletSendOnChainReportFromSigningState,
  type WalletSendReportOnChainPersistedState,
} from './walletSendReportOnChainSchedule';

defineUserCreatedDataModule({
  id: 'transaction-records.wallet-send-on-chain',
  buckets: [USER_CREATED_BUCKET_WALLET_SEND_REPORT_ON_CHAIN],
  hydrate() {
    const saved = readUserCreatedBucket<WalletSendReportOnChainPersistedState>(
      USER_CREATED_BUCKET_WALLET_SEND_REPORT_ON_CHAIN,
    );
    if (!saved?.entries?.length) {
      clearWalletSendReportOnChainState();
    } else {
      importWalletSendReportOnChainState(saved);
    }
    reconcileWalletSendOnChainReportFromSigningState();
  },
  sync() {
    const snapshot = exportWalletSendReportOnChainState();
    if (!snapshot.entries.length) {
      deleteUserCreatedBucket(USER_CREATED_BUCKET_WALLET_SEND_REPORT_ON_CHAIN);
      return;
    }
    writeUserCreatedBucket(USER_CREATED_BUCKET_WALLET_SEND_REPORT_ON_CHAIN, snapshot);
  },
  clearInMemory() {
    clearWalletSendReportOnChainState();
  },
});