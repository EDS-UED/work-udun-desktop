import type { CryptoAddressSideTags, CryptoAddressTagSlotConfig } from '@eds/desktop-components';

export const INACTIVE_ADDRESS_TAG_CATALOG_KEY = 'Address Not Activated';
export const TRUSTLINE_TAG_CATALOG_KEY = 'Trustline Not Established';

const INACTIVE_LABEL_KEYS = new Set([
  INACTIVE_ADDRESS_TAG_CATALOG_KEY,
  '未激活',
  '地址未激活',
]);

const TRUSTLINE_LABEL_KEYS = new Set([
  TRUSTLINE_TAG_CATALOG_KEY,
  '未建立资产信任',
]);

function normalizeSlot(
  slot?: CryptoAddressSideTags['system'] | CryptoAddressSideTags['custom'],
): CryptoAddressTagSlotConfig[] {
  if (!slot) return [];
  return (Array.isArray(slot) ? slot : [slot]).filter((tag) => tag.show !== false);
}

function labelMatchesKeys(
  label: string,
  keys: Set<string>,
  translate?: (key: string) => string,
): boolean {
  const trimmed = label.trim();
  if (!trimmed) return false;
  if (keys.has(trimmed)) return true;
  if (!translate) return false;
  for (const key of keys) {
    if (trimmed === translate(key)) return true;
  }
  return false;
}

function isAnomalyLabel(label: string, translate?: (key: string) => string): boolean {
  return (
    labelMatchesKeys(label, INACTIVE_LABEL_KEYS, translate)
    || labelMatchesKeys(label, TRUSTLINE_LABEL_KEYS, translate)
  );
}

export function sideTagsIncludeTrustlineLabel(
  tags: CryptoAddressSideTags | undefined,
  translate?: (key: string) => string,
): boolean {
  return [...normalizeSlot(tags?.system), ...normalizeSlot(tags?.custom)].some((tag) =>
    labelMatchesKeys(String(tag.label ?? ''), TRUSTLINE_LABEL_KEYS, translate),
  );
}

export function sideTagsIncludeInactiveLabel(
  tags: CryptoAddressSideTags | undefined,
  translate?: (key: string) => string,
): boolean {
  return [...normalizeSlot(tags?.system), ...normalizeSlot(tags?.custom)].some((tag) =>
    labelMatchesKeys(String(tag.label ?? ''), INACTIVE_LABEL_KEYS, translate),
  );
}

function filterAnomalyTagsFromSlot<T extends CryptoAddressSideTags['system'] | CryptoAddressSideTags['custom']>(
  slot: T | undefined,
  translate?: (key: string) => string,
): T | undefined {
  const list = normalizeSlot(slot).filter(
    (tag) => !isAnomalyLabel(String(tag.label ?? ''), translate),
  );
  if (list.length === 0) return undefined;
  if (!slot || Array.isArray(slot)) return list as T;
  return list[0] as T;
}

export function stripReceiverAnomalyTagsFromSideTags(
  tags: CryptoAddressSideTags | undefined,
  translate?: (key: string) => string,
): CryptoAddressSideTags | undefined {
  if (!tags) return undefined;
  const system = filterAnomalyTagsFromSlot(tags.system, translate);
  const custom = filterAnomalyTagsFromSlot(tags.custom, translate);
  if (!system && !custom && !tags.more) return undefined;
  return {
    ...(system ? { system } : {}),
    ...(custom ? { custom } : {}),
    ...(tags.more ? { more: tags.more } : {}),
  };
}