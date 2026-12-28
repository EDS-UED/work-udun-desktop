import { createDetailApplyItemRow, type DetailItemData } from '@eds/desktop-components';
import { formatEmptyDisplayValue } from '@/utils/formatEmptyDisplay';

type DetailMemoRemarkSource = {
  memo: string;
  remark?: string;
};

/** 仅当用户填写了 memo / 备注时追加详情行（协作审批 / 签名详情）。 */
export function appendDetailMemoRemarkItems(
  items: DetailItemData[],
  detail: DetailMemoRemarkSource,
  translate: (key: string) => string,
  titles: { memo: string; remark: string },
): void {
  const memo = detail.memo?.trim();
  if (memo) {
    items.push(
      createDetailApplyItemRow('memo', {
        key: 'memo',
        title: translate(titles.memo),
        value: formatEmptyDisplayValue(memo),
      }),
    );
  }
  const remark = detail.remark?.trim();
  if (remark) {
    items.push(
      createDetailApplyItemRow('remark', {
        key: 'remark',
        title: translate(titles.remark),
        value: formatEmptyDisplayValue(remark),
      }),
    );
  }
}