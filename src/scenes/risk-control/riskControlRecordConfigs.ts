import type {
  PaymentEngineRecordPageConfig,
} from '@/scenes/payment-engine/paymentEngineRecordConfigs';
import {
  DATA_LIST_COLUMN_HEIGHT_MD,
  DATA_LIST_COLUMN_HEIGHT_XL,
} from '@/scenes/payment-engine/usePaymentEngineDataListPage';
import {
  resolveRiskControlRecordMenuItem,
  type RiskControlDataListMenuItem,
} from './riskControlMenuData';

/** 规则名称|编号 · 略收窄，为策略状态列留宽。 */
const POLICY_NAME_ID_COLUMN_MIN_WIDTH = '200px';
const POLICY_TYPE_COLUMN_MIN_WIDTH = '128px';
/** 创建人|创建时间 · 与 Webhook 列表同规，不参与 leading flex 均分。 */
const POLICY_CREATOR_TIME_COLUMN_MIN_WIDTH = '200px';
const POLICY_STATUS_COLUMN_MIN_WIDTH = '112px';
const POLICY_ACTIONS_COLUMN_MIN_WIDTH = '168px';

const AUTOMATION_NAME_ID_COLUMN_MIN_WIDTH = '200px';
const AUTOMATION_TYPE_COLUMN_MIN_WIDTH = '128px';
const AUTOMATION_CREATOR_TIME_COLUMN_MIN_WIDTH = '200px';
const AUTOMATION_STATUS_COLUMN_MIN_WIDTH = '112px';
const AUTOMATION_ACTIONS_COLUMN_MIN_WIDTH = '160px';

/** 自动规则 · 规则名称|编号 → 服务商|适用业务 → 状态 → 创建人|创建时间 → 操作。 */
const AUTO_RULE_NAME_ID_COLUMN_MIN_WIDTH = '200px';
/** combo 列 min 须与其它列合计 ≤ 列表容器预算，否则 responsive 会挤掉中间的 ruleCreatorTime（EDS getVisibleColumnSlotIndices）。 */
const AUTO_RULE_PROVIDER_SCOPE_COLUMN_MIN_WIDTH = '200px';
const AUTO_RULE_CREATOR_TIME_COLUMN_MIN_WIDTH = '200px';
const AUTO_RULE_STATUS_COLUMN_MIN_WIDTH = '112px';
const AUTO_RULE_ACTIONS_COLUMN_MIN_WIDTH = '168px';

const ADDRESS_BOOK_CRYPTO_COLUMN_MIN_WIDTH = '168px';
const ADDRESS_BOOK_ADDRESS_COLUMN_MIN_WIDTH = '320px';
const ADDRESS_BOOK_ACTIONS_COLUMN_MIN_WIDTH = '160px';

/**
 * 查询记录 · 首列固定宽；实体｜标签与查询时间双 flex 均分余量（避免单列撑出大段空白）。
 */
const AML_ADDRESS_REQUESTER_COLUMN_MIN_WIDTH = '306px';
const AML_ENTITY_TAGS_COLUMN_MIN_WIDTH = '142px';
const AML_QUERY_TIME_COLUMN_MIN_WIDTH = '176px';
const AML_RISK_SCORE_COLUMN_MIN_WIDTH = '152px';

const LOGS_EVENT_COLUMN_MIN_WIDTH = '646px';
const LOGS_TIME_COLUMN_MIN_WIDTH = '180px';

/** 策略 · 5 列：规则名称|编号 → 策略类型|权重 → 创建人|创建时间 → 策略状态 → 操作。 */
const POLICY_SETTINGS_COLUMNS: PaymentEngineRecordPageConfig['columns'] = [
  {
    key: 'ruleNameId',
    labelKey: 'Rule Name',
    secondaryLabelKey: 'Number',
    minWidth: POLICY_NAME_ID_COLUMN_MIN_WIDTH,
    headerKind: 'combo',
    flexGrow: false,
    displayOrder: 1,
  },
  {
    key: 'policyTypeWeight',
    labelKey: 'Strategy Type',
    secondaryLabelKey: 'Weight',
    minWidth: POLICY_TYPE_COLUMN_MIN_WIDTH,
    headerKind: 'combo',
    flexGrow: true,
    displayOrder: 2,
  },
  {
    key: 'ruleCreatorTime',
    labelKey: 'Creator',
    secondaryLabelKey: 'Creation Time UTC+08:00',
    minWidth: POLICY_CREATOR_TIME_COLUMN_MIN_WIDTH,
    headerKind: 'combo',
    flexGrow: false,
    displayOrder: 3,
  },
  {
    key: 'ruleEnabled',
    labelKey: 'Strategy Status',
    minWidth: POLICY_STATUS_COLUMN_MIN_WIDTH,
    align: 'center',
    flexGrow: false,
    displayOrder: 4,
  },
  {
    key: 'policyActions',
    labelKey: 'Actions',
    minWidth: POLICY_ACTIONS_COLUMN_MIN_WIDTH,
    align: 'end',
    displayOrder: 5,
  },
];

/** 自动化 · 5 列：规则名称|编号 → 类型 → 创建人|创建时间 → 状态 → 操作。 */
const AUTOMATION_COLUMNS: PaymentEngineRecordPageConfig['columns'] = [
  {
    key: 'ruleNameId',
    labelKey: 'Rule Name',
    secondaryLabelKey: 'Number',
    minWidth: AUTOMATION_NAME_ID_COLUMN_MIN_WIDTH,
    headerKind: 'combo',
    flexGrow: false,
    displayOrder: 1,
  },
  {
    key: 'automationType',
    labelKey: 'Type',
    minWidth: AUTOMATION_TYPE_COLUMN_MIN_WIDTH,
    flexGrow: true,
    displayOrder: 2,
  },
  {
    key: 'ruleCreatorTime',
    labelKey: 'Creator',
    secondaryLabelKey: 'Creation Time UTC+08:00',
    minWidth: AUTOMATION_CREATOR_TIME_COLUMN_MIN_WIDTH,
    headerKind: 'combo',
    flexGrow: false,
    displayOrder: 3,
  },
  {
    key: 'ruleEnabled',
    labelKey: 'Status',
    minWidth: AUTOMATION_STATUS_COLUMN_MIN_WIDTH,
    align: 'center',
    flexGrow: false,
    displayOrder: 4,
  },
  {
    key: 'automationActions',
    labelKey: 'Actions',
    minWidth: AUTOMATION_ACTIONS_COLUMN_MIN_WIDTH,
    align: 'end',
    displayOrder: 5,
  },
];

const WHITELIST_COLUMNS: PaymentEngineRecordPageConfig['columns'] = [
  {
    key: 'crypto',
    labelKey: 'Currency',
    minWidth: ADDRESS_BOOK_CRYPTO_COLUMN_MIN_WIDTH,
    displayOrder: 1,
  },
  {
    key: 'addressBookAddress',
    labelKey: 'Address',
    minWidth: ADDRESS_BOOK_ADDRESS_COLUMN_MIN_WIDTH,
    displayOrder: 2,
  },
  {
    key: 'addressBookActions',
    labelKey: 'Actions',
    minWidth: ADDRESS_BOOK_ACTIONS_COLUMN_MIN_WIDTH,
    align: 'end',
    displayOrder: 3,
  },
];

const AUTO_RULES_COLUMNS: PaymentEngineRecordPageConfig['columns'] = [
  {
    key: 'ruleNameId',
    labelKey: 'Rule Name',
    secondaryLabelKey: 'Number',
    minWidth: AUTO_RULE_NAME_ID_COLUMN_MIN_WIDTH,
    headerKind: 'combo',
    flexGrow: false,
    displayOrder: 1,
  },
  {
    key: 'autoRuleProviderScope',
    labelKey: 'Auto rule list column service provider',
    secondaryLabelKey: 'Applicable Scope',
    minWidth: AUTO_RULE_PROVIDER_SCOPE_COLUMN_MIN_WIDTH,
    headerKind: 'combo',
    flexGrow: true,
    displayOrder: 2,
  },
  {
    key: 'ruleEnabled',
    labelKey: 'Status',
    minWidth: AUTO_RULE_STATUS_COLUMN_MIN_WIDTH,
    width: AUTO_RULE_STATUS_COLUMN_MIN_WIDTH,
    align: 'center',
    flexGrow: false,
    displayOrder: 3,
  },
  {
    key: 'ruleCreatorTime',
    labelKey: 'Creator',
    secondaryLabelKey: 'Creation Time UTC+08:00',
    minWidth: AUTO_RULE_CREATOR_TIME_COLUMN_MIN_WIDTH,
    headerKind: 'combo',
    flexGrow: false,
    displayOrder: 4,
  },
  {
    key: 'autoRuleActions',
    labelKey: 'Actions',
    minWidth: AUTO_RULE_ACTIONS_COLUMN_MIN_WIDTH,
    align: 'end',
    displayOrder: 5,
  },
];

const AML_COLUMNS: PaymentEngineRecordPageConfig['columns'] = [
  {
    key: 'amlAddressRequester',
    labelKey: 'Query Object',
    secondaryLabelKey: 'Requester',
    minWidth: AML_ADDRESS_REQUESTER_COLUMN_MIN_WIDTH,
    width: AML_ADDRESS_REQUESTER_COLUMN_MIN_WIDTH,
    headerKind: 'combo',
    displayOrder: 1,
  },
  {
    key: 'amlServiceProvider',
    labelKey: 'Entity',
    secondaryLabelKey: 'Label',
    headerKind: 'combo',
    minWidth: AML_ENTITY_TAGS_COLUMN_MIN_WIDTH,
    displayOrder: 2,
  },
  {
    key: 'amlQueryTime',
    labelKey: 'Query Time',
    minWidth: AML_QUERY_TIME_COLUMN_MIN_WIDTH,
    sortable: true,
    displayOrder: 3,
  },
  {
    key: 'amlRiskScore',
    labelKey: 'Risk Rating',
    secondaryLabelKey: 'Score',
    minWidth: AML_RISK_SCORE_COLUMN_MIN_WIDTH,
    width: AML_RISK_SCORE_COLUMN_MIN_WIDTH,
    headerKind: 'combo',
    align: 'end',
    comboAlignEnd: true,
    flexGrow: false,
    displayOrder: 4,
  },
];

/** AML 日志 · EgDataGrid：无详情/操作列，事件列吸收原操作列与表格余宽（paymentEngineRecordDataGrid.expandRiskControlLogsEventColumn）。 */
const LOGS_COLUMNS: PaymentEngineRecordPageConfig['columns'] = [
  {
    key: 'logEvent',
    labelKey: 'Event',
    minWidth: LOGS_EVENT_COLUMN_MIN_WIDTH,
    flexGrow: true,
    displayOrder: 1,
  },
  {
    key: 'createdAt',
    labelKey: 'Time UTC+08:00',
    minWidth: LOGS_TIME_COLUMN_MIN_WIDTH,
    width: LOGS_TIME_COLUMN_MIN_WIDTH,
    sortable: true,
    flexGrow: false,
    displayOrder: 2,
  },
];

const BLACKLIST_COLUMNS: PaymentEngineRecordPageConfig['columns'] = [
  {
    key: 'addressBookAddress',
    labelKey: 'Address',
    minWidth: ADDRESS_BOOK_ADDRESS_COLUMN_MIN_WIDTH,
    displayOrder: 1,
  },
  {
    key: 'addressBookActions',
    labelKey: 'Actions',
    minWidth: ADDRESS_BOOK_ACTIONS_COLUMN_MIN_WIDTH,
    align: 'end',
    displayOrder: 2,
  },
];

export const RISK_CONTROL_RECORD_PAGE_CONFIG: Record<
  RiskControlDataListMenuItem,
  PaymentEngineRecordPageConfig
> = {
  'Policy Settings': {
    showExport: false,
    toolbarPreset: 'filter-add',
    columns: POLICY_SETTINGS_COLUMNS,
  },
  Automation: {
    showExport: false,
    toolbarPreset: 'filter-add',
    columns: AUTOMATION_COLUMNS,
  },
  'Auto Rules': {
    showExport: false,
    toolbarPreset: 'filter-refresh-add',
    columns: AUTO_RULES_COLUMNS,
  },
  AML: {
    showExport: false,
    toolbarPreset: 'filter-refresh-add',
    columnHeight: DATA_LIST_COLUMN_HEIGHT_XL,
    columns: AML_COLUMNS,
  },
  Logs: {
    showExport: false,
    toolbarPreset: 'filter-refresh',
    columnHeight: DATA_LIST_COLUMN_HEIGHT_MD,
    columns: LOGS_COLUMNS,
  },
  Whitelist: {
    showExport: false,
    toolbarPreset: 'filter-add',
    columnHeight: DATA_LIST_COLUMN_HEIGHT_MD,
    columns: WHITELIST_COLUMNS,
  },
  Blacklist: {
    showExport: false,
    toolbarPreset: 'filter-add',
    columnHeight: DATA_LIST_COLUMN_HEIGHT_MD,
    columns: BLACKLIST_COLUMNS,
  },
};

export function resolveRiskControlRecordConfig(
  menuItem: string,
): PaymentEngineRecordPageConfig {
  const resolvedMenuItem = resolveRiskControlRecordMenuItem(menuItem);
  return (
    RISK_CONTROL_RECORD_PAGE_CONFIG[resolvedMenuItem]
    ?? RISK_CONTROL_RECORD_PAGE_CONFIG['Policy Settings']
  );
}
