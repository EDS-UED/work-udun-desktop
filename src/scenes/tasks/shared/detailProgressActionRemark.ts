import type { ApprovalDetail } from '../approval/types';
import type { SigningDetail } from '../signing/types';
import type { ApprovalProgressMember } from '../approval/types';
import type { DetailProgressMemberDeviceInfo } from './detailProgressMemberDeviceInfo.types';

const DEFAULT_DEVICE_INFO: DetailProgressMemberDeviceInfo = {
  deviceType: 'MacOS(v3.6.0)',
  deviceId: 'AXSMJSAXJQ',
  ip: '192.168.2.1',
};

const APPROVAL_ACTION_AT = '2027-12-23 10:25:00';
const SIGNATURE_ACTION_AT = '2027-12-23 10:28:40';

export function normalizeDetailActorRemark(
  remark: string | undefined,
): string | undefined {
  const trimmed = remark?.trim();
  return trimmed ? trimmed : undefined;
}

function markMemberActed(
  member: ApprovalProgressMember,
  atDisplay: string,
  remark?: string,
): ApprovalProgressMember {
  return {
    ...member,
    atDisplay: member.atDisplay ?? atDisplay,
    deviceInfo: member.deviceInfo ?? DEFAULT_DEVICE_INFO,
    ...(remark ? { remark } : {}),
  };
}

function resolveActingMemberIndex(members: ApprovalProgressMember[]): number {
  const pendingIndex = members.findIndex((member) => !member.atDisplay);
  return pendingIndex >= 0 ? pendingIndex : 0;
}

type ApprovalProgressEntry = {
  approvalNodes: Array<{
    title: string;
    subtitle?: string;
    statusLabel: string;
    atDisplay?: string;
    members: ApprovalProgressMember[];
  }>;
  signatureAtDisplay?: string;
  signers: ApprovalProgressMember[];
};

export function applyApprovalProgressActionRemark(
  entry: ApprovalProgressEntry,
  action: 'pass' | 'reject',
  remarkRaw?: string,
): void {
  const remark = normalizeDetailActorRemark(remarkRaw);
  const pendingIndex = entry.approvalNodes.findIndex((node) => {
    const label = node.statusLabel.trim();
    return label === 'Pending Approval' || label === 'approving';
  });
  if (pendingIndex < 0) return;

  const node = entry.approvalNodes[pendingIndex]!;
  const members = node.members.map((member) => ({ ...member }));
  const actingIndex = resolveActingMemberIndex(members);

  if (action === 'pass') {
    node.statusLabel = 'Approval Passed';
    node.atDisplay = node.atDisplay ?? APPROVAL_ACTION_AT;
    node.members = members.map((member, index) =>
      index === actingIndex ? markMemberActed(member, APPROVAL_ACTION_AT, remark) : member,
    );
  } else {
    node.statusLabel = 'Approval Reject';
    node.atDisplay = node.atDisplay ?? APPROVAL_ACTION_AT;
    node.members = members.map((member, index) =>
      index === actingIndex ? markMemberActed(member, APPROVAL_ACTION_AT, remark) : member,
    );
  }
}

export function detailHasUserProgressSnapshot(
  detail: Pick<ApprovalDetail | SigningDetail, 'version' | 'status'>,
): boolean {
  return detail.version > 1 || detail.status !== 'pending';
}

function cloneDetailApprovalNodes(detail: ApprovalDetail): ApprovalDetail['approvalNodes'] {
  return detail.approvalNodes.map((node) => ({
    ...node,
    members: node.members.map((member) => ({ ...member })),
  }));
}

/** 待办详情：工具栏备注预览到当前待审节点操作人（未提交前）。 */
export function withPendingApprovalActorRemarkPreview(
  detail: ApprovalDetail,
  remarkDraft: string | undefined,
): ApprovalDetail {
  const remark = normalizeDetailActorRemark(remarkDraft);
  if (!remark) return detail;

  const approvalNodes = cloneDetailApprovalNodes(detail);
  const pendingIndex = approvalNodes.findIndex((node) => {
    const label = node.statusLabel.trim();
    return label === 'Pending Approval' || label === 'approving';
  });
  if (pendingIndex < 0) return detail;

  const node = approvalNodes[pendingIndex]!;
  const actingIndex = resolveActingMemberIndex(node.members);
  node.members = node.members.map((member, index) =>
    index === actingIndex ? { ...member, remark } : member,
  );

  return { ...detail, approvalNodes };
}

function cloneSigners(signers: ApprovalProgressMember[]): ApprovalProgressMember[] {
  return signers.map((signer) => ({ ...signer }));
}

/** 待签名详情：工具栏备注预览到当前签名人（未提交前）。 */
export function withPendingSigningActorRemarkPreview(
  detail: SigningDetail,
  remarkDraft: string | undefined,
): SigningDetail {
  const remark = normalizeDetailActorRemark(remarkDraft);
  if (!remark) return detail;

  const signers = cloneSigners(detail.signers);
  const actingIndex = resolveActingMemberIndex(signers);
  signers[actingIndex] = { ...signers[actingIndex]!, remark };

  return { ...detail, signers };
}

type DetailProgressMergeTarget = ApprovalDetail | SigningDetail;

/** 已办详情：种子 mock 进度与 store 快照合并（用户备注在 store 侧）。 */
export function mergeRecordDetailWithProgressFields<T extends DetailProgressMergeTarget>(
  storeDetail: T,
  mockProgress: Partial<T>,
): T {
  if (!detailHasUserProgressSnapshot(storeDetail)) {
    return { ...storeDetail, ...mockProgress };
  }
  return { ...mockProgress, ...storeDetail };
}

export function applySigningProgressActionRemark(
  entry: ApprovalProgressEntry,
  action: 'pass' | 'reject',
  remarkRaw?: string,
): void {
  const remark = normalizeDetailActorRemark(remarkRaw);
  const signers = entry.signers.map((signer) => ({ ...signer }));
  const actingIndex = resolveActingMemberIndex(signers);
  entry.signatureAtDisplay = entry.signatureAtDisplay ?? SIGNATURE_ACTION_AT;

  if (action === 'pass') {
    entry.signers = signers.map((signer, index) =>
      index === actingIndex
        ? markMemberActed(signer, SIGNATURE_ACTION_AT, remark)
        : signer,
    );
    return;
  }

  entry.signers = signers.map((signer, index) =>
    index === actingIndex ? markMemberActed(signer, SIGNATURE_ACTION_AT, remark) : signer,
  );
}