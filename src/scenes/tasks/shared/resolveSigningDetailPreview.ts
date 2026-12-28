import { getSigningDetail, signingIdFromRowIndex } from '../signing/signingStore';
import type { SigningDetail } from '../signing/types';

/** 列表 hover / 校验预览：与打开详情同行字段同源。 */
export function buildSigningDetailPreview(
  rowIndex: number,
  menuItem = 'Signing',
): SigningDetail {
  const id = signingIdFromRowIndex(rowIndex);
  return getSigningDetail(id, rowIndex, menuItem);
}