import type { PaymentEngineRecordRow } from '@/scenes/payment-engine/paymentEngineRecordConfigs';

export function isAmlTransactionHashQueryObject(row: PaymentEngineRecordRow): boolean {
  return row.amlQueryObjectKey?.trim() === 'Transaction Hash';
}

/** AML 查询记录 · 列表 / 详情 / 筛选展示用的地址或交易哈希（与种子 / 用户发布行 / 创建页交易哈希真源一致）。 */
export function resolveRiskControlAmlQueryTargetValue(row: PaymentEngineRecordRow): string {
  const target = row.amlTargetValue?.trim();
  if (target) return target;
  const fallbackAddress = row.walletToAddress?.trim();
  if (fallbackAddress) return fallbackAddress;
  return row.id;
}