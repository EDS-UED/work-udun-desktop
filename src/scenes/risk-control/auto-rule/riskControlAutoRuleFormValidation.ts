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

/** 风险分级标准输入：仅数字与至多一个小数点，小数点后至多 1 位（禁止 0.11 等）。 */
export function filterAutoRuleRiskScoreThresholdInput(raw: string): string {
  if (!raw) return '';
  const cleaned = raw.replace(/[^\d.]/g, '');
  const dotIndex = cleaned.indexOf('.');
  if (dotIndex === -1) return cleaned;
  const intPart = cleaned.slice(0, dotIndex);
  const decPart = cleaned.slice(dotIndex + 1).replace(/\./g, '').slice(0, 1);
  return decPart.length > 0 || cleaned.endsWith('.') ? `${intPart}.${decPart}` : intPart;
}

export function validateAutoRuleRiskScoreThreshold(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (!/^\d+(\.\d)?$/.test(trimmed)) return false;
  const parsed = Number.parseFloat(trimmed);
  if (!Number.isFinite(parsed) || parsed < 0.1 || parsed > 10) return false;
  return true;
}

/** 输入过程中即应展示 danger（含两位小数、未完成但已违规、越界等）。 */
export function autoRuleRiskScoreThresholdShowsDanger(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (/^\d+\.\d{2,}/.test(trimmed)) return true;
  if (/^\d+(\.\d)?$/.test(trimmed)) {
    return !validateAutoRuleRiskScoreThreshold(trimmed);
  }
  return true;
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
