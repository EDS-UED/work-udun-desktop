import type { EgFilterFieldDropdownOption } from '@eds/desktop-components';
import { compareDataListFilterCurrencyLabels } from '@/scenes/shared/dataListFilterOptionUtils';
import { resolveDataListFilterOptionId } from '@/scenes/shared/dataListFilterOptionUtils';
import { buildRiskControlAutoRuleListRows } from '@/scenes/risk-control/riskControlAutoRuleListRows';
import {
  AUTO_RULES_RECORD_DIRECTION_KEYS,
  AUTO_RULES_RECORD_PROVIDER_KEYS,
  AUTO_RULES_RECORD_STATUS_KEYS,
} from './autoRulesRecordFilterCatalog';
import {
  AUTO_RULES_RECORD_DIRECTION_NAMESPACE,
  AUTO_RULES_RECORD_PROVIDER_NAMESPACE,
  AUTO_RULES_RECORD_STATUS_NAMESPACE,
} from './autoRulesRecordFilterNamespaces';

export function buildAutoRulesRecordDirectionFilterOptions(
  translate: (key: string) => string,
): EgFilterFieldDropdownOption[] {
  return AUTO_RULES_RECORD_DIRECTION_KEYS.map((key) => ({
    id: resolveDataListFilterOptionId(AUTO_RULES_RECORD_DIRECTION_NAMESPACE, key),
    label: translate(key),
  }));
}

export function resolveAutoRulesRecordDirectionFilterId(
  direction: 'inflow' | 'outflow' | undefined,
): string {
  const key = direction === 'outflow' ? 'Outflow' : 'Inflow';
  return resolveDataListFilterOptionId(AUTO_RULES_RECORD_DIRECTION_NAMESPACE, key);
}

export function buildAutoRulesRecordStatusFilterOptions(
  translate: (key: string) => string,
): EgFilterFieldDropdownOption[] {
  return AUTO_RULES_RECORD_STATUS_KEYS.map((key) => ({
    id: resolveDataListFilterOptionId(AUTO_RULES_RECORD_STATUS_NAMESPACE, key),
    label: translate(key),
  }));
}

export function buildAutoRulesRecordProviderFilterOptions(
  rowCount: number,
): EgFilterFieldDropdownOption[] {
  const rows = buildRiskControlAutoRuleListRows(rowCount);
  const seen = new Set<string>();
  const options: EgFilterFieldDropdownOption[] = [];

  for (const row of rows) {
    const label = String(row.autoRuleServiceProvider ?? '').trim();
    if (!label || seen.has(label)) continue;
    seen.add(label);
    options.push({
      id: resolveDataListFilterOptionId(AUTO_RULES_RECORD_PROVIDER_NAMESPACE, label),
      label,
    });
  }

  const knownOrder = AUTO_RULES_RECORD_PROVIDER_KEYS as readonly string[];
  return options.sort((left, right) => {
    const leftIndex = knownOrder.indexOf(left.label);
    const rightIndex = knownOrder.indexOf(right.label);
    if (leftIndex !== -1 && rightIndex !== -1) return leftIndex - rightIndex;
    if (leftIndex !== -1) return -1;
    if (rightIndex !== -1) return 1;
    return compareDataListFilterCurrencyLabels(left.label, right.label);
  });
}

export function buildAutoRulesRecordWaasProjectFilterOptions(
  rowCount: number,
): EgFilterFieldDropdownOption[] {
  const rows = buildRiskControlAutoRuleListRows(rowCount);
  const seen = new Set<string>();
  const options: EgFilterFieldDropdownOption[] = [];

  for (const row of rows) {
    const label = String(row.autoRuleWaasProject ?? '').trim();
    if (!label || seen.has(label)) continue;
    seen.add(label);
    options.push({ id: label, label });
  }

  return options.sort((left, right) =>
    compareDataListFilterCurrencyLabels(left.label, right.label),
  );
}

export function resolveAutoRulesRecordStatusFilterId(
  enabled: boolean | undefined,
): string {
  const key = enabled ? 'Enabled' : 'Disabled';
  return resolveDataListFilterOptionId(AUTO_RULES_RECORD_STATUS_NAMESPACE, key);
}

export function resolveAutoRulesRecordProviderFilterId(
  provider: string | undefined,
): string {
  const label = String(provider ?? '').trim() || 'Elliptic';
  return resolveDataListFilterOptionId(AUTO_RULES_RECORD_PROVIDER_NAMESPACE, label);
}
