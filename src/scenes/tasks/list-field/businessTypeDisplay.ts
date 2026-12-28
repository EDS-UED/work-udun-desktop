import {
  establishTrustlinePublishedApplicationTimeForRow,
  establishTrustlinePublishedBusinessCompositeKey,
} from '@/scenes/shared/stellarXrpl/establishTrustlinePublishedRowData';
import { isEstablishTrustlinePublishedRow } from '@/scenes/shared/stellarXrpl/establishTrustlineSigningFlags';
import {
  getWalletSendRecordByListRowIndex,
  walletSendPublishedApplicationTimeForRow,
} from '@/scenes/wallet/walletSendPublishedRowData';
import { isWalletSendPublishedRow } from '@/scenes/wallet/walletSendPublishedFlags';
import { resolveWalletSendInitiationModule } from '@/scenes/wallet/walletSendInitiationModule';
import {
  buildTransferTypeRowValues,
  type TransferTypeRowValues,
} from './tasksListFieldBusinessTypeRowData';

/** 业务类型副行 i18n 键（经 ui() 翻译为「来源｜动作」）。 */
export const BUSINESS_TYPE_SECONDARY_LABEL_KEYS = {
  waasWalletPayout: 'Wallet｜Payout',
  waasSubPayout: 'Business Type Source Sub-Address｜Payout',
  memberWalletTransfer: 'Wallet｜Transfer',
  memberSubTransfer: 'Business Type Source Sub-Address｜Transfer',
  swapTransfer: 'Swap App｜Transfer',
  swapContractAuth: 'Swap App｜Contract Approval',
  swapRevokeAuth: 'Swap App｜Revoke Approval',
  memberWalletRemittance: 'Wallet｜Payout',
  waasProjectTransfer: 'WaaS Project｜Transfer',
} as const;

/** 金额列副行：申请时间（与详情 appliedAt 同源）。 */
export const APPLICATION_TIME_ROW_PRESETS: readonly string[] = [
  '2026-07-19 14:30:00',
  '2026-07-18 09:15:42',
  '2026-07-17 22:08:11',
  '2026-07-16 11:02:33',
  '2026-07-15 16:44:05',
  '2026-07-14 08:20:18',
  '2026-07-13 19:55:27',
  '2026-07-12 03:12:09',
];

function seededFraction(rowIndex: number, salt: number): number {
  const x = Math.sin((rowIndex + 1) * 9973 + salt * 7919) * 10000;
  return x - Math.floor(x);
}

export function buildApplicationTimeSecondaryValue(rowIndex: number): string {
  if (isWalletSendPublishedRow(rowIndex)) {
    const publishedTime = walletSendPublishedApplicationTimeForRow(rowIndex);
    if (publishedTime) return publishedTime;
  }
  if (isEstablishTrustlinePublishedRow(rowIndex)) {
    const publishedTime = establishTrustlinePublishedApplicationTimeForRow(rowIndex);
    if (publishedTime) return publishedTime;
  }
  const preset = APPLICATION_TIME_ROW_PRESETS[rowIndex];
  if (preset) return preset;

  const hour = String(Math.floor(seededFraction(rowIndex, 2) * 24)).padStart(2, '0');
  const minute = String(Math.floor(seededFraction(rowIndex, 3) * 60)).padStart(2, '0');
  const day = String((rowIndex % 27) + 1).padStart(2, '0');
  return `2026-07-${day} ${hour}:${minute}:00`;
}

function resolveBusinessTypeSecondaryKey(transfer: TransferTypeRowValues): string {
  if (transfer.value === 'Wallet Payout') {
    return BUSINESS_TYPE_SECONDARY_LABEL_KEYS.waasWalletPayout;
  }
  if (transfer.value === 'Sub-Address Payout') {
    return BUSINESS_TYPE_SECONDARY_LABEL_KEYS.waasSubPayout;
  }
  if (transfer.value === 'Manual Transfer') {
    return BUSINESS_TYPE_SECONDARY_LABEL_KEYS.memberWalletTransfer;
  }
  if (transfer.value === 'Sub-Address Transfer') {
    return BUSINESS_TYPE_SECONDARY_LABEL_KEYS.memberSubTransfer;
  }
  if (transfer.value === 'Swap') {
    if (transfer.swapAction === 'contract-auth') {
      return BUSINESS_TYPE_SECONDARY_LABEL_KEYS.swapContractAuth;
    }
    if (transfer.swapAction === 'revoke-auth') {
      return BUSINESS_TYPE_SECONDARY_LABEL_KEYS.swapRevokeAuth;
    }
    return BUSINESS_TYPE_SECONDARY_LABEL_KEYS.swapTransfer;
  }
  if (transfer.value === 'Remittance') {
    return BUSINESS_TYPE_SECONDARY_LABEL_KEYS.memberWalletRemittance;
  }
  return transfer.value;
}

function buildEstablishTrustlineSecondaryCompositeKey(rowIndex: number): string {
  if (isEstablishTrustlinePublishedRow(rowIndex)) {
    const sendComposite = establishTrustlinePublishedBusinessCompositeKey(rowIndex);
    const parts = splitBusinessTypeSecondaryKey(sendComposite);
    const sourceKey = parts?.sourceKey ?? 'Wallet';
    return `${sourceKey}｜Business Type Establish Trustline`;
  }
  return 'Wallet｜Business Type Establish Trustline';
}

/** 发起方列副行：业务类型「来源｜动作」 composite i18n 键。 */
export function buildBusinessTypeSecondaryLabel(rowIndex: number): string {
  if (isWalletSendPublishedRow(rowIndex)) {
    if (
      resolveWalletSendInitiationModule(getWalletSendRecordByListRowIndex(rowIndex))
      === 'waas'
    ) {
      return BUSINESS_TYPE_SECONDARY_LABEL_KEYS.memberSubTransfer;
    }
    return BUSINESS_TYPE_SECONDARY_LABEL_KEYS.memberWalletTransfer;
  }
  const transfer = buildTransferTypeRowValues(rowIndex);
  if (transfer.value === 'Establish Trustline') {
    return buildEstablishTrustlineSecondaryCompositeKey(rowIndex);
  }
  return resolveBusinessTypeSecondaryKey(transfer);
}

function findBusinessTypeCompositeSeparatorIndex(compositeKey: string): number {
  const fullWidth = compositeKey.indexOf('｜');
  const halfWidth = compositeKey.indexOf('|');
  if (fullWidth >= 0 && halfWidth >= 0) return Math.min(fullWidth, halfWidth);
  return fullWidth >= 0 ? fullWidth : halfWidth;
}

/** EgFilter 业务类型筛选项：仅取 composite「来源｜动作」中的动作段。 */
export function resolveBusinessTypeFilterActionKey(compositeKey: string): string {
  const parts = splitBusinessTypeSecondaryKey(compositeKey);
  return parts?.actionKey ?? compositeKey;
}

export function buildBusinessTypeFilterActionLabel(rowIndex: number): string {
  return resolveBusinessTypeFilterActionKey(buildBusinessTypeSecondaryLabel(rowIndex));
}

/** 将 composite 键拆为来源 / 动作（列表副行用 EgDivider 连接）。 */
export function splitBusinessTypeSecondaryKey(
  compositeKey: string,
): { sourceKey: string; actionKey: string } | null {
  const separatorIndex = findBusinessTypeCompositeSeparatorIndex(compositeKey);
  if (separatorIndex < 0) return null;
  const sourceKey = compositeKey.slice(0, separatorIndex).trim();
  const actionKey = compositeKey.slice(separatorIndex + 1).trim();
  if (!sourceKey || !actionKey) return null;
  return { sourceKey, actionKey };
}
