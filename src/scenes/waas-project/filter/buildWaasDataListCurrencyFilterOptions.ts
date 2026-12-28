import type { EgFilterFieldCurrencyOption } from '@eds/desktop-components';
import { buildDataListCurrencyFilterOptionsFromRows } from '../../shared/buildDataListCurrencyFilterOptionsFromRows';
import { buildWaasDataListFilterMockRows } from './buildWaasDataListFilterMockRows';
import type { WaasSubAddressCurrencySelection } from '../waasSubAddressCurrencyPickerData';

/** 从 WaaS 列表 mock 行扫描币种列，生成 EgFilter 币种选项。 */
export function buildWaasDataListCurrencyFilterOptions(
  rowCount: number,
  menuItem: string,
  subAddressCurrency?: WaasSubAddressCurrencySelection,
): EgFilterFieldCurrencyOption[] {
  const safeRowCount = Math.max(0, rowCount);
  const rows = buildWaasDataListFilterMockRows(menuItem, safeRowCount, subAddressCurrency);
  return buildDataListCurrencyFilterOptionsFromRows(rows);
}
