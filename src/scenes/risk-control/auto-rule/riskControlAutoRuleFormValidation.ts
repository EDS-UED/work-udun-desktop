import { webhookNameHasInvalidCharacters } from '@/scenes/manage/webhook/webhookFormValidation';

export function autoRuleNameHasInvalidCharacters(value: string): boolean {
  return webhookNameHasInvalidCharacters(value);
}

export function validateAutoRuleNameLength(name: string): boolean {
  const trimmed = name.trim();
  return trimmed.length >= 2 && trimmed.length <= 32;
}

export function autoRuleNameLengthValid(value: string): boolean {
  return validateAutoRuleNameLength(value);
}

export function autoRuleNameIsValid(value: string): boolean {
  return !autoRuleNameHasInvalidCharacters(value) && autoRuleNameLengthValid(value);
}

export const CHAINALYSIS_RISK_LEVEL_OPTIONS = [
  'SEVERE',
  'HIGH',
  'MEDIUM',
  'LOW',
] as const;

export type ChainalysisRiskLevelOption = (typeof CHAINALYSIS_RISK_LEVEL_OPTIONS)[number];

export function validateAutoRuleRiskScoreThreshold(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  const parsed = Number.parseFloat(trimmed);
  if (!Number.isFinite(parsed) || parsed <= 0 || parsed > 10) return false;
  return /^\d+(\.\d)?$/.test(trimmed);
}

export function validateAutoRuleChainalysisRiskLevel(value: string): boolean {
  const trimmed = value.trim();
  return CHAINALYSIS_RISK_LEVEL_OPTIONS.includes(trimmed as ChainalysisRiskLevelOption);
}

export function validateAutoRuleRiskRatingCriteria(
  serviceProvider: string,
  riskScoreThreshold: string,
): boolean {
  if (serviceProvider.trim() === 'Chainalysis') {
    return validateAutoRuleChainalysisRiskLevel(riskScoreThreshold);
  }
  return validateAutoRuleRiskScoreThreshold(riskScoreThreshold);
}
