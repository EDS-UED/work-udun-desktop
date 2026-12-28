import { deletedRoleRecordIds } from './manageRoleDeletedRecordIds';
import {
  manageRoleRecordEnabledRevision,
  resetManageRoleRecordEnabledOverrides,
  setManageRoleRecordEnabledOverrides,
} from './manageRoleRecordEnabled';
import {
  exportManageRolePermissionOverrides,
  resetManageRolePermissionOverrides,
  setManageRolePermissionOverrides,
} from './manageRolePermissionOverrides';

export type ManageRoleSessionPersistedState = {
  deletedRoleIds: string[];
  enabledOverrides: Record<string, boolean>;
  permissionOverrides?: Record<string, Record<string, boolean>>;
};

export function exportManageRoleSession(): ManageRoleSessionPersistedState {
  return {
    deletedRoleIds: [...deletedRoleRecordIds.value],
    enabledOverrides: { ...manageRoleRecordEnabledRevision() },
    permissionOverrides: exportManageRolePermissionOverrides(),
  };
}

export function isManageRoleSessionEmpty(state: ManageRoleSessionPersistedState): boolean {
  return (
    !state.deletedRoleIds.length
    && !Object.keys(state.enabledOverrides).length
    && !Object.keys(state.permissionOverrides ?? {}).length
  );
}

export function importManageRoleSession(state: ManageRoleSessionPersistedState | undefined) {
  deletedRoleRecordIds.value = new Set(state?.deletedRoleIds ?? []);
  setManageRoleRecordEnabledOverrides(state?.enabledOverrides ?? {});
  setManageRolePermissionOverrides(state?.permissionOverrides ?? {});
}

export function clearManageRoleSession() {
  deletedRoleRecordIds.value = new Set();
  resetManageRoleRecordEnabledOverrides();
  resetManageRolePermissionOverrides();
}