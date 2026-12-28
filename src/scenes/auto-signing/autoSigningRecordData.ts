import { EG_DATA_GRID_DEFAULT_ROW_COUNT } from '@/scenes/shared/egDataListRowCounts';
import { buildPaymentEngineRecordRows } from '@/scenes/payment-engine/paymentEngineOrderRecordData';
import type { PaymentEngineRecordRow } from '@/scenes/payment-engine/paymentEngineRecordConfigs';
import { buildWaasStandardRecordRows } from '@/scenes/waas-project/waasStandardRecordData';
import {
  AUTO_SIGNING_EXECUTION_RECORD_MENU_ITEM,
  AUTO_SIGNING_LOG_MENU_ITEM,
  AUTO_SIGNING_RULE_CONFIGURATION_MENU_ITEM,
} from './autoSigningMenuData';

export function resolveAutoSigningRecordRowCount(_menuItem?: string): number {
  return EG_DATA_GRID_DEFAULT_ROW_COUNT;
}

function buildExecutionRecordRow(rowIndex: number): PaymentEngineRecordRow {
  const base = buildPaymentEngineRecordRows('Order Record', EG_DATA_GRID_DEFAULT_ROW_COUNT)[rowIndex]
    ?? buildPaymentEngineRecordRows('Order Record', 1)[0]!;
  return {
    ...base,
    id: `AS-EX-${String(rowIndex + 1).padStart(4, '0')}`,
    merchantOrderId: `AS-M-${String(rowIndex + 1).padStart(4, '0')}`,
  };
}

function buildLogRow(rowIndex: number): PaymentEngineRecordRow {
  const createdAt = `2026-08-${String(18 - (rowIndex % 8)).padStart(2, '0')} 12:2${rowIndex}:08`;
  return {
    id: `AS-LOG-${String(rowIndex + 1).padStart(4, '0')}`,
    merchantOrderId: `AS-LOG-${String(rowIndex + 1).padStart(4, '0')}`,
    status: 'success',
    createdAt,
    receivedAmount: '0',
    receivedSymbol: 'USDT',
    orderAmount: '0',
    orderSymbol: 'USDT',
    logOperatorName: rowIndex % 2 === 0 ? 'Dana' : 'Evan',
    logActionKey: rowIndex % 3 === 0 ? 'created Policy' : 'Enabled',
    logStrategyName: `Auto Sign ${rowIndex + 1}`,
    logTypeKey: rowIndex % 2 === 0 ? 'Policy' : 'Automation',
  };
}

export function buildAutoSigningRecordRows(
  menuItem: string,
  count = resolveAutoSigningRecordRowCount(menuItem),
): PaymentEngineRecordRow[] {
  if (menuItem === AUTO_SIGNING_RULE_CONFIGURATION_MENU_ITEM) {
    return buildWaasStandardRecordRows(AUTO_SIGNING_RULE_CONFIGURATION_MENU_ITEM, count);
  }
  if (menuItem === AUTO_SIGNING_EXECUTION_RECORD_MENU_ITEM) {
    return Array.from({ length: count }, (_, rowIndex) => buildExecutionRecordRow(rowIndex));
  }
  if (menuItem === AUTO_SIGNING_LOG_MENU_ITEM) {
    return Array.from({ length: count }, (_, rowIndex) => buildLogRow(rowIndex));
  }
  return [];
}
