import type { EgFilterFieldDropdownOption } from '@eds/desktop-components';
import { compareDataListFilterCurrencyLabels } from '@/scenes/shared/dataListFilterOptionUtils';
import { resolveDataListFilterOptionId } from '@/scenes/shared/dataListFilterOptionUtils';
import { buildRiskControlAmlQueryListRows } from '@/scenes/risk-control/riskControlAmlQueryListRows';
import {
  QUERY_RECORDS_OBJECT_KEYS,
  QUERY_RECORDS_PROVIDER_KEYS,
  QUERY_RECORDS_RESULT_KEYS,
  QUERY_RECORDS_TYPE_KEYS,
} from './queryRecordsRecordFilterCatalog';
import {
  QUERY_RECORDS_OBJECT_NAMESPACE,
  QUERY_RECORDS_PROVIDER_NAMESPACE,
  QUERY_RECORDS_RESULT_NAMESPACE,
  QUERY_RECORDS_TYPE_NAMESPACE,
} from './queryRecordsRecordFilterNamespaces';

export function buildQueryRecordsResultFilterOptions(
  translate: (key: string) => string,
): EgFilterFieldDropdownOption[] {
  return QUERY_RECORDS_RESULT_KEYS.map((key) => ({
    id: resolveDataListFilterOptionId(QUERY_RECORDS_RESULT_NAMESPACE, key),
    label: translate(key),
  }));
}

export function buildQueryRecordsProviderFilterOptions(
  rowCount: number,
): EgFilterFieldDropdownOption[] {
  const rows = buildRiskControlAmlQueryListRows(rowCount);
  const seen = new Set<string>();
  const options: EgFilterFieldDropdownOption[] = [];

  for (const row of rows) {
    const label = String(row.amlServiceProvider ?? '').trim();
    if (!label || seen.has(label)) continue;
    seen.add(label);
    options.push({
      id: resolveDataListFilterOptionId(QUERY_RECORDS_PROVIDER_NAMESPACE, label),
      label,
    });
  }

  const knownOrder = QUERY_RECORDS_PROVIDER_KEYS as readonly string[];
  return options.sort((left, right) => {
    const leftIndex = knownOrder.indexOf(left.label);
    const rightIndex = knownOrder.indexOf(right.label);
    if (leftIndex !== -1 && rightIndex !== -1) return leftIndex - rightIndex;
    if (leftIndex !== -1) return -1;
    if (rightIndex !== -1) return 1;
    return compareDataListFilterCurrencyLabels(left.label, right.label);
  });
}

export function buildQueryRecordsObjectFilterOptions(
  translate: (key: string) => string,
): EgFilterFieldDropdownOption[] {
  return QUERY_RECORDS_OBJECT_KEYS.map((key) => ({
    id: resolveDataListFilterOptionId(QUERY_RECORDS_OBJECT_NAMESPACE, key),
    label: translate(key),
  }));
}

export function buildQueryRecordsTypeFilterOptions(
  translate: (key: string) => string,
): EgFilterFieldDropdownOption[] {
  return QUERY_RECORDS_TYPE_KEYS.map((key) => ({
    id: resolveDataListFilterOptionId(QUERY_RECORDS_TYPE_NAMESPACE, key),
    label: translate(key),
  }));
}

export function buildQueryRecordsWaasProjectFilterOptions(
  rowCount: number,
): EgFilterFieldDropdownOption[] {
  const rows = buildRiskControlAmlQueryListRows(rowCount);
  const seen = new Set<string>();
  const options: EgFilterFieldDropdownOption[] = [];

  for (const row of rows) {
    const label = String(row.amlWaasProject ?? '').trim();
    if (!label || seen.has(label)) continue;
    seen.add(label);
    options.push({ id: label, label });
  }

  return options.sort((left, right) =>
    compareDataListFilterCurrencyLabels(left.label, right.label),
  );
}

export function resolveQueryRecordsResultFilterId(labelKey: string | undefined): string {
  const key = labelKey?.trim() || 'Safe';
  return resolveDataListFilterOptionId(QUERY_RECORDS_RESULT_NAMESPACE, key);
}

export function resolveQueryRecordsProviderFilterId(provider: string | undefined): string {
  const label = String(provider ?? '').trim() || 'Elliptic';
  return resolveDataListFilterOptionId(QUERY_RECORDS_PROVIDER_NAMESPACE, label);
}

export function resolveQueryRecordsObjectFilterId(objectKey: string | undefined): string {
  const key = objectKey?.trim() || 'Address';
  return resolveDataListFilterOptionId(QUERY_RECORDS_OBJECT_NAMESPACE, key);
}

export function resolveQueryRecordsTypeFilterId(typeKey: string | undefined): string {
  const key = typeKey?.trim() || 'Automatic';
  return resolveDataListFilterOptionId(QUERY_RECORDS_TYPE_NAMESPACE, key);
}
