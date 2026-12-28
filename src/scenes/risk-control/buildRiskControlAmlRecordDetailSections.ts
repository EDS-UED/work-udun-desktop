import {
  createDetailApplyItemRow,
  type DetailItemData,
  type DetailSectionData,
} from '@eds/desktop-components';
import type { PaymentEngineRecordRow } from '@/scenes/payment-engine/paymentEngineRecordConfigs';
import { resolveCryptoNameFromSymbol } from '@/scenes/tasks/list-field/listFieldCryptoResolve';
import { resolveRiskControlAmlAuditLogDetail } from './riskControlAmlAuditLogDetailData';
import { resolveRiskControlAmlQueryRecordDetail } from './riskControlAmlQueryRecordDetailData';

const AML_AUDIT_AMOUNT_CRYPTO_ICON_FALLBACK = 'eds-usdt-tether usd';

export type RiskControlAmlRecordDetailTabKind =
  | 'queryResult'
  | 'riskTrace'
  | 'queryDetail';

export const AML_AUDIT_RISK_HANDLING_MODULE_SECTION_KEYS = {
  root: 'aml-audit-risk-handling',
  addressDisable: 'aml-audit-risk-handling-address-disable',
  webhook: 'aml-audit-risk-handling-webhook',
  alert: 'aml-audit-risk-handling-alert',
} as const;

const AML_AUDIT_RISK_HANDLING_SUBHEADING_ITEM_KEYS = {
  addressDisable: 'aml-audit-risk-handling-subheading-address-disable',
  webhook: 'aml-audit-risk-handling-subheading-webhook',
  alert: 'aml-audit-risk-handling-subheading-alert',
} as const;

function buildAmlAuditRiskHandlingSubheadingItem(
  key: string,
  title: string,
): DetailItemData {
  return {
    ...createDetailApplyItemRow('text', {
      key,
      title,
      value: '',
    }),
    showTitleIcon: false,
  };
}

export const RISK_CONTROL_AML_RECORD_DETAIL_TAB_KINDS: readonly RiskControlAmlRecordDetailTabKind[] = [
  'queryResult',
  'riskTrace',
  'queryDetail',
];

export function resolveRiskControlAmlRecordDetailTabKinds(
  _row?: PaymentEngineRecordRow,
): RiskControlAmlRecordDetailTabKind[] {
  return RISK_CONTROL_AML_RECORD_DETAIL_TAB_KINDS.filter((kind) => kind !== 'riskTrace');
}

export function resolveRiskControlAmlRecordDetailTabLabels(
  translate: (key: string) => string,
  row?: PaymentEngineRecordRow,
): string[] {
  return resolveRiskControlAmlRecordDetailTabKinds(row).map((kind) => {
    if (kind === 'queryResult') return translate('AML risk profile title');
    if (kind === 'riskTrace') return translate('AML counterparty risk title');
    return translate('AML audit log title');
  });
}

function resolveAmlReviewRiskLabelTagStatus(
  labelKey: string,
): 'danger' | 'warning' | 'success' | 'ready' | 'invalid' {
  if (labelKey === 'Danger') return 'danger';
  if (labelKey === 'Suspicious' || labelKey === 'AML Exception') return 'warning';
  if (labelKey === 'NA') return 'invalid';
  return 'success';
}

function createAmlAuditPersonRow(
  overrides: Parameters<typeof createDetailApplyItemRow>[1],
  titleIcon?: string,
): DetailItemData {
  return {
    ...createDetailApplyItemRow('initiated-by', overrides),
    valueDeviceInfo: undefined,
    ...(titleIcon ? { titleIcon } : {}),
  };
}

function buildAmlAuditServiceProviderItem(
  serviceProvider: string,
  translate: (key: string) => string,
  itemKey: string,
): DetailItemData {
  return {
    ...createDetailApplyItemRow('text', {
      key: itemKey,
      title: translate('Auto rule detail service provider'),
      value: serviceProvider,
    }),
    titleIcon: 'eds-circle-pentagram',
  };
}

function buildAmlAuditAddressApplyItem(
  variant: 'receiver' | 'sender',
  options: {
    key: string;
    title: string;
    value: string;
    networkLabel: string;
  },
): DetailItemData {
  const networkTag = options.networkLabel.trim();
  return {
    ...createDetailApplyItemRow(variant, {
      key: options.key,
      title: options.title,
      value: options.value,
      tag: networkTag,
    }),
    ...(networkTag
      ? {
          tagBeforeValue: false,
          tagFamily: 'system' as const,
          tagSystemType: 'stroke-subtle' as const,
        }
      : {}),
  };
}

function buildAmlAuditQueryResultRiskRatingItem(
  detail: ReturnType<typeof resolveRiskControlAmlQueryRecordDetail>,
  translate: (key: string) => string,
): DetailItemData {
  const label = translate(detail.riskLabelKey);
  if (detail.riskLabelKey === 'NA') {
    return {
      ...createDetailApplyItemRow('text', {
        key: 'aml-audit-query-result-risk-rating',
        title: translate('Risk Rating'),
        value: label,
      }),
      titleIcon: 'eds-industry-innovation',
    };
  }

  return {
    ...createDetailApplyItemRow('status', {
      key: 'aml-audit-query-result-risk-rating',
      title: translate('Risk Rating'),
      tag: label,
      value: '',
    }),
    tagFamily: 'status',
    tagStatus: resolveAmlReviewRiskLabelTagStatus(detail.riskLabelKey),
    valueTagOnly: true,
    titleIcon: 'eds-industry-innovation',
  };
}

function buildAmlAuditQueryResultRiskScoreItem(
  detail: ReturnType<typeof resolveRiskControlAmlQueryRecordDetail>,
  translate: (key: string) => string,
): DetailItemData {
  const scoreSuffix = detail.showProviderRiskRatingDenominator
    ? ` / ${detail.riskScoreMax}.0`
    : '';
  const value = `${detail.riskScoreNumerator}${scoreSuffix}`.trim() || '--';

  return {
    ...createDetailApplyItemRow('text', {
      key: 'aml-audit-query-result-risk-score',
      title: translate('Score'),
      value,
    }),
    titleIcon: 'eds-pentagram',
  };
}

function buildAmlAuditExecutionResultItem(
  detail: ReturnType<typeof resolveRiskControlAmlQueryRecordDetail>,
  translate: (key: string) => string,
): DetailItemData {
  const failed = detail.isQueryFailed;
  return {
    ...createDetailApplyItemRow('status', {
      key: 'aml-audit-execution-result',
      title: translate('AML audit execution result title'),
      tag: failed ? translate('Failed') : translate('Success'),
      value: '',
    }),
    tagFamily: 'status',
    tagStatus: failed ? 'danger' : 'success',
    valueTagOnly: true,
    titleIcon: 'eds-launch',
  };
}

function buildAmlAuditLogDetailSections(
  row: PaymentEngineRecordRow,
  translate: (key: string) => string,
): DetailSectionData[] {
  const detail = resolveRiskControlAmlQueryRecordDetail(row, translate);
  const audit = resolveRiskControlAmlAuditLogDetail(row, detail, translate);
  const amountValue = `${detail.transactionAmount} ${detail.transactionSymbol}`.trim();
  const amountCryptoIcon =
    resolveCryptoNameFromSymbol(detail.transactionSymbol)
    ?? AML_AUDIT_AMOUNT_CRYPTO_ICON_FALLBACK;

  const transactionItems: DetailItemData[] = [
    createDetailApplyItemRow('time', {
      key: 'aml-audit-transaction-time',
      title: translate('Time'),
      value: audit.eventTime,
    }),
    {
      ...createDetailApplyItemRow('amount', {
        key: 'aml-audit-transaction-amount',
        title: translate('Amount'),
        value: amountValue,
        tag: detail.networkLabel,
      }),
      showValueSymbol: true,
      valueSymbolKind: 'crypto',
      valueIcon: amountCryptoIcon,
      valueSymbolCrypto: amountCryptoIcon,
    },
    createDetailApplyItemRow('type', {
      key: 'aml-audit-transaction-type',
      title: translate('Transaction Type'),
      value: translate(audit.transactionTypeKey),
    }),
    buildAmlAuditAddressApplyItem('sender', {
      key: 'aml-audit-transaction-sender',
      title: translate('Sender'),
      value: detail.senderAddress,
      networkLabel: detail.networkLabel,
    }),
    buildAmlAuditAddressApplyItem('receiver', {
      key: 'aml-audit-transaction-receiver',
      title: translate('Receiver'),
      value: detail.targetValue,
      networkLabel: detail.networkLabel,
    }),
    createDetailApplyItemRow('txid', {
      key: 'aml-audit-transaction-hash',
      title: translate('Transaction hash'),
      value: audit.txHash,
    }),
  ];

  const triggerItems: DetailItemData[] = [
    createDetailApplyItemRow('time', {
      key: 'aml-audit-trigger-time',
      title: translate('Time'),
      value: audit.eventTime,
    }),
    {
      ...createDetailApplyItemRow('text', {
        key: 'aml-audit-trigger-rule-name',
        title: translate('Rule Name'),
        value: audit.displayRuleName,
      }),
      titleIcon: 'eds-title',
    },
    {
      ...createDetailApplyItemRow('brand-number', {
        key: 'aml-audit-trigger-rule-number',
        title: translate('Rule Number'),
        value: audit.displayRuleNumber,
      }),
      titleIcon: 'eds-brand-numbers',
    },
    {
      ...createDetailApplyItemRow('amount', {
        key: 'aml-audit-trigger-condition',
        title: translate('Auto rule trigger condition'),
        value: audit.triggerConditionText,
        tag: detail.networkLabel.trim(),
      }),
      titleIcon: 'eds-hierarchy',
    },
    buildAmlAuditServiceProviderItem(
      detail.serviceProvider,
      translate,
      'aml-audit-trigger-service-provider',
    ),
    buildAmlAuditExecutionResultItem(detail, translate),
  ];

  const queryResultItems: DetailItemData[] = [
    createDetailApplyItemRow('time', {
      key: 'aml-audit-query-result-time',
      title: translate('Time'),
      value: audit.eventTime,
    }),
    buildAmlAuditQueryResultRiskRatingItem(detail, translate),
    buildAmlAuditQueryResultRiskScoreItem(detail, translate),
  ];

  const addressDisableActive =
    audit.showRiskHandling && audit.riskHandlingMeasureKey != null;

  const addressDisableItems: DetailItemData[] = [
    createDetailApplyItemRow('time', {
      key: 'aml-audit-risk-handling-time',
      title: translate('Time'),
      value: addressDisableActive ? audit.eventTime : '--',
    }),
    addressDisableActive
      ? buildAmlAuditAddressApplyItem('receiver', {
          key: 'aml-audit-risk-handling-address',
          title: translate('Address'),
          value: audit.riskHandlingAddress,
          networkLabel: detail.networkLabel,
        })
      : createDetailApplyItemRow('text', {
          key: 'aml-audit-risk-handling-address',
          title: translate('Address'),
          value: '--',
        }),
  ];

  const webhookItems: DetailItemData[] = [
    createDetailApplyItemRow('time', {
      key: 'aml-audit-webhook-time',
      title: translate('Time'),
      value: audit.eventTime,
    }),
    {
      ...createDetailApplyItemRow('text', {
        key: 'aml-audit-webhook-name',
        title: translate('Webhook Name'),
        value: audit.webhookName,
      }),
      titleIcon: 'eds-title',
    },
    {
      ...createDetailApplyItemRow('text', {
        key: 'aml-audit-webhook-event',
        title: translate('AML audit notification event title'),
        value: translate(audit.webhookEventKey),
      }),
      titleIcon: 'eds-triangle-flag',
    },
    {
      ...createDetailApplyItemRow('text', {
        key: 'aml-audit-webhook-url',
        title: translate('Endpoint URL'),
        value: audit.webhookUrl,
      }),
      titleIcon: 'eds-link',
      showValueCopy: true,
    },
  ];

  const riskAlertItems: DetailItemData[] = [
    createDetailApplyItemRow('time', {
      key: 'aml-audit-risk-alert-time',
      title: translate('Time'),
      value: audit.eventTime,
    }),
    createAmlAuditPersonRow(
      {
        key: 'aml-audit-risk-alert-inapp',
        title: translate('In-app notification'),
        value: audit.alertRecipientName,
        valueSymbolAvatarName: audit.alertRecipientAvatarName,
        valueSecondary: audit.alertRecipientEmailMasked,
      },
      'eds-user-notification',
    ),
    createAmlAuditPersonRow(
      {
        key: 'aml-audit-risk-alert-email',
        title: translate('Email notification'),
        value: audit.alertRecipientName,
        valueSymbolAvatarName: audit.alertRecipientAvatarName,
        valueSecondary: audit.alertRecipientEmailMasked,
      },
      'eds-user-notification',
    ),
  ];

  return [
    {
      key: 'aml-audit-transaction',
      title: translate('Transaction Information'),
      showDivider: true,
      items: transactionItems,
    },
    {
      key: 'aml-audit-trigger-query',
      title: translate('AML audit trigger query section title'),
      showDivider: true,
      items: triggerItems,
    },
    {
      key: 'aml-audit-query-result',
      title: translate('AML audit query result section title'),
      showDivider: true,
      items: queryResultItems,
    },
    {
      key: AML_AUDIT_RISK_HANDLING_MODULE_SECTION_KEYS.root,
      title: translate('Auto rule risk handling strategy'),
      showDivider: false,
      items: [
        buildAmlAuditRiskHandlingSubheadingItem(
          AML_AUDIT_RISK_HANDLING_SUBHEADING_ITEM_KEYS.addressDisable,
          translate('AML audit risk handling measure title'),
        ),
        ...addressDisableItems,
        buildAmlAuditRiskHandlingSubheadingItem(
          AML_AUDIT_RISK_HANDLING_SUBHEADING_ITEM_KEYS.webhook,
          translate('AML audit webhook notification section title'),
        ),
        ...webhookItems,
        buildAmlAuditRiskHandlingSubheadingItem(
          AML_AUDIT_RISK_HANDLING_SUBHEADING_ITEM_KEYS.alert,
          translate('AML audit risk alert notification section title'),
        ),
        ...riskAlertItems,
      ],
    },
  ];
}

export function buildRiskControlAmlRecordDetailSections(
  row: PaymentEngineRecordRow,
  activeTab: number,
  translate: (key: string) => string,
): DetailSectionData[] {
  const tabKind = resolveRiskControlAmlRecordDetailTabKinds(row)[activeTab] ?? 'queryResult';

  if (tabKind === 'riskTrace' || tabKind === 'queryResult') {
    return [];
  }

  return buildAmlAuditLogDetailSections(row, translate);
}