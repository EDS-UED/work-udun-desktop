import { USER_CREATED_BUCKET_MANAGE_OVERVIEW } from '@/utils/appUserCreatedDataBuckets';
import {
  deleteUserCreatedBucket,
  readUserCreatedBucket,
  writeUserCreatedBucket,
} from '@/utils/appUserCreatedDataPersistence';
import { defineUserCreatedDataModule } from '@/utils/userCreatedDataModuleRegistry';
import {
  clearOverviewSummaryBalances,
  exportOverviewSummaryBalanceState,
  importOverviewSummaryBalanceState,
  INITIAL_GAS_BALANCE_USD,
  INITIAL_TEAM_BALANCE_USD,
} from './overviewSummaryBalanceSession';
import {
  clearManageOverviewSessionState,
  exportManageOverviewSessionState,
  importManageOverviewSessionState,
  type ManageOverviewSessionPersistedState,
} from './manageOverviewSessionStore';

type ManageOverviewPersistedState = ManageOverviewSessionPersistedState & {
  teamBalanceUsd?: number;
  gasBalanceUsd?: number;
};

defineUserCreatedDataModule({
  id: 'manage.overview',
  buckets: [USER_CREATED_BUCKET_MANAGE_OVERVIEW],
  hydrate() {
    const saved = readUserCreatedBucket<ManageOverviewPersistedState>(
      USER_CREATED_BUCKET_MANAGE_OVERVIEW,
    );
    importManageOverviewSessionState(saved);
    if (saved) {
      importOverviewSummaryBalanceState(saved);
    } else {
      clearOverviewSummaryBalances();
    }
  },
  sync() {
    const state: ManageOverviewPersistedState = exportManageOverviewSessionState();
    const balances = exportOverviewSummaryBalanceState();
    if (
      balances.teamBalanceUsd !== INITIAL_TEAM_BALANCE_USD
      || balances.gasBalanceUsd !== INITIAL_GAS_BALANCE_USD
    ) {
      Object.assign(state, balances);
    }
    if (!Object.keys(state).length) {
      deleteUserCreatedBucket(USER_CREATED_BUCKET_MANAGE_OVERVIEW);
      return;
    }
    writeUserCreatedBucket(USER_CREATED_BUCKET_MANAGE_OVERVIEW, state);
  },
  clearInMemory() {
    clearManageOverviewSessionState();
    clearOverviewSummaryBalances();
  },
});