import {
  USER_CREATED_BUCKET_MANAGE_MEMBER_DELETED,
  USER_CREATED_BUCKET_MANAGE_ROLE,
} from '@/utils/appUserCreatedDataBuckets';
import {
  deleteUserCreatedBucket,
  readUserCreatedBucket,
  writeUserCreatedBucket,
} from '@/utils/appUserCreatedDataPersistence';
import { defineUserCreatedDataModule } from '@/utils/userCreatedDataModuleRegistry';
import {
  clearManageMemberDeletedIds,
  exportManageMemberDeletedIds,
  importManageMemberDeletedIds,
} from './member/manageMemberDeletedRecordIds';
import {
  clearManageRoleSession,
  exportManageRoleSession,
  importManageRoleSession,
  isManageRoleSessionEmpty,
  type ManageRoleSessionPersistedState,
} from './role/manageRoleSessionState';

defineUserCreatedDataModule({
  id: 'manage.member',
  buckets: [USER_CREATED_BUCKET_MANAGE_MEMBER_DELETED],
  hydrate() {
    importManageMemberDeletedIds(
      readUserCreatedBucket<string[]>(USER_CREATED_BUCKET_MANAGE_MEMBER_DELETED),
    );
  },
  sync() {
    const ids = exportManageMemberDeletedIds();
    if (!ids.length) {
      deleteUserCreatedBucket(USER_CREATED_BUCKET_MANAGE_MEMBER_DELETED);
      return;
    }
    writeUserCreatedBucket(USER_CREATED_BUCKET_MANAGE_MEMBER_DELETED, ids);
  },
  clearInMemory: clearManageMemberDeletedIds,
});

defineUserCreatedDataModule({
  id: 'manage.role',
  buckets: [USER_CREATED_BUCKET_MANAGE_ROLE],
  hydrate() {
    importManageRoleSession(
      readUserCreatedBucket<ManageRoleSessionPersistedState>(USER_CREATED_BUCKET_MANAGE_ROLE),
    );
  },
  sync() {
    const session = exportManageRoleSession();
    if (isManageRoleSessionEmpty(session)) {
      deleteUserCreatedBucket(USER_CREATED_BUCKET_MANAGE_ROLE);
      return;
    }
    writeUserCreatedBucket(USER_CREATED_BUCKET_MANAGE_ROLE, session);
  },
  clearInMemory: clearManageRoleSession,
});