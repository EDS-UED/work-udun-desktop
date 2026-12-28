import { shallowRef } from 'vue';
import { flushUserCreatedDataSync } from '@/utils/appUserCreatedDataSync';

// @state user-data manage.member
export const deletedMemberRecordIds = shallowRef<ReadonlySet<string>>(new Set());

export function markManageMemberRecordDeleted(recordId: string) {
  const next = new Set(deletedMemberRecordIds.value);
  next.add(recordId);
  deletedMemberRecordIds.value = next;
  flushUserCreatedDataSync();
}

export function exportManageMemberDeletedIds(): string[] {
  return [...deletedMemberRecordIds.value];
}

export function importManageMemberDeletedIds(ids: string[] | undefined) {
  deletedMemberRecordIds.value = new Set(ids ?? []);
}

export function clearManageMemberDeletedIds() {
  deletedMemberRecordIds.value = new Set();
}

export function isManageMemberRecordDeleted(recordId: string): boolean {
  return deletedMemberRecordIds.value.has(recordId);
}
