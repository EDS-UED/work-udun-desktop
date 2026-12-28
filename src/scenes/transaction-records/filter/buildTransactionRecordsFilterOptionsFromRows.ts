import type {
  EgFilterFieldCurrencyOption,
  EgFilterFieldDropdownOption,
} from '@eds/desktop-components';
import type { PaymentEngineRecordRow } from '../../payment-engine/paymentEngineRecordConfigs';
import { buildDataListCurrencyFilterOptionsFromRows } from '../../shared/buildDataListCurrencyFilterOptionsFromRows';
import { uniqueDataListFilterOptions } from '../../shared/dataListFilterOptionUtils';
import {
  TRANSACTION_RECORDS_DEMO_TOTAL,
  buildTransactionRecordRow,
} from '../transactionRecordData';
import type { TransactionRecordRow } from '../transactionRecordTypes';

export type TransactionRecordsFilterRowOptions = {
  currencyOptions: EgFilterFieldCurrencyOption[];
  incomeExpenseTypeOptions: EgFilterFieldDropdownOption[];
};

function adaptRowForCurrencyFilter(
  row: TransactionRecordRow,
): PaymentEngineRecordRow {
  return {
    currencySymbol: row.symbol,
    currencyCryptoName: row.cryptoName,
    currencyShowNetwork: row.showNetwork,
    currencyNetwork: row.networkLabel,
    networkLabel: row.networkLabel,
    orderSymbol: row.symbol,
  } as PaymentEngineRecordRow;
}

export function buildTransactionRecordsFilterOptionsFromRows(
  rowCount = TRANSACTION_RECORDS_DEMO_TOTAL,
): TransactionRecordsFilterRowOptions {
  const safeRowCount = Math.max(0, rowCount);
  const incomeExpenseLabels: string[] = [];
  const currencyRows: PaymentEngineRecordRow[] = [];

  for (let rowIndex = 0; rowIndex < safeRowCount; rowIndex += 1) {
    const row = buildTransactionRecordRow(rowIndex);
    currencyRows.push(adaptRowForCurrencyFilter(row));

    if (row.directionLabel.trim()) incomeExpenseLabels.push(row.directionLabel);
  }

  return {
    currencyOptions: buildDataListCurrencyFilterOptionsFromRows(
      currencyRows,
      (row) => row.currencySymbol ?? row.orderSymbol,
    ),
    incomeExpenseTypeOptions: uniqueDataListFilterOptions(
      'tx-records-income-expense',
      incomeExpenseLabels,
    ),
  };
}
