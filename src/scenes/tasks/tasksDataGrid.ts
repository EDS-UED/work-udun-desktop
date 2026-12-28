import type { DataGridColumn, DataGridItem } from '@eds/desktop-components';
import { formatGroupedTrimmedAmount } from '@/utils/formatGroupedDisplay';
import { DATA_GRID_COLUMN_WIDTH } from '@/scenes/shared/data-grid/dataGridColumnWidths';
import { buildAmountRowValues } from './list-field/tasksListFieldAmountRowData';
import { buildApplicationTimeSecondaryValue } from './list-field/businessTypeDisplay';
import { buildBusinessTypeSecondaryLabel } from './list-field/businessTypeDisplay';
import { buildGeneralStructureRowValues } from './list-field/tasksListFieldGeneralStructureRowData';
import { buildStatusRowValues } from './list-field/tasksListFieldStatusRowData';
import { buildTasksListFieldCurrencyCustomize } from './list-field/tasksListFieldCurrencyDefaults';
import { buildTransferTypeRowValues } from './list-field/tasksListFieldBusinessTypeRowData';

export function buildTasksDataGridColumns(options: {
  menuItem: string;
  translate: (key: string) => string;
  showStatusColumn: boolean;
  showActionColumn: boolean;
  isSentRequestMenu: boolean;
}): DataGridColumn[] {
  const { menuItem, translate, showStatusColumn, isSentRequestMenu } = options;
  const columns: DataGridColumn[] = [
    {
      key: 'index',
      label: '#',
      type: 'index',
      width: DATA_GRID_COLUMN_WIDTH.index,
      fixed: 'left',
    },
  ];

  if (isSentRequestMenu) {
    columns.push(
      { key: 'amount', label: translate('Amount'), type: 'amount', width: DATA_GRID_COLUMN_WIDTH.amount },
      { key: 'operationType', label: translate('Operation Type'), width: DATA_GRID_COLUMN_WIDTH.custom },
      { key: 'createdTime', label: translate('Created Time'), type: 'time', width: DATA_GRID_COLUMN_WIDTH.time },
      { key: 'receiver', label: translate('Receiver'), width: DATA_GRID_COLUMN_WIDTH.receiver },
      { key: 'sender', label: translate('Sender'), width: DATA_GRID_COLUMN_WIDTH.sender },
      { key: 'status', label: translate('Approval Progress'), type: 'status', width: DATA_GRID_COLUMN_WIDTH.status, align: 'center' },
    );
    return columns;
  }

  columns.push(
    { key: 'initiator', label: translate('Initiator'), width: DATA_GRID_COLUMN_WIDTH.initiator },
    { key: 'applicationTime', label: translate('Application Time'), type: 'time', width: DATA_GRID_COLUMN_WIDTH.time },
    { key: 'amount', label: translate('Amount'), type: 'amount', width: DATA_GRID_COLUMN_WIDTH.amount, sortable: true },
    { key: 'currency', label: translate('Currency'), width: DATA_GRID_COLUMN_WIDTH.custom },
    { key: 'receiver', label: translate('Receiver'), width: DATA_GRID_COLUMN_WIDTH.receiver },
    { key: 'businessType', label: translate('Business Type'), width: DATA_GRID_COLUMN_WIDTH.custom },
    { key: 'businessSource', label: translate('Source'), width: DATA_GRID_COLUMN_WIDTH.custom },
  );

  if (showStatusColumn) {
    columns.push({
      key: 'status',
      label: translate('Status'),
      type: 'status',
      width: DATA_GRID_COLUMN_WIDTH.status,
      align: 'center',
    });
  }

  void menuItem;
  return columns;
}

export function toTasksDataGridItem(
  row: Record<string, unknown>,
  menuItem: string,
  translate: (key: string) => string,
): DataGridItem {
  const rowIndex = Number(row.id);
  const amount = buildAmountRowValues(rowIndex, menuItem);
  const currency = buildTasksListFieldCurrencyCustomize(rowIndex, '', menuItem);
  const initiator = buildGeneralStructureRowValues(rowIndex);
  const status = buildStatusRowValues(rowIndex, menuItem);
  const transfer = buildTransferTypeRowValues(rowIndex);
  const businessSecondary = buildBusinessTypeSecondaryLabel(rowIndex);

  return {
    id: String(row.id),
    _source: row,
    amount: `${formatGroupedTrimmedAmount(amount.cryptoValue)} ${amount.cryptoSymbol}`,
    operationType: translate(transfer.value),
    createdTime: buildApplicationTimeSecondaryValue(rowIndex),
    applicationTime: initiator.secondaryValue ?? buildApplicationTimeSecondaryValue(rowIndex),
    initiator: initiator.value,
    currency: String(currency.symbol ?? ''),
    receiver: String(currency.toAddress1 ?? ''),
    sender: String(currency.fromAddress1 ?? initiator.value),
    businessType: translate(transfer.value),
    businessSource: translate(businessSecondary),
    status: translate(status.label),
  };
}

export function tasksDataGridSourceRow(item: DataGridItem): Record<string, unknown> {
  return (item._source as Record<string, unknown>) ?? { id: item.id };
}
