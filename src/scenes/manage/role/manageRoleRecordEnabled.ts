import { shallowRef } from 'vue';
import { flushUserCreatedDataSync } from '@/utils/appUserCreatedDataSync';
import type { PaymentEngineRecordRow } from '@/scenes/payment-engine/paymentEngineRecordConfigs';

// @state user-data manage.role
const roleEnabledOverrides = shallowRef<Readonly<Record<string, boolean>>>({});

export function resolveManageRoleRecordEnabled(row: PaymentEngineRecordRow): boolean {
  const override = roleEnabledOverrides.value[row.id];
  if (override !== undefined) return override;
  return Boolean(row.ruleEnabled);
}

export function setManageRoleRecordEnabled(recordId: string, enabled: boolean) {
  roleEnabledOverrides.value = {
    ...roleEnabledOverrides.value,
    [recordId]: enabled,
  };
  flushUserCreatedDataSync();
}

export function setManageRoleRecordEnabledOverrides(overrides: Record<string, boolean>) {
  roleEnabledOverrides.value = { ...overrides };
}

export function resetManageRoleRecordEnabledOverrides() {
  roleEnabledOverrides.value = {};
}

export function manageRoleRecordEnabledRevision(): typeof roleEnabledOverrides.value {
  return roleEnabledOverrides.value;
}
