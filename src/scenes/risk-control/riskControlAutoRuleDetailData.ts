import type {
  PaymentEngineRecordRow,
  RiskControlAutoRuleDetailRecord,
} from '@/scenes/payment-engine/paymentEngineRecordConfigs';
import { mergeRiskControlCurrencyConditions } from './riskControlCurrencyConditionDemoData';
import { findAutoRuleRowById } from './auto-rule/riskControlAutoRuleStore';
import { maskDisplayEmail } from '@/utils/maskDisplayEmail';
import {
  CHAINALYSIS_RISK_LEVEL_OPTIONS,
  validateAutoRuleChainalysisRiskLevel,
} from './auto-rule/riskControlAutoRuleFormValidation';
import {
  AUTO_RULE_TEAM_MEMBER_OPTIONS,
  autoRuleTeamMemberById,
} from './auto-rule/riskControlAutoRuleMemberOptions';
import {
  INFLOW_TRIGGER_TYPE_OPTIONS,
  isInflowTriggerTypeKey,
} from './auto-rule/riskControlAutoRuleInflowTriggerOptions';

const UDUN_AUTO_RULE_INFLOW_SCOPE_KEY =
  INFLOW_TRIGGER_TYPE_OPTIONS[0]?.titleKey ?? 'Screen inflow funds';

const AUTO_RULE_SERVICE_PROVIDER_CHAINALYSIS = 'Chainalysis';
const AUTO_RULE_SERVICE_PROVIDER_ELLIPTIC = 'Elliptic';

export function formatAutoRuleRiskRatingCriteria(
  row: PaymentEngineRecordRow,
  translate: (key: string) => string,
): string {
  const provider =
    row.autoRuleServiceProvider?.trim() || AUTO_RULE_SERVICE_PROVIDER_ELLIPTIC;
  const threshold = row.autoRuleRiskRatingThreshold?.trim() ?? '';

  if (provider === AUTO_RULE_SERVICE_PROVIDER_CHAINALYSIS) {
    const level = validateAutoRuleChainalysisRiskLevel(threshold)
      ? threshold
      : CHAINALYSIS_RISK_LEVEL_OPTIONS[0];
    return translate('Auto rule detail chainalysis risk criteria').replace(
      '{level}',
      level,
    );
  }

  const score = threshold || '0.1';
  return translate('Auto rule detail elliptic inflow risk criteria').replace(
    '{threshold}',
    score,
  );
}

function buildSeedAutoRuleDetailRecord(row: PaymentEngineRecordRow): RiskControlAutoRuleDetailRecord {
  const creator = AUTO_RULE_TEAM_MEMBER_OPTIONS[0];
  const inflowAlertMember = autoRuleTeamMemberById('ed-stark');
  const scopeKey = row.autoRuleScopeKey?.trim() ?? '';
  const withdrawalTypeKey = isInflowTriggerTypeKey(scopeKey)
    ? scopeKey
    : UDUN_AUTO_RULE_INFLOW_SCOPE_KEY;

  return {
    creatorName: creator.name,
    creatorAvatarName: creator.avatarName,
    creatorEmailMasked: creator.emailMasked,
    createdAt: row.createdAt,
    recordNumber: row.ruleNumber?.trim() || 'AML2026102100001',
    waasProject: row.autoRuleWaasProject?.trim() || 'Doris Stodio',
    serviceProvider: row.autoRuleServiceProvider?.trim() || 'Elliptic',
    currencyConditions: [],
    hiddenCurrencyConditionCount: 0,
    riskRatingCriteria: '',
    alertRecipientName: inflowAlertMember?.name ?? 'Ed Stark.',
    alertRecipientAvatarName: inflowAlertMember?.avatarName ?? 'Ed Stark',
    alertRecipientEmailMasked:
      inflowAlertMember?.emailMasked ?? maskDisplayEmail('emilyk@gmail.com'),
    direction: 'inflow',
    withdrawalTypeKey,
    scopeLabel: withdrawalTypeKey,
    skipWhitelistEnabled: true,
    skipInternalTeamEnabled: true,
    screeningNodeKey: 'Before approval process',
    riskControlActionKey: 'Alarm the reviewer(s)/signer(s)',
    exceptionHandlingKey: 'Skip the query',
    riskAlertRecipientKeys: [],
    riskAlertInAppRecipientIds: [],
    riskAlertEmailTeamMemberIds: [],
    riskAlertOtherEmails: [],
    exceptionHandlerMemberIds: undefined,
  };
}

export function resolveRiskControlAutoRuleAllCurrencyConditions(
  detail: RiskControlAutoRuleDetailRecord,
): RiskControlAutoRuleDetailRecord['currencyConditions'] {
  if ((detail.hiddenCurrencyConditionCount ?? 0) <= 0) {
    return detail.currencyConditions;
  }
  return mergeRiskControlCurrencyConditions(detail.currencyConditions);
}

function normalizeUdunAutoRuleDetailForPresentation(
  detail: RiskControlAutoRuleDetailRecord,
  row: PaymentEngineRecordRow,
): RiskControlAutoRuleDetailRecord {
  const scopeKey = row.autoRuleScopeKey?.trim() ?? detail.withdrawalTypeKey ?? '';
  const withdrawalTypeKey = isInflowTriggerTypeKey(scopeKey)
    ? scopeKey
    : UDUN_AUTO_RULE_INFLOW_SCOPE_KEY;
  const waasProject = row.autoRuleWaasProject?.trim() || detail.waasProject;
  if (detail.direction === 'inflow' && withdrawalTypeKey === detail.withdrawalTypeKey) {
    return { ...detail, waasProject, withdrawalTypeKey, scopeLabel: withdrawalTypeKey };
  }
  const inflowSeed = buildSeedAutoRuleDetailRecord({ ...row, autoRuleDirection: 'inflow' });
  return {
    ...inflowSeed,
    ...detail,
    direction: 'inflow',
    withdrawalTypeKey,
    scopeLabel: withdrawalTypeKey,
    waasProject,
    currencyConditions: detail.currencyConditions,
    hiddenCurrencyConditionCount: detail.hiddenCurrencyConditionCount,
    serviceProvider: detail.serviceProvider || inflowSeed.serviceProvider,
    riskRatingCriteria: detail.riskRatingCriteria,
    createdAt: detail.createdAt || inflowSeed.createdAt,
    recordNumber: detail.recordNumber || inflowSeed.recordNumber,
    creatorName: detail.creatorName || inflowSeed.creatorName,
    creatorAvatarName: detail.creatorAvatarName || inflowSeed.creatorAvatarName,
    creatorEmailMasked: detail.creatorEmailMasked || inflowSeed.creatorEmailMasked,
    alertRecipientName: detail.alertRecipientName || inflowSeed.alertRecipientName,
    alertRecipientAvatarName:
      detail.alertRecipientAvatarName || inflowSeed.alertRecipientAvatarName,
    alertRecipientEmailMasked:
      detail.alertRecipientEmailMasked || inflowSeed.alertRecipientEmailMasked,
  };
}

export function resolveRiskControlAutoRuleRecordDetail(
  row: PaymentEngineRecordRow,
): RiskControlAutoRuleDetailRecord {
  const detail = row.autoRuleDetailSnapshot
    ? { ...row.autoRuleDetailSnapshot }
    : buildSeedAutoRuleDetailRecord(row);
  return normalizeUdunAutoRuleDetailForPresentation(detail, row);
}

export function enrichRiskControlAutoRuleRecordForDetail(
  row: PaymentEngineRecordRow,
): PaymentEngineRecordRow {
  const stored = findAutoRuleRowById(row.id) ?? row;
  const scopeKey = stored.autoRuleScopeKey?.trim() ?? '';
  return {
    ...stored,
    autoRuleDirection: 'inflow',
    autoRuleScopeKey: isInflowTriggerTypeKey(scopeKey)
      ? scopeKey
      : UDUN_AUTO_RULE_INFLOW_SCOPE_KEY,
    createdAt: stored.createdAt || '2027-12-23 10:23:00',
    ruleName: stored.ruleName?.trim() || stored.id,
  };
}
