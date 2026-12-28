import { ref } from 'vue';
import { closeAllAnchoredTooltips } from '@eds/desktop-components';
import type { AmlQueryTypeId } from '@/scenes/risk-control/riskControlAmlQueryOptions';
import type { AmlQueryDirectionId } from '@/scenes/risk-control/riskControlAmlQueryOptions';
import { publishAmlManualQueryResult } from './riskControlAmlManualQueryPublishedStore';
import {
  AML_MANUAL_QUERY_DEFAULT_OUTCOME,
  type AmlManualQueryOutcome,
  type AmlManualQueryResultTier,
} from './riskControlAmlManualQueryOutcome';

export type AmlManualQuerySubmitPayload = {
  queryTarget: string;
  queryType: AmlQueryTypeId;
  network: string;
  serviceProvider: string;
  directionId?: AmlQueryDirectionId | '';
};

const MOCK_TRADE_PASSWORD = '111111';
export const AML_MANUAL_QUERY_PROGRESS_MS = 5000;
export const AML_MANUAL_QUERY_RESULT_WAIT_MS = 30_000;

export function useRiskControlAmlManualQueryFlow() {
  const formOpen = ref(false);
  const verifyOpen = ref(false);
  const queryProgressOpen = ref(false);
  let queryProgressTimer: ReturnType<typeof setTimeout> | null = null;
  let queryResultWaitTimer: ReturnType<typeof setTimeout> | null = null;
  let querySessionActive = false;
  let pendingOutcomeAfterProgress = false;
  const pendingQueryTarget = ref('');
  const pendingQueryType = ref<AmlQueryTypeId>('address');
  const pendingQueryNetwork = ref('');
  const pendingServiceProvider = ref('Elliptic');
  const pendingDirectionId = ref<AmlQueryDirectionId | ''>('');
  let persistManualQueryResultOnOutcome = false;
  const outcomeMock = ref<AmlManualQueryOutcome>(AML_MANUAL_QUERY_DEFAULT_OUTCOME);
  const resultDialogOpen = ref(false);
  const resultTier = ref<AmlManualQueryResultTier>('safe');
  const resultQueryTarget = ref('');
  const resultQueryType = ref<AmlQueryTypeId>('address');
  const resultQueryNetwork = ref('');
  const exceptionDialogOpen = ref(false);
  const exceptionOutcome = ref<
    Exclude<AmlManualQueryOutcome, { kind: 'result' } | { kind: 'query-failed' }>
  >({
    kind: 'timeout',
  });
  const stillInProgressDialogOpen = ref(false);
  const queryFailedDialogOpen = ref(false);
  const submitConfirmPreviewPulse = ref(0);

  function pulseSubmitConfirmPreview() {
    submitConfirmPreviewPulse.value += 1;
  }

  function clearQueryProgressTimer() {
    if (queryProgressTimer) {
      clearTimeout(queryProgressTimer);
      queryProgressTimer = null;
    }
  }

  function clearQueryResultWaitTimer() {
    if (queryResultWaitTimer) {
      clearTimeout(queryResultWaitTimer);
      queryResultWaitTimer = null;
    }
  }

  function finishQuerySession() {
    querySessionActive = false;
    clearQueryProgressTimer();
    clearQueryResultWaitTimer();
  }

  function dismissOverlayPopups() {
    verifyOpen.value = false;
    queryProgressOpen.value = false;
    finishQuerySession();
    pendingOutcomeAfterProgress = false;
    resultDialogOpen.value = false;
    exceptionDialogOpen.value = false;
    stillInProgressDialogOpen.value = false;
    queryFailedDialogOpen.value = false;
  }

  function openForm() {
    closeAllAnchoredTooltips();
    formOpen.value = true;
  }

  function closeForm() {
    dismissOverlayPopups();
    formOpen.value = false;
    outcomeMock.value = AML_MANUAL_QUERY_DEFAULT_OUTCOME;
    pendingQueryTarget.value = '';
    pendingQueryType.value = 'address';
    pendingQueryNetwork.value = '';
    pendingServiceProvider.value = 'Elliptic';
    pendingDirectionId.value = '';
    persistManualQueryResultOnOutcome = false;
  }

  function onConfigFormPageSettled() {
    pendingQueryTarget.value = '';
    pendingQueryType.value = 'address';
    pendingQueryNetwork.value = '';
  }

  function setOutcomeMock(outcome: AmlManualQueryOutcome) {
    outcomeMock.value = outcome;
  }

  function requestSubmit(payload: AmlManualQuerySubmitPayload) {
    closeAllAnchoredTooltips();
    pendingQueryTarget.value = payload.queryTarget.trim();
    pendingQueryType.value = payload.queryType;
    pendingQueryNetwork.value = payload.network.trim();
    pendingServiceProvider.value = payload.serviceProvider.trim() || 'Elliptic';
    pendingDirectionId.value = payload.directionId ?? '';
    persistManualQueryResultOnOutcome = true;
    verifyOpen.value = true;
  }

  function submitTradePassword(code: string): boolean {
    return code.trim() === MOCK_TRADE_PASSWORD;
  }

  function onQueryResultWaitTimeout() {
    queryResultWaitTimer = null;
    if (!querySessionActive) return;
    if (
      resultDialogOpen.value ||
      exceptionDialogOpen.value ||
      stillInProgressDialogOpen.value ||
      queryFailedDialogOpen.value
    ) {
      return;
    }
    pendingOutcomeAfterProgress = false;
    queryProgressOpen.value = false;
    clearQueryProgressTimer();
    stillInProgressDialogOpen.value = true;
  }

  function startQueryResultWaitWatchdog() {
    clearQueryResultWaitTimer();
    querySessionActive = true;
    queryResultWaitTimer = setTimeout(
      onQueryResultWaitTimeout,
      AML_MANUAL_QUERY_RESULT_WAIT_MS,
    );
  }

  function beginQueryProgressThenOutcome() {
    pendingOutcomeAfterProgress = true;
    queryProgressOpen.value = true;
    startQueryResultWaitWatchdog();
    clearQueryProgressTimer();
    queryProgressTimer = setTimeout(() => {
      queryProgressTimer = null;
      queryProgressOpen.value = false;
    }, AML_MANUAL_QUERY_PROGRESS_MS);
  }

  function tryDeliverPostProgressOutcome() {
    if (!querySessionActive) return;
    if (outcomeMock.value.kind === 'awaiting-background') {
      return;
    }
    finishQuerySession();
    openPostVerifyOutcome();
  }

  /** 查询进度结束且将展示结果：先 Pop 回查询记录列表，再开结果 EgDialog（叠在列表上）。 */
  function exitManualQueryCreatePageForResult() {
    formOpen.value = false;
  }

  function openPostVerifyOutcome() {
    const target = pendingQueryTarget.value;
    const outcome = outcomeMock.value;

    if (outcome.kind === 'awaiting-background') {
      return;
    }

    if (outcome.kind === 'query-failed') {
      queryFailedDialogOpen.value = true;
      return;
    }

    if (outcome.kind === 'result') {
      resultTier.value = outcome.tier;
      resultQueryTarget.value = target;
      resultQueryType.value = pendingQueryType.value;
      resultQueryNetwork.value = pendingQueryNetwork.value;
      if (persistManualQueryResultOnOutcome) {
        publishAmlManualQueryResult({
          queryTarget: target,
          queryType: pendingQueryType.value,
          network: pendingQueryNetwork.value,
          serviceProvider: pendingServiceProvider.value,
          directionId: pendingDirectionId.value,
          tier: outcome.tier,
        });
        persistManualQueryResultOnOutcome = false;
      }
      exitManualQueryCreatePageForResult();
      resultDialogOpen.value = true;
      return;
    }

    exceptionOutcome.value = outcome;
    exceptionDialogOpen.value = true;
  }

  function onVerifyClosed(accepted: boolean) {
    verifyOpen.value = false;
    if (!accepted) return;
    beginQueryProgressThenOutcome();
  }

  function onQueryProgressClosed() {
    if (!pendingOutcomeAfterProgress) return;
    pendingOutcomeAfterProgress = false;
    tryDeliverPostProgressOutcome();
  }

  function onStillInProgressDialogClosed() {
    stillInProgressDialogOpen.value = false;
    finishQuerySession();
    formOpen.value = false;
    pendingQueryTarget.value = '';
    pendingQueryType.value = 'address';
    pendingQueryNetwork.value = '';
    outcomeMock.value = AML_MANUAL_QUERY_DEFAULT_OUTCOME;
  }

  function onStillInProgressConfirm() {
    stillInProgressDialogOpen.value = false;
  }

  function onQueryFailedDialogClosed() {
    queryFailedDialogOpen.value = false;
  }

  function onQueryFailedConfirm() {
    queryFailedDialogOpen.value = false;
  }

  function onResultDialogClosed() {
    resultDialogOpen.value = false;
    pendingQueryTarget.value = '';
    outcomeMock.value = AML_MANUAL_QUERY_DEFAULT_OUTCOME;
    persistManualQueryResultOnOutcome = false;
  }

  function onExceptionDialogClosed() {
    exceptionDialogOpen.value = false;
    pendingQueryTarget.value = '';
  }

  function onExceptionConfirm() {
    exceptionDialogOpen.value = false;
    pendingQueryTarget.value = '';
  }

  /** Shell Debug QA：直接预览「查询仍在进行中」EgDialog。 */
  function applyShellDebugStillInProgressPreview(payload: AmlManualQuerySubmitPayload) {
    closeAllAnchoredTooltips();
    pendingQueryTarget.value = payload.queryTarget.trim();
    pendingQueryType.value = payload.queryType;
    pendingQueryNetwork.value = payload.network.trim();
    dismissOverlayPopups();
    pendingOutcomeAfterProgress = false;
    querySessionActive = false;
    formOpen.value = true;
    stillInProgressDialogOpen.value = true;
  }

  /** Shell Debug QA：创建页 + 查询失败 EgDialog（提交后会话仍停在创建页）。 */
  function applyShellDebugQueryFailedPreview(payload: AmlManualQuerySubmitPayload) {
    closeAllAnchoredTooltips();
    setOutcomeMock({ kind: 'query-failed' });
    pendingQueryTarget.value = payload.queryTarget.trim();
    pendingQueryType.value = payload.queryType;
    pendingQueryNetwork.value = payload.network.trim();
    dismissOverlayPopups();
    pendingOutcomeAfterProgress = false;
    querySessionActive = false;
    persistManualQueryResultOnOutcome = false;
    clearQueryProgressTimer();
    clearQueryResultWaitTimer();
    queryProgressOpen.value = false;
    formOpen.value = true;
    queryFailedDialogOpen.value = true;
  }

  /** Shell Debug QA：仅预览「查询中」EgDialog，不自动接结果 / 异常。 */
  function applyShellDebugQueryProgressPreview(payload: AmlManualQuerySubmitPayload) {
    closeAllAnchoredTooltips();
    pendingQueryTarget.value = payload.queryTarget.trim();
    pendingQueryType.value = payload.queryType;
    pendingQueryNetwork.value = payload.network.trim();
    dismissOverlayPopups();
    clearQueryProgressTimer();
    pendingOutcomeAfterProgress = false;
    querySessionActive = false;
    formOpen.value = true;
    queryProgressOpen.value = true;
  }

  /** Shell Debug QA：直接预览结果 / 异常 EgDialog（跳过 Verify · 查询中）。 */
  function applyShellDebugOutcomePreview(
    outcome: AmlManualQueryOutcome,
    payload: AmlManualQuerySubmitPayload,
  ) {
    if (outcome.kind === 'query-failed') {
      applyShellDebugQueryFailedPreview(payload);
      return;
    }
    closeAllAnchoredTooltips();
    setOutcomeMock(outcome);
    pendingQueryTarget.value = payload.queryTarget.trim();
    pendingQueryType.value = payload.queryType;
    pendingQueryNetwork.value = payload.network.trim();
    dismissOverlayPopups();
    pendingOutcomeAfterProgress = false;
    querySessionActive = false;
    persistManualQueryResultOnOutcome = false;
    clearQueryProgressTimer();
    clearQueryResultWaitTimer();
    queryProgressOpen.value = false;
    formOpen.value = false;
    openPostVerifyOutcome();
  }

  const overlaySurface = {
    formOpen,
    verifyOpen,
    queryProgressOpen,
    outcomeMock,
    resultDialogOpen,
    resultTier,
    resultQueryTarget,
    resultQueryType,
    resultQueryNetwork,
    exceptionDialogOpen,
    exceptionOutcome,
    stillInProgressDialogOpen,
    queryFailedDialogOpen,
    openForm,
    closeForm,
    dismissOverlayPopups,
    applyShellDebugQueryProgressPreview,
    applyShellDebugStillInProgressPreview,
    applyShellDebugQueryFailedPreview,
    applyShellDebugOutcomePreview,
    onConfigFormPageSettled,
    setOutcomeMock,
    requestSubmit,
    submitTradePassword,
    onVerifyClosed,
    onQueryProgressClosed,
    onResultDialogClosed,
    onExceptionDialogClosed,
    onExceptionConfirm,
    onStillInProgressDialogClosed,
    onStillInProgressConfirm,
    onQueryFailedDialogClosed,
    onQueryFailedConfirm,
    submitConfirmPreviewPulse,
    pulseSubmitConfirmPreview,
  };

  return {
    formOpen,
    openForm,
    closeForm,
    onConfigFormPageSettled,
    setOutcomeMock,
    requestSubmit,
    submitConfirmPreviewPulse,
    pulseSubmitConfirmPreview,
    overlaySurface,
  };
}