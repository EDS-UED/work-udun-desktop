export type InflowAddressTypeOptionId = 'api-address' | 'merchant-address';

export type InflowAddressTypeOption = {
  id: InflowAddressTypeOptionId;
  labelKey: string;
};

export const INFLOW_ADDRESS_TYPE_OPTIONS: readonly InflowAddressTypeOption[] = [
  { id: 'api-address', labelKey: 'Auto rule inflow address type api' },
  { id: 'merchant-address', labelKey: 'Auto rule inflow address type merchant' },
] as const;

const OPTION_IDS = new Set(
  INFLOW_ADDRESS_TYPE_OPTIONS.map((option) => option.id),
);

export function isInflowAddressTypeOptionId(value: string): value is InflowAddressTypeOptionId {
  return OPTION_IDS.has(value as InflowAddressTypeOptionId);
}

export function inflowAddressTypeLabelForId(
  id: string,
  translate: (key: string) => string,
): string {
  const option = INFLOW_ADDRESS_TYPE_OPTIONS.find((entry) => entry.id === id);
  return option ? translate(option.labelKey) : '';
}

export function joinInflowAddressTypeLabels(
  ids: readonly string[],
  translate: (key: string) => string,
): string {
  return ids
    .map((id) => inflowAddressTypeLabelForId(id, translate))
    .filter(Boolean)
    .join('、');
}

function isAllInflowAddressTypesSelected(ids: readonly string[]): boolean {
  const normalized = ids.filter((id) => isInflowAddressTypeOptionId(id));
  return (
    normalized.length === INFLOW_ADDRESS_TYPE_OPTIONS.length
    && INFLOW_ADDRESS_TYPE_OPTIONS.every((option) => normalized.includes(option.id))
  );
}

export function inflowAddressTypeTriggerLabel(
  ids: readonly string[],
  translate: (key: string) => string,
): string {
  if (!ids.length) return translate('Please Select');
  const labels = ids
    .filter(isInflowAddressTypeOptionId)
    .map((id) => inflowAddressTypeLabelForId(id, translate))
    .filter(Boolean);
  if (labels.length === 0) return translate('Please Select');
  if (labels.length <= 2) return labels.join('、');
  return `${labels[0]} +${labels.length - 1}`;
}

export function normalizeInflowAddressTypeIds(ids: readonly string[] | undefined): string[] {
  if (!ids?.length) return INFLOW_ADDRESS_TYPE_OPTIONS.map((option) => option.id);
  return ids.filter((id) => isInflowAddressTypeOptionId(id));
}

/** 详情 / 列表展示：未落快照字段时按历史默认「全选」，空数组展示占位符。 */
export function formatInflowAddressTypeDetailValue(
  ids: readonly string[] | undefined,
  translate: (key: string) => string,
  emptyPlaceholder = '—',
): string {
  const resolved =
    ids === undefined
      ? INFLOW_ADDRESS_TYPE_OPTIONS.map((option) => option.id)
      : ids.filter((id) => isInflowAddressTypeOptionId(id));
  if (resolved.length === 0) return emptyPlaceholder;
  if (isAllInflowAddressTypesSelected(resolved)) return translate('All');
  return joinInflowAddressTypeLabels(resolved, translate);
}

export function resolveInflowAddressTypeIdsForForm(
  snapshot: { inflowAddressTypeIds?: readonly string[] } | undefined,
): string[] {
  if (!snapshot) return normalizeInflowAddressTypeIds(undefined);
  if (snapshot.inflowAddressTypeIds !== undefined) {
    return snapshot.inflowAddressTypeIds.filter((id) => isInflowAddressTypeOptionId(id));
  }
  return normalizeInflowAddressTypeIds(undefined);
}