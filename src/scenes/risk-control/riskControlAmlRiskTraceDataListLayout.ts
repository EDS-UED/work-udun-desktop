import { AML_EMBEDDED_DATA_LIST_EMPTY_BODY_HEIGHT } from './riskControlAmlEmbeddedDataListLayout';

/** EgDataGrid 表头 / 行高（与 EDS DataGrid 默认一致；勿用 EgDataList Xl 66px）。 */
export const AML_RISK_TRACE_DATA_GRID_HEADER_HEIGHT_PX = 32;
export const AML_RISK_TRACE_DATA_GRID_ROW_HEIGHT_PX = 40;

export function computeAmlRiskTraceDataGridEmbeddedHeight(rowCount: number): number {
  if (rowCount <= 0) {
    return (
      AML_RISK_TRACE_DATA_GRID_HEADER_HEIGHT_PX + AML_EMBEDDED_DATA_LIST_EMPTY_BODY_HEIGHT
    );
  }
  return (
    AML_RISK_TRACE_DATA_GRID_HEADER_HEIGHT_PX
    + rowCount * AML_RISK_TRACE_DATA_GRID_ROW_HEIGHT_PX
  );
}

/** @deprecated 非 EgDataGrid 场景勿用；风险追溯内嵌表用 computeAmlRiskTraceDataGridEmbeddedHeight。 */
export {
  AML_EMBEDDED_DATA_LIST_COLUMN_HEIGHT as AML_RISK_TRACE_DATA_LIST_COLUMN_HEIGHT,
  AML_EMBEDDED_DATA_LIST_HEADER_HEIGHT as AML_RISK_TRACE_DATA_LIST_HEADER_HEIGHT,
} from './riskControlAmlEmbeddedDataListLayout';

export const AML_RISK_TRACE_ENTITY_TAGS_MIN_WIDTH = '280px';
export const AML_RISK_TRACE_EXPOSURE_TYPE_MIN_WIDTH = '140px';
export const AML_RISK_TRACE_FUNDS_COMBO_MIN_WIDTH = '200px';

/** 详情 Popup 内列表正文区上限（超出则 EgDataList tableContentScrollY + 表头 sticky）。 */
export const AML_RISK_TRACE_EMBEDDED_LIST_SHELL_HEIGHT_PX = 300;
