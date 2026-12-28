import type { SigningDetail } from '@/scenes/tasks/signing/types';
import type { SigningBatchRowModel } from '@/scenes/tasks/signing/batch/types';
import {
  SIGNING_USDT_STELLAR_DEMO_ROW_INDEX,
  SIGNING_USDT_STELLAR_TRUSTLINE_DEMO_ROW_INDEX,
  SIGNING_XLM_DEMO_ROW_INDEX,
  SIGNING_XLM_INACTIVE_ACTIVATION_OK_ROW_INDEX,
} from '@/scenes/tasks/signing/signingStellarXrplDemoRows';
import { TRUSTLINE_TAG_CATALOG_KEY } from '@/scenes/tasks/list-field/listFieldReceiverAnomalyTagLabels';
import {
  buildDefaultStellarXrplAddressContext,
  resolveStellarXrplCurrencyKind,
  resolveStellarXrplLedgerFromSymbol,
} from './stellarXrplCurrencyContext';
import {
  formatStellarXrplValidationMessage,
  mapStellarSigningValidationToBatchReason,
  validateStellarSigningSend,
  type StellarXrplSendValidationResult,
} from './stellarXrplValidation';
import type { BatchIneligibleReason } from '@/scenes/tasks/signing/batch/types';

/** 待签名列表 · USDT·XRP Ledger 演示行（第 8 条：接收方未激活 Tag + 签名校验）。 */
export const STELLAR_XRPL_SIGNING_DEMO_ROW_INDEX = SIGNING_USDT_STELLAR_DEMO_ROW_INDEX;

const ADDRESS_NOT_ACTIVATED_LABEL_KEYS = new Set([
  'Address Not Activated',
  '未激活',
  '地址未激活',
]);

const TRUSTLINE_MISSING_LABEL_KEYS = new Set([
  TRUSTLINE_TAG_CATALOG_KEY,
  '未建立资产信任',
]);

function parseSigningAmountNative(detail: SigningDetail): number {
  const raw = detail.amountRowValue?.trim().replace(/,/g, '') ?? '';
  const headline = detail.amountHeadline?.trim().replace(/,/g, '') ?? '';
  const match = (raw || headline).match(/[\d.]+/);
  if (!match) return 0;
  const parsed = Number(match[0]);
  return Number.isFinite(parsed) ? parsed : 0;
}

function parseBatchAmountNative(amountCrypto: string): number {
  const cleaned = amountCrypto.replace(/,/g, '').split(' ')[0] ?? '';
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? parsed : 0;
}

function tagsInclude(tags: string[], keys: Set<string>): boolean {
  return tags.some((label) => keys.has(label.trim()));
}

const SIGNING_INACTIVE_DEMO_ROW_INDICES = new Set([
  STELLAR_XRPL_SIGNING_DEMO_ROW_INDEX,
  SIGNING_XLM_DEMO_ROW_INDEX,
  SIGNING_XLM_INACTIVE_ACTIVATION_OK_ROW_INDEX,
]);

function collectReceiverTagLabels(detail?: SigningDetail): string[] {
  const receiver = detail?.receivers[0];
  if (!receiver) return [];
  return [
    ...(receiver.tags ?? []),
    ...(receiver.addressTags?.system
      ? Array.isArray(receiver.addressTags.system)
        ? receiver.addressTags.system.map((tag) => tag.label)
        : [receiver.addressTags.system.label]
      : []),
    ...(receiver.addressTags?.custom
      ? Array.isArray(receiver.addressTags.custom)
        ? receiver.addressTags.custom.map((tag) => tag.label)
        : [receiver.addressTags.custom.label]
      : []),
  ]
    .map((label) => String(label ?? '').trim())
    .filter(Boolean);
}

function receiverLooksInactive(detail: SigningDetail, rowIndex: number): boolean {
  if (SIGNING_INACTIVE_DEMO_ROW_INDICES.has(rowIndex)) return true;
  const receiver = detail.receivers[0];
  if (!receiver) return false;
  return tagsInclude(collectReceiverTagLabels(detail), ADDRESS_NOT_ACTIVATED_LABEL_KEYS);
}

function receiverTrustlineMissing(detail: SigningDetail, rowIndex: number): boolean {
  if (rowIndex === SIGNING_USDT_STELLAR_TRUSTLINE_DEMO_ROW_INDEX) return true;
  return tagsInclude(collectReceiverTagLabels(detail), TRUSTLINE_MISSING_LABEL_KEYS);
}

function resolveSigningSenderAssetBalanceSufficient(
  _rowIndex: number,
  _ledger: ReturnType<typeof resolveStellarXrplLedgerFromSymbol>,
  _kind: ReturnType<typeof resolveStellarXrplCurrencyKind>,
  _amountNative: number,
): boolean {
  return true;
}

function resolveSigningSenderMinerFeeBalanceSufficient(
  rowIndex: number,
  ledger: ReturnType<typeof resolveStellarXrplLedgerFromSymbol>,
  kind: ReturnType<typeof resolveStellarXrplCurrencyKind>,
): boolean {
  void rowIndex;
  void ledger;
  void kind;
  return true;
}

function buildRecipientContext(
  symbol: string,
  networkLabel: string,
  rowIndex: number,
  detail?: SigningDetail,
): ReturnType<typeof buildDefaultStellarXrplAddressContext> {
  const ledger = resolveStellarXrplLedgerFromSymbol(symbol, networkLabel);
  if (!ledger) return undefined;
  const kind = resolveStellarXrplCurrencyKind(symbol, ledger);
  const inactive = detail
    ? receiverLooksInactive(detail, rowIndex)
    : SIGNING_INACTIVE_DEMO_ROW_INDICES.has(rowIndex);
  const trustlineMissing = detail
    ? receiverTrustlineMissing(detail, rowIndex)
    : rowIndex === SIGNING_USDT_STELLAR_TRUSTLINE_DEMO_ROW_INDEX;
  return buildDefaultStellarXrplAddressContext(symbol, networkLabel, {
    activation: inactive ? 'inactive' : 'active',
    trustline:
      kind === 'native'
        ? 'notApplicable'
        : trustlineMissing
          ? 'missing'
          : 'established',
  });
}

function runStellarSigningValidation(
  symbol: string,
  networkLabel: string,
  rowIndex: number,
  amountNative: number,
  detail?: SigningDetail,
): StellarXrplSendValidationResult {
  const ledger = resolveStellarXrplLedgerFromSymbol(symbol, networkLabel);
  if (!ledger) return { ok: true };

  const kind = resolveStellarXrplCurrencyKind(symbol, ledger);
  const recipient = buildRecipientContext(symbol, networkLabel, rowIndex, detail);
  if (!recipient) return { ok: true };

  if (ledger === 'stellar') {
    return validateStellarSigningSend({
      recipient,
      amountNative,
      tokenSymbol: symbol,
      senderAssetBalanceSufficient: resolveSigningSenderAssetBalanceSufficient(
        rowIndex,
        ledger,
        kind,
        amountNative,
      ),
      senderMinerFeeBalanceSufficient: resolveSigningSenderMinerFeeBalanceSufficient(
        rowIndex,
        ledger,
        kind,
      ),
    });
  }

  return validateStellarSigningSend({
    recipient,
    amountNative,
    tokenSymbol: symbol,
  });
}

/** 协作 · 签名通过前校验（与钱包发送 Stellar 规则同源）。 */
export function validateStellarXrplSigningPass(
  detail: SigningDetail,
  rowIndex: number,
): StellarXrplSendValidationResult {
  return runStellarSigningValidation(
    detail.amountCryptoSymbol,
    detail.amountNetworkLabel,
    rowIndex,
    parseSigningAmountNative(detail),
    detail,
  );
}

export function resolveStellarSigningBatchIneligibleReason(
  row: SigningBatchRowModel,
): BatchIneligibleReason | null {
  const result = runStellarSigningValidation(
    row.symbol,
    row.networkLabel,
    row.rowIndex,
    parseBatchAmountNative(row.amountCrypto),
  );
  if (result.ok) return null;
  return mapStellarSigningValidationToBatchReason(result);
}

export function formatStellarXrplSigningPassErrorMessage(
  translate: (key: string) => string,
  result: Exclude<StellarXrplSendValidationResult, { ok: true }>,
): string {
  return formatStellarXrplValidationMessage(translate, result);
}