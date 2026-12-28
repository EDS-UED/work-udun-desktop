import { shallowRef } from 'vue';

/** Shell Debug：交易对手风险占位仅展示其中一条 Chainalysis 说明。 */
export type AmlChainalysisCounterpartyRiskTraceQaKind =
  | 'no-transaction-risk'
  | 'provider-unavailable';

// @state runtime — Shell Debug QA 会话
export const amlChainalysisCounterpartyRiskTraceQaKindRef =
  shallowRef<AmlChainalysisCounterpartyRiskTraceQaKind | null>(null);

export function setAmlChainalysisCounterpartyRiskTraceQaKind(
  kind: AmlChainalysisCounterpartyRiskTraceQaKind | null,
) {
  amlChainalysisCounterpartyRiskTraceQaKindRef.value = kind;
}