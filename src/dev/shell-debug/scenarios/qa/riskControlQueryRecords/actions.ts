import { nextTick } from 'vue';
import { closeAllAnchoredTooltipsForShellDebugScenarioReset } from '../../../shellDebugScenarioAnchoredLayers';
import { paymentEngineDetailFlowRegistry } from '@/scenes/payment-engine/paymentEngineDetailFlowContext';
import { buildRiskControlRecordRows } from '@/scenes/risk-control/riskControlRecordData';
import {
  type RiskControlAmlRecordDetailTabKind,
  resolveRiskControlAmlRecordDetailTabKinds,
} from '@/scenes/risk-control/buildRiskControlAmlRecordDetailSections';
import { riskControlAmlManualQueryOverlayRegistry } from '@/scenes/risk-control/aml-manual-query/riskControlAmlManualQueryOverlayContext';
import type { AmlManualQuerySubmitPayload } from '@/scenes/risk-control/aml-manual-query/useRiskControlAmlManualQueryFlow';
import type { AmlManualQueryOutcome } from '@/scenes/risk-control/aml-manual-query/riskControlAmlManualQueryOutcome';
import { resolveVerifiedTxHashForRow } from '@/scenes/tasks/list-field/listFieldCryptoSampleAddresses';
import {
  applyAmlExceptionHandlingOutcome,
  applyAmlManualReviewOutcome,
  clearAmlQueryRecordPatches,
  mergeAmlQueryRecordPatch,
} from '@/scenes/risk-control/riskControlAmlQueryRecordStore';
import { clearQaLoadingTimeout } from '../../commonScenarioActions';
import { waitForPaymentEngineDetailFlow } from '../../waitForPaymentEngineDetailFlow';
import { navigateToRiskControlAmlSubmenu } from '../riskControlQaNavigation';
import { waitForShellDebugRegistry } from '../waitForShellDebugRegistry';
import { waitForMotionPageStackIdle } from '@/scenes/project/waitForMotionPageStackIdle';
import {
  TEAM_AML_FREE_REMAINING_QUERIES_DEFAULT,
  teamAmlFreeRemainingQueries,
} from '@/scenes/risk-control/aml-manual-query/teamAmlFreeQueryQuota';
import {
  setAmlChainalysisCounterpartyRiskTraceQaKind,
  type AmlChainalysisCounterpartyRiskTraceQaKind,
} from '@/scenes/risk-control/riskControlAmlChainalysisRiskTraceQaSession';
import { clearAmlManualQueryPublishedRows } from '@/scenes/risk-control/aml-manual-query/riskControlAmlManualQueryPublishedStore';
import { flushUserCreatedDataSync } from '@/utils/appUserCreatedDataSync';

export const AML_OUTFLOW_DANGER_ROW_INDEX = 0;
export const AML_SUSPICIOUS_ROW_INDEX = 1;
export const AML_DESIGNATED_HANDLER_EXCEPTION_ROW_INDEX = 2;
export const AML_QUERY_FAILED_ROW_INDEX = 3;
export const AML_DESIGNATED_HANDLER_EXCEPTION_RECORD_ID = 'AML-00003';
/** 查询记录种子 · Chainalysis 服务商（AML-00002）。 */
export const AML_CHAINALYSIS_QUERY_RECORD_ROW_INDEX = 1;

const AML_MANUAL_QUERY_QA_SUBMIT: AmlManualQuerySubmitPayload = {
  queryTarget: resolveVerifiedTxHashForRow(0),
  queryType: 'transaction-hash',
  network: 'Arbitrum',
  serviceProvider: 'Elliptic',
  directionId: 'inflow',
};

async function waitForManualQuerySubmitReady(
  overlay: NonNullable<typeof riskControlAmlManualQueryOverlayRegistry.value>,
) {
  for (let attempt = 0; attempt < 80; attempt += 1) {
    overlay.applyQaAddressQueryPreset?.();
    if (overlay.getManualQueryCanSubmit?.()) {
      return;
    }
    await nextTick();
    await new Promise<void>((resolve) => {
      requestAnimationFrame(() => resolve());
    });
  }
}

function resolveAmlDetailTabIndex(
  row: ReturnType<typeof buildRiskControlRecordRows>[number],
  tabKind: RiskControlAmlRecordDetailTabKind,
): number {
  const kinds = resolveRiskControlAmlRecordDetailTabKinds(row);
  const index = kinds.indexOf(tabKind);
  return index >= 0 ? index : 0;
}

export function resetRiskControlQueryRecordsQaBaseline() {
  clearQaLoadingTimeout();
  closeAllAnchoredTooltipsForShellDebugScenarioReset();
  clearAmlQueryRecordPatches();
  clearAmlManualQueryPublishedRows();
  flushUserCreatedDataSync();
  setAmlChainalysisCounterpartyRiskTraceQaKind(null);

  const manualQuery = riskControlAmlManualQueryOverlayRegistry.value;
  manualQuery?.dismissOverlayPopups();
  manualQuery?.closeForm();

  const flow = paymentEngineDetailFlowRegistry.value;
  if (flow) {
    flow.detailOpen.value = false;
    flow.detailRow.value = null;
  }
}

export async function applyRiskControlQueryRecordsListBaselineQa() {
  resetRiskControlQueryRecordsQaBaseline();
  await navigateToRiskControlAmlSubmenu('Query Records');
  await waitForPaymentEngineDetailFlow();
}

export async function applyAmlQueryRecordDetailQa(rowIndex: number, tabIndex = 0) {
  resetRiskControlQueryRecordsQaBaseline();

  const flow = await waitForPaymentEngineDetailFlow();
  if (!flow) return;

  const row = buildRiskControlRecordRows('Query Records')[rowIndex];
  if (!row) return;

  flow.openDetailForRow(mergeAmlQueryRecordPatch(row), 'Query Records', tabIndex);
}

export async function applyAmlQueryRecordDetailTabKindQa(
  rowIndex: number,
  tabKind: RiskControlAmlRecordDetailTabKind,
) {
  const row = buildRiskControlRecordRows('Query Records')[rowIndex];
  if (!row) return;
  await applyAmlQueryRecordDetailQa(rowIndex, resolveAmlDetailTabIndex(row, tabKind));
}

export async function applyAmlChainalysisCounterpartyRiskTraceTabQa(
  qaKind: AmlChainalysisCounterpartyRiskTraceQaKind | null = null,
) {
  const row = buildRiskControlRecordRows('Query Records')[AML_CHAINALYSIS_QUERY_RECORD_ROW_INDEX];
  if (!row) return;
  await applyAmlQueryRecordDetailQa(
    AML_CHAINALYSIS_QUERY_RECORD_ROW_INDEX,
    resolveAmlDetailTabIndex(row, 'riskTrace'),
  );
  setAmlChainalysisCounterpartyRiskTraceQaKind(qaKind);
}

export async function applyAmlExceptionHandlingResolvedPreviewQa(
  outcome: 'retry' | 'pass' | 'reject' = 'pass',
) {
  clearQaLoadingTimeout();
  closeAllAnchoredTooltipsForShellDebugScenarioReset();
  clearAmlQueryRecordPatches();

  applyAmlExceptionHandlingOutcome(AML_DESIGNATED_HANDLER_EXCEPTION_RECORD_ID, outcome);

  const flow = await waitForPaymentEngineDetailFlow();
  if (!flow) return;

  const row = buildRiskControlRecordRows('Query Records')[AML_DESIGNATED_HANDLER_EXCEPTION_ROW_INDEX];
  if (!row) return;

  flow.detailOpen.value = false;
  flow.detailRow.value = null;

  flow.openDetailForRow(mergeAmlQueryRecordPatch(row), 'Query Records', 0);
}

export function applyAmlDesignatedHandlerExceptionDetailQa() {
  void applyAmlQueryRecordDetailQa(AML_DESIGNATED_HANDLER_EXCEPTION_ROW_INDEX, 0);
}

export async function applyAmlManualReviewDangerHeadlineQa() {
  resetRiskControlQueryRecordsQaBaseline();

  const row = buildRiskControlRecordRows('Query Records')[AML_OUTFLOW_DANGER_ROW_INDEX];
  if (!row) return;

  applyAmlManualReviewOutcome(row.id, 'danger');

  const flow = await waitForPaymentEngineDetailFlow();
  if (!flow) return;

  flow.openDetailForRow(mergeAmlQueryRecordPatch(row), 'Query Records', 0);
}

export async function applyAmlManualQueryCreateFormQa() {
  resetRiskControlQueryRecordsQaBaseline();
  await navigateToRiskControlAmlSubmenu('Query Records');
  await waitForPaymentEngineDetailFlow();

  const overlay = await waitForShellDebugRegistry(riskControlAmlManualQueryOverlayRegistry);
  overlay?.openForm();
}

export async function applyAmlManualQueryStillInProgressPreviewQa() {
  resetRiskControlQueryRecordsQaBaseline();
  await navigateToRiskControlAmlSubmenu('Query Records');
  await waitForPaymentEngineDetailFlow();

  const overlay = await waitForShellDebugRegistry(riskControlAmlManualQueryOverlayRegistry);
  if (!overlay) return;

  closeAllAnchoredTooltipsForShellDebugScenarioReset();
  overlay.applyShellDebugStillInProgressPreview(AML_MANUAL_QUERY_QA_SUBMIT);
}

export async function applyAmlManualQueryQueryFailedPreviewQa() {
  resetRiskControlQueryRecordsQaBaseline();
  await navigateToRiskControlAmlSubmenu('Query Records');
  await waitForPaymentEngineDetailFlow();

  const overlay = await waitForShellDebugRegistry(riskControlAmlManualQueryOverlayRegistry);
  if (!overlay) return;

  closeAllAnchoredTooltipsForShellDebugScenarioReset();
  overlay.applyQaAddressQueryPreset?.();
  await new Promise<void>((resolve) => {
    requestAnimationFrame(() => resolve());
  });
  overlay.applyShellDebugQueryFailedPreview(AML_MANUAL_QUERY_QA_SUBMIT);
}

export async function applyAmlManualQueryProgressPreviewQa() {
  resetRiskControlQueryRecordsQaBaseline();
  await navigateToRiskControlAmlSubmenu('Query Records');
  await waitForPaymentEngineDetailFlow();

  const overlay = await waitForShellDebugRegistry(riskControlAmlManualQueryOverlayRegistry);
  if (!overlay) return;

  closeAllAnchoredTooltipsForShellDebugScenarioReset();
  overlay.applyQaAddressQueryPreset?.();
  await new Promise<void>((resolve) => {
    requestAnimationFrame(() => resolve());
  });
  overlay.applyShellDebugQueryProgressPreview(AML_MANUAL_QUERY_QA_SUBMIT);
}

async function applyAmlManualQuerySubmitConfirmPreviewQa(usesFreeQuota: boolean) {
  resetRiskControlQueryRecordsQaBaseline();
  teamAmlFreeRemainingQueries.value = usesFreeQuota
    ? TEAM_AML_FREE_REMAINING_QUERIES_DEFAULT
    : 0;
  await navigateToRiskControlAmlSubmenu('Query Records');
  await waitForPaymentEngineDetailFlow();

  const overlay = await waitForShellDebugRegistry(riskControlAmlManualQueryOverlayRegistry);
  if (!overlay) return;

  closeAllAnchoredTooltipsForShellDebugScenarioReset();
  overlay.openForm();
  await nextTick();
  await nextTick();
  await waitForMotionPageStackIdle();
  await waitForManualQuerySubmitReady(overlay);
  await new Promise<void>((resolve) => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => resolve());
    });
  });
  overlay.pulseSubmitConfirmPreview();
}

export async function applyAmlManualQuerySubmitConfirmWithFreeQuotaQa() {
  await applyAmlManualQuerySubmitConfirmPreviewQa(true);
}

export async function applyAmlManualQuerySubmitConfirmNoFreeQuotaQa() {
  await applyAmlManualQuerySubmitConfirmPreviewQa(false);
}

export async function applyAmlManualQueryOutcomeMockQa(outcome: AmlManualQueryOutcome) {
  resetRiskControlQueryRecordsQaBaseline();
  await navigateToRiskControlAmlSubmenu('Query Records');
  await waitForPaymentEngineDetailFlow();

  const overlay = await waitForShellDebugRegistry(riskControlAmlManualQueryOverlayRegistry);
  if (!overlay) return;

  closeAllAnchoredTooltipsForShellDebugScenarioReset();
  overlay.applyShellDebugOutcomePreview(outcome, AML_MANUAL_QUERY_QA_SUBMIT);
}
