import { resolveWalletSendApprovalListStatus } from '@/scenes/tasks/approval/approvalStore';
import { resolveWalletSendSigningListStatus } from '@/scenes/tasks/signing/signingStore';
import { walletSendPublishedRowSkipsApproval } from '@/scenes/wallet/walletSendSkipApprovalFlow';
import {
  resolveTasksDataListMenuItem,
  type TasksDataListMenuItemLabel,
} from './tasksDataListPageData';
import type { AppLocale } from '@/composables/useAppLocale';

/** 钱包发送用户行 · 按协作菜单生命周期筛选（审批 → 签名）。 */
export function shouldIncludeWalletSendPublishedRowInMenu(
  menuItem: string | undefined,
  listRowIndex: number,
  locale: AppLocale = 'en',
): boolean {
  const resolved =
    (resolveTasksDataListMenuItem(menuItem, locale) ?? menuItem) as
      | TasksDataListMenuItemLabel
      | string
      | undefined;

  const approval = resolveWalletSendApprovalListStatus(listRowIndex);
  const signing = resolveWalletSendSigningListStatus(listRowIndex);

  switch (resolved) {
    case 'All Records':
    case 'Sent Request':
      return true;
    case 'Approval':
      return approval === 'pending';
    case 'Signing':
      return approval === 'approved' && signing === 'pending';
    case 'Approved':
      return (
        approval === 'approved'
        && !walletSendPublishedRowSkipsApproval(listRowIndex)
      );
    case 'Signed':
      return signing === 'signed';
    default:
      return false;
  }
}