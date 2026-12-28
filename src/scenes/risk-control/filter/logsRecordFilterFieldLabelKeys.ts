/** 风控日志 EgFilter 字段 i18n labelKey 真源。 */
export const LOGS_RECORD_FILTER_FIELD_LABEL_KEYS = {
  logStrategyNumber: 'Rule Number',
  logOperator: 'Operator',
  logEvent: 'Type',
  createdAt: 'Time',
} as const;

export type LogsRecordFilterFieldId = keyof typeof LOGS_RECORD_FILTER_FIELD_LABEL_KEYS;