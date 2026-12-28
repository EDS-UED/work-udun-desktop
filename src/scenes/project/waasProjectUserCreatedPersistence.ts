import { USER_CREATED_BUCKET_WAAS_USER_PROJECTS } from '@/utils/appUserCreatedDataBuckets';
import {
  deleteUserCreatedBucket,
  readUserCreatedBucket,
  writeUserCreatedBucket,
} from '@/utils/appUserCreatedDataPersistence';
import { defineUserCreatedDataModule } from '@/utils/userCreatedDataModuleRegistry';
import {
  clearWaasUserCreatedProjects,
  exportWaasUserCreatedProjectsState,
  importWaasUserCreatedProjectsState,
  type WaasUserProjectsPersistedState,
} from './waasProjectStore';

defineUserCreatedDataModule({
  id: 'project.waas-user-projects',
  buckets: [USER_CREATED_BUCKET_WAAS_USER_PROJECTS],
  hydrate() {
    importWaasUserCreatedProjectsState(
      readUserCreatedBucket<WaasUserProjectsPersistedState>(USER_CREATED_BUCKET_WAAS_USER_PROJECTS),
    );
  },
  sync() {
    const snapshot = exportWaasUserCreatedProjectsState();
    if (!snapshot.userProjects.length && snapshot.selectedProjectId == null) {
      deleteUserCreatedBucket(USER_CREATED_BUCKET_WAAS_USER_PROJECTS);
      return;
    }
    writeUserCreatedBucket(USER_CREATED_BUCKET_WAAS_USER_PROJECTS, snapshot);
  },
  clearInMemory: clearWaasUserCreatedProjects,
});