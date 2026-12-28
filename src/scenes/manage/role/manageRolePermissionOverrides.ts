import { shallowRef } from 'vue';
import { flushUserCreatedDataSync } from '@/utils/appUserCreatedDataSync';

/** 用户保存过的角色权限（roleId → slotKey → enabled），覆盖种子推导值。 */
// @state user-data manage.role
const rolePermissionOverrides = shallowRef<Readonly<Record<string, Record<string, boolean>>>>({});

export function manageRolePermissionSlotKey(tabIndex: number, itemIndex: number): string {
  return `role-perm-${tabIndex}-${itemIndex}`;
}

export function resolveManageRolePermissionOverride(
  roleId: string,
  slotKey: string,
): boolean | undefined {
  return rolePermissionOverrides.value[roleId]?.[slotKey];
}

export function saveManageRolePermissions(roleId: string, states: Record<string, boolean>) {
  rolePermissionOverrides.value = {
    ...rolePermissionOverrides.value,
    [roleId]: { ...states },
  };
  flushUserCreatedDataSync();
}

export function exportManageRolePermissionOverrides(): Record<string, Record<string, boolean>> {
  return { ...rolePermissionOverrides.value };
}

export function setManageRolePermissionOverrides(
  overrides: Record<string, Record<string, boolean>>,
) {
  rolePermissionOverrides.value = { ...overrides };
}

export function resetManageRolePermissionOverrides() {
  rolePermissionOverrides.value = {};
}