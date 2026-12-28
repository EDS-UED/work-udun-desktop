import type { PaymentEngineRecordRow } from '@/scenes/payment-engine/paymentEngineRecordConfigs';
import { resolveCryptoNameFromSymbol } from '@/scenes/tasks/list-field/listFieldCryptoResolve';
import type { AmlQueryDirectionId, AmlQueryTypeId } from '@/scenes/risk-control/riskControlAmlQueryOptions';
import { mapAmlRiskLabelToChainalysisLevel } from '@/scenes/risk-control/riskControlAmlManualQueryRiskScore';
import { resolveAmlQueryCanonicalNetworkLabel } from '@/scenes/risk-control/riskControlAmlQueryOptions';
import { maskDisplayEmail } from '@/utils/maskDisplayEmail';
import type { AmlManualQueryResultTier } from './riskControlAmlManualQueryOutcome';

/** 用户手动查询行 · 列表 rowIndex 真源（≥ 种子 demo 行）。 */
export const AML_MANUAL_QUERY_LIST_ROW_BASE = 100_000;

const MANUAL_QUERY_REQUESTER_NAME = '赵文磊';
const MANUAL_QUERY_REQUESTER_EMAIL_MASKED = maskDisplayEmail('gavin.w@udun.com');

type ManualQueryRiskPreset = {
  labelKey: string;
  customStyle: 'aml-danger' | 'aml-suspicious' | 'aml-safe';
  score: string;
};

const TIER_RISK: Record<AmlManualQueryResultTier, ManualQueryRiskPreset> = {
  safe: { labelKey: 'Safe', customStyle: 'aml-safe', score: '0.0' },
  suspicious: { labelKey: 'Suspicious', customStyle: 'aml-suspicious', score: '3.6' },
  dangerous: { labelKey: 'Danger', customStyle: 'aml-danger', score: '10' },
};

export function buildAmlManualQueryRecordId(listRowIndex: number): string {
  return `AML-${String(listRowIndex + 1).padStart(5, '0')}`;
}

function resolvePublishedRiskScore(
  serviceProvider: string,
  preset: ManualQueryRiskPreset,
): string {
  if (serviceProvider.trim().toLowerCase() === 'chainalysis') {
    return mapAmlRiskLabelToChainalysisLevel(preset.labelKey, preset.score);
  }
  return preset.score;
}

function resolveQueryObjectKey(queryType: AmlQueryTypeId): string {
  return queryType === 'transaction-hash' ? 'Transaction Hash' : 'Address';
}

export function formatAmlManualQueryCreatedAt(date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

export type BuildAmlManualQueryPublishedRowInput = {
  listRowIndex: number;
  queryTarget: string;
  queryType: AmlQueryTypeId;
  network: string;
  serviceProvider: string;
  directionId?: AmlQueryDirectionId | '';
  tier: AmlManualQueryResultTier;
  createdAt?: string;
};

export function buildAmlManualQueryPublishedRow(
  input: BuildAmlManualQueryPublishedRowInput,
): PaymentEngineRecordRow {
  const id = buildAmlManualQueryRecordId(input.listRowIndex);
  const createdAt = input.createdAt?.trim() || formatAmlManualQueryCreatedAt();
  const serviceProvider = input.serviceProvider.trim() || 'Elliptic';
  const isChainalysis = serviceProvider.toLowerCase() === 'chainalysis';
  const risk = TIER_RISK[input.tier];
  const network = resolveAmlQueryCanonicalNetworkLabel(input.network.trim() || 'Bitcoin');
  const symbol = 'USDT';
  const cryptoName = resolveCryptoNameFromSymbol(symbol);

  return {
    id,
    merchantOrderId: id,
    status: 'success',
    createdAt,
    receivedAmount: '0',
    orderAmount: '0',
    orderSymbol: symbol,
    receivedSymbol: symbol,
    amlTargetValue: input.queryTarget.trim(),
    amlNetworkLabel: network,
    amlTriggerModeKey: 'Manual',
    amlRequesterName: MANUAL_QUERY_REQUESTER_NAME,
    amlRequesterAvatarName: MANUAL_QUERY_REQUESTER_NAME,
    amlRequesterEmailMasked: MANUAL_QUERY_REQUESTER_EMAIL_MASKED,
    amlServiceProvider: serviceProvider,
    amlRiskLabelKey: risk.labelKey,
    amlRiskCustomStyle: risk.customStyle,
    amlRiskScore: resolvePublishedRiskScore(serviceProvider, risk),
    amlWaasProject: 'WaaS Project',
    amlQueryObjectKey: resolveQueryObjectKey(input.queryType),
    amlCurrencySymbol: symbol,
    amlCurrencyCryptoName: cryptoName,
    amlCurrencyNetworkLabel: network,
    amlQueryFailed: false,
    amlQueryException: false,
    amlOutflowAutoQuery: false,
    amlQueryTimeDisplay: createdAt,
    amlBelongingEntity: isChainalysis ? '--' : undefined,
    amlEntityTags: isChainalysis && input.tier === 'suspicious'
      ? [{ label: 'High Risk', customStyle: 'orange' as const }]
      : isChainalysis
        ? []
        : undefined,
  };
}