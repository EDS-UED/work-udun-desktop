import type { PaymentEngineRecordRow } from '@/scenes/payment-engine/paymentEngineRecordConfigs';
import { isInflowTriggerTypeKey } from './riskControlAutoRuleInflowTriggerOptions';

/** 自动规则列表「适用业务」列：入金为「收款筛查」catalog（Screen inflow funds）。 */
export function autoRuleListScopeDisplayText(
  row: PaymentEngineRecordRow,
  translate: (key: string) => string,
): string {
  const scopeKey = row.autoRuleScopeKey?.trim() ?? '';
  const detailKey = row.autoRuleDetailSnapshot?.withdrawalTypeKey?.trim() ?? '';

  const inflow =
    row.autoRuleDirection === 'inflow'
    || Boolean(scopeKey && isInflowTriggerTypeKey(scopeKey))
    || Boolean(detailKey && isInflowTriggerTypeKey(detailKey));

  if (inflow) {
    const catalogKey =
      scopeKey && isInflowTriggerTypeKey(scopeKey)
        ? scopeKey
        : detailKey && isInflowTriggerTypeKey(detailKey)
          ? detailKey
          : 'Screen inflow funds';
    return translate(catalogKey);
  }

  if (scopeKey) return translate(scopeKey);
  if (detailKey) return translate(detailKey);
  return row.autoRuleWaasProject?.trim() || '—';
}