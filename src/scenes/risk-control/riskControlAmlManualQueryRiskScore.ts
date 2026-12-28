import {
  validateAutoRuleChainalysisRiskLevel,
  type ChainalysisRiskLevelOption,
} from './auto-rule/riskControlAutoRuleFormValidation';

export function mapAmlRiskLabelToChainalysisLevel(
  labelKey: string,
  score: string,
): ChainalysisRiskLevelOption {
  const trimmed = score.trim();
  if (validateAutoRuleChainalysisRiskLevel(trimmed)) {
    return trimmed as ChainalysisRiskLevelOption;
  }

  switch (labelKey) {
    case 'Danger':
      return 'SEVERE';
    case 'Suspicious':
    case 'AML Exception':
      return 'HIGH';
    default:
      return 'LOW';
  }
}