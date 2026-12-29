import type {
  DataGridColumn,
  DataGridColumnAlign,
  DataGridItem,
  DataGridRowAction,
} from '@eds/desktop-components';
import { formatGroupedTrimmedAmount } from '@/utils/formatGroupedDisplay';
import type {
  PaymentEngineRecordColumnConfig,
  PaymentEngineRecordRow,
} from '@/scenes/payment-engine/paymentEngineRecordConfigs';
import { buildPaymentEngineRecordStatusCustomize } from '@/scenes/payment-engine/paymentEngineRecordStatusCustomize';
import {
  resolveManageMemberStatusKey,
  resolveManageMemberStatusLabelKey,
} from '@/scenes/manage/member/manageMemberStatusLabels';
import {
  buildDataGridIndexColumn,
  DATA_GRID_COLUMN_WIDTH,
  parseDataListMinWidthPx,
} from './dataGridColumnWidths';
import {
  isDeveloperErrorCallbackWebhookPushMenuItem,
  isDeveloperHistoryCallbackWebhookPushMenuItem,
  isDeveloperWebhookPushGridMenuItem,
} from '@/scenes/manage/manageMenuData';
import { formatDataListTimeColumnTitle } from '@/scenes/shared/dataListTimeLabelKeys';
import { autoRuleListScopeDisplayText } from '@/scenes/risk-control/auto-rule/formatAutoRuleListScopeDisplay';

/** 开发者 Webhook 推送 · 推送方式列（自名称 / 事件列合计让出 128px）。 */
const DEVELOPER_WEBHOOK_PUSH_METHOD_COLUMN_WIDTH = 128;
const DEVELOPER_WEBHOOK_PUSH_EVENT_WIDTH_SHARE_FOR_METHOD = 44;

/** 开发者 Webhook 推送 · 事件 / 状态列宽偏移（名称列吸收余宽，等价于名称 ± 对应合计）。 */
const DEVELOPER_WEBHOOK_PUSH_ERROR_EVENT_WIDTH = DATA_GRID_COLUMN_WIDTH.custom + 100;
const DEVELOPER_WEBHOOK_PUSH_HISTORY_EVENT_WIDTH =
  DATA_GRID_COLUMN_WIDTH.custom
  + 50
  - DEVELOPER_WEBHOOK_PUSH_EVENT_WIDTH_SHARE_FOR_METHOD;
const DEVELOPER_WEBHOOK_PUSH_HISTORY_STATUS_WIDTH = DATA_GRID_COLUMN_WIDTH.status + 30;

function resolveDeveloperWebhookPushEventColumnWidth(menuItem?: string): number {
  if (isDeveloperErrorCallbackWebhookPushMenuItem(menuItem ?? '')) {
    return DEVELOPER_WEBHOOK_PUSH_ERROR_EVENT_WIDTH;
  }
  if (isDeveloperHistoryCallbackWebhookPushMenuItem(menuItem ?? '')) {
    return DEVELOPER_WEBHOOK_PUSH_HISTORY_EVENT_WIDTH;
  }
  return DATA_GRID_COLUMN_WIDTH.custom;
}

function resolveDeveloperWebhookPushStatusColumnWidth(menuItem?: string): number {
  if (isDeveloperHistoryCallbackWebhookPushMenuItem(menuItem ?? '')) {
    return DEVELOPER_WEBHOOK_PUSH_HISTORY_STATUS_WIDTH;
  }
  return DATA_GRID_COLUMN_WIDTH.status;
}

const ACTION_COLUMN_KEYS = new Set([
  'refundActions',
  'paymentExceptionActions',
  'callbackActions',
  'ruleActions',
  'subAddressActions',
  'processingActions',
  'apiCollectionActions',
  'policyActions',
  'automationActions',
  'addressBookActions',
  'logActions',
  'autoRuleActions',
  'webhookConfigActions',
  'webhookPushActions',
  'roleActions',
  'memberActions',
  'teamApiActions',
]);

const TIME_KEYS = new Set([
  'createdAt',
  'createdTime',
  'callbackTime',
  'webhookPushTime',
  'amlQueryTime',
  'memberJoinedTime',
  'taskDateRange',
]);

const STATUS_KEYS = new Set([
  'status',
  'bulkState',
  'refundState',
  'callbackStatus',
  'ruleEnabled',
  'roleEnabled',
  'webhookEnabled',
  'teamApiEnabled',
  'memberStatus',
  'webhookPushStatus',
  'taskStatus',
  'logType',
]);

const AMOUNT_KEYS = new Set([
  'receivedAmount',
  'orderAmount',
  'orderAmounts',
  'settlementAmounts',
  'bulkAmount',
  'refundAmount',
  'callbackAmount',
  'callbackAmountTime',
  'callbackAmountBusinessType',
  'processingAmount',
  'taskAmount',
  'taskCurrencyId',
]);

const SERIAL_KEYS = new Set([
  'orderIds',
  'settlementNumber',
  'ruleNameId',
  'webhookNameId',
  'thirdPartyReference',
  'collectionBusinessId',
  'taskCount',
]);

function columnAlign(column: PaymentEngineRecordColumnConfig): DataGridColumnAlign {
  if (column.align === 'end') return 'right';
  if (column.align === 'center') return 'center';
  return 'left';
}

function inferType(key: string): DataGridColumn['type'] {
  if (TIME_KEYS.has(key) || key.endsWith('Time') || key.endsWith('At')) return 'time';
  if (STATUS_KEYS.has(key)) return 'status';
  if (AMOUNT_KEYS.has(key)) return 'amount';
  if (SERIAL_KEYS.has(key)) return 'serial';
  if (key === 'callbackUrl') return undefined;
  return undefined;
}

function inferSecondaryType(column: PaymentEngineRecordColumnConfig): DataGridColumn['type'] {
  const label = column.secondaryLabelKey ?? '';
  if (/time|date/i.test(label) || label.endsWith('At')) return 'time';
  if (AMOUNT_KEYS.has(column.key) || /amount/i.test(label)) return 'amount';
  if (SERIAL_KEYS.has(column.key) || /id|number|hash/i.test(label)) return 'serial';
  return inferType(`${column.key}Secondary`);
}

function inferWidth(
  key: string,
  column: PaymentEngineRecordColumnConfig,
  split: boolean,
  type = inferType(key),
): number {
  if (type === 'time') return DATA_GRID_COLUMN_WIDTH.time;
  if (type === 'status') return DATA_GRID_COLUMN_WIDTH.status;
  if (type === 'amount') return DATA_GRID_COLUMN_WIDTH.amount;
  if (type === 'serial') return DATA_GRID_COLUMN_WIDTH.serial;
  if (isAddressLikeColumnKey(key) || isAddressLikeColumnKey(column.key)) {
    return DATA_GRID_COLUMN_WIDTH.address;
  }
  const base = parseDataListMinWidthPx(column.width ?? column.minWidth);
  return split ? Math.max(DATA_GRID_COLUMN_WIDTH.custom, Math.round(base / 2)) : Math.max(base, DATA_GRID_COLUMN_WIDTH.custom);
}

function isAddressLikeColumnKey(key: string): boolean {
  return /address|sender|receiver|hash|callbackUrl/i.test(key);
}

export function isPaymentEngineActionColumnKey(key: string): boolean {
  return ACTION_COLUMN_KEYS.has(key);
}

export function paymentEngineRecordHasActionColumn(
  columns: readonly PaymentEngineRecordColumnConfig[],
): boolean {
  return columns.some((column) => isPaymentEngineActionColumnKey(column.key));
}

function paymentEngineDataGridColumnTitle(
  translate: (key: string) => string,
  labelKey: string,
): string {
  return formatDataListTimeColumnTitle(translate, labelKey);
}

export function buildPaymentEngineDataGridColumns(
  columns: readonly PaymentEngineRecordColumnConfig[],
  translate: (key: string) => string,
  menuItem?: string,
): DataGridColumn[] {
  const next: DataGridColumn[] = [buildDataGridIndexColumn()];
  const developerWebhookPushGrid = isDeveloperWebhookPushGridMenuItem(menuItem ?? '');

  for (const column of columns) {
    if (isPaymentEngineActionColumnKey(column.key)) continue;

    const split = column.headerKind === 'combo' && Boolean(column.secondaryLabelKey);

    if (developerWebhookPushGrid && column.key === 'webhookPushName') {
      next.push({
        key: column.key,
        label: paymentEngineDataGridColumnTitle(translate, column.labelKey),
        type: 'custom',
        width: DATA_GRID_COLUMN_WIDTH.custom,
        align: columnAlign(column),
        sortable: Boolean(column.sortable),
      });
      continue;
    }

    if (developerWebhookPushGrid && column.key === 'webhookPushEvent') {
      next.push({
        key: column.key,
        label: paymentEngineDataGridColumnTitle(translate, column.labelKey),
        type: 'custom',
        width: resolveDeveloperWebhookPushEventColumnWidth(menuItem),
        align: columnAlign(column),
        sortable: Boolean(column.sortable),
      });
      continue;
    }

    if (developerWebhookPushGrid && column.key === 'webhookPushMethod') {
      next.push({
        key: column.key,
        label: paymentEngineDataGridColumnTitle(translate, column.labelKey),
        type: 'custom',
        width: DEVELOPER_WEBHOOK_PUSH_METHOD_COLUMN_WIDTH,
        align: columnAlign(column),
        sortable: Boolean(column.sortable),
      });
      continue;
    }

    if (developerWebhookPushGrid && column.key === 'webhookPushStatus') {
      next.push({
        key: column.key,
        label: paymentEngineDataGridColumnTitle(translate, column.labelKey),
        type: 'custom',
        width: resolveDeveloperWebhookPushStatusColumnWidth(menuItem),
        align: columnAlign(column),
        sortable: Boolean(column.sortable),
      });
      continue;
    }

    if (developerWebhookPushGrid && column.key === 'webhookPushTime') {
      next.push({
        key: column.key,
        label: paymentEngineDataGridColumnTitle(translate, column.labelKey),
        type: 'custom',
        width: DATA_GRID_COLUMN_WIDTH.time,
        align: columnAlign(column),
        sortable: Boolean(column.sortable),
      });
      continue;
    }

    const isLogsEventColumn = menuItem === 'Logs' && column.key === 'logEvent';
    next.push({
      key: split ? `${column.key}__primary` : column.key,
      label: paymentEngineDataGridColumnTitle(translate, column.labelKey),
      type: isLogsEventColumn ? 'custom' : inferType(column.key),
      width: isLogsEventColumn
        ? parseDataListMinWidthPx(column.width ?? column.minWidth, DATA_GRID_COLUMN_WIDTH.custom)
        : inferWidth(column.key, column, split),
      align: columnAlign(column),
      sortable: Boolean(column.sortable),
    });

    if (split && column.secondaryLabelKey) {
      const secondaryType = inferSecondaryType(column);
      next.push({
        key: `${column.key}__secondary`,
        label: paymentEngineDataGridColumnTitle(translate, column.secondaryLabelKey),
        type: secondaryType,
        width: inferWidth(column.key, column, true, secondaryType),
        align: column.comboAlignEnd ? 'right' : columnAlign(column),
        sortable: Boolean(column.secondarySortable),
      });
    }
  }

  return next;
}

/** EgDataGrid 操作列占位（AppSceneDataGrid 追加 action 列前预估宽）。 */
const DATA_GRID_ACTION_COLUMN_RESERVE_PX = 72;

/** 开发者 Webhook 推送：仅 Webhook 名称列吸收表格可用余宽。 */
export function expandDeveloperWebhookPushNameColumn(
  columns: DataGridColumn[],
  containerWidth: number,
  options?: { reserveActionColumn?: boolean; actionColumnWidth?: number },
): DataGridColumn[] {
  if (!Number.isFinite(containerWidth) || containerWidth <= 0) return columns;
  const hasName = columns.some((column) => column.key === 'webhookPushName');
  if (!hasName) return columns;

  let fixedWidth = 0;
  for (const column of columns) {
    if (column.key === 'webhookPushName') continue;
    if (column.type === 'action') {
      fixedWidth += column.width && column.width > 0 ? column.width : DATA_GRID_ACTION_COLUMN_RESERVE_PX;
      continue;
    }
    fixedWidth += column.width && column.width > 0 ? column.width : DATA_GRID_COLUMN_WIDTH.custom;
  }
  if (options?.reserveActionColumn && !columns.some((column) => column.type === 'action')) {
    fixedWidth += options.actionColumnWidth && options.actionColumnWidth > 0
      ? options.actionColumnWidth
      : DATA_GRID_ACTION_COLUMN_RESERVE_PX;
  }

  const nameWidth = Math.max(
    DATA_GRID_COLUMN_WIDTH.custom,
    Math.floor(containerWidth - fixedWidth),
  );
  return columns.map((column) =>
    column.key === 'webhookPushName' ? { ...column, width: nameWidth } : column,
  );
}

const RISK_CONTROL_LOGS_EVENT_COLUMN_MIN_PX = 646;

/** 风控 AML 日志：事件列吸收 EgDataGrid 可用宽（无操作列）。 */
export function expandRiskControlLogsEventColumn(
  columns: DataGridColumn[],
  containerWidth: number,
): DataGridColumn[] {
  if (!Number.isFinite(containerWidth) || containerWidth <= 0) return columns;
  if (!columns.some((column) => column.key === 'logEvent')) return columns;

  let fixedWidth = 0;
  for (const column of columns) {
    if (column.key === 'logEvent') continue;
    fixedWidth += column.width && column.width > 0 ? column.width : DATA_GRID_COLUMN_WIDTH.custom;
  }

  const eventWidth = Math.max(
    RISK_CONTROL_LOGS_EVENT_COLUMN_MIN_PX,
    Math.floor(containerWidth - fixedWidth),
  );
  return columns.map((column) =>
    column.key === 'logEvent' ? { ...column, width: eventWidth } : column,
  );
}

function text(value: unknown): string {
  if (value == null) return '';
  return String(value).trim();
}

function amountText(amount: unknown, symbol?: string): string {
  const raw = text(amount);
  if (!raw) return '';
  const grouped = formatGroupedTrimmedAmount(raw);
  const unit = text(symbol);
  return unit ? `${grouped} ${unit}` : grouped;
}

function enabledText(enabled: boolean | undefined, translate: (key: string) => string): string {
  return translate(enabled ? 'Enabled' : 'Disabled');
}

function statusText(
  row: PaymentEngineRecordRow,
  menuItem: string,
  translate: (key: string) => string,
): string {
  const customize = buildPaymentEngineRecordStatusCustomize(row, menuItem);
  const label = text(customize.label);
  return label ? translate(label) : text(row.status);
}

function resolvePrimary(
  row: PaymentEngineRecordRow,
  key: string,
  menuItem: string,
  translate: (key: string) => string,
): string {
  switch (key) {
    case 'orderIds':
      return text(row.id);
    case 'status':
    case 'bulkState':
    case 'refundState':
    case 'taskStatus':
      return statusText(row, menuItem, translate);
    case 'createdAt':
    case 'createdTime':
    case 'callbackTime':
    case 'webhookPushTime':
    case 'memberJoinedTime':
      return text(row.createdAt);
    case 'orderAmounts':
      return amountText(row.receivedAmount, row.receivedSymbol);
    case 'receivedAmount':
      return amountText(row.receivedAmount, row.receivedSymbol);
    case 'orderAmount':
    case 'bulkAmount':
    case 'refundAmount':
    case 'processingAmount':
    case 'taskAmount':
    case 'taskCurrencyId':
    case 'callbackAmount':
    case 'callbackAmountTime':
    case 'callbackAmountBusinessType':
      return amountText(row.orderAmount, row.orderSymbol ?? row.currencySymbol);
    case 'settlementMeta':
      return text(row.id);
    case 'settlementAddress':
      return text(row.walletToAddress);
    case 'settlementAmounts':
      return amountText(row.orderAmount, row.orderSymbol);
    case 'bulkMeta':
      return text(row.bulkTransferId ?? row.id);
    case 'refundMeta':
      return text(row.refundId ?? row.id);
    case 'paymentExceptionMeta':
      return text(row.paymentExceptionId ?? row.id);
    case 'callbackSender':
      return text(row.walletFromAddress);
    case 'callbackReceiver':
    case 'addressBookAddress':
      return text(row.walletToAddress);
    case 'callbackEvent':
      return text(row.callbackEventId ?? row.id);
    case 'callbackUrl':
    case 'callbackAddressTime':
      return text(row.callbackUrl);
    case 'callbackStatus':
      return row.callbackStatus ? translate(row.callbackStatus === 'ignore' ? 'Ignore' : 'Normal') : '';
    case 'callbackBusinessTypeAddress':
    case 'callbackBusinessTypeUrl':
    case 'collectionBusinessId':
    case 'businessType':
      return row.businessTypeKey ? translate(row.businessTypeKey) : text(row.merchantOrderId);
    case 'transactionType':
    case 'transactionTypeTxHash':
      return row.transactionTypeKey ? translate(row.transactionTypeKey) : text(row.merchantOrderId);
    case 'payoutType':
      return row.payoutTypeKey ? translate(row.payoutTypeKey) : '';
    case 'thirdPartyReference':
      return text(row.thirdPartyBusinessNo ?? row.merchantOrderId);
    case 'ruleNameId':
      return text(row.ruleName ?? row.id);
    case 'collectionCurrencyRange':
      return text(row.currencySymbol ?? row.orderSymbol);
    case 'ruleEnabled':
    case 'roleEnabled':
    case 'webhookEnabled':
    case 'teamApiEnabled':
      return enabledText(row.ruleEnabled, translate);
    case 'ruleCreatorTime':
    case 'roleCreatorTime':
    case 'teamApiCreatorTime':
    case 'webhookCreatorTime':
      return text(row.logOperatorName);
    case 'subAddressMeta':
      return text(row.walletFromAddress ?? row.walletToAddress);
    case 'processingMeta':
    case 'collectionHistoryMeta':
      return text(row.createdAt);
    case 'taskCount':
      return text(row.collectionId ?? row.taskTransactionCount ?? row.id);
    case 'taskDateRange':
      return text(row.taskStartAt ?? row.createdAt);
    case 'policyTypeWeight':
    case 'policyType':
      return row.policyTypeKey ? translate(row.policyTypeKey) : '';
    case 'policyWeight':
      return text(row.policyWeight);
    case 'automationType':
      return row.automationTypeKey ? translate(row.automationTypeKey) : '';
    case 'crypto':
      return text(row.currencySymbol ?? row.orderSymbol);
    case 'logEvent': {
      const operator = text(row.logOperatorName);
      const action = row.logActionKey ? translate(row.logActionKey) : '';
      const target = text(row.logWebhookName ?? row.logStrategyName ?? row.ruleName);
      return [operator, action, target].filter(Boolean).join(' ');
    }
    case 'logType':
      return row.logTypeKey ? translate(row.logTypeKey) : '';
    case 'amlAddressRequester':
      return text(row.amlTargetValue);
    case 'amlServiceProvider':
      return text(row.amlServiceProvider);
    case 'amlQueryTime':
      return text(row.amlQueryTimeDisplay ?? row.createdAt);
    case 'amlRiskScore':
      return text(row.amlRiskScore);
    case 'autoRuleWaasProject':
      return autoRuleListScopeDisplayText(row, translate);
    case 'autoRuleServiceProvider':
      return text(row.autoRuleServiceProvider);
    case 'autoRuleProviderScope':
      return text(row.autoRuleServiceProvider);
    case 'webhookNameId':
    case 'webhookNameEvent':
    case 'webhookPushName':
      return text(row.ruleName ?? row.id);
    case 'webhookEvent':
    case 'webhookPushEvent':
      return row.webhookEventKey ? translate(row.webhookEventKey) : '';
    case 'webhookPushStatus': {
      if (!row.webhookPushStatusKey) return '';
      if (row.webhookPushStatusKey === 'failed') return translate('Failed');
      if (row.webhookPushStatusKey === 'ignore') return translate('Ignore');
      return translate('Success');
    }
    case 'roleName':
    case 'teamApiNameKey':
      return text(row.ruleName);
    case 'teamApiPermissions':
      return row.teamApiPermissionsKey ? translate(row.teamApiPermissionsKey) : '';
    case 'memberNicknameEmail':
      return text(row.logOperatorName ?? row.id);
    case 'memberRole':
      return text(row.ruleName);
    case 'memberStatus':
      return translate(resolveManageMemberStatusLabelKey(resolveManageMemberStatusKey(row.manageMemberStatusKey)));
    default: {
      const record = row as Record<string, unknown>;
      return text(record[key] ?? row.id);
    }
  }
}

function resolveSecondary(
  row: PaymentEngineRecordRow,
  key: string,
  menuItem: string,
  translate: (key: string) => string,
): string {
  switch (key) {
    case 'orderIds':
      return text(row.merchantOrderId);
    case 'orderAmounts':
      return amountText(row.orderAmount, row.orderSymbol);
    case 'settlementMeta':
    case 'bulkMeta':
    case 'refundMeta':
    case 'paymentExceptionMeta':
    case 'processingMeta':
    case 'collectionHistoryMeta':
      return text(row.createdAt);
    case 'settlementAmounts':
      return amountText(row.receivedAmount, row.receivedSymbol);
    case 'callbackAmountTime':
    case 'callbackAddressTime':
      return text(row.createdAt);
    case 'callbackAmountBusinessType':
      return row.businessTypeKey ? translate(row.businessTypeKey) : '';
    case 'callbackBusinessTypeAddress':
      return text(row.walletToAddress);
    case 'callbackBusinessTypeUrl':
      return text(row.callbackUrl);
    case 'transactionTypeTxHash':
      return text(row.txHash);
    case 'thirdPartyReference':
      return text(row.createdAt);
    case 'ruleNameId':
      return text(row.ruleNumber ?? row.id);
    case 'collectionCurrencyRange':
      return row.collectionAmountRangeKey
        ? translate(row.collectionAmountRangeKey)
        : text(row.collectionAmountRangeKey);
    case 'ruleCreatorTime':
    case 'roleCreatorTime':
    case 'teamApiCreatorTime':
    case 'webhookCreatorTime':
      return text(row.createdAt);
    case 'subAddressMeta':
      return amountText(
        row.subAddressAvailableAmount ?? row.subAddressBalance,
        row.currencySymbol ?? row.orderSymbol,
      );
    case 'autoRuleProviderScope':
      return autoRuleListScopeDisplayText(row, translate);
    case 'policyTypeWeight':
      return text(row.policyWeight);
    case 'webhookNameId':
      return text(row.id);
    case 'webhookNameEvent':
      return row.webhookEventKey ? translate(row.webhookEventKey) : '';
    case 'teamApiNameKey':
      return text(row.teamApiKeyMasked);
    case 'memberNicknameEmail':
      return text(row.webhookCreatorEmail ?? row.webhookCreatorDisplay);
    case 'taskCount':
      return text(row.taskTransactionCount);
    case 'taskDateRange':
      return text(row.taskEndAt);
    case 'taskCurrencyId':
      return text(row.collectionId ?? row.id);
    case 'amlAddressRequester':
      return text(row.amlRequesterName);
    case 'amlRiskScore':
      return row.amlRiskLabelKey ? translate(row.amlRiskLabelKey) : '';
    default:
      return resolvePrimary(row, key, menuItem, translate);
  }
}

export function toPaymentEngineDataGridItem(
  row: PaymentEngineRecordRow,
  columns: readonly PaymentEngineRecordColumnConfig[],
  menuItem: string,
  translate: (key: string) => string,
): DataGridItem {
  const item: DataGridItem = {
    id: row.id,
    _source: row,
  };

  for (const column of columns) {
    if (isPaymentEngineActionColumnKey(column.key)) continue;
    const split = column.headerKind === 'combo' && Boolean(column.secondaryLabelKey);
    if (split) {
      item[`${column.key}__primary`] = resolvePrimary(row, column.key, menuItem, translate);
      item[`${column.key}__secondary`] = resolveSecondary(row, column.key, menuItem, translate);
    } else {
      item[column.key] = resolvePrimary(row, column.key, menuItem, translate);
    }
  }

  return item;
}

export function paymentEngineDataGridSourceRow(item: DataGridItem): PaymentEngineRecordRow {
  return item._source as PaymentEngineRecordRow;
}

export function buildPaymentEngineDataGridMoreActions(
  menuItem: string,
  columns: readonly PaymentEngineRecordColumnConfig[],
  translate: (key: string) => string,
): DataGridRowAction[] {
  if (!paymentEngineRecordHasActionColumn(columns)) return [];

  if (menuItem === 'Callback Error') {
    return [
      { key: 'ignore', label: translate('Ignore') },
      { key: 'push-order', label: translate('Push Order') },
    ];
  }
  if (menuItem === 'Member') {
    return [
      { key: 'edit', label: translate('Edit') },
      { key: 'delete', label: translate('Delete'), danger: true },
    ];
  }
  if (menuItem === 'Webhook Config' || menuItem === 'Webhook Configuration') {
    return [
      { key: 'edit', label: translate('Edit') },
      { key: 'delete', label: translate('Delete'), danger: true },
    ];
  }
  if (menuItem === 'Push Records' || menuItem === 'Webhook Logs') {
    return [{ key: 'repush', label: translate('Repush') }];
  }

  return [{ key: 'view', label: translate('View') }];
}
