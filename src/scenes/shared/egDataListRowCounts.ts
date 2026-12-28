/**
 * EgDataList 种子行数（work.mdc §7.4）。**仅常量，禁止 import 业务模块**，避免与 `egDataListMockData` 循环依赖。
 */

/** 全站 EgDataList 种子默认行数（仍用 EgDataList 的列表 · 内嵌子表未迁 Grid 时）。 */
export const EG_DATA_LIST_DEFAULT_ROW_COUNT = 8;

/** EgDataGrid 主列表 / 内嵌 Grid 子表默认种子行数（分页 Total N · 筛选扫描对齐 mock 全量）。 */
export const EG_DATA_GRID_DEFAULT_ROW_COUNT = 13;

/** 详情 / Popup 内嵌 EgDataGrid 子表（与 {@link EG_DATA_GRID_DEFAULT_ROW_COUNT} 同义）。 */
export const EG_DATA_LIST_EMBEDDED_TABLE_ROW_COUNT = EG_DATA_GRID_DEFAULT_ROW_COUNT;

/**
 * 模块级行数：默认 8；QA / 状态全集 / 固定 rowIndex 放不下时在此登记（须同步 Shell Debug · verify）。
 * 行数须 ≥ 该模块所有 `*_DEMO_ROW_INDEX` / showcase 上限 + 1。
 */
export const EG_DATA_LIST_TASKS_SIGNING_ROW_COUNT = 21;
export const EG_DATA_LIST_TRANSACTION_RECORDS_ROW_COUNT = EG_DATA_GRID_DEFAULT_ROW_COUNT;
export const EG_DATA_LIST_RISK_CONTROL_LOGS_ROW_COUNT = EG_DATA_LIST_DEFAULT_ROW_COUNT;