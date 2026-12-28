import { USER_CREATED_BUCKET_TEAM_API_DELTA } from '@/utils/appUserCreatedDataBuckets';
import {
  deleteUserCreatedBucket,
  readUserCreatedBucket,
  writeUserCreatedBucket,
} from '@/utils/appUserCreatedDataPersistence';
import { defineUserCreatedDataModule } from '@/utils/userCreatedDataModuleRegistry';
import { buildInitialTeamApiConfigs, type TeamApiConfigRecord } from './teamApiMockData';
import { teamApiConfigs } from './teamApiStore';

export type TeamApiUserCreatedDelta = {
  removedConfigIds: string[];
  addedConfigs: TeamApiConfigRecord[];
  updatedConfigs: TeamApiConfigRecord[];
};

function exportTeamApiUserDelta(): TeamApiUserCreatedDelta | null {
  const baseline = buildInitialTeamApiConfigs();
  const baselineById = new Map(baseline.map((row) => [row.id, row]));
  const currentIds = new Set(teamApiConfigs.value.map((row) => row.id));

  const removedConfigIds = baseline.filter((row) => !currentIds.has(row.id)).map((row) => row.id);
  const addedConfigs = teamApiConfigs.value.filter((row) => !baselineById.has(row.id));
  const updatedConfigs = teamApiConfigs.value.filter((row) => {
    const base = baselineById.get(row.id);
    return base && JSON.stringify(base) !== JSON.stringify(row);
  });

  if (!removedConfigIds.length && !addedConfigs.length && !updatedConfigs.length) {
    return null;
  }

  return { removedConfigIds, addedConfigs, updatedConfigs };
}

function applyTeamApiUserDelta(delta: TeamApiUserCreatedDelta | undefined) {
  const baseline = buildInitialTeamApiConfigs();
  const removed = new Set(delta?.removedConfigIds ?? []);
  let configs = baseline.filter((row) => !removed.has(row.id));

  for (const updated of delta?.updatedConfigs ?? []) {
    const index = configs.findIndex((row) => row.id === updated.id);
    if (index >= 0) {
      configs.splice(index, 1, updated);
    }
  }

  configs = [...(delta?.addedConfigs ?? []), ...configs];
  teamApiConfigs.value = configs;
}

defineUserCreatedDataModule({
  id: 'manage.team-api',
  buckets: [USER_CREATED_BUCKET_TEAM_API_DELTA],
  hydrate() {
    applyTeamApiUserDelta(
      readUserCreatedBucket<TeamApiUserCreatedDelta>(USER_CREATED_BUCKET_TEAM_API_DELTA),
    );
  },
  sync() {
    const delta = exportTeamApiUserDelta();
    if (!delta) {
      deleteUserCreatedBucket(USER_CREATED_BUCKET_TEAM_API_DELTA);
      return;
    }
    writeUserCreatedBucket(USER_CREATED_BUCKET_TEAM_API_DELTA, delta);
  },
  clearInMemory() {
    applyTeamApiUserDelta(undefined);
  },
});