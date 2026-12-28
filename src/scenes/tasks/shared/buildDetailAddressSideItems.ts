import {
  createDetailApplyItemRow,
  type CryptoAddressSideTags,
  type DetailItemData,
} from '@eds/desktop-components';
import { localizeCurrencyAddressTags } from '../list-field/listFieldCurrencyTagCustomize';
import { resolveReceiverAddressSideFeedback } from './receiverAddressAnomaly';
import type { SigningDetail } from '../signing/types';

export type DetailAddressSideKey = 'sender' | 'receiver';

type AddressEntry = {
  address: string;
  alias?: string;
  addressTags?: CryptoAddressSideTags;
};

function normalizeTagList(
  tags?: CryptoAddressSideTags['system'] | CryptoAddressSideTags['custom'],
) {
  if (!tags) return [];
  const list = Array.isArray(tags) ? tags : [tags];
  return list.filter((tag) => tag.show !== false);
}

function hasAddressSideTags(tags: CryptoAddressSideTags): boolean {
  return (
    normalizeTagList(tags.system).length > 0 || normalizeTagList(tags.custom).length > 0
  );
}

function resolveAddressSideTags(
  tags?: CryptoAddressSideTags,
  translate?: (text: string) => string,
): CryptoAddressSideTags | undefined {
  if (!tags || !hasAddressSideTags(tags)) return undefined;
  if (!translate) return tags;
  return localizeCurrencyAddressTags(tags, translate);
}

/** createDetailApplyItemRow 仅覆盖 !== undefined 的字段；sender 变体 catalog 默认 tag 为演示别名，无 alias 时须传 '' 清掉。 */
function resolveAddressTag(_variantId: DetailAddressSideKey, alias?: string): string {
  return alias?.trim() ?? '';
}

type ReceiverFeedbackContext = {
  detail: SigningDetail;
  rowIndex: number;
  menuItem?: string;
};

function buildAddressValueEntries(
  entries: AddressEntry[],
  variantId: DetailAddressSideKey,
  translate: (text: string) => string,
  options?: { dashed?: boolean; receiverFeedback?: ReceiverFeedbackContext },
) {
  return entries.map((entry, index) => {
    /** 灰 Tag（未激活 / 信任线）hover 由 Signing 详情 slot 承接；此处仅 AML 风险 Tag tooltip。 */
    const hoverFeedback =
      variantId === 'receiver'
        ? resolveReceiverAddressSideFeedback(entry.addressTags, translate)
        : undefined;

    return {
      value: entry.address,
      tag: resolveAddressTag(variantId, entry.alias),
      tagBeforeValue: true as const,
      valueAddressSideTags: resolveAddressSideTags(entry.addressTags, translate),
      valueAddressSideTagsRevealAll: true as const,
      valueAddressSideTagsBelow: true as const,
      ...(hoverFeedback
        ? {
            valueAddressSideFeedback: {
              type: hoverFeedback.type,
              text: hoverFeedback.text,
              showLink: hoverFeedback.showLink,
            },
          }
        : {}),
      ...(options?.dashed && index < entries.length - 1 ? { dashed: true as const } : {}),
    };
  });
}

function withAddressSideTags(
  item: DetailItemData,
  primary: AddressEntry | undefined,
  entries: AddressEntry[],
  variantId: DetailAddressSideKey,
  translate: (text: string) => string,
  receiverFeedback?: ReceiverFeedbackContext,
): DetailItemData {
  const valueEntries = buildAddressValueEntries(entries, variantId, translate, {
    receiverFeedback,
  });
  const primaryTags = resolveAddressSideTags(primary?.addressTags, translate);

  if (!primaryTags && valueEntries.every((entry) => !entry.valueAddressSideTags)) {
    return item;
  }

  return {
    ...item,
    valueEntries,
    value: valueEntries[0]?.value ?? item.value,
    tag: valueEntries[0]?.tag ?? item.tag,
  };
}

export function buildDetailAddressSideItem(
  variantId: DetailAddressSideKey,
  options: {
    key: DetailAddressSideKey;
    title: string;
    primary: AddressEntry | undefined;
    summary: string;
    count: number;
    orderCount?: number;
    entries: AddressEntry[];
    expandLabel: string;
    ordersLabel: string;
    translate?: (key: string) => string;
    receiverFeedback?: ReceiverFeedbackContext;
  },
): DetailItemData {
  const translate = options.translate ?? ((key) => key);
  const address = options.primary?.address ?? options.summary;
  const orderCount = options.orderCount ?? 0;
  const receiverFeedback =
    variantId === 'receiver' ? options.receiverFeedback : undefined;

  if (orderCount > 1) {
    return withAddressSideTags(
      createDetailApplyItemRow(variantId, {
        key: options.key,
        title: options.title,
        value: address,
        tag: resolveAddressTag(variantId, options.primary?.alias),
        addressLayout: 'multi-orders',
        addressCount: orderCount,
        valueEntries: buildAddressValueEntries(
          options.entries.slice(0, 1),
          variantId,
          translate,
          { receiverFeedback },
        ),
        addressViewMoreLabel: options.ordersLabel,
      }),
      options.primary,
      options.entries.slice(0, 1),
      variantId,
      translate,
      receiverFeedback,
    );
  }

  if (options.count > 1) {
    return withAddressSideTags(
      createDetailApplyItemRow(variantId, {
        key: options.key,
        title: options.title,
        value: address,
        tag: resolveAddressTag(variantId, options.primary?.alias),
        addressLayout: 'multi-collapsed',
        addressCount: options.count,
        valueEntries: buildAddressValueEntries(options.entries, variantId, translate, {
          receiverFeedback,
        }),
        addressViewMoreLabel: options.expandLabel,
      }),
      options.primary,
      options.entries,
      variantId,
      translate,
      receiverFeedback,
    );
  }

  return withAddressSideTags(
    createDetailApplyItemRow(variantId, {
      key: options.key,
      title: options.title,
      value: address,
      tag: resolveAddressTag(variantId, options.primary?.alias),
    }),
    options.primary,
    options.entries,
    variantId,
    translate,
    receiverFeedback,
  );
}
