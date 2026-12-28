import { listEstablishTrustlineListRowIndexes } from '@/scenes/shared/stellarXrpl/establishTrustlinePublishedRowData';
import { establishTrustlineRecordsRevision } from '@/scenes/shared/stellarXrpl/establishTrustlineSigningFlags';
import {
  listWalletSendListRowIndexes,
  walletSendRecordsRevision,
} from '@/scenes/wallet/walletSendPublishedRowData';
import { isSentRequestDataListMenu } from './tasksDataListPageData';
import type { AppLocale } from '@/composables/useAppLocale';
import { shouldIncludeWalletSendPublishedRowInMenu } from './walletSendPublishedMenuFilter';

function mergedPublishedRowIndexes(indexes: number[]): number[] {
  return [...indexes].sort((a, b) => b - a);
}

/** 协作列表 · 用户发起行（钱包发送 + 建立信任），按菜单筛选。 */
export function listTasksPublishedRowIndexesForMenu(
  menuItem: string | undefined,
  locale: AppLocale = 'en',
): number[] {
  void establishTrustlineRecordsRevision.value;
  void walletSendRecordsRevision.value;

  const item = menuItem ?? '';
  const walletSendIncludesPublished =
    item === 'Approval'
    || item === 'Signing'
    || item === 'Approved'
    || item === 'Signed'
    || item === 'All Records'
    || isSentRequestDataListMenu(item, locale);
  const walletSend = walletSendIncludesPublished
    ? listWalletSendListRowIndexes().filter((listRowIndex) =>
        shouldIncludeWalletSendPublishedRowInMenu(item, listRowIndex, locale),
      )
    : [];
  const trustline =
    item === 'Signing'
    || item === 'All Records'
    || isSentRequestDataListMenu(item, locale)
      ? listEstablishTrustlineListRowIndexes()
      : [];

  return mergedPublishedRowIndexes([...walletSend, ...trustline]);
}

export function buildTasksPublishedDataListRowsForMenu(
  menuItem: string | undefined,
  locale: AppLocale = 'en',
): Record<string, unknown>[] {
  return listTasksPublishedRowIndexesForMenu(menuItem, locale).map((listRowIndex) => ({
    id: listRowIndex,
  }));
}