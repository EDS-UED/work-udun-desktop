import { shallowRef } from 'vue';
import type { PaymentEngineRecordRow } from '@/scenes/payment-engine/paymentEngineRecordConfigs';

export type RiskControlAutoRuleFlowApi = {
  startEdit: (row: PaymentEngineRecordRow) => void;
  requestDelete: (row: PaymentEngineRecordRow) => void;
  requestStatusToggle: (row: PaymentEngineRecordRow, nextEnabled: boolean) => void;
};

// @state runtime — 宿主注册表
export const riskControlAutoRuleFlowRegistry = shallowRef<RiskControlAutoRuleFlowApi | null>(
  null,
);

export function registerRiskControlAutoRuleFlow(flow: RiskControlAutoRuleFlowApi | null) {
  riskControlAutoRuleFlowRegistry.value = flow;
}
