import type { PaymentEngineRecordRow } from '@/scenes/payment-engine/paymentEngineRecordConfigs';
import { resolveAmlServiceProviderKind } from './resolveAmlServiceProviderKind';

/**
 * AML Chainalysis 暂不上线：创建 / 列表 / 详情 UI 统一开关。
 * 业务逻辑与种子数据保留，仅隐藏用户可见链路。
 */
export const AML_CHAINALYSIS_UI_ENABLED = false;

/** @deprecated 与 {@link AML_CHAINALYSIS_UI_ENABLED} 同义，表单侧历史引用。 */
export const AML_CHAINALYSIS_SERVICE_PROVIDER_UI_VISIBLE = AML_CHAINALYSIS_UI_ENABLED;

export function isAmlChainalysisServiceProvider(
  serviceProvider: string | null | undefined,
): boolean {
  return resolveAmlServiceProviderKind(serviceProvider ?? '') === 'chainalysis';
}

/** 列表展示、行点击进详情、按 id 解析记录。 */
export function shouldShowAmlRecordWithServiceProvider(
  serviceProvider: string | null | undefined,
): boolean {
  if (AML_CHAINALYSIS_UI_ENABLED) return true;
  return !isAmlChainalysisServiceProvider(serviceProvider);
}

export function filterPaymentEngineRowsHidingAmlChainalysis(
  rows: readonly PaymentEngineRecordRow[],
): PaymentEngineRecordRow[] {
  if (AML_CHAINALYSIS_UI_ENABLED) return [...rows];
  return rows.filter((row) => {
    const provider =
      row.amlServiceProvider?.trim()
      || row.autoRuleServiceProvider?.trim()
      || '';
    return shouldShowAmlRecordWithServiceProvider(provider);
  });
}