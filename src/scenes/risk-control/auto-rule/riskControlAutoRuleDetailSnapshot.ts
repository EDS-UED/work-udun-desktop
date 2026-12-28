import type { CryptoName } from '@eds/desktop-components';
import type {
  PaymentEngineRecordRow,
  RiskControlAutoRuleCurrencyCondition,
  RiskControlAutoRuleDetailRecord,
} from '@/scenes/payment-engine/paymentEngineRecordConfigs';
import { formatGroupedTrimmedAmount } from '@/utils/formatGroupedDisplay';
import type { RiskControlAutoRuleFormDraft } from './useRiskControlAutoRuleFlow';
import {
  buildAutoRuleOutflowCurrencyValueKey,
  formatAutoRuleOutflowCurrencyMinAmount,
  type RiskControlAutoRuleOutflowCurrencyEntry,
} from './riskControlAutoRuleOutflowCurrencyOptions';
import { AUTO_RULE_CURRENCY_PICKER_CATALOG } from './riskControlAutoRuleCurrencyPickerCatalog';
import { joinManualOutflowWalletLabels } from './riskControlAutoRuleOutflowScopeOptions';
import {
  AUTO_RULE_TEAM_MEMBER_OPTIONS,
  autoRuleTeamMemberById,
} from './riskControlAutoRuleMemberOptions';

const WITHDRAWAL_TYPE_MANUAL = 'Manual Transfer';

const DEFAULT_CREATOR = AUTO_RULE_TEAM_MEMBER_OPTIONS[0];

export function currencyEntriesFromDetailSnapshot(
  conditions: RiskControlAutoRuleCurrencyCondition[],
): RiskControlAutoRuleOutflowCurrencyEntry[] {
  return conditions.flatMap((condition) => {
    const option = AUTO_RULE_CURRENCY_PICKER_CATALOG.find(
      (entry) => entry.label === condition.symbol,
    );
    if (!option) return [];
    const networkKey =
      option.networks?.find((network) => network.label === condition.networkLabel)?.key ?? '';
    return [
      {
        valueKey: buildAutoRuleOutflowCurrencyValueKey(option.id, networkKey),
        symbol: condition.symbol,
        cryptoName: condition.cryptoName as CryptoName,
        networkLabel: condition.networkLabel ?? '',
        minAmount: condition.thresholdAmount.replace(/,/g, ''),
      },
    ];
  });
}

export function buildAutoRuleDetailSnapshotFromDraft(
  draft: RiskControlAutoRuleFormDraft,
  row: Pick<
    PaymentEngineRecordRow,
    | 'id'
    | 'ruleNumber'
    | 'createdAt'
    | 'autoRuleDirection'
    | 'autoRuleScopeKey'
    | 'autoRuleWaasProject'
    | 'autoRuleServiceProvider'
  >,
): RiskControlAutoRuleDetailRecord {
  const direction = draft.direction;
  const scopeDisplay =
    direction === 'outflow'
      ? draft.withdrawalTypeKey === WITHDRAWAL_TYPE_MANUAL
        ? joinManualOutflowWalletLabels(draft.scopeWalletIds)
        : (draft.waasProject || draft.scopeTarget).trim()
      : draft.waasProject.trim();

  const currencyConditions: RiskControlAutoRuleCurrencyCondition[] =
    draft.currencyEntries.map((entry) => ({
      symbol: entry.symbol,
      cryptoName: entry.cryptoName,
      networkLabel: entry.networkLabel,
      thresholdAmount: formatGroupedTrimmedAmount(
        formatAutoRuleOutflowCurrencyMinAmount(entry.minAmount),
      ),
      thresholdSymbol: entry.symbol,
    }));

  const firstInAppMember = draft.riskAlertInAppRecipientIds[0]
    ? autoRuleTeamMemberById(draft.riskAlertInAppRecipientIds[0])
    : undefined;

  return {
    creatorName: DEFAULT_CREATOR.name,
    creatorAvatarName: DEFAULT_CREATOR.avatarName,
    creatorEmailMasked: DEFAULT_CREATOR.emailMasked,
    createdAt: row.createdAt ?? '',
    recordNumber: row.ruleNumber?.trim() || row.id,
    waasProject: scopeDisplay || row.autoRuleWaasProject?.trim() || '',
    serviceProvider: draft.serviceProvider.trim() || row.autoRuleServiceProvider?.trim() || 'Elliptic',
    currencyConditions,
    hiddenCurrencyConditionCount: 0,
    riskRatingCriteria: '',
    alertRecipientName: firstInAppMember?.name ?? '',
    alertRecipientAvatarName: firstInAppMember?.avatarName,
    alertRecipientEmailMasked: firstInAppMember?.emailMasked,
    direction,
    withdrawalTypeKey: draft.withdrawalTypeKey,
    scopeLabel: draft.withdrawalTypeKey,
    skipWhitelistEnabled: draft.skipWhitelist,
    skipInternalTeamEnabled: draft.skipInternal,
    screeningNodeKey: draft.screeningNodeKey,
    riskControlActionKey: draft.riskControlActionKey,
    exceptionHandlingKey: draft.exceptionHandlingKey,
    riskAlertRecipientKeys: [...draft.riskAlertRecipientKeys],
    riskAlertInAppRecipientIds: [...draft.riskAlertInAppRecipientIds],
    riskAlertEmailTeamMemberIds: [...draft.riskAlertEmailTeamMemberIds],
    riskAlertOtherEmails: [...draft.riskAlertOtherEmails],
    exceptionHandlerMemberIds:
      draft.exceptionHandlerMemberIds.length > 0
        ? [...draft.exceptionHandlerMemberIds]
        : undefined,
    inflowAddressTypeIds:
      direction === 'inflow' ? [...draft.inflowAddressTypeIds] : undefined,
    inflowDisableAddressOnRisk:
      direction === 'inflow' ? draft.inflowDisableAddressOnRisk : undefined,
  };
}

export function mergeAutoRuleDetailSnapshotOntoRow(
  row: PaymentEngineRecordRow,
  draft: RiskControlAutoRuleFormDraft,
): PaymentEngineRecordRow {
  return {
    ...row,
    autoRuleDetailSnapshot: buildAutoRuleDetailSnapshotFromDraft(draft, row),
  };
}