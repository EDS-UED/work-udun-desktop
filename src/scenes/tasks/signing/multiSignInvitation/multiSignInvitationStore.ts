import { computed, ref } from 'vue';
import { flushUserCreatedDataSync } from '@/utils/appUserCreatedDataSync';
import { buildMultiSignInvitationDemoData } from './buildMultiSignInvitationDemoData';
import type {
  MultiSignInvitation,
  MultiSignInvitationJoinResult,
} from './types';

function buildDefaultInvitations(): MultiSignInvitation[] {
  return buildMultiSignInvitationDemoData().sort((left, right) =>
    right.invitedAtDisplay.localeCompare(left.invitedAtDisplay),
  );
}

// @state user-data tasks.multi-sign-invitation
const invitations = ref<MultiSignInvitation[]>(buildDefaultInvitations());

/** 演示：是否已导入钱包分片（false 时 Join 提示分片不存在）。 */
// @state user-data tasks.multi-sign-invitation
export const multiSignWalletShardImported = ref(true);

/** 协作（Tasks）模块是否处于前台，用于展示多签邀请浮标。 */
// @state runtime — 当前模块是否激活
export const multiSignCollaborationModuleActive = ref(false);

export const pendingMultiSignInvitations = computed(() =>
  invitations.value.filter((item) => item.status === 'pending'),
);

export const pendingMultiSignInvitationCount = computed(
  () => pendingMultiSignInvitations.value.length,
);

export function setMultiSignCollaborationModuleActive(active: boolean) {
  multiSignCollaborationModuleActive.value = active;
}

export type MultiSignUserSessionPersistedState = {
  removedInvitationIds: string[];
  walletShardImported: boolean;
};

export function exportMultiSignUserSession(): MultiSignUserSessionPersistedState {
  const baselineIds = new Set(buildMultiSignInvitationDemoData().map((item) => item.id));
  const currentIds = new Set(invitations.value.map((item) => item.id));
  const removedInvitationIds = [...baselineIds].filter((id) => !currentIds.has(id));
  return {
    removedInvitationIds,
    walletShardImported: multiSignWalletShardImported.value,
  };
}

export function importMultiSignUserSession(state: MultiSignUserSessionPersistedState | undefined) {
  const removed = new Set(state?.removedInvitationIds ?? []);
  invitations.value = buildDefaultInvitations().filter((item) => !removed.has(item.id));
  multiSignWalletShardImported.value = state?.walletShardImported ?? true;
}

export function clearMultiSignUserSession() {
  invitations.value = buildDefaultInvitations();
  multiSignWalletShardImported.value = true;
}

export function removeMultiSignInvitation(id: string) {
  invitations.value = invitations.value.filter((item) => item.id !== id);
  flushUserCreatedDataSync();
}

export function getMultiSignInvitationById(id: string): MultiSignInvitation | undefined {
  return invitations.value.find((item) => item.id === id);
}

export function validateMultiSignInvitationJoin(
  id: string,
): MultiSignInvitationJoinResult | 'ok' {
  const invitation = getMultiSignInvitationById(id);
  if (!invitation || invitation.status !== 'pending') {
    return 'expired';
  }

  if (!multiSignWalletShardImported.value) {
    return 'shard-missing';
  }

  return 'ok';
}

export function joinMultiSignInvitation(id: string): MultiSignInvitationJoinResult {
  const precheck = validateMultiSignInvitationJoin(id);
  if (precheck !== 'ok') {
    if (precheck === 'expired') {
      removeMultiSignInvitation(id);
    }
    return precheck;
  }

  removeMultiSignInvitation(id);
  return 'joined';
}
