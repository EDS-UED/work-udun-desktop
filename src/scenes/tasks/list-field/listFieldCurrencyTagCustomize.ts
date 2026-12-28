import type {
  CryptoAddressSideTags,
  CryptoAddressTagSlotConfig,
  TagColorfulStyle,
  TagCustomStyle,
  TagSize,
  TagSystemType,
} from '@eds/desktop-components';
import { BLACKLIST_LABEL_KEY, DANGER_LABEL_KEY } from '../shared/hasBlacklistAddressTags';
import {
  tasksDataListShowsAddressBlacklist,
  tasksDataListShowsAmlRiskListStatusDemo,
} from '../tasksDataListPageData';
import { TASK_AML_RISK_QUERY_DEMO_ROW_INDEX } from './tasksListFieldStatusRowData';
import {
  MAX_CURRENCY_SIDE_ADDRESSES,
  currencyAddressTagsEnabledKey,
  parseCurrencyAddressCount,
} from './listFieldCurrencyShared';

type CurrencyTagPanelSlot = 'system' | 'custom';

const TAG_COUNT_MAX = 100;

export const CURRENCY_CUSTOM_TAG_DEFAULT_LABELS = [
  'Coinbase',
  'OKX',
  'Isolation',
  'Testing',
  'Market',
] as const;

export const CURRENCY_CUSTOM_TAG_DEFAULT_COUNT = CURRENCY_CUSTOM_TAG_DEFAULT_LABELS.length;

function capitalizeKey(key: string): string {
  return key.charAt(0).toUpperCase() + key.slice(1);
}

function slotLabel(slot: CurrencyTagPanelSlot): string {
  return slot === 'system' ? 'Danger' : 'Custom';
}

export function currencyTagShowKey(
  side: 'from' | 'to',
  addressIndex: number,
  slot: CurrencyTagPanelSlot,
): string {
  return `${side}Address${addressIndex}Show${capitalizeKey(slot)}Tag`;
}

function currencyTagKeyPrefix(
  side: 'from' | 'to',
  addressIndex: number,
  slot: CurrencyTagPanelSlot,
): string {
  return `${side}Address${addressIndex}${capitalizeKey(slot)}Tag`;
}

export function currencyTagCountKey(
  side: 'from' | 'to',
  addressIndex: number,
  slot: CurrencyTagPanelSlot,
): string {
  return `${currencyTagKeyPrefix(side, addressIndex, slot)}Count`;
}

export function currencyTagItemKey(
  side: 'from' | 'to',
  addressIndex: number,
  slot: CurrencyTagPanelSlot,
  field: 'Label' | 'SystemType' | 'ColorfulStyle' | 'CustomStyle',
  tagIndex: number,
): string {
  return `${currencyTagKeyPrefix(side, addressIndex, slot)}${field}${tagIndex}`;
}

function parseCurrencyTagCount(
  state: Record<string, unknown>,
  side: 'from' | 'to',
  addressIndex: number,
  slot: CurrencyTagPanelSlot,
): number {
  const parsed = Number.parseInt(
    String(state[currencyTagCountKey(side, addressIndex, slot)] ?? '1'),
    10,
  );
  return Number.isFinite(parsed) ? Math.min(TAG_COUNT_MAX, Math.max(1, parsed)) : 1;
}

function defaultTagItemValue(
  slot: CurrencyTagPanelSlot,
  tagIndex: number,
  field: 'Label' | 'SystemType' | 'ColorfulStyle' | 'CustomStyle',
): string {
  if (field === 'Label') {
    if (slot === 'custom' && tagIndex <= CURRENCY_CUSTOM_TAG_DEFAULT_LABELS.length) {
      return CURRENCY_CUSTOM_TAG_DEFAULT_LABELS[tagIndex - 1];
    }
    return tagIndex === 1 ? slotLabel(slot) : `Tag ${tagIndex}`;
  }
  if (field === 'SystemType') {
    return 'solid-red';
  }
  if (field === 'CustomStyle') {
    if (slot === 'system') {
      return 'aml-danger';
    }
    return resolveCurrencyCustomTagStyle(tagIndex);
  }
  return 'apricot';
}

export function resolveCurrencyCustomTagStyle(tagIndex: number): TagCustomStyle {
  if (tagIndex === 1) return 'teal';
  if (tagIndex === 2) return 'cobalt';
  const extraCustomStyles = [
    'aurora',
    'vermilion',
    'orange',
    'amber',
    'lime',
    'mint',
    'clear-sky',
    'orchid',
    'rose',
    'peach',
  ] as const satisfies readonly TagCustomStyle[];
  return extraCustomStyles[(tagIndex - 3) % extraCustomStyles.length] ?? 'aurora';
}

export function resolveCurrencyCustomTagStyleForLabel(label: string): TagCustomStyle {
  const presetIndex = CURRENCY_CUSTOM_TAG_DEFAULT_LABELS.indexOf(
    label as (typeof CURRENCY_CUSTOM_TAG_DEFAULT_LABELS)[number],
  );
  return resolveCurrencyCustomTagStyle(presetIndex >= 0 ? presetIndex + 1 : 1);
}

function createCurrencyTagItemDefaults(
  side: 'from' | 'to',
  addressIndex: number,
  slot: CurrencyTagPanelSlot,
  family: 'system' | 'colorful' | 'custom',
  count: number,
  enabled: boolean,
): Record<string, unknown> {
  const entries: Record<string, unknown> = {
    [currencyTagShowKey(side, addressIndex, slot)]: enabled,
    [currencyTagCountKey(side, addressIndex, slot)]: String(count),
  };

  for (let tagIndex = 1; tagIndex <= count; tagIndex += 1) {
    entries[currencyTagItemKey(side, addressIndex, slot, 'Label', tagIndex)] =
      defaultTagItemValue(slot, tagIndex, 'Label');
    if (family === 'system') {
      entries[currencyTagItemKey(side, addressIndex, slot, 'SystemType', tagIndex)] =
        defaultTagItemValue(slot, tagIndex, 'SystemType');
    } else if (family === 'colorful') {
      entries[currencyTagItemKey(side, addressIndex, slot, 'ColorfulStyle', tagIndex)] =
        defaultTagItemValue(slot, tagIndex, 'ColorfulStyle');
    } else {
      entries[currencyTagItemKey(side, addressIndex, slot, 'CustomStyle', tagIndex)] =
        defaultTagItemValue(slot, tagIndex, 'CustomStyle');
    }
  }

  return entries;
}

function currencyAddressTagDefaults(
  side: 'from' | 'to',
  addressIndex: number,
  enabled = false,
): Record<string, unknown> {
  if (side === 'from') {
    return {
      [currencyAddressTagsEnabledKey(side, addressIndex)]: enabled,
      ...createCurrencyTagItemDefaults(side, addressIndex, 'system', 'custom', 1, enabled),
      ...createCurrencyTagItemDefaults(side, addressIndex, 'custom', 'custom', CURRENCY_CUSTOM_TAG_DEFAULT_COUNT, false),
    };
  }

  return {
    [currencyAddressTagsEnabledKey(side, addressIndex)]: enabled,
    ...createCurrencyTagItemDefaults(side, addressIndex, 'system', 'custom', 1, false),
    ...createCurrencyTagItemDefaults(side, addressIndex, 'custom', 'custom', CURRENCY_CUSTOM_TAG_DEFAULT_COUNT, enabled),
  };
}

export function currencyTagCustomizeDefaults(): Record<string, unknown> {
  const entries: Record<string, unknown> = {};

  for (const side of ['from', 'to'] as const) {
    for (let addressIndex = 1; addressIndex <= MAX_CURRENCY_SIDE_ADDRESSES; addressIndex += 1) {
      Object.assign(
        entries,
        currencyAddressTagDefaults(side, addressIndex, addressIndex === 1),
      );
    }
  }

  return entries;
}

function buildTagSlotArray(
  side: 'from' | 'to',
  addressIndex: number,
  slot: CurrencyTagPanelSlot,
  family: 'system' | 'colorful' | 'custom',
  customize: Record<string, unknown>,
): CryptoAddressTagSlotConfig[] {
  const showKey = currencyTagShowKey(side, addressIndex, slot);
  if (customize[showKey] === false) return [];

  const count = parseCurrencyTagCount(customize, side, addressIndex, slot);

  return Array.from({ length: count }, (_, index) => {
    const tagIndex = index + 1;
    const tag: CryptoAddressTagSlotConfig = {
      show: true,
      size: 'sm' as TagSize,
      family,
      label: String(
        customize[currencyTagItemKey(side, addressIndex, slot, 'Label', tagIndex)] ??
          defaultTagItemValue(slot, tagIndex, 'Label'),
      ),
    };

    const systemTypeRaw = String(
      customize[currencyTagItemKey(side, addressIndex, slot, 'SystemType', tagIndex)] ?? '',
    ).trim();
    const resolvedFamily: CryptoAddressTagSlotConfig['family'] =
      slot === 'system' && systemTypeRaw ? 'system' : family;

    tag.family = resolvedFamily;

    if (resolvedFamily === 'colorful') {
      tag.colorfulStyle = String(
        customize[currencyTagItemKey(side, addressIndex, slot, 'ColorfulStyle', tagIndex)] ??
          defaultTagItemValue(slot, tagIndex, 'ColorfulStyle'),
      ) as TagColorfulStyle;
    } else if (resolvedFamily === 'system') {
      tag.systemType = systemTypeRaw as TagSystemType;
    } else {
      tag.customStyle = String(
        customize[currencyTagItemKey(side, addressIndex, slot, 'CustomStyle', tagIndex)] ??
          defaultTagItemValue(slot, tagIndex, 'CustomStyle'),
      ) as TagCustomStyle;
    }

    return tag;
  });
}

export function buildCurrencyAddressTags(
  side: 'from' | 'to',
  addressIndex: number,
  customize: Record<string, unknown>,
): CryptoAddressSideTags {
  if (customize[currencyAddressTagsEnabledKey(side, addressIndex)] !== true) {
    return { system: [], custom: [] };
  }

  return {
    system: buildTagSlotArray(side, addressIndex, 'system', 'custom', customize),
    custom: buildTagSlotArray(side, addressIndex, 'custom', 'custom', customize),
  };
}

function localizeTagSlot(
  slot: CryptoAddressSideTags['system'],
  translate: (text: string) => string,
): CryptoAddressSideTags['system'] {
  if (!slot) return slot;
  const list = Array.isArray(slot) ? slot : [slot];
  return list.map((tag) => ({
    ...tag,
    label: tag.label ? translate(tag.label) : tag.label,
  }));
}

/** 地址 Tag label 走 ui()；须在 Receiver / Sender 等 UI 层调用。 */
export function localizeCurrencyAddressTags(
  tags: CryptoAddressSideTags,
  translate: (text: string) => string,
): CryptoAddressSideTags {
  return {
    system: localizeTagSlot(tags.system, translate),
    custom: localizeTagSlot(tags.custom, translate),
    ...(tags.more
      ? {
          more: {
            ...tags.more,
            label: tags.more.label ? translate(tags.more.label) : tags.more.label,
          },
        }
      : {}),
  };
}

export function buildCurrencySideTagsList(
  side: 'from' | 'to',
  customize: Record<string, unknown>,
): CryptoAddressSideTags[] {
  const addressCount = parseCurrencyAddressCount(customize[`${side}AddressCount`]);
  return Array.from({ length: addressCount }, (_, index) =>
    buildCurrencyAddressTags(side, index + 1, customize),
  );
}

export function currencyAddressRiskTagOverrides(
  side: 'from' | 'to',
  addressIndex: number,
  count = 1,
  enabled = true,
): Record<string, unknown> {
  return {
    [currencyTagShowKey(side, addressIndex, 'system')]: enabled,
    ...createCurrencyTagItemDefaults(side, addressIndex, 'system', 'custom', count, enabled),
  };
}

/** 接收方「黑名单」演示 Tag（label = Blacklist / 黑名单，非 AML 筛查结果 Danger）。 */
export function currencyAddressBlacklistTagOverrides(
  side: 'from' | 'to',
  addressIndex: number,
  count = 1,
  enabled = true,
): Record<string, unknown> {
  const entries: Record<string, unknown> = {
    ...currencyAddressRiskTagOverrides(side, addressIndex, count, enabled),
  };

  for (let tagIndex = 1; tagIndex <= count; tagIndex += 1) {
    entries[currencyTagItemKey(side, addressIndex, 'system', 'Label', tagIndex)] =
      BLACKLIST_LABEL_KEY;
  }

  return entries;
}

/** 接收方 AML「危险」演示 Tag（label = Danger / 危险）。 */
/** 已办 AML 演示：接收方单 Tag，文案为列表原 Status catalog（展示在详情接收方）。 */
export function currencyAddressAmlListStatusTagOverrides(
  side: 'from' | 'to',
  addressIndex: number,
  statusLabelKey: string,
  customStyle: TagCustomStyle,
): Record<string, unknown> {
  return {
    [currencyAddressTagsEnabledKey(side, addressIndex)]: true,
    [currencyTagShowKey(side, addressIndex, 'system')]: false,
    [currencyTagShowKey(side, addressIndex, 'custom')]: true,
    [currencyTagCountKey(side, addressIndex, 'custom')]: '1',
    [currencyTagItemKey(side, addressIndex, 'custom', 'Label', 1)]: statusLabelKey,
    [currencyTagItemKey(side, addressIndex, 'custom', 'CustomStyle', 1)]: customStyle,
  };
}

function currencyAddressGraySystemTagOverrides(
  side: 'from' | 'to',
  addressIndex: number,
  labelKey: string,
): Record<string, unknown> {
  return {
    [currencyAddressTagsEnabledKey(side, addressIndex)]: true,
    [currencyTagShowKey(side, addressIndex, 'system')]: true,
    [currencyTagShowKey(side, addressIndex, 'custom')]: false,
    [currencyTagCountKey(side, addressIndex, 'system')]: '1',
    [currencyTagCountKey(side, addressIndex, 'custom')]: '0',
    [currencyTagItemKey(side, addressIndex, 'system', 'Label', 1)]: labelKey,
    [currencyTagItemKey(side, addressIndex, 'system', 'SystemType', 1)]: 'gray',
  };
}

/** Stellar/XRPL 演示行：仅灰系统 Tag，清空默认 Coinbase +N（含地址 hover 菜单）。 */
export function currencyAddressSigningDemoReceiverTagHygiene(
  side: 'from' | 'to',
  addressIndex: number,
): Record<string, unknown> {
  const entries: Record<string, unknown> = {
    [currencyTagShowKey(side, addressIndex, 'custom')]: false,
    [currencyTagCountKey(side, addressIndex, 'custom')]: '0',
  };
  for (let tagIndex = 1; tagIndex <= CURRENCY_CUSTOM_TAG_DEFAULT_COUNT; tagIndex += 1) {
    entries[currencyTagItemKey(side, addressIndex, 'custom', 'Label', tagIndex)] = '';
    entries[currencyTagItemKey(side, addressIndex, 'custom', 'CustomStyle', tagIndex)] = '';
  }
  return entries;
}

/** 接收方未激活：灰色系统 Tag（与钱包地址列表一致）。 */
export function currencyAddressReceiverInactiveTagOverrides(
  side: 'from' | 'to',
  addressIndex: number,
): Record<string, unknown> {
  return currencyAddressGraySystemTagOverrides(side, addressIndex, 'Address Not Activated');
}

/** 接收方未建立资产信任：stroke-subtle 系统 Tag（与钱包发送页内联 Tag 一致）。 */
export function currencyAddressReceiverTrustlineTagOverrides(
  side: 'from' | 'to',
  addressIndex: number,
): Record<string, unknown> {
  return {
    ...currencyAddressGraySystemTagOverrides(
      side,
      addressIndex,
      'Trustline Not Established',
    ),
    [currencyTagItemKey(side, addressIndex, 'system', 'SystemType', 1)]: 'stroke-subtle',
  };
}

/** @deprecated 使用 currencyAddressReceiverInactiveTagOverrides */
export function currencyAddressReceiverAnomalyTagOverrides(
  side: 'from' | 'to',
  addressIndex: number,
  kind: 'address-not-activated' = 'address-not-activated',
): Record<string, unknown> {
  void kind;
  return currencyAddressReceiverInactiveTagOverrides(side, addressIndex);
}

export function currencyAddressDangerTagOverrides(
  side: 'from' | 'to',
  addressIndex: number,
  count = 1,
  enabled = true,
): Record<string, unknown> {
  const entries: Record<string, unknown> = {
    ...currencyAddressRiskTagOverrides(side, addressIndex, count, enabled),
  };

  for (let tagIndex = 1; tagIndex <= count; tagIndex += 1) {
    entries[currencyTagItemKey(side, addressIndex, 'system', 'Label', tagIndex)] =
      DANGER_LABEL_KEY;
  }

  return entries;
}

export function currencyAddressCustomTagOverrides(
  side: 'from' | 'to',
  addressIndex: number,
  count: number,
  enabled = true,
): Record<string, unknown> {
  return {
    [currencyTagShowKey(side, addressIndex, 'custom')]: enabled,
    ...createCurrencyTagItemDefaults(side, addressIndex, 'custom', 'custom', count, enabled),
  };
}

/** 指定自定义 Tag 文案（顺序与 labels 一致）。 */
export function currencyAddressCustomTagLabelOverrides(
  side: 'from' | 'to',
  addressIndex: number,
  labels: readonly string[],
  enabled = true,
): Record<string, unknown> {
  const entries: Record<string, unknown> = {
    [currencyTagShowKey(side, addressIndex, 'custom')]: enabled,
    [currencyTagCountKey(side, addressIndex, 'custom')]: String(labels.length),
  };

  labels.forEach((label, index) => {
    const tagIndex = index + 1;
    entries[currencyTagItemKey(side, addressIndex, 'custom', 'Label', tagIndex)] = label;
    entries[currencyTagItemKey(side, addressIndex, 'custom', 'CustomStyle', tagIndex)] =
      resolveCurrencyCustomTagStyleForLabel(label);
  });

  return entries;
}

/** @deprecated 使用 currencyAddressRiskTagOverrides */
export function currencyAddressSystemTagOverrides(
  side: 'from' | 'to',
  addressIndex: number,
  count: number,
  enabled = true,
): Record<string, unknown> {
  return currencyAddressRiskTagOverrides(side, addressIndex, count, enabled);
}

/** Data List 演示：第 2 条（0-based index 1，TON）接收方 AML 危险 tag。 */
export const CURRENCY_DEMO_ROW_TON_AML_TAG_INDEX = 1;

/** Data List 演示：第 3 条（0-based index 2）展示完整地址 tag 组合。 */
export const CURRENCY_DEMO_ROW_WITH_TAGS_INDEX = 2;

const CURRENCY_DEMO_ROWS_WITH_ADDRESS_TAGS = new Set<number>([
  CURRENCY_DEMO_ROW_WITH_TAGS_INDEX,
]);

function resolveCurrencyDemoRowsWithAddressTags(menuItem?: string): Set<number> {
  const rows = new Set(CURRENCY_DEMO_ROWS_WITH_ADDRESS_TAGS);
  if (tasksDataListShowsAddressBlacklist(menuItem)) {
    rows.add(CURRENCY_DEMO_ROW_TON_AML_TAG_INDEX);
  }
  if (tasksDataListShowsAmlRiskListStatusDemo(menuItem)) {
    rows.add(TASK_AML_RISK_QUERY_DEMO_ROW_INDEX);
  }
  return rows;
}

function stripCurrencySideAddressTags(
  customize: Record<string, unknown>,
  side: 'from' | 'to',
): Record<string, unknown> {
  const next = { ...customize };

  for (let addressIndex = 1; addressIndex <= MAX_CURRENCY_SIDE_ADDRESSES; addressIndex += 1) {
    next[currencyAddressTagsEnabledKey(side, addressIndex)] = false;
    next[currencyTagShowKey(side, addressIndex, 'system')] = false;
    next[currencyTagShowKey(side, addressIndex, 'custom')] = false;
  }

  return next;
}

export function applyCurrencyRowTagVisibility(
  customize: Record<string, unknown>,
  rowIndex: number,
  menuItem?: string,
): Record<string, unknown> {
  if (resolveCurrencyDemoRowsWithAddressTags(menuItem).has(rowIndex)) {
    return customize;
  }

  return stripCurrencySideAddressTags(
    stripCurrencySideAddressTags(customize, 'from'),
    'to',
  );
}
