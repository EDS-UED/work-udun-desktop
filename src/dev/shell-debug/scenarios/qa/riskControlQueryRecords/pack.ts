import { replaceShellDebugScenariosForPage, type ShellDebugScenario } from '../../../registry';
import { RISK_CONTROL_QUERY_RECORDS_PAGE_KEY } from '../pageKeys';
import {
  applyAmlDesignatedHandlerExceptionDetailQa,
  applyAmlExceptionHandlingResolvedPreviewQa,
  applyAmlManualReviewDangerHeadlineQa,
  applyAmlManualQueryOutcomeMockQa,
  applyAmlManualQueryProgressPreviewQa,
  applyAmlManualQueryQueryFailedPreviewQa,
  applyAmlManualQueryStillInProgressPreviewQa,
  applyAmlManualQuerySubmitConfirmNoFreeQuotaQa,
  applyAmlManualQuerySubmitConfirmWithFreeQuotaQa,
  applyAmlQueryRecordDetailQa,
  applyAmlChainalysisCounterpartyRiskTraceTabQa,
  AML_QUERY_FAILED_ROW_INDEX,
  AML_SUSPICIOUS_ROW_INDEX,
} from './actions';

const AML_MANUAL_QUERY_PROGRESS_QA_DESC =
  '创建页 + 查询中 EgDialog（样例地址 · Arbitrum）。';
const AML_MANUAL_QUERY_FAILED_QA_DESC =
  '创建页 + 查询失败 EgDialog（样例地址 · Arbitrum）。';
const AML_MANUAL_QUERY_STILL_IN_PROGRESS_QA_DESC =
  '创建页 + 仍在进行 EgDialog（样例地址 · Arbitrum）。';
const AML_MANUAL_QUERY_DIRECT_FEEDBACK_QA_DESC =
  '创建页预填样例地址 · Arbitrum，自动展开温馨提示 Popover（免跑表单项手填）。';
const AML_MANUAL_QUERY_RESULT_QA_DESC =
  '查询记录列表上直接打开结果 EgDialog（样例地址 · Arbitrum · 跳过创建页与查询中）。';
const AML_MANUAL_QUERY_EXCEPTION_QA_DESC =
  '查询记录列表上直接打开异常 EgDialog（跳过创建页与查询中）。';

export const RISK_CONTROL_QUERY_RECORDS_QA_SCENARIOS: ShellDebugScenario[] = [
  // —— Elliptic ——
  {
    id: 'risk-control-aml-designated-handler-exception',
    pageKey: RISK_CONTROL_QUERY_RECORDS_PAGE_KEY,
    label: 'Elliptic · 重新查询（放行/驳回后变更状态）',
    description: 'AML-00003 · 异常处置与列表联动。',
    apply: applyAmlDesignatedHandlerExceptionDetailQa,
  },
  {
    id: 'risk-control-aml-exception-handling-resolved-pass',
    pageKey: RISK_CONTROL_QUERY_RECORDS_PAGE_KEY,
    label: 'Elliptic · 异常已处置（放行）',
    description: 'AML-00003 已放行 · 列表已处理。',
    apply: () => applyAmlExceptionHandlingResolvedPreviewQa('pass'),
  },
  {
    id: 'risk-control-aml-exception-handling-resolved-retry',
    pageKey: RISK_CONTROL_QUERY_RECORDS_PAGE_KEY,
    label: 'Elliptic · 异常已处置（重新查询）',
    description: 'AML-00003 已重新查询 · 危险分。',
    apply: () => applyAmlExceptionHandlingResolvedPreviewQa('retry'),
  },
  {
    id: 'risk-control-aml-exception-handling-resolved-reject',
    pageKey: RISK_CONTROL_QUERY_RECORDS_PAGE_KEY,
    label: 'Elliptic · 异常已处置（驳回）',
    description: 'AML-00003 已驳回 · 按钮禁用。',
    apply: () => applyAmlExceptionHandlingResolvedPreviewQa('reject'),
  },
  {
    id: 'risk-control-aml-manual-review-headline',
    pageKey: RISK_CONTROL_QUERY_RECORDS_PAGE_KEY,
    label: 'Elliptic（人工审核后 Headline）',
    description: 'AML-00001 · 人工审核 Headline。',
    apply: () => {
      void applyAmlManualReviewDangerHeadlineQa();
    },
  },
  // —— Chainalysis ——
  {
    id: 'risk-control-aml-suspicious-detail',
    pageKey: RISK_CONTROL_QUERY_RECORDS_PAGE_KEY,
    label: 'Chainalysis（图表差异）',
    description: 'AML-00002 · 可疑评级 3.6 分。',
    apply: () => applyAmlQueryRecordDetailQa(AML_SUSPICIOUS_ROW_INDEX, 0),
  },
  {
    id: 'risk-control-aml-query-failed-detail',
    pageKey: RISK_CONTROL_QUERY_RECORDS_PAGE_KEY,
    label: 'Chainalysis（查询失败详情）',
    description: 'AML-00004 · 查询失败空态。',
    apply: () => applyAmlQueryRecordDetailQa(AML_QUERY_FAILED_ROW_INDEX, 0),
  },
  {
    id: 'risk-control-aml-chainalysis-counterparty-no-transaction-risk',
    pageKey: RISK_CONTROL_QUERY_RECORDS_PAGE_KEY,
    label: 'Chainalysis（交易无风险）',
    description: 'AML-00002 · Chainalysis · 无 EgDataList，仅该交易无风险说明。',
    apply: () => {
      void applyAmlChainalysisCounterpartyRiskTraceTabQa('no-transaction-risk');
    },
  },
  {
    id: 'risk-control-aml-chainalysis-counterparty-provider-unavailable',
    pageKey: RISK_CONTROL_QUERY_RECORDS_PAGE_KEY,
    label: 'Chainalysis（不提供信息）',
    description: 'AML-00002 · Chainalysis · 无 EgDataList，仅所选服务商不提供此信息。',
    apply: () => {
      void applyAmlChainalysisCounterpartyRiskTraceTabQa('provider-unavailable');
    },
  },
  // —— 手动查询（反馈 → 结果 → 异常）——
  {
    id: 'risk-control-aml-manual-query-progress',
    pageKey: RISK_CONTROL_QUERY_RECORDS_PAGE_KEY,
    label: '查询反馈（查询中）',
    description: AML_MANUAL_QUERY_PROGRESS_QA_DESC,
    apply: () => {
      void applyAmlManualQueryProgressPreviewQa();
    },
  },
  {
    id: 'risk-control-aml-manual-query-still-in-progress',
    pageKey: RISK_CONTROL_QUERY_RECORDS_PAGE_KEY,
    label: '查询反馈（仍在进行）',
    description: AML_MANUAL_QUERY_STILL_IN_PROGRESS_QA_DESC,
    apply: () => {
      void applyAmlManualQueryStillInProgressPreviewQa();
    },
  },
  {
    id: 'risk-control-aml-manual-query-submit-confirm-free',
    pageKey: RISK_CONTROL_QUERY_RECORDS_PAGE_KEY,
    label: '查询反馈（有免费次数）',
    description: AML_MANUAL_QUERY_DIRECT_FEEDBACK_QA_DESC,
    apply: applyAmlManualQuerySubmitConfirmWithFreeQuotaQa,
  },
  {
    id: 'risk-control-aml-manual-query-submit-confirm-paid',
    pageKey: RISK_CONTROL_QUERY_RECORDS_PAGE_KEY,
    label: '查询反馈（无免费次数）',
    description: AML_MANUAL_QUERY_DIRECT_FEEDBACK_QA_DESC,
    apply: applyAmlManualQuerySubmitConfirmNoFreeQuotaQa,
  },
  {
    id: 'risk-control-aml-manual-query-result-safe',
    pageKey: RISK_CONTROL_QUERY_RECORDS_PAGE_KEY,
    label: '查询结果（安全）',
    description: AML_MANUAL_QUERY_RESULT_QA_DESC,
    apply: () => {
      void applyAmlManualQueryOutcomeMockQa({ kind: 'result', tier: 'safe' });
    },
  },
  {
    id: 'risk-control-aml-manual-query-result-suspicious',
    pageKey: RISK_CONTROL_QUERY_RECORDS_PAGE_KEY,
    label: '查询结果（可疑）',
    description: AML_MANUAL_QUERY_RESULT_QA_DESC,
    apply: () => {
      void applyAmlManualQueryOutcomeMockQa({ kind: 'result', tier: 'suspicious' });
    },
  },
  {
    id: 'risk-control-aml-manual-query-result-dangerous',
    pageKey: RISK_CONTROL_QUERY_RECORDS_PAGE_KEY,
    label: '查询结果（危险）',
    description: AML_MANUAL_QUERY_RESULT_QA_DESC,
    apply: () => {
      void applyAmlManualQueryOutcomeMockQa({ kind: 'result', tier: 'dangerous' });
    },
  },
  {
    id: 'risk-control-aml-manual-query-result-failed',
    pageKey: RISK_CONTROL_QUERY_RECORDS_PAGE_KEY,
    label: '查询结果（失败）',
    description: AML_MANUAL_QUERY_FAILED_QA_DESC,
    apply: () => {
      void applyAmlManualQueryQueryFailedPreviewQa();
    },
  },
  {
    id: 'risk-control-aml-manual-query-outcome-timeout',
    pageKey: RISK_CONTROL_QUERY_RECORDS_PAGE_KEY,
    label: '查询异常（查询超时）',
    description: AML_MANUAL_QUERY_EXCEPTION_QA_DESC,
    apply: () => {
      void applyAmlManualQueryOutcomeMockQa({ kind: 'timeout' });
    },
  },
  {
    id: 'risk-control-aml-manual-query-outcome-subscription',
    pageKey: RISK_CONTROL_QUERY_RECORDS_PAGE_KEY,
    label: '查询异常（未订阅）',
    description: AML_MANUAL_QUERY_EXCEPTION_QA_DESC,
    apply: () => {
      void applyAmlManualQueryOutcomeMockQa({ kind: 'subscription-required' });
    },
  },
  {
    id: 'risk-control-aml-manual-query-outcome-expired',
    pageKey: RISK_CONTROL_QUERY_RECORDS_PAGE_KEY,
    label: '查询异常（订阅到期）',
    description: AML_MANUAL_QUERY_EXCEPTION_QA_DESC,
    apply: () => {
      void applyAmlManualQueryOutcomeMockQa({ kind: 'subscription-expired' });
    },
  },
  {
    id: 'risk-control-aml-manual-query-outcome-balance',
    pageKey: RISK_CONTROL_QUERY_RECORDS_PAGE_KEY,
    label: '查询异常（余额不足）',
    description: AML_MANUAL_QUERY_EXCEPTION_QA_DESC,
    apply: () => {
      void applyAmlManualQueryOutcomeMockQa({ kind: 'insufficient-balance' });
    },
  },
];

export function registerRiskControlQueryRecordsQaPack() {
  replaceShellDebugScenariosForPage(
    RISK_CONTROL_QUERY_RECORDS_PAGE_KEY,
    RISK_CONTROL_QUERY_RECORDS_QA_SCENARIOS,
  );
}