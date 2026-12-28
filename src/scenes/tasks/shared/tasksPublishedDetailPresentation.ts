import { createDetailApplyItemRow, type DetailItemData } from '@eds/desktop-components';
import { isEstablishTrustlinePublishedRow } from '@/scenes/shared/stellarXrpl/establishTrustlineSigningFlags';
import { isWalletSendPublishedRow } from '@/scenes/wallet/walletSendPublishedFlags';
import { formatEmptyDisplayValue } from '@/utils/formatEmptyDisplay';

/** 用户发起写入协作列表的动态行（钱包发送 / 建立资产信任）。 */
export function isTasksUserPublishedDetailRow(rowIndex: number): boolean {
  return isWalletSendPublishedRow(rowIndex) || isEstablishTrustlinePublishedRow(rowIndex);
}

/** 详情「交易信息」不展示触发策略、三方业务编号。 */
export function tasksPublishedDetailOmitsPolicyFields(rowIndex: number): boolean {
  return isTasksUserPublishedDetailRow(rowIndex);
}

/** 建立资产信任无接收地址，列表与详情接收方用 `--`。 */
export function tasksPublishedDetailUsesEmptyReceiver(rowIndex: number): boolean {
  return isEstablishTrustlinePublishedRow(rowIndex);
}

/** 与交易记录建立信任详情一致：`receiver` 变体 + `--`（`eds-arrow-down` 标题 icon）。 */
export function buildTasksEmptyReceiverDetailItem(
  translate: (key: string) => string,
  titleCatalogKey: string,
): DetailItemData {
  return {
    ...createDetailApplyItemRow('receiver', {
      key: 'receiver',
      title: translate(titleCatalogKey),
      value: formatEmptyDisplayValue(''),
      tag: '',
    }),
    /** 无复制文案 → 行不可点复制；value 区由 #item-value-receiver 插槽渲染，不展示 trailing。 */
    valueCopyText: '',
  };
}