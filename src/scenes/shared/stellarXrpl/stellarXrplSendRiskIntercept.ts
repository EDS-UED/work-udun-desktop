import {
  INACTIVE_ADDRESS_TAG_CATALOG_KEY,
  TRUSTLINE_TAG_CATALOG_KEY,
} from '@/scenes/tasks/list-field/listFieldReceiverAnomalyTagLabels';
import {
  formatStellarXrplValidationMessage,
  isStellarXrplSendRecipientTrustlineMissingValidation,
  type StellarXrplSendValidationResult,
} from './stellarXrplValidation';

export const STELLAR_XRPL_SEND_RISK_CONFIRM_ACK_KEY =
  'Task AML dangerous address confirm acknowledge';

export const STELLAR_XRPL_SEND_RISK_DISMISS_LABEL_KEY = 'Got it';

export const STELLAR_XRPL_SEND_RISK_CONFIRM_WIDTH = 365;

export type StellarXrplSendRiskIntercept = {
  titleKey: string;
  message: string;
  confirmLabelKey: string;
  confirmTone: 'danger' | 'brand';
  /** false：仅关闭 Popover，不进入矿工费 / 提交（黑名单、未激活、未建立信任）。 */
  continueAfterConfirm: boolean;
};

/** 未激活 / 未建立信任：知道了 · brand · 不可继续。 */
export const STELLAR_XRPL_SIGN_RISK_DISMISS_DECOR = {
  confirmLabelKey: STELLAR_XRPL_SEND_RISK_DISMISS_LABEL_KEY,
  confirmTone: 'brand' as const,
  continueAfterConfirm: false,
};

/** 黑名单：知道了 · danger · 不可继续。 */
export const STELLAR_XRPL_SIGN_RISK_DISMISS_DANGER = {
  confirmLabelKey: STELLAR_XRPL_SEND_RISK_DISMISS_LABEL_KEY,
  confirmTone: 'danger' as const,
  continueAfterConfirm: false,
};

export const STELLAR_XRPL_SIGN_RISK_AML_DANGER_CONTINUE = {
  confirmLabelKey: STELLAR_XRPL_SEND_RISK_CONFIRM_ACK_KEY,
  confirmTone: 'danger' as const,
  continueAfterConfirm: true,
};

export function stripStellarXrplSendRiskInlineLearnMore(text: string): string {
  return text.replace(/[。．]?\s*了解更多\s*$/u, '').trimEnd();
}

function resolveValidationInterceptTitleKey(
  result: Exclude<StellarXrplSendValidationResult, { ok: true }>,
): string {
  if (isStellarXrplSendRecipientTrustlineMissingValidation(result)) {
    return TRUSTLINE_TAG_CATALOG_KEY;
  }
  return INACTIVE_ADDRESS_TAG_CATALOG_KEY;
}

/** Stellar / XRPL / XLM / XRP · 接收方校验失败 → 与 AML 危险地址同形态的 EgConfirmPopover 文案。 */
export function resolveStellarXrplValidationSendIntercept(
  translate: (key: string) => string,
  result: Exclude<StellarXrplSendValidationResult, { ok: true }>,
): StellarXrplSendRiskIntercept {
  return {
    titleKey: resolveValidationInterceptTitleKey(result),
    message: stripStellarXrplSendRiskInlineLearnMore(
      formatStellarXrplValidationMessage(translate, result),
    ),
    ...STELLAR_XRPL_SIGN_RISK_DISMISS_DECOR,
  };
}