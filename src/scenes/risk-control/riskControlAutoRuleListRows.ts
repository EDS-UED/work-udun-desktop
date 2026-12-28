import type { PaymentEngineRecordRow } from '@/scenes/payment-engine/paymentEngineRecordConfigs';
import { riskControlAutoRuleRowsRef } from './auto-rule/riskControlAutoRuleStore';
import { filterPaymentEngineRowsHidingAmlChainalysis } from './riskControlAmlChainalysisUiVisibility';
import { buildRiskControlRecordRows } from './riskControlRecordData';

export function buildRiskControlAutoRuleListRows(
  rowCount: number,
): PaymentEngineRecordRow[] {
  void riskControlAutoRuleRowsRef.value;
  return filterPaymentEngineRowsHidingAmlChainalysis(
    buildRiskControlRecordRows('Auto Rules', rowCount),
  );
}