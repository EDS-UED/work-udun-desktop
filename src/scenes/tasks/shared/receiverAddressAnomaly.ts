import type { CryptoAddressSideTags } from '@eds/desktop-components';
import type { SigningDetail } from '@/scenes/tasks/signing/types';
import {
  formatStellarXrplValidationMessage,
  isStellarXrplSendRecipientTrustlineMissingValidation,
  STELLAR_XRPL_SEND_RECIPIENT_INACTIVE_TOKEN_CATALOG_KEY,
  type StellarXrplSendValidationResult,
} from '@/scenes/shared/stellarXrpl/stellarXrplValidation';
import {
  resolveStellarXrplCurrencyKind,
  resolveStellarXrplLedgerFromSymbol,
} from '@/scenes/shared/stellarXrpl/stellarXrplCurrencyContext';
import { validateStellarXrplSigningPass } from '@/scenes/shared/stellarXrpl/stellarXrplSigningDemo';
import {
  resolveStellarXrplValidationSendIntercept,
  STELLAR_XRPL_SEND_RISK_CONFIRM_ACK_KEY,
  STELLAR_XRPL_SIGN_RISK_AML_DANGER_CONTINUE,
  STELLAR_XRPL_SIGN_RISK_DISMISS_DANGER,
  stripStellarXrplSendRiskInlineLearnMore,
  type StellarXrplSendRiskIntercept,
} from '@/scenes/shared/stellarXrpl/stellarXrplSendRiskIntercept';
import {
  RECEIVER_BLACKLIST_FEEDBACK_UI_KEY,
  RECEIVER_DANGER_FEEDBACK_UI_KEY,
  addressEntryHasBlacklist,
  addressEntryHasDangerRisk,
} from './hasBlacklistAddressTags';
import { buildSigningDetailPreview } from './resolveSigningDetailPreview';
import {
  INACTIVE_ADDRESS_TAG_CATALOG_KEY,
  sideTagsIncludeInactiveLabel,
  sideTagsIncludeTrustlineLabel,
  TRUSTLINE_TAG_CATALOG_KEY,
} from '../list-field/listFieldReceiverAnomalyTagLabels';

export type ReceiverAddressAnomalyKind = 'blacklist' | 'danger';

export const SIGNING_RECEIVER_SIGN_RISK_CONFIRM_ACK_KEY =
  STELLAR_XRPL_SEND_RISK_CONFIRM_ACK_KEY;

export type SigningReceiverSignIntercept = StellarXrplSendRiskIntercept;

export const RECEIVER_ANOMALY_FEEDBACK_CATALOG_KEYS: Record<
  ReceiverAddressAnomalyKind,
  string
> = {
  blacklist: RECEIVER_BLACKLIST_FEEDBACK_UI_KEY,
  danger: RECEIVER_DANGER_FEEDBACK_UI_KEY,
};

type AddressEntryWithTags = {
  tags?: string[];
  addressTags?: CryptoAddressSideTags;
};

export type ReceiverAddressSideFeedback = {
  type: 'notes' | 'danger';
  text: string;
  showLink: boolean;
  /** Notes / Danger 态由 EgFormSubmission 内嵌链接展示，勿写进 text。 */
  linkLabelKey?: 'Learn more';
};

function validationShowsLearnMore(result: Exclude<StellarXrplSendValidationResult, { ok: true }>): boolean {
  return (
    result.messageCatalogKey === STELLAR_XRPL_SEND_RECIPIENT_INACTIVE_TOKEN_CATALOG_KEY
    || isStellarXrplSendRecipientTrustlineMissingValidation(result)
  );
}

function stellarFeedbackFromResult(
  result: Exclude<StellarXrplSendValidationResult, { ok: true }>,
  translate: (key: string) => string,
): ReceiverAddressSideFeedback {
  const showLink = validationShowsLearnMore(result);
  let text = formatStellarXrplValidationMessage(translate, result);
  if (showLink) {
    text = stripStellarXrplSendRiskInlineLearnMore(text);
  }
  return {
    type: 'notes',
    text,
    showLink,
    ...(showLink ? { linkLabelKey: 'Learn more' as const } : {}),
  };
}

export function resolveReceiverAddressAnomalyKind(
  entry: AddressEntryWithTags,
  translate?: (key: string) => string,
): ReceiverAddressAnomalyKind | null {
  if (addressEntryHasBlacklist(entry, translate)) return 'blacklist';
  if (addressEntryHasDangerRisk(entry, translate)) return 'danger';
  return null;
}

export function resolveReceiverAddressAnomalyFromReceivers(
  receivers: readonly AddressEntryWithTags[],
  translate?: (key: string) => string,
): ReceiverAddressAnomalyKind | null {
  for (const entry of receivers) {
    const kind = resolveReceiverAddressAnomalyKind(entry, translate);
    if (kind) return kind;
  }
  return null;
}

export function resolveReceiverAddressSideFeedback(
  tags: CryptoAddressSideTags | undefined,
  translate: (key: string) => string,
): ReceiverAddressSideFeedback | undefined {
  const kind = resolveReceiverAddressAnomalyKind({ addressTags: tags }, translate);
  if (!kind) return undefined;
  return {
    type: 'danger',
    text: translate(RECEIVER_ANOMALY_FEEDBACK_CATALOG_KEYS[kind]),
    showLink: false,
  };
}

export function resolveInactiveAddressTagHoverFeedback(
  rowIndex: number,
  menuItem: string | undefined,
  tags: CryptoAddressSideTags | undefined,
  translate: (key: string) => string,
  signingDetail?: SigningDetail,
): ReceiverAddressSideFeedback | undefined {
  if (!sideTagsIncludeInactiveLabel(tags, translate)) return undefined;
  const detail =
    signingDetail ?? buildSigningDetailPreview(rowIndex, menuItem ?? 'Signing');
  const result = validateStellarXrplSigningPass(detail, rowIndex);
  if (!result.ok) {
    return stellarFeedbackFromResult(result, translate);
  }
  if (!signingDetail) {
    /** 列表仅展示 Tag，完整说明在详情页灰色 Tag hover。 */
    return undefined;
  }
  const ledger = resolveStellarXrplLedgerFromSymbol(
    detail.amountCryptoSymbol,
    detail.amountNetworkLabel,
  );
  const assetKind = ledger
    ? resolveStellarXrplCurrencyKind(detail.amountCryptoSymbol, ledger)
    : null;
  if (ledger === 'stellar' && assetKind === 'native') {
    return {
      type: 'notes',
      text: translate('Signing receiver detail XLM inactive activation ok'),
      showLink: false,
    };
  }
  return undefined;
}

export function resolveTrustlineTagHoverFeedback(
  rowIndex: number,
  menuItem: string | undefined,
  tags: CryptoAddressSideTags | undefined,
  translate: (key: string) => string,
  signingDetail?: SigningDetail,
): ReceiverAddressSideFeedback | undefined {
  if (!sideTagsIncludeTrustlineLabel(tags, translate)) return undefined;
  const detail =
    signingDetail ?? buildSigningDetailPreview(rowIndex, menuItem ?? 'Signing');
  const result = validateStellarXrplSigningPass(detail, rowIndex);
  if (!result.ok && isStellarXrplSendRecipientTrustlineMissingValidation(result)) {
    return stellarFeedbackFromResult(result, translate);
  }
  const token = detail.amountCryptoSymbol.trim() || 'USDT';
  const text = stripStellarXrplSendRiskInlineLearnMore(
    formatStellarXrplValidationMessage(translate, {
      ok: false,
      messageCatalogKey: 'Stellar Xrpl Send Recipient Trustline Missing',
      messageParams: { token },
    }),
  );
  return {
    type: 'notes',
    text,
    showLink: true,
    linkLabelKey: 'Learn more',
  };
}

export function resolveReceiverEntryHoverFeedback(
  entry: AddressEntryWithTags,
  detail: SigningDetail,
  rowIndex: number,
  menuItem: string | undefined,
  translate: (key: string) => string,
): ReceiverAddressSideFeedback | undefined {
  const amlKind = resolveReceiverAddressAnomalyKind(entry, translate);
  if (amlKind) {
    return {
      type: 'danger',
      text: translate(RECEIVER_ANOMALY_FEEDBACK_CATALOG_KEYS[amlKind]),
      showLink: false,
    };
  }
  const tags = entry.addressTags;
  if (sideTagsIncludeInactiveLabel(tags, translate)) {
    const result = validateStellarXrplSigningPass(detail, rowIndex);
    if (!result.ok) {
      return stellarFeedbackFromResult(result, translate);
    }
    const ledger = resolveStellarXrplLedgerFromSymbol(
      detail.amountCryptoSymbol,
      detail.amountNetworkLabel,
    );
    const assetKind = ledger
      ? resolveStellarXrplCurrencyKind(detail.amountCryptoSymbol, ledger)
      : null;
    if (ledger === 'stellar' && assetKind === 'native') {
      return {
        type: 'notes',
        text: translate('Signing receiver detail XLM inactive activation ok'),
        showLink: false,
      };
    }
  }
  if (sideTagsIncludeTrustlineLabel(tags, translate)) {
    return resolveTrustlineTagHoverFeedback(
      rowIndex,
      menuItem,
      tags,
      translate,
      detail,
    );
  }
  return undefined;
}

export function receiverSigningDetailShowsStellarAnomalyTags(
  tags: CryptoAddressSideTags | undefined,
  translate: (key: string) => string,
): boolean {
  return (
    sideTagsIncludeInactiveLabel(tags, translate)
    || sideTagsIncludeTrustlineLabel(tags, translate)
  );
}

/** 协作 · 签名：首次点「签名」须 EgConfirmPopover 确认（与审批危险地址同形态）。 */
export function resolveSigningReceiverSignIntercept(
  detail: SigningDetail,
  rowIndex: number,
  translate: (key: string) => string,
): SigningReceiverSignIntercept | null {
  const amlKind = resolveReceiverAddressAnomalyFromReceivers(detail.receivers, translate);
  if (amlKind === 'blacklist') {
    return {
      titleKey: 'Blacklisted Address',
      message: translate(RECEIVER_BLACKLIST_FEEDBACK_UI_KEY),
      ...STELLAR_XRPL_SIGN_RISK_DISMISS_DANGER,
    };
  }
  if (amlKind === 'danger') {
    return {
      titleKey: 'Task AML dangerous address confirm title',
      message: translate('Task AML dangerous address confirm message'),
      ...STELLAR_XRPL_SIGN_RISK_AML_DANGER_CONTINUE,
    };
  }

  const stellar = validateStellarXrplSigningPass(detail, rowIndex);
  if (!stellar.ok) {
    return resolveStellarXrplValidationSendIntercept(translate, stellar);
  }

  return null;
}

export function receiverTagsShowAnomalyUi(
  tags: CryptoAddressSideTags | undefined,
  translate: (key: string) => string,
): boolean {
  return (
    sideTagsIncludeInactiveLabel(tags, translate)
    || sideTagsIncludeTrustlineLabel(tags, translate)
    || resolveReceiverAddressAnomalyKind({ addressTags: tags }, translate) != null
  );
}

export { TRUSTLINE_TAG_CATALOG_KEY };