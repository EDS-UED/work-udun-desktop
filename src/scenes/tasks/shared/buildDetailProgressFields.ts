import type { ApprovalProgressMember } from '../approval/types';
import { buildTransferTypeRowValues } from '../list-field/tasksListFieldBusinessTypeRowData';
import {
  buildStatusRowValues,
  buildApprovedModuleDetailStatusRowValues,
  isTaskAmlRiskDemoRowIndex,
  SYSTEM_SIGNATURE_REJECT_ROW_INDEX,
  WITHDRAWN_DEMO_ROW_INDEX,
} from '../list-field/tasksListFieldStatusRowData';
import {
  attachSigningMeta,
  resolvePassedSignersForRow,
  resolvePendingSignersForRow,
  resolveSigningModeForRow,
  type SignerSeeds,
} from './resolveSigningRowFields';
import { buildDetailTransactionOutcomeFields } from './buildDetailTransactionOutcomeItems';
import {
  isWaasPayoutTransferType,
  resolveWaasProjectNameForRow,
} from './waasProjectNames';
import { maskDisplayEmail } from '@/utils/maskDisplayEmail';
import {
  establishTrustlineCollaborationNumberForRow,
  establishTrustlineThirdPartyRefForRow,
} from '@/scenes/shared/stellarXrpl/establishTrustlinePublishedRowData';
import {
  getWalletSendRecordByListRowIndex,
  applyWalletSendPublishedProgressOverrides,
  walletSendCollaborationNumberForRow,
  walletSendThirdPartyRefForRow,
} from '@/scenes/wallet/walletSendPublishedRowData';
import { isEstablishTrustlinePublishedRow } from '@/scenes/shared/stellarXrpl/establishTrustlineSigningFlags';
import { isWalletSendPublishedRow } from '@/scenes/wallet/walletSendPublishedFlags';
import { resolveWalletSendInitiationModule } from '@/scenes/wallet/walletSendInitiationModule';
import { walletSendPublishedRowSkipsApproval } from '@/scenes/wallet/walletSendSkipApprovalFlow';

export type DetailProgressScenario =
  | 'approval-workflow'
  | 'signing-workflow'
  | 'record';

function buildMockThirdPartyRef(rowIndex: number): string {
  const trustlineRef = establishTrustlineThirdPartyRefForRow(rowIndex);
  if (trustlineRef) return trustlineRef;
  const walletSendRef = walletSendThirdPartyRefForRow(rowIndex);
  if (walletSendRef) return walletSendRef;
  return `TP-20271223-${String(rowIndex + 1).padStart(3, '0')}`;
}

/** 协作详情「协作单号」mock（与 AML 出款自动查询 COL 编号同形）。 */
export function buildTaskCollaborationNumber(rowIndex: number): string {
  const trustlineNumber = establishTrustlineCollaborationNumberForRow(rowIndex);
  if (trustlineNumber) return trustlineNumber;
  const walletSendNumber = walletSendCollaborationNumberForRow(rowIndex);
  if (walletSendNumber) return walletSendNumber;
  return `COL-${String(rowIndex + 1).padStart(8, '0')}`;
}

function attachDetailProgressFields<T extends Record<string, unknown>>(
  rowIndex: number,
  fields: T,
) {
  return attachSigningMeta(
    rowIndex,
    applyWalletSendPublishedProgressOverrides(rowIndex, fields),
  );
}

type ProgressMemberSeed = ApprovalProgressMember;

function formatUtcTimestamp(date: Date, offsetHours: number): string {
  const sign = offsetHours >= 0 ? '+' : '-';
  const abs = String(Math.abs(offsetHours)).padStart(2, '0');
  const pad = (n: number) => String(n).padStart(2, '0');
  return `UTC${sign}${abs}:00 ${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())} ${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())}:${pad(date.getUTCSeconds())}`;
}

function member(
  name: string,
  email: string,
  avatarName = name,
  options: {
    atDisplay?: string;
    deviceInfo?: ApprovalProgressMember['deviceInfo'];
  } = {},
): ProgressMemberSeed {
  const acted = Boolean(options.atDisplay);
  return {
    name,
    emailMasked: maskDisplayEmail(email),
    avatarName,
    atDisplay: options.atDisplay,
    deviceInfo: acted ? options.deviceInfo : undefined,
  };
}

const defaultDeviceInfo = {
  deviceType: 'MacOS(v3.6.0)',
  deviceId: 'AXSMJSAXJQ',
  ip: '192.168.2.1',
};

/** email-display-seed — member() 内 maskDisplayEmail */
function buildBaseMembers() {
  const appliedAt = new Date(Date.UTC(2027, 11, 23, 2, 23, 0));
  const initiator = member('Alex Mah.', 'alexmah@gmail.com', 'Alex Mah', {
    atDisplay: '2027-12-23 02:23:00',
    deviceInfo: defaultDeviceInfo,
  });
  const emily = member('Emily Stone', 'emilystone@gmail.com', 'Emily Stone', {
    atDisplay: '2027-12-23 10:25:00',
    deviceInfo: defaultDeviceInfo,
  });
  const frank = member('Frank', 'frankk@gmail.com');
  const ethan = member('Ethan Chen', 'ethanchen@gmail.com', 'Ethan Chen');
  const jordan = member('Jordan', 'jordann@gmail.com', 'Jordan');
  const taylor = member('Taylor Lee', 'taylorlee@gmail.com', 'Taylor Lee');

  return {
    appliedAt,
    initiator,
    emily,
    frank,
    ethan,
    jordan,
    taylor,
    signerSeeds: { ethan, jordan, taylor } satisfies SignerSeeds,
    initiatorAtDisplay: formatUtcTimestamp(appliedAt, 8),
  };
}

function buildApacNode(
  initiator: ProgressMemberSeed,
  emily: ProgressMemberSeed,
  frank: ProgressMemberSeed,
) {
  return {
    title: 'Approval action',
    subtitle: 'APAC Business Group',
    statusLabel: 'Approval Passed',
    atDisplay: '2027-12-23 10:23:00',
    members: [
      { ...initiator, atDisplay: '2027-12-23 10:23:00', deviceInfo: defaultDeviceInfo },
      member('Emily Stone', 'emilystone@gmail.com', 'Emily Stone'),
      member('Frank', 'frankk@gmail.com'),
      member('Sophia Smith', 'sophiasmith@gmail.com', 'Cooper'),
    ],
  };
}

function buildFinanceNodePending(emily: ProgressMemberSeed) {
  return {
    title: 'Approval action',
    subtitle: 'Finance Department',
    statusLabel: 'Pending Approval',
    members: [emily],
  };
}

function buildFinanceNodePassed(emily: ProgressMemberSeed) {
  return {
    title: 'Approval action',
    subtitle: 'Finance Department',
    statusLabel: 'Approval Passed',
    atDisplay: '2027-12-23 10:25:00',
    members: [emily],
  };
}

function buildFinanceNodeRejected(emily: ProgressMemberSeed, frank: ProgressMemberSeed) {
  return {
    title: 'Approval action',
    subtitle: 'Finance Department',
    statusLabel: 'Approval Reject',
    atDisplay: '2027-12-23 10:25:00',
    members: [{ ...emily, atDisplay: '2027-12-23 10:25:00', deviceInfo: defaultDeviceInfo }, frank],
  };
}

function buildSystemSignatureRejectSigner(atDisplay: string): ApprovalProgressMember {
  return {
    name: 'UDun Robot',
    emailMasked: '',
    avatarName: 'UDun Robot',
    avatarVariant: 'robot',
    hideEmail: true,
    atDisplay,
    remark: "No No No, You're not as rich as I am.",
  };
}

function buildUserSignatureRejectSigner(
  ethan: ProgressMemberSeed,
  atDisplay: string,
): ApprovalProgressMember {
  return {
    ...ethan,
    atDisplay,
    deviceInfo: defaultDeviceInfo,
  };
}

function resolveSignatureRejectSigners(
  rowIndex: number,
  ethan: ProgressMemberSeed,
  atDisplay = '2027-12-23 10:28:40',
): ApprovalProgressMember[] {
  if (rowIndex === SYSTEM_SIGNATURE_REJECT_ROW_INDEX) {
    return [buildSystemSignatureRejectSigner(atDisplay)];
  }
  return [buildUserSignatureRejectSigner(ethan, atDisplay)];
}

function resolveInitiatorContext(rowIndex: number) {
  const transferType = buildTransferTypeRowValues(rowIndex);
  const walletSendFromWaas =
    isWalletSendPublishedRow(rowIndex)
    && resolveWalletSendInitiationModule(getWalletSendRecordByListRowIndex(rowIndex))
      === 'waas';
  const isWaasPayout =
    walletSendFromWaas
    || (!isTaskAmlRiskDemoRowIndex(rowIndex)
      && (rowIndex === WITHDRAWN_DEMO_ROW_INDEX
        || isWaasPayoutTransferType(transferType.value)));
  const waasProjectName = resolveWaasProjectNameForRow(rowIndex);
  return { isWaasPayout, waasProjectName };
}

/** AML 演示行（风控查询中 / 风险拦截）：审批进度与待审批第 3 条一致（APAC 通过 + 财务待审，无签名步）。 */
function resolveAmlDemoApprovalNodes(
  rowIndex: number,
  initiator: ProgressMemberSeed,
  emily: ProgressMemberSeed,
  frank: ProgressMemberSeed,
) {
  if (!isTaskAmlRiskDemoRowIndex(rowIndex)) return null;
  return [buildApacNode(initiator, emily, frank), buildFinanceNodePending(emily)];
}

function buildApprovalWorkflowFields(rowIndex: number, initiatorNote: string) {
  const { initiator, emily, frank, signerSeeds, initiatorAtDisplay } = buildBaseMembers();
  const { isWaasPayout, waasProjectName } = resolveInitiatorContext(rowIndex);

  return attachDetailProgressFields(rowIndex, {
    strategy: 'High Value Guard · #POL-0192',
    thirdPartyRef: buildMockThirdPartyRef(rowIndex),
    collaborationNumber: buildTaskCollaborationNumber(rowIndex),
    memo: 'Monthly vendor settlement',
    initiatorKind: isWaasPayout ? ('waas' as const) : ('member' as const),
    initiatorMember: initiator,
    initiatorDisplay: isWaasPayout
      ? `${waasProjectName} · IP 203.0.113.10`
      : `${initiator.name} ${initiator.emailMasked} · MacBook · DEV-019 · IP 198.51.100.8`,
    initiatorNote,
    initiatorAtDisplay,
    approvalNodes:
      resolveAmlDemoApprovalNodes(rowIndex, initiator, emily, frank)
      ?? [buildApacNode(initiator, emily, frank), buildFinanceNodePending(emily)],
    signatureAtDisplay: undefined,
    signers: resolvePendingSignersForRow(rowIndex, signerSeeds),
  });
}

function buildSigningWorkflowFields(rowIndex: number, initiatorNote: string) {
  const { initiator, emily, frank, signerSeeds, initiatorAtDisplay } = buildBaseMembers();
  const { isWaasPayout, waasProjectName } = resolveInitiatorContext(rowIndex);

  return attachDetailProgressFields(rowIndex, {
    strategy: 'High Value Guard · #POL-0192',
    thirdPartyRef: buildMockThirdPartyRef(rowIndex),
    collaborationNumber: buildTaskCollaborationNumber(rowIndex),
    memo: 'Monthly vendor settlement',
    initiatorKind: isWaasPayout ? ('waas' as const) : ('member' as const),
    initiatorMember: initiator,
    initiatorDisplay: isWaasPayout
      ? `${waasProjectName} · IP 203.0.113.10`
      : `${initiator.name} ${initiator.emailMasked} · MacBook · DEV-019 · IP 198.51.100.8`,
    initiatorNote,
    initiatorAtDisplay,
    approvalNodes:
      resolveAmlDemoApprovalNodes(rowIndex, initiator, emily, frank)
      ?? [buildApacNode(initiator, emily, frank), buildFinanceNodePassed(emily)],
    signatureAtDisplay: undefined,
    signers: resolvePendingSignersForRow(rowIndex, signerSeeds),
  });
}

function buildAmlDemoPendingApprovalProgressFields(
  rowIndex: number,
  initiatorNote: string,
  base: {
    strategy: string;
    thirdPartyRef: string;
    collaborationNumber: string;
    memo: string;
    initiatorKind: 'waas' | 'member';
    initiatorMember: ProgressMemberSeed;
    initiatorDisplay: string;
    initiatorNote: string;
    initiatorAtDisplay: string;
  },
  signerSeeds: SignerSeeds,
  initiator: ProgressMemberSeed,
  emily: ProgressMemberSeed,
  frank: ProgressMemberSeed,
) {
  return attachDetailProgressFields(rowIndex, {
    ...base,
    approvalNodes:
      resolveAmlDemoApprovalNodes(rowIndex, initiator, emily, frank)
      ?? [buildApacNode(initiator, emily, frank), buildFinanceNodePending(emily)],
    signatureAtDisplay: undefined,
    signers: resolvePendingSignersForRow(rowIndex, signerSeeds),
  });
}

/** 钱包发送 · 未激活/未建信任：无审批环节，进度仅发起 + 签名。 */
function buildWalletSendSkipApprovalRecordFields(
  rowIndex: number,
  initiatorNote: string,
  menuItem?: string,
) {
  const { initiator, signerSeeds, initiatorAtDisplay } = buildBaseMembers();
  const { isWaasPayout, waasProjectName } = resolveInitiatorContext(rowIndex);
  const listStatus =
    menuItem === 'Approved'
      ? buildApprovedModuleDetailStatusRowValues(rowIndex)
      : buildStatusRowValues(rowIndex, menuItem);
  const pendingSigners = resolvePendingSignersForRow(rowIndex, signerSeeds);
  const passedSigners = resolvePassedSignersForRow(rowIndex, signerSeeds);

  const base = {
    strategy: 'High Value Guard · #POL-0192',
    thirdPartyRef: buildMockThirdPartyRef(rowIndex),
    collaborationNumber: buildTaskCollaborationNumber(rowIndex),
    memo: 'Monthly vendor settlement',
    initiatorKind: isWaasPayout ? ('waas' as const) : ('member' as const),
    initiatorMember: initiator,
    initiatorDisplay: isWaasPayout
      ? `${waasProjectName} · IP 203.0.113.10`
      : `${initiator.name} ${initiator.emailMasked} · MacBook · DEV-019 · IP 198.51.100.8`,
    initiatorNote,
    initiatorAtDisplay,
  };

  const skipApprovalMeta = {
    ...base,
    approvalNodes: [],
  };

  if (menuItem === 'Signed') {
    if (listStatus.label === 'Signature Reject') {
      return attachDetailProgressFields(rowIndex, {
        ...skipApprovalMeta,
        signatureAtDisplay: '2027-12-23 10:28:40',
        signers: resolveSignatureRejectSigners(rowIndex, signerSeeds.ethan),
      });
    }
    return attachDetailProgressFields(rowIndex, {
      ...skipApprovalMeta,
      signatureAtDisplay: '2027-12-23 10:28:40',
      signers: passedSigners,
    });
  }

  if (listStatus.label === 'Signature Reject') {
    return attachDetailProgressFields(rowIndex, {
      ...skipApprovalMeta,
      signatureAtDisplay: '2027-12-23 10:28:40',
      signers: resolveSignatureRejectSigners(rowIndex, signerSeeds.ethan),
    });
  }

  if (listStatus.label === 'Signature Passed') {
    return attachDetailProgressFields(rowIndex, {
      ...skipApprovalMeta,
      signatureAtDisplay: '2027-12-23 10:28:40',
      signers: passedSigners,
    });
  }

  return attachDetailProgressFields(rowIndex, {
    ...skipApprovalMeta,
    signatureAtDisplay: undefined,
    signers: pendingSigners,
  });
}

/** 建立资产信任：跳过审批，直接进入待签名。 */
function buildEstablishTrustlineRecordFields(rowIndex: number, initiatorNote: string) {
  const { initiator, emily, frank, signerSeeds, initiatorAtDisplay } = buildBaseMembers();
  const { isWaasPayout, waasProjectName } = resolveInitiatorContext(rowIndex);
  const apacNode = buildApacNode(initiator, emily, frank);

  const base = {
    strategy: 'High Value Guard · #POL-0192',
    thirdPartyRef: buildMockThirdPartyRef(rowIndex),
    collaborationNumber: buildTaskCollaborationNumber(rowIndex),
    memo: 'Monthly vendor settlement',
    initiatorKind: isWaasPayout ? ('waas' as const) : ('member' as const),
    initiatorMember: initiator,
    initiatorDisplay: isWaasPayout
      ? `${waasProjectName} · IP 203.0.113.10`
      : `${initiator.name} ${initiator.emailMasked} · MacBook · DEV-019 · IP 198.51.100.8`,
    initiatorNote,
    initiatorAtDisplay,
  };

  return attachDetailProgressFields(rowIndex, {
    ...base,
    approvalNodes: [apacNode, buildFinanceNodePassed(emily)],
    signatureAtDisplay: undefined,
    signers: resolvePendingSignersForRow(rowIndex, signerSeeds),
  });
}

function buildRecordFields(
  rowIndex: number,
  initiatorNote: string,
  menuItem?: string,
) {
  if (
    isWalletSendPublishedRow(rowIndex)
    && walletSendPublishedRowSkipsApproval(rowIndex)
  ) {
    return buildWalletSendSkipApprovalRecordFields(
      rowIndex,
      initiatorNote,
      menuItem,
    );
  }

  if (isEstablishTrustlinePublishedRow(rowIndex)) {
    return buildEstablishTrustlineRecordFields(rowIndex, initiatorNote);
  }

  const { initiator, emily, frank, signerSeeds, initiatorAtDisplay } = buildBaseMembers();
  const { isWaasPayout, waasProjectName } = resolveInitiatorContext(rowIndex);
  const listStatus =
    menuItem === 'Approved'
      ? buildApprovedModuleDetailStatusRowValues(rowIndex)
      : buildStatusRowValues(rowIndex, menuItem);
  const apacNode = buildApacNode(initiator, emily, frank);
  const pendingSigners = resolvePendingSignersForRow(rowIndex, signerSeeds);
  const passedSigners = resolvePassedSignersForRow(rowIndex, signerSeeds);

  const demoAutomationSignatureRule = {
    name: 'Automation Rule Name',
    id: 'ID202610105678',
  } as const;

  function withAutomationSignatureDemo<T extends Record<string, unknown>>(payload: T): T {
    if (listStatus.label !== 'Signature Passed') return payload;
    if (resolveSigningModeForRow(rowIndex) !== 'single') return payload;
    return {
      ...payload,
      automationSignatureRule: demoAutomationSignatureRule,
    };
  }

  function withTransactionOutcome<T extends Record<string, unknown>>(payload: T): T {
    if (listStatus.label !== 'Signature Passed') return payload;
    if (
      menuItem !== 'Approved'
      && menuItem !== 'Signed'
      && menuItem !== 'All Records'
      && menuItem !== 'Sent Request'
    ) {
      return payload;
    }
    return withAutomationSignatureDemo({
      ...payload,
      ...buildDetailTransactionOutcomeFields(rowIndex),
    });
  }

  const base = {
    strategy: 'High Value Guard · #POL-0192',
    thirdPartyRef: buildMockThirdPartyRef(rowIndex),
    collaborationNumber: buildTaskCollaborationNumber(rowIndex),
    memo: 'Monthly vendor settlement',
    initiatorKind: isWaasPayout ? ('waas' as const) : ('member' as const),
    initiatorMember: initiator,
    initiatorDisplay: isWaasPayout
      ? `${waasProjectName} · IP 203.0.113.10`
      : `${initiator.name} ${initiator.emailMasked} · MacBook · DEV-019 · IP 198.51.100.8`,
    initiatorNote,
    initiatorAtDisplay,
  };

  if (isTaskAmlRiskDemoRowIndex(rowIndex)) {
    return buildAmlDemoPendingApprovalProgressFields(
      rowIndex,
      initiatorNote,
      base,
      signerSeeds,
      initiator,
      emily,
      frank,
    );
  }

  if (menuItem === 'Signed') {
    if (listStatus.label === 'Signature Reject') {
      return attachDetailProgressFields(rowIndex, {
        ...base,
        approvalNodes: [apacNode, buildFinanceNodePassed(emily)],
        signatureAtDisplay: '2027-12-23 10:28:40',
        signers: resolveSignatureRejectSigners(rowIndex, signerSeeds.ethan),
      });
    }
    return attachDetailProgressFields(
      rowIndex,
      withTransactionOutcome({
        ...base,
        approvalNodes: [apacNode, buildFinanceNodePassed(emily)],
        signatureAtDisplay: '2027-12-23 10:28:40',
        signers: passedSigners,
      }),
    );
  }

  if (listStatus.label === 'Pending Approval' || listStatus.label === 'approving') {
    return attachDetailProgressFields(rowIndex, {
      ...base,
      approvalNodes: [apacNode, buildFinanceNodePending(emily)],
      signatureAtDisplay: undefined,
      signers: pendingSigners,
    });
  }

  if (listStatus.label === 'Approval Reject') {
    return attachDetailProgressFields(rowIndex, {
      ...base,
      approvalNodes: [apacNode, buildFinanceNodeRejected(emily, frank)],
      signatureAtDisplay: undefined,
      signers: [],
    });
  }

  if (listStatus.label === 'Approval Passed') {
    return attachDetailProgressFields(rowIndex, {
      ...base,
      approvalNodes: [apacNode, buildFinanceNodePassed(emily)],
      signatureAtDisplay: undefined,
      signers: pendingSigners,
    });
  }

  if (listStatus.label === 'Waiting for signature') {
    return attachDetailProgressFields(rowIndex, {
      ...base,
      approvalNodes: [apacNode, buildFinanceNodePassed(emily)],
      signatureAtDisplay: undefined,
      signers: pendingSigners,
    });
  }

  if (listStatus.label === 'Signature Reject') {
    return attachDetailProgressFields(rowIndex, {
      ...base,
      approvalNodes: [apacNode, buildFinanceNodePassed(emily)],
      signatureAtDisplay: '2027-12-23 10:28:40',
      signers: resolveSignatureRejectSigners(rowIndex, signerSeeds.ethan),
    });
  }

  if (listStatus.label === 'Withdrawn') {
    return attachDetailProgressFields(rowIndex, {
      ...base,
      approvalNodes: [apacNode, buildFinanceNodePassed(emily)],
      signatureAtDisplay: undefined,
      signers: [],
      withdrawnAtDisplay: '2027-12-23 10:30:00',
    });
  }

  if (listStatus.label === 'Signature Passed') {
    return attachDetailProgressFields(
      rowIndex,
      withTransactionOutcome({
        ...base,
        approvalNodes: [apacNode, buildFinanceNodePassed(emily)],
        signatureAtDisplay: '2027-12-23 10:28:40',
        signers: passedSigners,
      }),
    );
  }

  return attachDetailProgressFields(
    rowIndex,
    withTransactionOutcome({
      ...base,
      approvalNodes: [apacNode, buildFinanceNodePassed(emily)],
      signatureAtDisplay: '2027-12-23 10:28:40',
      signers: passedSigners,
    }),
  );
}

function resolveSkipApprovalProgressFields(
  rowIndex: number,
  initiatorNote: string,
  menuItem?: string,
) {
  if (
    isWalletSendPublishedRow(rowIndex)
    && walletSendPublishedRowSkipsApproval(rowIndex)
  ) {
    return buildWalletSendSkipApprovalRecordFields(
      rowIndex,
      initiatorNote,
      menuItem,
    );
  }
  if (isEstablishTrustlinePublishedRow(rowIndex)) {
    return buildEstablishTrustlineRecordFields(rowIndex, initiatorNote);
  }
  return null;
}

export function buildDetailProgressFields(
  rowIndex: number,
  options: {
    initiatorNote: string;
    scenario: DetailProgressScenario;
    menuItem?: string;
  },
) {
  const skipApprovalFields = resolveSkipApprovalProgressFields(
    rowIndex,
    options.initiatorNote,
    options.menuItem,
  );
  if (skipApprovalFields) {
    return skipApprovalFields;
  }
  if (options.scenario === 'signing-workflow') {
    return buildSigningWorkflowFields(rowIndex, options.initiatorNote);
  }
  if (options.scenario === 'record') {
    return buildRecordFields(rowIndex, options.initiatorNote, options.menuItem);
  }
  return buildApprovalWorkflowFields(rowIndex, options.initiatorNote);
}
