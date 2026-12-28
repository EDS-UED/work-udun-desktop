import { PAYMENT_ENGINE_RECORD_ROW_COUNT } from '@/scenes/payment-engine/paymentEngineOrderRecordData';
import { EG_DATA_LIST_RISK_CONTROL_LOGS_ROW_COUNT } from '@/scenes/shared/egDataListMockData';
import type { PaymentEngineRecordRow } from '@/scenes/payment-engine/paymentEngineRecordConfigs';
import { CHAINALYSIS_RISK_LEVEL_OPTIONS } from './auto-rule/riskControlAutoRuleFormValidation';
import { INFLOW_TRIGGER_TYPE_OPTIONS } from './auto-rule/riskControlAutoRuleInflowTriggerOptions';
import { mapAmlRiskLabelToChainalysisLevel } from './riskControlAmlManualQueryRiskScore';
import {
  resolveCurrencyRowPreset,
  resolveDemoWalletAddress,
  resolveVerifiedTxHashForRow,
} from '@/scenes/shared/egDataListMockData';
import {
  CURRENCY_ROW_PRESETS,
  FIXED_CURRENCY_PRESET_ROW_COUNT,
  type CurrencyRowPreset,
} from '@/scenes/tasks/list-field/tasksListFieldCurrencyRowPresets';
import type { DetailAmlSearchResultVariant } from '@/scenes/tasks/shared/detailAmlSearchResult';
import { seedAutoRuleRowsIfNeeded } from './auto-rule/riskControlAutoRuleStore';
import { buildRiskControlAutoRuleSeedDetailRecord } from './riskControlAutoRuleDetailData';
import { resolveAutoRuleSeedCurrencyConditions } from './riskControlCurrencyConditionDemoData';
import { resolveAutoRuleSeedWaasProjectLabel } from './auto-rule/riskControlAutoRuleInflowWaasScope';
import { resolveDemoAmlEntityTags } from './riskControlAmlEntityTagMock';
import { resolveAmlQueryCanonicalNetworkLabel } from './riskControlAmlQueryOptions';
import { resolveDemoRequesterEmailMasked } from './riskControlAmlQueryRecordDetailData';
import { resolveRiskControlDemoPolicyName } from './riskControlDemoPolicyNames';
import { resolveRiskControlRecordMenuItem } from './riskControlMenuData';
import {
  RISK_CONTROL_LOG_OPERATOR_SHOWCASE,
  resolveRiskControlLogOperatorShowcaseName,
} from './riskControlLogOperatorShowcase';
import { hydrateAutoRuleRowListPresentation } from './auto-rule/riskControlAutoRuleListPresentation';
import { AML_CHAINALYSIS_UI_ENABLED } from './riskControlAmlChainalysisUiVisibility';
import { buildRiskControlWhitelistRows } from './riskControlWhitelistMockData';
import {
  isRiskControlLogTriggeredAction,
  RISK_CONTROL_LOG_TRIGGER_MEMBER,
  RISK_CONTROL_LOG_TRIGGER_STRATEGY_NAME,
} from './riskControlLogMemberDemo';

/** 策略类型 · 前 5 行 API 转出，其后全部为人工转出。 */
const POLICY_TYPE_SHOWCASE_ROW_COUNT = 5;
const POLICY_TYPE_SHOWCASE = 'API Transfer-out' as const;
const POLICY_TYPE_COMPLETED = 'Manual Transfer' as const;

const POLICY_WEIGHT_SHOWCASE = ['0', '0', '0', '1', '0', '2', '0', '0'] as const;

const POLICY_ENABLED_SHOWCASE = [true, false, false, true, true, true, true, true] as const;

const AUTOMATION_TYPE_SHOWCASE = [
  'Collection',
  'Collection',
  'Collection',
  'Collection',
  'Collection',
  'Signature',
  'Signature',
  'Signature',
] as const;

const AUTOMATION_ENABLED_SHOWCASE = [true, false, false, true, true, true, true, true] as const;

const AUTO_RULE_WAAS_PROJECT_SHOWCASE = [
  'Coinbase. Deposit_3',
  'Coinbase. User_25',
  'WaaS Project',
  'Test_FAT',
  'Gate. Withdraw',
  'Gate. User',
  'Binance. User_2',
  'Binance. User_8',
] as const;

const AUTO_RULE_PROVIDER_SHOWCASE = [
  'Elliptic',
  'Chainalysis',
  'Elliptic',
  'Chainalysis',
  'Elliptic',
  'Chainalysis',
  'Elliptic',
  'Chainalysis',
] as const;

/** 仅第 3 条（index 2）启用，其余停用。 */
const AUTO_RULE_ENABLED_SHOWCASE = [false, false, true, false, false, false, false, false] as const;

const LOG_OPERATOR_POOL = [
  'Satoshi',
  'Vitalik',
  'Charlie',
  'Daniel',
  'Elena',
  'Frank',
  'Grace',
  'Henry',
] as const;

const LOG_POLICY_ROW_COUNT = 2;
const LOG_AUTOMATION_ROW_COUNT = 2;
const LOG_AML_ROW_COUNT = 1;
const LOG_WEBHOOK_ROW_COUNT = 1;
const LOG_TEAM_API_SHOWCASE_ROW_COUNT = 2;

const LOG_POLICY_ACTIONS = [
  'created Policy',
  'edited Policy',
  'deleted Policy',
  'enabled Policy',
  'send transaction triggered Policy',
  'withdraw triggered Policy',
] as const;

const LOG_AUTOMATION_ACTIONS = [
  'created Automation',
  'edited Automation',
  'deleted Automation',
  'enabled Automation',
  'send transaction triggered Automation',
  'withdraw triggered Automation',
] as const;

const LOG_AML_ACTIONS = [
  'created rule',
  'edited rule',
  'deleted rule',
  'enabled rule',
  'closed rule',
] as const;

const LOG_WEBHOOK_ACTIONS = [
  'created Webhook',
  'edited Webhook',
  'enabled Webhook',
  'deleted Webhook',
] as const;

const LOG_WEBHOOK_NAME_SHOWCASE = [
  'AML Production Hook',
  'Ember Exchange Alerts',
  'Sandbox Listener',
  'AML Production Hook',
] as const;

const LOG_TEAM_API_SHOWCASE_ACTIONS = [
  'created API',
  'upgraded API',
  'deleted API',
  'disabled API',
] as const;

const LOG_TEAM_API_COMPLETED_ACTION = 'disabled API' as const;

/** Logs Event 列 · 第 2 行（index 1）演示策略名溢出截断。 */
const LOG_OVERFLOW_DEMO_ROW_INDEX = 1;
const LOG_OVERFLOW_STRATEGY_NAME =
  'Wd_Test_003 Cross-Chain Multi-Signature Treasury Sweep Validation Policy Extended Rule Set';

/** Logs Event 列 · 第 8 行演示策略名溢出（操作人见 LOG_OPERATOR_SHOWCASE[7]）。 */
const LOG_STRATEGY_NAME_OVERFLOW_DEMO_ROW_INDEX = 7;
const LOG_STRATEGY_NAME_OVERFLOW_DEMO =
  'Test Strategy Number Name Overflow';

const AML_NETWORK_SHOWCASE = [
  'Bitcoin',
  'Tron',
  'Base',
  'BNB Smart Chain',
] as const;

const AML_REQUESTER_SHOWCASE = [
  '陈璐娜',
  '王丽',
  '赵文磊',
  '周航',
  '李婷',
  '张敏',
  '刘洋',
  '吴昊',
] as const;

const AML_REQUESTER_POOL = [
  '孙静',
  '马超',
  '黄磊',
  '林峰',
  '何佳',
  '郑凯',
  '冯雪',
  '许晨',
] as const;

const AML_PROVIDER_SHOWCASE = ['Elliptic', 'Chainalysis'] as const;

type AmlRiskDemoPreset = {
  labelKey: DetailAmlSearchResultVariant['labelKey'];
  customStyle: 'aml-danger' | 'aml-suspicious' | 'aml-safe';
  score: string;
};

const AML_RISK_SHOWCASE: readonly AmlRiskDemoPreset[] = [
  { labelKey: 'Danger', customStyle: 'aml-danger', score: '1' },
  { labelKey: 'Suspicious', customStyle: 'aml-suspicious', score: '6.8' },
  { labelKey: 'Safe', customStyle: 'aml-safe', score: '0.0' },
];

const AML_WAAS_PROJECT_SHOWCASE = [
  'Doris Stodio',
  'Coinbase. Deposit_3',
  'Gate. Withdraw',
  'WaaS Project',
] as const;

/** row 0 起与手动查询「交易哈希」种子对齐（Showcase 仍覆盖两种查询对象）。 */
const AML_QUERY_OBJECT_KEYS = ['Transaction Hash', 'Address'] as const;

const AML_RISK_COMPLETED: AmlRiskDemoPreset = AML_RISK_SHOWCASE[2]!;

function seededFraction(rowIndex: number, salt: number): number {
  const x = Math.sin((rowIndex + 1) * 9973 + salt * 7919) * 10000;
  return x - Math.floor(x);
}

function buildPolicyNumber(rowIndex: number): string {
  return `PO1440143724412${String(928 + rowIndex).padStart(3, '0')}`;
}

function resolveDemoPolicyTypeKey(rowIndex: number): string {
  if (rowIndex < POLICY_TYPE_SHOWCASE_ROW_COUNT) {
    return POLICY_TYPE_SHOWCASE;
  }
  return POLICY_TYPE_COMPLETED;
}

function buildPolicySettingsRow(rowIndex: number): PaymentEngineRecordRow {
  const ruleNumber = buildPolicyNumber(rowIndex);

  return {
    id: ruleNumber,
    merchantOrderId: ruleNumber,
    status: 'success',
    createdAt: '2032-10-23 12:22:54',
    receivedAmount: '0',
    orderAmount: '0',
    orderSymbol: 'USDT',
    receivedSymbol: 'USDT',
    ruleName: resolveRiskControlDemoPolicyName(rowIndex),
    ruleNumber,
    policyWeight: POLICY_WEIGHT_SHOWCASE[rowIndex % POLICY_WEIGHT_SHOWCASE.length],
    policyTypeKey: resolveDemoPolicyTypeKey(rowIndex),
    ruleEnabled: rowIndex < POLICY_ENABLED_SHOWCASE.length
      ? POLICY_ENABLED_SHOWCASE[rowIndex]
      : rowIndex % 5 !== 1,
    logOperatorName: resolveRiskControlLogOperatorShowcaseName(rowIndex),
  };
}

/** UDun：自动规则种子仅收款筛查；触发类型 catalog 与适用范围列展示对齐。 */
const AUTO_RULE_INFLOW_TRIGGER_SCOPE_KEY =
  INFLOW_TRIGGER_TYPE_OPTIONS[0]?.titleKey ?? 'Screen inflow funds';

function resolveAutoRuleDirection(): 'inflow' {
  return 'inflow';
}

function resolveAutoRuleScopeKey(): string {
  return AUTO_RULE_INFLOW_TRIGGER_SCOPE_KEY;
}

function resolveAutoRuleScopeLabel(rowIndex: number): string {
  return resolveAutoRuleSeedWaasProjectLabel(rowIndex);
}

function resolveAutoRuleRiskRatingThresholdMock(
  rowIndex: number,
  provider: (typeof AUTO_RULE_PROVIDER_SHOWCASE)[number],
): string {
  if (provider === 'Chainalysis') {
    return CHAINALYSIS_RISK_LEVEL_OPTIONS[
      rowIndex % CHAINALYSIS_RISK_LEVEL_OPTIONS.length
    ];
  }
  return '0.1';
}

function buildAutoRuleSeedDetailSnapshot(
  row: PaymentEngineRecordRow,
  rowIndex: number,
) {
  const snapshot = buildRiskControlAutoRuleSeedDetailRecord(row);
  snapshot.riskAlertRecipientKeys = ['In-app notification'];
  snapshot.riskAlertInAppRecipientIds = ['ed-stark'];

  if (rowIndex % 3 === 1) {
    snapshot.inflowAddressTypeIds = ['api-address'];
    snapshot.inflowDisableAddressOnRisk = true;
  } else if (rowIndex % 3 === 2) {
    snapshot.inflowAddressTypeIds = ['merchant-address'];
    snapshot.inflowDisableAddressOnRisk = false;
  }

  const currencySeed = resolveAutoRuleSeedCurrencyConditions(rowIndex);
  snapshot.currencyConditions = currencySeed.currencyConditions.map((entry) => ({ ...entry }));
  snapshot.hiddenCurrencyConditionCount = currencySeed.hiddenCurrencyConditionCount;

  return snapshot;
}

function buildAutoRulesRow(rowIndex: number): PaymentEngineRecordRow {
  const ruleNumber = buildPolicyNumber(rowIndex);
  const direction = resolveAutoRuleDirection();
  const scopeKey = resolveAutoRuleScopeKey();
  const serviceProvider = resolveDemoAutoRuleServiceProvider(rowIndex);

  const row: PaymentEngineRecordRow = {
    id: ruleNumber,
    merchantOrderId: ruleNumber,
    status: 'success',
    createdAt: '2027-12-23 10:23:00',
    receivedAmount: '0',
    orderAmount: '0',
    orderSymbol: 'USDT',
    receivedSymbol: 'USDT',
    ruleName: resolveRiskControlDemoPolicyName(rowIndex),
    ruleNumber,
    autoRuleDirection: direction,
    autoRuleScopeKey: scopeKey,
    autoRuleWaasProject: resolveAutoRuleScopeLabel(rowIndex),
    autoRuleServiceProvider: serviceProvider,
    autoRuleRiskRatingThreshold: resolveAutoRuleRiskRatingThresholdMock(
      rowIndex,
      serviceProvider,
    ),
    ruleEnabled: rowIndex < AUTO_RULE_ENABLED_SHOWCASE.length
      ? AUTO_RULE_ENABLED_SHOWCASE[rowIndex]
      : false,
  };

  const withSnapshot: PaymentEngineRecordRow = {
    ...row,
    autoRuleDetailSnapshot: buildAutoRuleSeedDetailSnapshot(row, rowIndex),
  };
  return hydrateAutoRuleRowListPresentation(withSnapshot, rowIndex);
}

function buildAutomationRow(rowIndex: number): PaymentEngineRecordRow {
  const ruleNumber = buildPolicyNumber(rowIndex);

  return {
    id: ruleNumber,
    merchantOrderId: ruleNumber,
    status: 'success',
    createdAt: '2032-10-23 12:22:54',
    receivedAmount: '0',
    orderAmount: '0',
    orderSymbol: 'USDT',
    receivedSymbol: 'USDT',
    ruleName: resolveRiskControlDemoPolicyName(rowIndex),
    ruleNumber,
    automationTypeKey: AUTOMATION_TYPE_SHOWCASE[rowIndex % AUTOMATION_TYPE_SHOWCASE.length],
    ruleEnabled: rowIndex < AUTOMATION_ENABLED_SHOWCASE.length
      ? AUTOMATION_ENABLED_SHOWCASE[rowIndex]
      : rowIndex % 5 !== 1,
    logOperatorName: resolveRiskControlLogOperatorShowcaseName(rowIndex),
  };
}

function buildAddressBookRecordId(prefix: 'WL' | 'BL', rowIndex: number): string {
  return `${prefix}-${String(rowIndex + 1).padStart(5, '0')}`;
}

function resolveAddressBookAlias(rowIndex: number): string | undefined {
  if (rowIndex <= 2) return 'Mr. Wang';
  if (rowIndex === 4) return '王总';
  if (rowIndex === 8) return '赵总';
  return undefined;
}

function resolveDemoLogOperatorName(rowIndex: number): string {
  const actionKey = resolveDemoLogActionKey(rowIndex);
  if (isRiskControlLogTriggeredAction(actionKey)) {
    return RISK_CONTROL_LOG_TRIGGER_MEMBER.name;
  }
  if (rowIndex < RISK_CONTROL_LOG_OPERATOR_SHOWCASE.length) {
    return RISK_CONTROL_LOG_OPERATOR_SHOWCASE[rowIndex]!;
  }
  const index = Math.floor(seededFraction(rowIndex, 73) * LOG_OPERATOR_POOL.length);
  return LOG_OPERATOR_POOL[index] ?? LOG_OPERATOR_POOL[0];
}

function resolveDemoLogStrategyName(rowIndex: number): string {
  const actionKey = resolveDemoLogActionKey(rowIndex);
  if (isRiskControlLogTriggeredAction(actionKey)) {
    return RISK_CONTROL_LOG_TRIGGER_STRATEGY_NAME;
  }
  if (rowIndex === LOG_OVERFLOW_DEMO_ROW_INDEX) {
    return LOG_OVERFLOW_STRATEGY_NAME;
  }
  if (rowIndex === LOG_STRATEGY_NAME_OVERFLOW_DEMO_ROW_INDEX) {
    return LOG_STRATEGY_NAME_OVERFLOW_DEMO;
  }
  return resolveRiskControlDemoPolicyName(rowIndex);
}

function resolveDemoLogWebhookStartIndex(): number {
  return LOG_POLICY_ROW_COUNT + LOG_AUTOMATION_ROW_COUNT + LOG_AML_ROW_COUNT;
}

function resolveDemoLogTypeKey(rowIndex: number): string {
  if (rowIndex < LOG_POLICY_ROW_COUNT) return 'Policy';
  if (rowIndex < LOG_POLICY_ROW_COUNT + LOG_AUTOMATION_ROW_COUNT) return 'Automation';
  if (rowIndex < resolveDemoLogWebhookStartIndex()) {
    return 'AML';
  }
  const webhookStart = resolveDemoLogWebhookStartIndex();
  if (rowIndex < webhookStart + LOG_WEBHOOK_ROW_COUNT) {
    return 'Webhook';
  }
  return 'Team API';
}

function resolveDemoLogActionKey(rowIndex: number): string {
  if (rowIndex < LOG_POLICY_ROW_COUNT) {
    return LOG_POLICY_ACTIONS[rowIndex]!;
  }

  const automationStart = LOG_POLICY_ROW_COUNT;
  if (rowIndex < automationStart + LOG_AUTOMATION_ROW_COUNT) {
    return LOG_AUTOMATION_ACTIONS[rowIndex - automationStart]!;
  }

  const amlStart = automationStart + LOG_AUTOMATION_ROW_COUNT;
  if (rowIndex < amlStart + LOG_AML_ROW_COUNT) {
    return LOG_AML_ACTIONS[rowIndex - amlStart]!;
  }

  const webhookStart = amlStart + LOG_AML_ROW_COUNT;
  if (rowIndex < webhookStart + LOG_WEBHOOK_ROW_COUNT) {
    return LOG_WEBHOOK_ACTIONS[rowIndex - webhookStart]!;
  }

  const teamApiStart = webhookStart + LOG_WEBHOOK_ROW_COUNT;
  const teamApiIndex = rowIndex - teamApiStart;
  if (teamApiIndex < LOG_TEAM_API_SHOWCASE_ROW_COUNT) {
    return LOG_TEAM_API_SHOWCASE_ACTIONS[teamApiIndex]!;
  }

  return LOG_TEAM_API_COMPLETED_ACTION;
}

function buildLogRecordId(rowIndex: number): string {
  return `LOG-${String(rowIndex + 1).padStart(5, '0')}`;
}

function resolveDemoAmlRequesterName(rowIndex: number): string {
  if (rowIndex < AML_REQUESTER_SHOWCASE.length) {
    return AML_REQUESTER_SHOWCASE[rowIndex]!;
  }
  const index = Math.floor(seededFraction(rowIndex, 83) * AML_REQUESTER_POOL.length);
  return AML_REQUESTER_POOL[index] ?? AML_REQUESTER_POOL[0];
}

function resolveDemoAmlNetworkLabel(rowIndex: number): string {
  return AML_NETWORK_SHOWCASE[rowIndex % AML_NETWORK_SHOWCASE.length]!;
}

function resolveDemoAmlTargetValue(rowIndex: number): string {
  const objectKey = AML_QUERY_OBJECT_KEYS[rowIndex % AML_QUERY_OBJECT_KEYS.length]!;
  if (objectKey === 'Transaction Hash') {
    return resolveVerifiedTxHashForRow(rowIndex);
  }
  const preset = resolveAmlQuerySeedCurrencyPreset(rowIndex);
  return resolveDemoWalletAddress(rowIndex, preset, 'to');
}

function resolveDemoAmlServiceProvider(rowIndex: number): string {
  if (!AML_CHAINALYSIS_UI_ENABLED) {
    return 'Elliptic';
  }
  return AML_PROVIDER_SHOWCASE[rowIndex % AML_PROVIDER_SHOWCASE.length]!;
}

function resolveDemoAutoRuleServiceProvider(
  rowIndex: number,
): (typeof AUTO_RULE_PROVIDER_SHOWCASE)[number] {
  if (!AML_CHAINALYSIS_UI_ENABLED) {
    return 'Elliptic';
  }
  return AUTO_RULE_PROVIDER_SHOWCASE[rowIndex % AUTO_RULE_PROVIDER_SHOWCASE.length]!;
}

function buildAmlRecordId(rowIndex: number): string {
  return `AML-${String(rowIndex + 1).padStart(5, '0')}`;
}

function resolveDemoAmlRiskScoreForProvider(
  serviceProvider: string,
  risk: { labelKey: string; score: string },
): string {
  if (risk.score.trim() === 'NA') return 'NA';
  if (serviceProvider.trim().toLowerCase() === 'chainalysis') {
    return mapAmlRiskLabelToChainalysisLevel(risk.labelKey, risk.score);
  }
  return risk.score;
}

/** 查询记录种子：循环 8 条固定 preset + 行级币种/网络校正（不走 Tasks 矿工费 QA override）。 */
function resolveAmlQuerySeedCurrencyPreset(rowIndex: number): CurrencyRowPreset {
  if (rowIndex === 8) {
    return {
      symbol: 'USDT',
      cryptoName: 'eds-usdt-tether usd',
      showNetwork: true,
      networkLabel: 'Tron',
      addressFamily: 'trx',
    };
  }
  return CURRENCY_ROW_PRESETS[rowIndex % FIXED_CURRENCY_PRESET_ROW_COUNT]!;
}

/** 查询记录 · 第 1 行危险、第 2 行可疑 3.6、第 3 行异常（有分）、第 4 行查询失败（§7.8）。 */
const AML_QUERY_SUSPICIOUS_ROW_INDEX = 1;
const AML_QUERY_EXCEPTION_ROW_INDEX = 2;
const AML_QUERY_FAILED_ROW_INDEX = 3;
function buildAmlRow(rowIndex: number): PaymentEngineRecordRow {
  const id = buildAmlRecordId(rowIndex);
  const preset = resolveAmlQuerySeedCurrencyPreset(rowIndex);
  const amlCurrencyNetworkLabel = preset.showNetwork && preset.networkLabel?.trim()
    ? resolveAmlQueryCanonicalNetworkLabel(preset.networkLabel.trim())
    : undefined;
  const amlNetworkLabel = amlCurrencyNetworkLabel ?? resolveDemoAmlNetworkLabel(rowIndex);
  const isFailed = rowIndex === AML_QUERY_FAILED_ROW_INDEX;
  const isException = rowIndex === AML_QUERY_EXCEPTION_ROW_INDEX;
  const isSuspiciousShowcase = rowIndex === AML_QUERY_SUSPICIOUS_ROW_INDEX;
  const isDangerShowcase = rowIndex === 0;
  const risk = isFailed
    ? { labelKey: 'NA', customStyle: 'aml-safe' as const, score: 'NA' }
    : isException
      ? { labelKey: 'AML Exception', customStyle: 'aml-suspicious' as const, score: '6.8' }
      : isSuspiciousShowcase
        ? { labelKey: 'Suspicious', customStyle: 'aml-suspicious' as const, score: '3.6' }
        : isDangerShowcase
          ? { labelKey: 'Danger', customStyle: 'aml-danger' as const, score: '10' }
          : AML_RISK_COMPLETED;
  const requesterName = resolveDemoAmlRequesterName(rowIndex);
  const serviceProvider = resolveDemoAmlServiceProvider(rowIndex);

  return {
    id,
    merchantOrderId: id,
    status: 'success',
    createdAt: '2027-12-23 10:23:00',
    receivedAmount: '0',
    orderAmount: '0',
    orderSymbol: 'USDT',
    receivedSymbol: 'USDT',
    amlTargetValue: resolveDemoAmlTargetValue(rowIndex),
    amlNetworkLabel,
    amlTriggerModeKey: 'Manual',
    amlRequesterName: requesterName,
    amlRequesterAvatarName: requesterName,
    amlRequesterEmailMasked: resolveDemoRequesterEmailMasked(rowIndex),
    amlServiceProvider: serviceProvider,
    amlRiskLabelKey: risk.labelKey,
    amlRiskCustomStyle: risk.customStyle,
    amlRiskScore: resolveDemoAmlRiskScoreForProvider(serviceProvider, risk),
    amlWaasProject: AML_WAAS_PROJECT_SHOWCASE[rowIndex % AML_WAAS_PROJECT_SHOWCASE.length],
    amlCollaborationNumber: undefined,
    amlQueryObjectKey: AML_QUERY_OBJECT_KEYS[rowIndex % AML_QUERY_OBJECT_KEYS.length],
    amlCurrencySymbol: preset.symbol,
    amlCurrencyCryptoName: preset.cryptoName,
    amlCurrencyNetworkLabel,
    amlQueryFailed: isFailed,
    amlQueryException: isException,
    amlQueryExceptionKind: isException ? 'designated-handler' : undefined,
    amlOutflowAutoQuery: false,
    amlTriggeredRuleName: resolveRiskControlDemoPolicyName(rowIndex),
    amlQueryTimeDisplay: undefined,
    amlBelongingEntity: isFailed
      ? '--'
      : isDangerShowcase
        ? 'HuiOne'
        : isSuspiciousShowcase
          ? '--'
          : undefined,
    amlEntityTags: isFailed
      ? []
      : isDangerShowcase
        ? [{ label: 'Sanctions', customStyle: 'vermilion' as const }]
        : isSuspiciousShowcase
          ? [{ label: 'High Risk', customStyle: 'orange' as const }]
          : resolveDemoAmlEntityTags(rowIndex),
  };
}

function resolveDemoLogWebhookFields(rowIndex: number): Pick<
  PaymentEngineRecordRow,
  'logWebhookName' | 'logWebhookEndpointUrl' | 'logWebhookEventTypeKey'
> | null {
  const webhookStart = resolveDemoLogWebhookStartIndex();
  if (rowIndex < webhookStart || rowIndex >= webhookStart + LOG_WEBHOOK_ROW_COUNT) {
    return null;
  }
  const webhookIndex = rowIndex - webhookStart;
  return {
    logWebhookName: LOG_WEBHOOK_NAME_SHOWCASE[webhookIndex]!,
    logWebhookEndpointUrl: 'https://hooks.example.com/aml/danger',
    logWebhookEventTypeKey: 'Dangerous transaction',
  };
}

function buildLogsRow(rowIndex: number): PaymentEngineRecordRow {
  const id = buildLogRecordId(rowIndex);
  const logTypeKey = resolveDemoLogTypeKey(rowIndex);
  const webhookFields = resolveDemoLogWebhookFields(rowIndex);

  return {
    id,
    merchantOrderId: id,
    status: 'success',
    createdAt: '2032-10-23 12:22:54',
    receivedAmount: '0',
    orderAmount: '0',
    orderSymbol: 'USDT',
    receivedSymbol: 'USDT',
    logOperatorName: resolveDemoLogOperatorName(rowIndex),
    logActionKey: resolveDemoLogActionKey(rowIndex),
    logTypeKey,
    logStrategyName:
      logTypeKey === 'Webhook' ? undefined : resolveDemoLogStrategyName(rowIndex),
    logStrategyNumber: buildPolicyNumber(rowIndex),
    ...(webhookFields ?? {}),
  };
}

function buildAddressBookRow(
  rowIndex: number,
  prefix: 'WL' | 'BL',
): PaymentEngineRecordRow {
  const id = buildAddressBookRecordId(prefix, rowIndex);
  const preset = resolveCurrencyRowPreset(rowIndex);
  const address = resolveDemoWalletAddress(rowIndex, preset, 'to');

  return {
    id,
    merchantOrderId: id,
    status: 'success',
    createdAt: '2032-10-23 12:22:54',
    receivedAmount: '0',
    orderAmount: '0',
    orderSymbol: preset.symbol,
    receivedSymbol: preset.symbol,
    currencySymbol: preset.symbol,
    currencyCryptoName: preset.cryptoName,
    currencyShowNetwork: preset.showNetwork,
    currencyNetwork: preset.networkLabel,
    walletToAddress: address,
    walletToAlias: resolveAddressBookAlias(rowIndex),
  };
}

export function buildRiskControlRecordRows(
  menuItem: string,
  count = PAYMENT_ENGINE_RECORD_ROW_COUNT,
): PaymentEngineRecordRow[] {
  const resolvedMenuItem = resolveRiskControlRecordMenuItem(menuItem);

  if (resolvedMenuItem === 'Policy Settings') {
    return Array.from({ length: count }, (_, rowIndex) => buildPolicySettingsRow(rowIndex));
  }

  if (resolvedMenuItem === 'Automation') {
    return Array.from({ length: count }, (_, rowIndex) => buildAutomationRow(rowIndex));
  }

  if (resolvedMenuItem === 'Auto Rules') {
    return seedAutoRuleRowsIfNeeded(buildAutoRulesRow, count);
  }

  if (resolvedMenuItem === 'AML') {
    return Array.from({ length: count }, (_, rowIndex) => buildAmlRow(rowIndex));
  }

  if (resolvedMenuItem === 'Logs') {
    const logsCount = Math.max(count, EG_DATA_LIST_RISK_CONTROL_LOGS_ROW_COUNT);
    return Array.from({ length: logsCount }, (_, rowIndex) => buildLogsRow(rowIndex));
  }

  if (resolvedMenuItem === 'Whitelist') {
    return buildRiskControlWhitelistRows(count);
  }

  if (resolvedMenuItem === 'Blacklist') {
    return Array.from({ length: count }, (_, rowIndex) => buildAddressBookRow(rowIndex, 'BL'));
  }

  return [];
}
