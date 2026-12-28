import type { TagCustomStyle } from '@eds/desktop-components';
import type {
  PaymentEngineRecordRow,
  RiskControlAmlEntityTag,
  RiskControlAmlRiskTraceObject,
  RiskControlAmlRiskTraceSection,
} from '@/scenes/payment-engine/paymentEngineRecordConfigs';
import { formatGroupedDecimalAmount } from '@/utils/formatGroupedDisplay';
import { getAmountRowPreset } from '@/scenes/tasks/list-field/tasksListFieldAmountRowPresets';
import { resolveCurrencyRowPreset } from '@/scenes/tasks/list-field/tasksListFieldCurrencyRowData';
import {
  AML_CHAINALYSIS_EXPOSURE_TYPE_NO_TRANSACTION_RISK,
  AML_CHAINALYSIS_EXPOSURE_TYPE_PROVIDER_UNAVAILABLE,
} from './riskControlAmlChainalysisExposureTypes';
import { resolveDemoAmlEntityTags } from './riskControlAmlEntityTagMock';
import { resolveRiskControlDemoPolicyName } from './riskControlDemoPolicyNames';
import { maskDisplayEmail } from '@/utils/maskDisplayEmail';
import { resolveAmlQueryNetworkCryptoName } from './riskControlAmlQueryOptions';
import {
  AML_ELLIPTIC_RISK_SCORE_MAX,
  formatAmlProviderRiskRatingValue,
  shouldShowAmlEllipticRiskScoreDenominator,
} from './resolveAmlProviderRiskRatingDisplay';
import { resolveRiskControlAmlQueryTargetValue } from './resolveRiskControlAmlQueryTargetValue';
import { resolveAmlServiceProviderKind } from './resolveAmlServiceProviderKind';
import type {
  RiskControlAmlCategoryShare,
  RiskControlAmlControlMeasureKey,
  RiskControlAmlCounterpartyRow,
  RiskControlAmlExposureDirection,
  RiskControlAmlReviewLog,
} from './riskControlAmlRecordDetailTypes';
export type RiskControlAmlQueryRecordDetail = {
  riskScore: string;
  riskScoreMax: number;
  riskScoreNumerator: string;
  showProviderRiskRatingDenominator: boolean;
  riskLabelKey: string;
  riskCustomStyle: 'aml-danger' | 'aml-suspicious' | 'aml-safe' | 'aml-handled';
  /** Headline 分数颜色；人工审核后不随评级文案改变。 */
  riskScoreCustomStyle: 'aml-danger' | 'aml-suspicious' | 'aml-safe' | 'aml-handled';
  riskThreshold: number;
  serviceProvider: string;
  belongingEntity: string;
  entityTags: RiskControlAmlEntityTag[];
  waasProject: string;
  ruleName: string;
  ruleNumber: string;
  targetValue: string;
  senderAddress: string;
  collaborationNumber: string;
  transactionAmount: string;
  transactionSymbol: string;
  networkLabel: string;
  networkCryptoName: string;
  requesterName: string;
  requesterAvatarName: string;
  requesterEmailMasked: string;
  queryObjectKey: string;
  triggerModeKey: string;
  queryTime: string;
  isQueryFailed: boolean;
  isQueryException: boolean;
  isOutflowAutoQuery: boolean;
  riskSummaryText: string;
  riskClassificationText: string;
  controlMeasureKey: RiskControlAmlControlMeasureKey;
  sourceExposure: RiskControlAmlExposureDirection;
  destinationExposure: RiskControlAmlExposureDirection;
  /** Chainalysis · 风险构成单条 exposure 条形图（出款方向样式）。 */
  compositionExposure?: RiskControlAmlExposureDirection;
  sourceCategoryShares: RiskControlAmlCategoryShare[];
  destinationCategoryShares: RiskControlAmlCategoryShare[];
  counterpartyRows: RiskControlAmlCounterpartyRow[];
  sourceTrace: RiskControlAmlRiskTraceSection;
  destinationTrace: RiskControlAmlRiskTraceSection;
  reviewLog: RiskControlAmlReviewLog;
  exceptionHandlingResolved: boolean;
  /** 人工审核后 Headline 风险评级后缀。 */
  manualReviewCompleted: boolean;
};

const AML_DEFAULT_RISK_THRESHOLD = 2;

export {
  AML_CHAINALYSIS_EXPOSURE_TYPE_NO_TRANSACTION_RISK,
  AML_CHAINALYSIS_EXPOSURE_TYPE_PROVIDER_UNAVAILABLE,
} from './riskControlAmlChainalysisExposureTypes';
export { resolveDemoAmlEntityTags } from './riskControlAmlEntityTagMock';

const AML_TRACE_OBJECT_DETAIL = {
  riskScore: '7.5',
  riskRating: 'HIGH_RISK',
  amountUsd: '0.0815367049150474',
  contributionPercent: '40.768352457523754',
} as const;

/** Elliptic · 交易对手风险 Tab 内嵌表种子：收款 3 + 出款 2 = 5 条。 */
const AML_SOURCE_TRACE_OBJECTS: readonly Omit<RiskControlAmlRiskTraceObject, 'id'>[] = [
  { label: 'Unknown', ...AML_TRACE_OBJECT_DETAIL },
  {
    label: 'Addresses crawled by Scorechain OSINT Intelligence TKtx4wg',
    ...AML_TRACE_OBJECT_DETAIL,
  },
  { label: 'Sun.io', ...AML_TRACE_OBJECT_DETAIL },
];

const AML_DESTINATION_TRACE_OBJECTS: readonly Omit<RiskControlAmlRiskTraceObject, 'id'>[] = [
  { label: 'Mbcbit (suspected DPRK)', ...AML_TRACE_OBJECT_DETAIL },
  { label: 'Bikcex (suspected DPRK)', ...AML_TRACE_OBJECT_DETAIL },
];

/** Chainalysis · 交易对手风险 Tab 固定 2 条（敞口类型为 catalog key）。 */
const AML_CHAINALYSIS_COUNTERPARTY_SOURCE_TRACE: Omit<RiskControlAmlRiskTraceObject, 'id'> = {
  label: 'Unknown',
  entityType: AML_CHAINALYSIS_EXPOSURE_TYPE_NO_TRANSACTION_RISK,
  riskScore: '0',
  riskRating: 'NO_RISK',
  amountUsd: '0',
  contributionPercent: '0',
};

const AML_CHAINALYSIS_COUNTERPARTY_DESTINATION_TRACE: Omit<RiskControlAmlRiskTraceObject, 'id'> = {
  label: 'Service attribution unavailable',
  entityType: AML_CHAINALYSIS_EXPOSURE_TYPE_PROVIDER_UNAVAILABLE,
  riskScore: '0',
  riskRating: 'UNAVAILABLE',
  amountUsd: '0',
  contributionPercent: '0',
};

export function resolveRiskControlAmlQueryRowIndex(row: PaymentEngineRecordRow): number {
  const match = /^AML-(\d+)$/.exec(row.id.trim());
  if (!match) return 0;
  return Math.max(0, Number.parseInt(match[1] ?? '1', 10) - 1);
}

function buildTraceSection(
  direction: RiskControlAmlRiskTraceSection['direction'],
  score: string,
  objects: readonly Omit<RiskControlAmlRiskTraceObject, 'id'>[],
  rowIndex: number,
): RiskControlAmlRiskTraceSection {
  return {
    direction,
    score,
    objects: objects.map((entry, index) => ({
      id: `${direction}-${rowIndex}-${index}`,
      ...entry,
      entityType:
        entry.entityType?.trim()
        || (index % 2 === 0 ? 'Direct' : 'Indirect'),
    })),
  };
}

function resolveDemoBelongingEntity(rowIndex: number): string {
  if (rowIndex === 0) return 'HuiOne';
  const entities = ['Coinbase Pro.', 'Binance.com', 'Kraken Exchange', 'Gate.io'];
  return entities[rowIndex % entities.length] ?? entities[0]!;
}

function resolveDemoRuleName(rowIndex: number): string {
  return resolveRiskControlDemoPolicyName(rowIndex);
}

function resolveDemoWaasProject(rowIndex: number): string {
  const projects = ['Doris Stodio', 'Coinbase. Deposit_3', 'Gate. Withdraw', 'WaaS Project'];
  return projects[rowIndex % projects.length] ?? projects[0]!;
}

/** email-display-seed */
const DEMO_REQUESTER_EMAIL_SEEDS = [
  'testz@gmail.com',
  'alexn@udun.com',
  'casey@example.com',
  'morganb@company.io',
] as const;

export function resolveDemoRequesterEmailMasked(rowIndex: number): string {
  const raw = DEMO_REQUESTER_EMAIL_SEEDS[rowIndex % DEMO_REQUESTER_EMAIL_SEEDS.length]
    ?? DEMO_REQUESTER_EMAIL_SEEDS[0]!;
  return maskDisplayEmail(raw);
}

type AmlRiskCustomStyle = RiskControlAmlQueryRecordDetail['riskCustomStyle'];

function normalizeAmlRiskCustomStyle(style: string | undefined): AmlRiskCustomStyle {
  const key = style?.trim();
  if (
    key === 'aml-danger'
    || key === 'aml-suspicious'
    || key === 'aml-safe'
    || key === 'aml-handled'
  ) {
    return key;
  }
  return 'aml-safe';
}

function resolveAmlRiskScoreCustomStyle(
  row: PaymentEngineRecordRow,
  rawScore: string,
  isFailed: boolean,
): AmlRiskCustomStyle {
  if (isFailed) return 'aml-safe';

  const preserved = row.amlRiskScoreCustomStyle?.trim();
  if (preserved) return normalizeAmlRiskCustomStyle(preserved);

  if (row.amlManualReviewCompleted) {
    const numeric = Number.parseFloat(rawScore);
    if (Number.isFinite(numeric) && numeric >= AML_DEFAULT_RISK_THRESHOLD) {
      return 'aml-danger';
    }
  }

  return normalizeAmlRiskCustomStyle(row.amlRiskCustomStyle);
}

function resolveIsDanger(
  row: PaymentEngineRecordRow,
  riskScore: string,
  isFailed: boolean,
  isException: boolean,
): boolean {
  if (row.amlManualReviewCompleted) {
    return row.amlRiskCustomStyle === 'aml-danger' || row.amlRiskLabelKey === 'Danger';
  }
  if (isFailed || isException) return false;
  if (row.amlRiskCustomStyle === 'aml-danger' || row.amlRiskLabelKey === 'Danger') {
    return true;
  }
  if (
    row.amlRiskCustomStyle === 'aml-suspicious'
    || row.amlRiskCustomStyle === 'aml-safe'
    || row.amlRiskCustomStyle === 'aml-handled'
    || row.amlRiskLabelKey === 'Suspicious'
    || row.amlRiskLabelKey === 'Safe'
  ) {
    return false;
  }
  const numeric = Number.parseFloat(riskScore);
  if (!Number.isFinite(numeric)) return false;
  return numeric >= AML_DEFAULT_RISK_THRESHOLD;
}

function buildRiskSummaryText(
  isFailed: boolean,
  isException: boolean,
  queryObjectKey: string,
  sourceCategories: string,
  destinationCategories: string,
  sourcePercent: string,
  destinationPercent: string,
  translate: (key: string) => string,
): string {
  if (isFailed || isException) {
    return translate('AML query exception no result summary');
  }
  if (queryObjectKey === 'Transaction Hash') {
    const riskCategories = [sourceCategories, destinationCategories]
      .filter(Boolean)
      .join('、');
    const totalPercent = sourcePercent;
    const template = translate('AML query transaction risk summary sentence');
    return template
      .replace('{riskCategories}', riskCategories)
      .replace('{totalPercent}', totalPercent);
  }
  const template = translate('AML query risk summary sentence');
  return template
    .replace('{sourceCategories}', sourceCategories)
    .replace('{sourcePercent}', sourcePercent)
    .replace('{destinationPercent}', destinationPercent);
}

function buildRiskClassificationText(
  params: {
    serviceProvider: string;
    ruleName: string;
    threshold: number;
    riskLevelDisplay: string;
  },
  translate: (key: string) => string,
): string {
  const isChainalysis = resolveAmlServiceProviderKind(params.serviceProvider) === 'chainalysis';
  const template = translate(
    isChainalysis
      ? 'AML query risk classification sentence chainalysis'
      : 'AML query risk classification sentence',
  );
  return template
    .replace('{ruleName}', params.ruleName)
    .replace('{threshold}', String(params.threshold))
    .replace('{level}', params.riskLevelDisplay);
}

type DemoExposureSegmentDef = {
  idSuffix: string;
  labelKey: string;
  percent: number;
  customStyle: TagCustomStyle;
};

/** 首行 mock · 收款 8 段合计 76% / 出款 5 段合计 46%。 */
const ROW_ZERO_SOURCE_EXPOSURE_DEFS: readonly DemoExposureSegmentDef[] = [
  { idSuffix: 'sanctions', labelKey: 'Sanctions', percent: 15, customStyle: 'vermilion' },
  { idSuffix: 'mixer', labelKey: 'Mixer', percent: 12, customStyle: 'orange' },
  { idSuffix: 'exchange', labelKey: 'Exchange', percent: 10, customStyle: 'amber' },
  { idSuffix: 'gambling', labelKey: 'Gambling', percent: 8, customStyle: 'lime' },
  { idSuffix: 'darknet', labelKey: 'Darknet Market', percent: 14, customStyle: 'teal' },
  { idSuffix: 'scam', labelKey: 'Scam', percent: 7, customStyle: 'clear-sky' },
  { idSuffix: 'p2p', labelKey: 'P2P', percent: 6, customStyle: 'cobalt' },
  { idSuffix: 'blacklist', labelKey: 'Blacklist', percent: 4, customStyle: 'rose' },
];

const ROW_ZERO_DESTINATION_EXPOSURE_DEFS: readonly DemoExposureSegmentDef[] = [
  { idSuffix: 'mixer', labelKey: 'Mixer', percent: 11, customStyle: 'orange' },
  { idSuffix: 'exchange', labelKey: 'Exchange', percent: 10, customStyle: 'amber' },
  { idSuffix: 'gambling', labelKey: 'Gambling', percent: 9, customStyle: 'lime' },
  { idSuffix: 'sanctions', labelKey: 'Sanctions', percent: 9, customStyle: 'vermilion' },
  { idSuffix: 'darknet', labelKey: 'Darknet Market', percent: 7, customStyle: 'teal' },
];

function exposureDefsForDirection(
  direction: 'source' | 'destination',
): readonly DemoExposureSegmentDef[] {
  return direction === 'source'
    ? ROW_ZERO_SOURCE_EXPOSURE_DEFS
    : ROW_ZERO_DESTINATION_EXPOSURE_DEFS;
}

function buildExposureSegmentsFromDefs(
  direction: 'source' | 'destination',
  defs: readonly DemoExposureSegmentDef[],
  targetHighRiskPercent: number,
): RiskControlAmlExposureDirection['segments'] {
  const baselineTotal = sumSegmentPercents(defs);
  if (baselineTotal <= 0) return [];

  return defs.map((entry) => ({
    id: `${direction}-${entry.idSuffix}`,
    labelKey: entry.labelKey,
    percent: Number(((entry.percent / baselineTotal) * targetHighRiskPercent).toFixed(1)),
    customStyle: entry.customStyle,
  }));
}

function buildRowZeroExposureSegments(
  direction: 'source' | 'destination',
): RiskControlAmlExposureDirection['segments'] {
  return buildExposureSegmentsFromDefs(
    direction,
    exposureDefsForDirection(direction),
    sumSegmentPercents(exposureDefsForDirection(direction)),
  );
}

function buildRowZeroCategoryShares(
  direction: 'source' | 'destination',
): RiskControlAmlCategoryShare[] {
  const defs = direction === 'source'
    ? ROW_ZERO_SOURCE_EXPOSURE_DEFS
    : ROW_ZERO_DESTINATION_EXPOSURE_DEFS;
  return defs.map((entry) => ({
    id: `${direction}-${entry.idSuffix}-share`,
    labelKey: entry.labelKey,
    percent: entry.percent,
    customStyle: entry.customStyle,
  }));
}

function sumSegmentPercents(
  segments: readonly { percent: number }[],
): number {
  return segments.reduce((sum, entry) => sum + entry.percent, 0);
}

function mergeExposureDefsByLabelKey(
  ...defLists: readonly (readonly DemoExposureSegmentDef[])[]
): DemoExposureSegmentDef[] {
  const merged = new Map<string, DemoExposureSegmentDef>();
  for (const defs of defLists) {
    for (const entry of defs) {
      const existing = merged.get(entry.labelKey);
      if (existing) {
        existing.percent += entry.percent;
      } else {
        merged.set(entry.labelKey, { ...entry });
      }
    }
  }
  return [...merged.values()].sort((left, right) => right.percent - left.percent);
}

function buildChainalysisCompositionExposure(
  rowIndex: number,
  highRiskSource: number,
  highRiskDestination: number,
): RiskControlAmlExposureDirection {
  const mergedDefs = mergeExposureDefsByLabelKey(
    ROW_ZERO_SOURCE_EXPOSURE_DEFS,
    ROW_ZERO_DESTINATION_EXPOSURE_DEFS,
  );
  const baselineTotal = sumSegmentPercents(mergedDefs);
  const targetHighRisk = rowIndex === 0
    ? baselineTotal
    : highRiskSource + highRiskDestination;
  const segments = buildExposureSegmentsFromDefs('destination', mergedDefs, targetHighRisk);

  return {
    direction: 'destination',
    highRiskPercent: rowIndex === 0 ? sumSegmentPercents(segments) : targetHighRisk,
    segments,
  };
}

function buildDemoExposure(
  direction: 'source' | 'destination',
  rowIndex: number,
  highRiskPercent: number,
): RiskControlAmlExposureDirection {
  const defs = exposureDefsForDirection(direction);
  const segments = rowIndex === 0
    ? buildRowZeroExposureSegments(direction)
    : buildExposureSegmentsFromDefs(direction, defs, highRiskPercent);

  return {
    direction,
    highRiskPercent: rowIndex === 0 ? sumSegmentPercents(segments) : highRiskPercent,
    segments,
  };
}

function buildDemoCategoryShares(
  direction: 'source' | 'destination',
  rowIndex: number,
): RiskControlAmlCategoryShare[] {
  const defs = exposureDefsForDirection(direction);
  if (rowIndex === 0) {
    return buildRowZeroCategoryShares(direction);
  }
  const targetTotal = direction === 'source' ? 62.5 : 37.5;
  return buildExposureSegmentsFromDefs(direction, defs, targetTotal).map((entry) => ({
    id: `${entry.id}-share`,
    labelKey: entry.labelKey,
    percent: entry.percent,
    customStyle: entry.customStyle,
  }));
}

function buildDemoCounterpartyRows(rowIndex: number): RiskControlAmlCounterpartyRow[] {
  const baseAmount = rowIndex === 0 ? '128450.32' : '4021.18';
  return [
    {
      id: 'cp-source-1',
      direction: 'source',
      entity: rowIndex === 0 ? 'HuiOne Exchange' : 'Unknown Entity',
      exposureTypeKey: 'Direct',
      riskTagLabel: rowIndex === 0 ? 'Sanctions' : 'Mixer',
      riskTagCustomStyle: rowIndex === 0 ? 'vermilion' : 'orange',
      amountUsd: baseAmount,
      contributionPercent: rowIndex === 0 ? '100' : '62.5',
    },
    {
      id: 'cp-destination-1',
      direction: 'destination',
      entity: 'Nested Service',
      exposureTypeKey: 'Indirect',
      riskTagLabel: 'Gambling',
      riskTagCustomStyle: 'amber',
      amountUsd: '890.04',
      contributionPercent: '22.1',
    },
  ];
}

function buildDemoReviewLog(
  rowIndex: number,
  isFailed: boolean,
  isException: boolean,
  riskLabelKey: string,
  queryTimeDisplay: string,
): RiskControlAmlReviewLog {
  const reviewerNames = ['Mia Zhang', 'Alex Chen', 'Jordan Lee'] as const;
  const reviewerEmails = [
    maskDisplayEmail('mia.zhang@udun.com'),
    maskDisplayEmail('alex.chen@udun.com'),
    maskDisplayEmail('jordan.lee@gmail.com'),
  ] as const;
  const reviewerIndex = rowIndex % reviewerNames.length;
  const reviewerName = reviewerNames[reviewerIndex] ?? reviewerNames[0]!;
  const reviewerEmailMasked = reviewerEmails[reviewerIndex] ?? reviewerEmails[0]!;
  const reviewedAt = resolveDemoReviewedAt(rowIndex, queryTimeDisplay);

  let riskLevelAfterKey = 'Safe';
  if (isFailed || riskLabelKey === 'NA') {
    riskLevelAfterKey = 'NA';
  } else if (riskLabelKey === 'AML Exception' || isException) {
    riskLevelAfterKey = 'Danger';
  } else if (riskLabelKey === 'Danger') {
    riskLevelAfterKey = 'Danger';
  } else if (riskLabelKey === 'Suspicious') {
    riskLevelAfterKey = 'Suspicious';
  }

  let riskLevelBeforeKey = 'Safe';
  if (riskLevelAfterKey === 'NA') {
    riskLevelBeforeKey = 'Suspicious';
  } else if (riskLevelAfterKey === 'Danger') {
    riskLevelBeforeKey = 'Suspicious';
  } else if (riskLevelAfterKey === 'Suspicious') {
    riskLevelBeforeKey = 'Safe';
  }

  const remark = isFailed
    ? '查询未返回有效风险评分，已记录复核结论并通知发起人重新发起查询。'
    : isException
      ? '第三方筛查超时，已依据历史敞口与人工规则上调风险等级。'
      : '已核对链上归因与敞口占比，确认维持当前风险等级及处置建议。';

  return {
    riskLevelBeforeKey,
    riskLevelAfterKey,
    reviewerName,
    reviewerAvatarName: reviewerName,
    reviewerEmailMasked,
    reviewedAt,
    remark,
  };
}

function resolveDemoReviewedAt(rowIndex: number, queryTimeDisplay: string): string {
  const trimmed = queryTimeDisplay.trim();
  const match = /^(\d{4}-\d{2}-\d{2})\s+(\d{2}):(\d{2})/.exec(trimmed);
  if (match) {
    const [, datePart, hourPart, minutePart] = match;
    const hour = Number.parseInt(hourPart ?? '0', 10);
    const minute = Number.parseInt(minutePart ?? '0', 10);
    const reviewMinute = (minute + 18 + rowIndex) % 60;
    const reviewHour = hour + Math.floor((minute + 18 + rowIndex) / 60);
    return `${datePart} ${String(reviewHour).padStart(2, '0')}:${String(reviewMinute).padStart(2, '0')}:30`;
  }
  return `2024-08-${String(12 + (rowIndex % 10)).padStart(2, '0')} 16:45:30`;
}

function resolveControlMeasureKey(
  row: PaymentEngineRecordRow,
  isDanger: boolean,
): RiskControlAmlControlMeasureKey {
  if (!isDanger) return 'none';
  if (row.amlOutflowAutoQuery && rowIndexIsEven(row)) return 'rejected';
  return 'alerted';
}

function rowIndexIsEven(row: PaymentEngineRecordRow): boolean {
  return resolveRiskControlAmlQueryRowIndex(row) % 2 === 0;
}

export function resolveRiskControlAmlQueryRecordDetail(
  row: PaymentEngineRecordRow,
  translate: (key: string) => string = (key) => key,
): RiskControlAmlQueryRecordDetail {
  const rowIndex = resolveRiskControlAmlQueryRowIndex(row);
  const preset = resolveCurrencyRowPreset(rowIndex);
  const amountPreset = getAmountRowPreset(rowIndex);
  const currencySymbol =
    row.amlCurrencySymbol?.trim() || row.orderSymbol?.trim() || preset.symbol || 'USDT';
  const currencyNetworkLabel =
    row.amlCurrencyNetworkLabel?.trim()
    || row.amlNetworkLabel?.trim()
    || (preset.showNetwork ? preset.networkLabel?.trim() : '')
    || 'Bitcoin';
  const isFailed = Boolean(row.amlQueryFailed);
  const isException = Boolean(row.amlQueryException);
  const exceptionHandlingResolved = Boolean(row.amlExceptionHandlingResolved);
  const isUnresolvedException = isException && !exceptionHandlingResolved;
  const rawScore = isFailed
    ? 'NA'
    : (row.amlRiskScore?.trim() || '6.8');
  const manualReviewCompleted = Boolean(row.amlManualReviewCompleted);
  const riskScoreCustomStyle = resolveAmlRiskScoreCustomStyle(row, rawScore, isFailed);
  const isDanger = resolveIsDanger(row, rawScore, isFailed, isUnresolvedException);
  const serviceProvider = row.amlServiceProvider?.trim() || 'Elliptic';
  const isChainalysisProvider = resolveAmlServiceProviderKind(serviceProvider) === 'chainalysis';
  const riskLabelKey = isFailed
    ? 'NA'
    : isUnresolvedException
      ? 'AML Exception'
      : manualReviewCompleted && row.amlRiskLabelKey
        ? row.amlRiskLabelKey
        : isDanger
          ? 'Danger'
          : (row.amlRiskLabelKey ?? 'Safe');
  const riskScoreNumerator = formatAmlProviderRiskRatingValue({
    serviceProvider,
    rawScore,
    riskLabelKey,
    isQueryFailed: isFailed,
    translate,
  });
  const showProviderRiskRatingDenominator =
    shouldShowAmlEllipticRiskScoreDenominator(serviceProvider);
  const targetValue = resolveRiskControlAmlQueryTargetValue(row);
  const requesterName = row.amlRequesterName?.trim() || row.id;
  const ruleName = row.amlTriggeredRuleName?.trim() || resolveDemoRuleName(rowIndex);
  const rowZeroSourceTotal = sumSegmentPercents(ROW_ZERO_SOURCE_EXPOSURE_DEFS);
  const rowZeroDestinationTotal = sumSegmentPercents(ROW_ZERO_DESTINATION_EXPOSURE_DEFS);
  const sourceCategories = rowIndex === 0
    ? ROW_ZERO_SOURCE_EXPOSURE_DEFS.map((entry) => translate(entry.labelKey)).join('、')
    : `${translate('Mixer')}、${translate('Gambling')}`;
  const destinationCategories = rowIndex === 0
    ? ROW_ZERO_DESTINATION_EXPOSURE_DEFS.map((entry) => translate(entry.labelKey)).join('、')
    : translate('Gambling');
  const sourcePercent = rowIndex === 0 ? `${rowZeroSourceTotal}%` : '62.5%';
  const destinationPercent = rowIndex === 0 ? `${rowZeroDestinationTotal}%` : '37.5%';
  const highRiskSource = rowIndex === 0 ? rowZeroSourceTotal : 62.5;
  const highRiskDestination = rowIndex === 0 ? rowZeroDestinationTotal : 37.5;

  return {
    riskScore: rawScore,
    riskScoreMax: AML_ELLIPTIC_RISK_SCORE_MAX,
    riskScoreNumerator,
    showProviderRiskRatingDenominator,
    riskLabelKey,
    riskCustomStyle: isFailed
      ? 'aml-safe'
      : isUnresolvedException
        ? 'aml-suspicious'
        : manualReviewCompleted && row.amlRiskCustomStyle
          ? row.amlRiskCustomStyle
          : isDanger
            ? 'aml-danger'
            : (row.amlRiskCustomStyle ?? 'aml-safe'),
    riskScoreCustomStyle,
    riskThreshold: AML_DEFAULT_RISK_THRESHOLD,
    serviceProvider,
    belongingEntity: isFailed || isException
      ? '--'
      : (row.amlBelongingEntity?.trim()
        || (isChainalysisProvider ? '--' : resolveDemoBelongingEntity(rowIndex))),
    entityTags: isFailed || isException
      ? []
      : (row.amlEntityTags?.length
        ? [...row.amlEntityTags]
        : (isChainalysisProvider ? [] : resolveDemoAmlEntityTags(rowIndex))),
    waasProject: row.amlWaasProject?.trim() || resolveDemoWaasProject(rowIndex),
    ruleName,
    ruleNumber: row.amlTriggeredRuleNumber?.trim() || `AML143768224306790${rowIndex}`,
    targetValue,
    senderAddress: row.amlSenderAddress?.trim()
      || '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb',
    collaborationNumber: row.amlCollaborationNumber?.trim()
      || `COL-${String(rowIndex + 1).padStart(8, '0')}`,
    transactionAmount: amountPreset
      ? formatGroupedDecimalAmount(amountPreset.cryptoValue).replace(/,/g, '')
      : (row.orderAmount?.trim() || '0'),
    transactionSymbol: currencySymbol,
    networkLabel: currencyNetworkLabel,
    networkCryptoName: resolveAmlQueryNetworkCryptoName(currencyNetworkLabel),
    requesterName,
    requesterAvatarName: row.amlRequesterAvatarName?.trim() || requesterName,
    requesterEmailMasked:
      row.amlRequesterEmailMasked?.trim()
      || (row.amlTriggerModeKey?.trim() === 'Automatic'
        ? ''
        : resolveDemoRequesterEmailMasked(rowIndex)),
    queryObjectKey: row.amlQueryObjectKey ?? (rowIndex % 2 === 0 ? 'Transaction Hash' : 'Address'),
    triggerModeKey: row.amlTriggerModeKey ?? 'Manual',
    queryTime: row.amlQueryTimeDisplay?.trim() || row.createdAt,
    isQueryFailed: isFailed,
    isQueryException: isException,
    isOutflowAutoQuery: Boolean(row.amlOutflowAutoQuery),
    riskSummaryText: isChainalysisProvider
      ? ''
      : buildRiskSummaryText(
        isFailed,
        isException,
        row.amlQueryObjectKey ?? (rowIndex % 2 === 0 ? 'Transaction Hash' : 'Address'),
        sourceCategories,
        destinationCategories,
        sourcePercent,
        destinationPercent,
        translate,
      ),
    riskClassificationText: buildRiskClassificationText(
      {
        serviceProvider,
        ruleName,
        threshold: AML_DEFAULT_RISK_THRESHOLD,
        riskLevelDisplay: riskScoreNumerator,
      },
      translate,
    ),
    controlMeasureKey: resolveControlMeasureKey(row, isDanger),
    sourceExposure: buildDemoExposure('source', rowIndex, highRiskSource),
    destinationExposure: buildDemoExposure('destination', rowIndex, highRiskDestination),
    compositionExposure: isChainalysisProvider
      ? buildChainalysisCompositionExposure(rowIndex, highRiskSource, highRiskDestination)
      : undefined,
    sourceCategoryShares: buildDemoCategoryShares('source', rowIndex),
    destinationCategoryShares: buildDemoCategoryShares('destination', rowIndex),
    counterpartyRows: isFailed || isException ? [] : buildDemoCounterpartyRows(rowIndex),
    sourceTrace: isChainalysisProvider
      ? buildTraceSection(
        'source',
        rawScore,
        [AML_CHAINALYSIS_COUNTERPARTY_SOURCE_TRACE],
        rowIndex,
      )
      : buildTraceSection('source', rawScore, AML_SOURCE_TRACE_OBJECTS, rowIndex),
    destinationTrace: isChainalysisProvider
      ? buildTraceSection(
        'destination',
        rawScore,
        [AML_CHAINALYSIS_COUNTERPARTY_DESTINATION_TRACE],
        rowIndex,
      )
      : buildTraceSection(
        'destination',
        rawScore,
        AML_DESTINATION_TRACE_OBJECTS,
        rowIndex,
      ),
    exceptionHandlingResolved,
    manualReviewCompleted,
    reviewLog: buildDemoReviewLog(
      rowIndex,
      isFailed,
      isException,
      isFailed
        ? 'NA'
        : isUnresolvedException
          ? 'AML Exception'
          : isDanger
            ? 'Danger'
            : (row.amlRiskLabelKey ?? 'Safe'),
      row.amlQueryTimeDisplay?.trim() || row.createdAt,
    ),
  };
}

export function resolveDefaultAmlEntityTags(): RiskControlAmlEntityTag[] {
  return resolveDemoAmlEntityTags(0);
}
