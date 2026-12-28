import { validateAutoRuleChainalysisRiskLevel } from './auto-rule/riskControlAutoRuleFormValidation';
import { resolveAmlServiceProviderKind } from './resolveAmlServiceProviderKind';
import type { AmlRiskRatingTone } from './list-field/resolveAmlRiskRatingVisual';
import { resolveAmlRiskRatingVisual } from './list-field/resolveAmlRiskRatingVisual';

export const AML_ELLIPTIC_RISK_SCORE_MAX = 10;

const CHAINALYSIS_NO_RISK_INFORMATION_SCORES = new Set(['', 'NONE', 'NO_RISK']);

function isChainalysisNoRiskInformation(rawScore: string): boolean {
  return CHAINALYSIS_NO_RISK_INFORMATION_SCORES.has(rawScore.trim());
}

function mapRiskLabelToChainalysisLevel(
  riskLabelKey: string,
  rawScore: string,
): string {
  const trimmed = rawScore.trim();
  if (validateAutoRuleChainalysisRiskLevel(trimmed)) {
    return trimmed;
  }

  switch (riskLabelKey) {
    case 'Danger':
      return 'SEVERE';
    case 'Suspicious':
    case 'AML Exception':
      return 'HIGH';
    case 'Safe':
      return 'LOW';
    default: {
      const numeric = Number.parseFloat(trimmed);
      if (!Number.isFinite(numeric)) return 'LOW';
      if (numeric >= 8) return 'SEVERE';
      if (numeric >= 5) return 'HIGH';
      if (numeric >= 2) return 'MEDIUM';
      return 'LOW';
    }
  }
}

function formatEllipticRiskNumerator(rawScore: string): string {
  const trimmed = rawScore.trim();
  if (!trimmed || trimmed === 'NA') return '--';
  const numeric = Number.parseFloat(trimmed);
  if (Number.isFinite(numeric)) {
    return Number.isInteger(numeric) ? String(numeric) : trimmed;
  }
  return trimmed;
}

export function formatAmlProviderRiskRatingValue(input: {
  serviceProvider: string;
  rawScore: string;
  riskLabelKey: string;
  isQueryFailed: boolean;
  translate: (key: string) => string;
}): string {
  if (input.isQueryFailed || input.rawScore.trim() === 'NA') {
    return '--';
  }

  if (resolveAmlServiceProviderKind(input.serviceProvider) === 'chainalysis') {
    const trimmed = input.rawScore.trim();
    if (isChainalysisNoRiskInformation(trimmed)) {
      return input.translate('AML provider rating no risk');
    }
    if (validateAutoRuleChainalysisRiskLevel(trimmed)) {
      return trimmed;
    }
    return mapRiskLabelToChainalysisLevel(input.riskLabelKey, trimmed);
  }

  return formatEllipticRiskNumerator(input.rawScore);
}

export function shouldShowAmlEllipticRiskScoreDenominator(
  serviceProvider: string,
): boolean {
  return resolveAmlServiceProviderKind(serviceProvider) === 'elliptic';
}

function resolveChainalysisLevelTone(level: string): AmlRiskRatingTone {
  switch (level.trim().toUpperCase()) {
    case 'SEVERE':
    case 'HIGH':
      return 'danger';
    case 'MEDIUM':
      return 'warning';
    case 'LOW':
      return 'success';
    default:
      return 'success';
  }
}

/** Provider 评级展示色：Chainalysis 按 SEVERE–LOW 映射满强度 status token；Elliptic 仍跟 riskScoreCustomStyle。 */
export function resolveAmlProviderRatingDisplayTone(input: {
  serviceProvider: string;
  rawScore: string;
  displayValue: string;
  isQueryFailed: boolean;
  riskScoreCustomStyle: string | undefined;
}): AmlRiskRatingTone | 'na' {
  if (input.isQueryFailed || input.displayValue.trim() === '--') {
    return 'na';
  }

  if (resolveAmlServiceProviderKind(input.serviceProvider) === 'chainalysis') {
    if (isChainalysisNoRiskInformation(input.rawScore)) {
      return 'success';
    }
    return resolveChainalysisLevelTone(input.displayValue);
  }

  return resolveAmlRiskRatingVisual(input.riskScoreCustomStyle).tone;
}