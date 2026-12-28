/** 风控策略/自动化/自动规则/日志等列表「创建人」种子轮换（与 Webhook 团队成员池独立）。 */
export const RISK_CONTROL_LOG_OPERATOR_SHOWCASE = [
  'Gavin Wood',
  'Gokal',
  'McCaleb',
  'Kwon',
  'Hoskinson Enterprise',
  'Buterin',
  'Lubin',
  'Testing for Member Name Overflow',
] as const;

export function resolveRiskControlLogOperatorShowcaseName(rowIndex: number): string {
  return RISK_CONTROL_LOG_OPERATOR_SHOWCASE[
    rowIndex % RISK_CONTROL_LOG_OPERATOR_SHOWCASE.length
  ]!;
}