import type { StellarXrplAddressContext } from './stellarXrplTypes';
import {
  stellarXrplActivationReserveAmount,
  stellarXrplActivationReserveUnit,
} from './stellarXrplCurrencyContext';

export type StellarXrplSendValidationResult =
  | { ok: true }
  | { ok: false; messageCatalogKey: string; messageParams?: Record<string, string> };

export const STELLAR_XRPL_SEND_RECIPIENT_TRUSTLINE_MISSING_CATALOG_KEY =
  'Stellar Xrpl Send Recipient Trustline Missing';

export const STELLAR_XRPL_SEND_SENDER_TRUSTLINE_MISSING_CATALOG_KEY =
  'Stellar Xrpl Send Sender Trustline Missing';

export const STELLAR_SIGNING_INSUFFICIENT_BALANCE_CATALOG_KEY = 'Insufficient balance';

export const STELLAR_SIGNING_INSUFFICIENT_MINER_FEE_CATALOG_KEY = 'Insufficient miner fee';

export const STELLAR_XRPL_SEND_RECIPIENT_INACTIVE_TOKEN_CATALOG_KEY =
  'Stellar Xrpl Send Recipient Inactive Token';

export const STELLAR_XRPL_BATCH_INELIGIBLE_ADDRESS_NOT_ACTIVATED_CATALOG_KEY =
  'Signing batch ineligible address not activated';

export const STELLAR_XRPL_BATCH_INELIGIBLE_TRUSTLINE_CATALOG_KEY =
  'Signing batch ineligible trustline not established';

export function isStellarXrplSendRecipientTrustlineMissingValidation(
  result: StellarXrplSendValidationResult,
): boolean {
  return (
    !result.ok
    && result.messageCatalogKey === STELLAR_XRPL_SEND_RECIPIENT_TRUSTLINE_MISSING_CATALOG_KEY
  );
}

function activationThreshold(ledger: StellarXrplAddressContext['ledger']): number {
  return Number(stellarXrplActivationReserveAmount(ledger));
}

/** 钱包发送 / 协作签名 · 接收方校验（PRD Stellar §5 / XRPL §5）。 */
export function validateStellarXrplSendToRecipient(options: {
  recipient: StellarXrplAddressContext;
  sender?: StellarXrplAddressContext;
  amountNative: number;
  tokenSymbol?: string;
}): StellarXrplSendValidationResult {
  const { recipient, amountNative, tokenSymbol } = options;
  const token = (tokenSymbol ?? recipient.symbol).trim().toUpperCase();

  if (recipient.kind === 'native') {
    if (
      recipient.activation === 'inactive'
      && amountNative < activationThreshold(recipient.ledger)
    ) {
      const unit = stellarXrplActivationReserveUnit(recipient.ledger);
      return {
        ok: false,
        messageCatalogKey: 'Stellar Xrpl Send Recipient Inactive Min Native',
        messageParams: { amount: stellarXrplActivationReserveAmount(recipient.ledger), unit },
      };
    }
    return { ok: true };
  }

  if (recipient.activation === 'inactive') {
    return {
      ok: false,
      messageCatalogKey: STELLAR_XRPL_SEND_RECIPIENT_INACTIVE_TOKEN_CATALOG_KEY,
    };
  }

  if (recipient.trustline === 'missing') {
    return {
      ok: false,
      messageCatalogKey: 'Stellar Xrpl Send Recipient Trustline Missing',
      messageParams: { token },
    };
  }

  return { ok: true };
}

/** Stellar · 协作签名（XLM 主网币 / Stellar 代币）：发送方余额 → 代币矿工费 → 接收方。 */
export function validateStellarSigningSend(options: {
  recipient: StellarXrplAddressContext;
  amountNative: number;
  tokenSymbol?: string;
  senderAssetBalanceSufficient?: boolean;
  senderMinerFeeBalanceSufficient?: boolean;
}): StellarXrplSendValidationResult {
  const {
    recipient,
    amountNative,
    tokenSymbol,
    senderAssetBalanceSufficient = true,
    senderMinerFeeBalanceSufficient = true,
  } = options;

  if (recipient.ledger !== 'stellar') {
    return validateStellarXrplSendToRecipient({
      recipient,
      amountNative,
      tokenSymbol,
    });
  }

  if (!senderAssetBalanceSufficient) {
    return { ok: false, messageCatalogKey: STELLAR_SIGNING_INSUFFICIENT_BALANCE_CATALOG_KEY };
  }

  if (recipient.kind === 'token' && !senderMinerFeeBalanceSufficient) {
    return { ok: false, messageCatalogKey: STELLAR_SIGNING_INSUFFICIENT_MINER_FEE_CATALOG_KEY };
  }

  return validateStellarXrplSendToRecipient({
    recipient,
    amountNative,
    tokenSymbol,
  });
}

export function mapStellarSigningValidationToBatchReason(
  result: Exclude<StellarXrplSendValidationResult, { ok: true }>,
):
  | 'address-not-activated'
  | 'trustline-not-established'
  | 'insufficient-balance'
  | 'insufficient-miner-fee'
  | null {
  switch (result.messageCatalogKey) {
    case STELLAR_SIGNING_INSUFFICIENT_BALANCE_CATALOG_KEY:
      return 'insufficient-balance';
    case STELLAR_SIGNING_INSUFFICIENT_MINER_FEE_CATALOG_KEY:
      return 'insufficient-miner-fee';
    case STELLAR_XRPL_SEND_RECIPIENT_INACTIVE_TOKEN_CATALOG_KEY:
    case 'Stellar Xrpl Send Recipient Inactive Min Native':
      return 'address-not-activated';
    case STELLAR_XRPL_SEND_RECIPIENT_TRUSTLINE_MISSING_CATALOG_KEY:
      return 'trustline-not-established';
    default:
      return null;
  }
}

export function formatStellarXrplValidationMessage(
  translate: (key: string) => string,
  result: Exclude<StellarXrplSendValidationResult, { ok: true }>,
): string {
  let text = translate(result.messageCatalogKey);
  const params = result.messageParams ?? {};
  Object.entries(params).forEach(([key, value]) => {
    text = text.replace(new RegExp(`\\{${key}\\}`, 'g'), value);
    text = text.replace(new RegExp(`「\\{${key}\\}」`, 'g'), `「${value}」`);
  });
  return text;
}