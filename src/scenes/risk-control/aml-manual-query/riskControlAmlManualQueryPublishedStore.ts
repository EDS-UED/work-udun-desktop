import { ref } from 'vue';
import type { PaymentEngineRecordRow } from '@/scenes/payment-engine/paymentEngineRecordConfigs';
import { flushUserCreatedDataSync } from '@/utils/appUserCreatedDataSync';
import type { AmlQueryDirectionId, AmlQueryTypeId } from '@/scenes/risk-control/riskControlAmlQueryOptions';
import {
  AML_MANUAL_QUERY_LIST_ROW_BASE,
  buildAmlManualQueryPublishedRow,
  type BuildAmlManualQueryPublishedRowInput,
} from './buildAmlManualQueryPublishedRow';
import type { AmlManualQueryResultTier } from './riskControlAmlManualQueryOutcome';
import {
  resolveAmlManualQueryUsesFreeQuota,
  teamAmlFreeRemainingQueries,
} from './teamAmlFreeQueryQuota';

export type AmlManualQueryPublishedPersistedState = {
  nextListRowIndex: number;
  records: PaymentEngineRecordRow[];
};

// @state user-data risk-control.aml-manual-queries
export const amlManualQueryPublishedRowsRevision = ref(0);

// @state user-data risk-control.aml-manual-queries
const recordsById = new Map<string, PaymentEngineRecordRow>();

let nextListRowIndex = AML_MANUAL_QUERY_LIST_ROW_BASE;

function touchRevision() {
  amlManualQueryPublishedRowsRevision.value += 1;
}

function indexRecord(row: PaymentEngineRecordRow) {
  recordsById.set(row.id, row);
}

export function allocateAmlManualQueryListRowIndex(): number {
  const listRowIndex = nextListRowIndex;
  nextListRowIndex += 1;
  return listRowIndex;
}

export type PublishAmlManualQueryResultInput = {
  queryTarget: string;
  queryType: AmlQueryTypeId;
  network: string;
  serviceProvider: string;
  directionId?: AmlQueryDirectionId | '';
  tier: AmlManualQueryResultTier;
};

export function publishAmlManualQueryResult(input: PublishAmlManualQueryResultInput) {
  const listRowIndex = allocateAmlManualQueryListRowIndex();
  const row = buildAmlManualQueryPublishedRow({
    listRowIndex,
    ...input,
  } satisfies BuildAmlManualQueryPublishedRowInput);
  indexRecord(row);
  if (resolveAmlManualQueryUsesFreeQuota()) {
    teamAmlFreeRemainingQueries.value = Math.max(
      0,
      teamAmlFreeRemainingQueries.value - 1,
    );
  }
  touchRevision();
  flushUserCreatedDataSync();
  return row;
}

export function listAmlManualQueryPublishedRows(): PaymentEngineRecordRow[] {
  return [...recordsById.values()].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt),
  );
}

export function resolveAmlManualQueryPublishedRowById(
  recordId: string,
): PaymentEngineRecordRow | undefined {
  return recordsById.get(recordId.trim());
}

export function mergeAmlManualQueryPublishedRows(
  seedRows: PaymentEngineRecordRow[],
): PaymentEngineRecordRow[] {
  void amlManualQueryPublishedRowsRevision.value;
  const published = listAmlManualQueryPublishedRows();
  if (!published.length) return seedRows;
  const publishedIds = new Set(published.map((row) => row.id));
  const seeds = seedRows.filter((row) => !publishedIds.has(row.id));
  return [...published, ...seeds];
}

export function exportAmlManualQueryPublishedState(): AmlManualQueryPublishedPersistedState {
  return {
    nextListRowIndex,
    records: listAmlManualQueryPublishedRows(),
  };
}

export function importAmlManualQueryPublishedState(
  state: AmlManualQueryPublishedPersistedState | undefined,
) {
  recordsById.clear();
  nextListRowIndex =
    typeof state?.nextListRowIndex === 'number'
    && state.nextListRowIndex >= AML_MANUAL_QUERY_LIST_ROW_BASE
      ? state.nextListRowIndex
      : AML_MANUAL_QUERY_LIST_ROW_BASE;
  for (const row of state?.records ?? []) {
    if (row?.id?.trim()) {
      indexRecord(row);
    }
  }
  touchRevision();
}

export function clearAmlManualQueryPublishedRows() {
  recordsById.clear();
  nextListRowIndex = AML_MANUAL_QUERY_LIST_ROW_BASE;
  touchRevision();
}