import type {
  DataGridAddressValue,
  DataGridColumn,
  DataGridCurrencyValue,
  DataGridCustomValue,
  DataGridItem,
  DataGridStatusValue,
} from '@eds/desktop-components';
import type { PaymentEngineRecordRow } from '@/scenes/payment-engine/paymentEngineRecordConfigs';
import {
  resolveRiskControlAmlQueryRecordDetail,
  type RiskControlAmlQueryRecordDetail,
} from '@/scenes/risk-control/riskControlAmlQueryRecordDetailData';
import { resolveAmlQueryCanonicalNetworkLabel } from '@/scenes/risk-control/riskControlAmlQueryOptions';
import { resolveRiskControlAmlQueryTargetValue } from '@/scenes/risk-control/resolveRiskControlAmlQueryTargetValue';
import { formatAmlProviderRiskRatingValue } from '@/scenes/risk-control/resolveAmlProviderRiskRatingDisplay';
import { AML_EXCEPTION_HANDLED_RISK_LABEL_KEY } from '@/scenes/risk-control/riskControlAmlQueryRecordStore';
import { resolveAmlRiskRatingVisual } from '@/scenes/risk-control/list-field/resolveAmlRiskRatingVisual';
import { resolveDataGridCurrencyNetworkTag } from '@/scenes/shared/data-grid/dataGridCurrencyNetworkTag';
import {
  buildDataGridIndexColumn,
  DATA_GRID_COLUMN_WIDTH,
} from '@/scenes/shared/data-grid/dataGridColumnWidths';

export const RISK_CONTROL_AML_QUERY_GRID_MENU_ITEM = 'AML' as const;

const AML_QUERY_GRID_CURRENCY_COLUMN_WIDTH = DATA_GRID_COLUMN_WIDTH.network;
const AML_QUERY_GRID_SCORE_COLUMN_WIDTH = 80;
const AML_QUERY_GRID_INITIATOR_COLUMN_WIDTH = 272;
const AML_QUERY_GRID_ENTITY_COLUMN_WIDTH = 240;

function resolveAmlQueryTriggerModeTagLabel(
  row: PaymentEngineRecordRow,
  translate: (key: string) => string,
): string {
  const modeKey = row.amlTriggerModeKey?.trim()
    || (row.amlOutflowAutoQuery ? 'Automatic' : 'Manual');
  return translate(modeKey);
}

function resolveAmlQueryInitiatorCell(
  row: PaymentEngineRecordRow,
  detail: RiskControlAmlQueryRecordDetail,
  translate: (key: string) => string,
) {
  const isAutomatic = row.amlTriggerModeKey?.trim() === 'Automatic';
  if (isAutomatic) {
    const projectId =
      row.amlCollaborationNumber?.trim()
      || row.amlWaasProject?.trim()
      || row.merchantOrderId?.trim()
      || row.id;
    return {
      api: true,
      projectName: translate('API'),
      projectId,
    };
  }
  const name = detail.requesterName.trim() || row.id;
  const email = detail.requesterEmailMasked.trim();
  return email ? { name, email } : { name };
}

function buildAmlQueryObjectRightTags(label: string): DataGridAddressValue['rightTags'] {
  return {
    system: {
      family: 'system',
      systemType: 'gray',
      label,
      size: 'sm',
    },
  };
}

function resolveAmlQueryCurrencyValue(
  row: PaymentEngineRecordRow,
  detail: RiskControlAmlQueryRecordDetail,
): DataGridCurrencyValue | '' {
  const unit = row.amlCurrencySymbol?.trim() || row.orderSymbol?.trim() || detail.transactionSymbol;
  const crypto = row.amlCurrencyCryptoName?.trim();
  const networkLabel = row.amlCurrencyNetworkLabel?.trim();
  const network = resolveDataGridCurrencyNetworkTag(
    unit,
    networkLabel ? resolveAmlQueryCanonicalNetworkLabel(networkLabel) : undefined,
  );
  if (!unit && !crypto) return '';
  return {
    unit: unit || '--',
    crypto: crypto || undefined,
    network,
  };
}

function resolveAmlQueryEntityValue(detail: RiskControlAmlQueryRecordDetail): DataGridCustomValue {
  return {
    text: detail.belongingEntity,
  };
}

function resolveAmlQueryRiskStatusValue(
  row: PaymentEngineRecordRow,
  translate: (key: string) => string,
): DataGridStatusValue {
  const isFailed = Boolean(row.amlQueryFailed);
  const isUnresolvedException =
    Boolean(row.amlQueryException) && !row.amlExceptionHandlingResolved;

  if (isFailed) {
    return { label: translate('NA'), status: 'invalid' };
  }

  const riskLabelKey = isUnresolvedException
    ? 'AML Exception'
    : (row.amlRiskLabelKey ?? 'Safe');
  const visual = isUnresolvedException
    ? resolveAmlRiskRatingVisual('aml-suspicious')
    : resolveAmlRiskRatingVisual(row.amlRiskCustomStyle);

  const statusByTone: Record<
    ReturnType<typeof resolveAmlRiskRatingVisual>['tone'],
    DataGridStatusValue['status']
  > = {
    danger: 'danger',
    warning: 'warning',
    success: 'success',
  };

  if (riskLabelKey === AML_EXCEPTION_HANDLED_RISK_LABEL_KEY) {
    return { label: translate(riskLabelKey), status: 'success' };
  }

  return {
    label: translate(riskLabelKey),
    status: statusByTone[visual.tone],
  };
}

export function buildRiskControlAmlQueryDataGridColumns(
  translate: (key: string) => string,
): DataGridColumn[] {
  return [
    buildDataGridIndexColumn(),
    {
      key: 'queryObject',
      label: translate('Query Object'),
      type: 'hash',
      width: DATA_GRID_COLUMN_WIDTH.hash,
    },
    {
      key: 'riskRating',
      label: translate('Risk Rating'),
      type: 'status',
      width: DATA_GRID_COLUMN_WIDTH.status,
    },
    {
      key: 'riskScore',
      label: translate('Score'),
      width: AML_QUERY_GRID_SCORE_COLUMN_WIDTH,
      align: 'left',
    },
    {
      key: 'currency',
      label: translate('Currency'),
      type: 'currency',
      width: AML_QUERY_GRID_CURRENCY_COLUMN_WIDTH,
    },
    {
      key: 'initiator',
      label: translate('Requester'),
      type: 'initiator',
      width: AML_QUERY_GRID_INITIATOR_COLUMN_WIDTH,
    },
    {
      key: 'entity',
      label: translate('Entity'),
      secondaryLabel: translate('Label'),
      type: 'custom',
      width: AML_QUERY_GRID_ENTITY_COLUMN_WIDTH,
      custom: { secondary: true },
    },
    {
      key: 'queryTime',
      label: translate('Query Time'),
      type: 'time',
      width: DATA_GRID_COLUMN_WIDTH.time,
      sortable: true,
    },
  ];
}

export function toRiskControlAmlQueryGridItem(
  row: PaymentEngineRecordRow,
  translate: (key: string) => string,
): DataGridItem {
  const detail = resolveRiskControlAmlQueryRecordDetail(row, translate);
  const isFailed = detail.isQueryFailed;
  const queryTarget = resolveRiskControlAmlQueryTargetValue(row);
  return {
    id: row.id,
    queryObject: {
      text: queryTarget,
      rightTags: buildAmlQueryObjectRightTags(
        resolveAmlQueryTriggerModeTagLabel(row, translate),
      ),
    },
    riskRating: resolveAmlQueryRiskStatusValue(row, translate),
    currency: resolveAmlQueryCurrencyValue(row, detail),
    initiator: resolveAmlQueryInitiatorCell(row, detail, translate),
    entity: resolveAmlQueryEntityValue(detail),
    queryTime: row.amlQueryTimeDisplay ?? row.createdAt,
    riskScore: formatAmlProviderRiskRatingValue({
      serviceProvider: row.amlServiceProvider?.trim() || 'Elliptic',
      rawScore: row.amlRiskScore ?? '0.0',
      riskLabelKey: row.amlRiskLabelKey ?? 'Safe',
      isQueryFailed: isFailed,
      translate,
    }),
    _source: row,
  };
}

export function riskControlAmlQueryGridSourceRow(item: DataGridItem): PaymentEngineRecordRow {
  return item._source as PaymentEngineRecordRow;
}