import type { TagCustomStyle } from '@eds/desktop-components';
import type { RiskControlAmlRiskTraceSection } from '@/scenes/payment-engine/paymentEngineRecordConfigs';
import { formatGroupedDecimalAmount } from '@/utils/formatGroupedDisplay';
import {
  AML_CHAINALYSIS_EXPOSURE_TYPE_NO_TRANSACTION_RISK,
  AML_CHAINALYSIS_EXPOSURE_TYPE_PROVIDER_UNAVAILABLE,
} from './riskControlAmlChainalysisExposureTypes';
import { resolveAmlRiskTraceEntityTag } from './riskControlAmlEntityTagMock';

export type AmlRiskTraceExposureIconTone = 'success' | 'disable';

export type AmlRiskTraceTableRow = {
  id: string;
  entityLabel: string;
  entityTagLabel: string;
  entityTagCustomStyle: TagCustomStyle;
  exposureTypeLabel: string;
  exposureTypeIconTone?: AmlRiskTraceExposureIconTone;
  amountUsd: string;
  contribution: string;
};

function resolveExposureTypeIconTone(
  entityType: string | undefined,
): AmlRiskTraceExposureIconTone | undefined {
  const trimmed = String(entityType ?? '').trim();
  if (trimmed === AML_CHAINALYSIS_EXPOSURE_TYPE_NO_TRANSACTION_RISK) return 'success';
  if (trimmed === AML_CHAINALYSIS_EXPOSURE_TYPE_PROVIDER_UNAVAILABLE) return 'disable';
  return undefined;
}

function resolveExposureTypeLabel(value: string | undefined, ui: (key: string) => string): string {
  const trimmed = String(value ?? '').trim();
  if (!trimmed) return '--';
  const translated = ui(trimmed);
  return translated === trimmed && /^[A-Z0-9_]+$/.test(trimmed) ? trimmed : translated;
}

function formatTraceValue(value: string | undefined): string {
  const trimmed = String(value ?? '').trim();
  if (!trimmed) return '--';
  return formatGroupedDecimalAmount(trimmed);
}

function formatTraceContributionPercent(value: string | undefined): string {
  const trimmed = String(value ?? '').trim();
  if (!trimmed) return '--';
  const num = Number.parseFloat(trimmed.replace(/,/g, ''));
  if (!Number.isFinite(num)) return '--';
  return `${formatGroupedDecimalAmount(num.toFixed(2))}%`;
}

export function buildAmlRiskTraceTableRows(
  sourceTrace: RiskControlAmlRiskTraceSection,
  destinationTrace: RiskControlAmlRiskTraceSection,
  ui: (key: string) => string,
): AmlRiskTraceTableRow[] {
  const sections = [sourceTrace, destinationTrace];
  const rows: AmlRiskTraceTableRow[] = [];
  let objectIndex = 0;

  for (const section of sections) {
    for (const objectEntry of section.objects) {
      const entityTag = resolveAmlRiskTraceEntityTag(
        objectEntry.label,
        objectIndex,
        objectEntry.entityType,
      );
      rows.push({
        id: objectEntry.id,
        entityLabel: objectEntry.label,
        entityTagLabel: entityTag.label,
        entityTagCustomStyle: entityTag.customStyle,
        exposureTypeLabel: resolveExposureTypeLabel(objectEntry.entityType, ui),
        exposureTypeIconTone: resolveExposureTypeIconTone(objectEntry.entityType),
        amountUsd: formatTraceValue(objectEntry.amountUsd),
        contribution: formatTraceContributionPercent(objectEntry.contributionPercent),
      });
      objectIndex += 1;
    }
  }

  return rows;
}
