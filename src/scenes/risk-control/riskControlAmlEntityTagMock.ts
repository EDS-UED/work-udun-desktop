import type { TagCustomStyle } from '@eds/desktop-components';
import type { RiskControlAmlEntityTag } from '@/scenes/payment-engine/paymentEngineRecordConfigs';
import {
  AML_CHAINALYSIS_EXPOSURE_TYPE_NO_TRANSACTION_RISK,
  AML_CHAINALYSIS_EXPOSURE_TYPE_PROVIDER_UNAVAILABLE,
} from './riskControlAmlChainalysisExposureTypes';

/** 实体标签 mock · 每行仅 1 个 Tag；文案与 customStyle 按 rowIndex 确定性选取。 */
const AML_ENTITY_TAG_LABEL_POOL = [
  'Blacklist',
  'Sanctions',
  'Exchange',
  'Mixer',
  'Gambling',
  'Darknet Market',
  'Scam',
  'P2P',
  'Mining Pool',
  'OTC Desk',
  'High Risk',
  'Custody',
] as const;

const AML_ENTITY_TAG_STYLE_POOL = [
  'vermilion',
  'orange',
  'amber',
  'lime',
  'mint',
  'teal',
  'clear-sky',
  'cobalt',
  'aurora',
  'orchid',
  'rose',
  'peach',
] as const satisfies readonly TagCustomStyle[];

export function resolveDemoAmlEntityTags(rowIndex: number): RiskControlAmlEntityTag[] {
  const labelOffset = (rowIndex * 5) % AML_ENTITY_TAG_LABEL_POOL.length;
  const styleOffset = (rowIndex * 7) % AML_ENTITY_TAG_STYLE_POOL.length;

  return [{
    label: AML_ENTITY_TAG_LABEL_POOL[labelOffset]!,
    customStyle: AML_ENTITY_TAG_STYLE_POOL[styleOffset]!,
  }];
}

/** 交易对手风险 Tab 列表：按行序取 Tag；Binance 等交易所实体固定 Exchange。 */
export function resolveAmlRiskTraceEntityTag(
  entityLabel: string,
  objectIndex: number,
  entityType?: string,
): RiskControlAmlEntityTag {
  const typeTrimmed = String(entityType ?? '').trim();
  if (typeTrimmed === AML_CHAINALYSIS_EXPOSURE_TYPE_NO_TRANSACTION_RISK) {
    return { label: 'Low Risk', customStyle: 'mint' };
  }
  if (typeTrimmed === AML_CHAINALYSIS_EXPOSURE_TYPE_PROVIDER_UNAVAILABLE) {
    return { label: 'Unknown', customStyle: 'peach' };
  }

  const normalized = entityLabel.trim().toLowerCase();
  if (normalized.includes('binance')) {
    return { label: 'Exchange', customStyle: 'cobalt' };
  }
  const labelOffset = objectIndex % AML_ENTITY_TAG_LABEL_POOL.length;
  const styleOffset = objectIndex % AML_ENTITY_TAG_STYLE_POOL.length;
  return {
    label: AML_ENTITY_TAG_LABEL_POOL[labelOffset]!,
    customStyle: AML_ENTITY_TAG_STYLE_POOL[styleOffset]!,
  };
}