import type { PaymentEngineRecordRow } from '@/scenes/payment-engine/paymentEngineRecordConfigs';
import { resolveVerifiedTxHashForRow } from '@/scenes/tasks/list-field/listFieldCryptoSampleAddresses';
import { maskDisplayEmail } from '@/utils/maskDisplayEmail';
import { resolveRiskControlAmlQueryRowIndex } from './riskControlAmlQueryRecordDetailData';
import type { RiskControlAmlQueryRecordDetail } from './riskControlAmlQueryRecordDetailData';

export type RiskControlAmlAuditLogDetail = {
  eventTime: string;
  transactionTypeKey: 'Inflow' | 'Outflow';
  txHash: string;
  displayRuleName: string;
  displayRuleNumber: string;
  triggerConditionText: string;
  riskHandlingMeasureKey: string | null;
  riskHandlingAddress: string;
  showRiskHandling: boolean;
  webhookName: string;
  webhookEventKey: string;
  webhookUrl: string;
  alertRecipientName: string;
  alertRecipientAvatarName: string;
  alertRecipientEmailMasked: string;
};

const DEMO_ALERT_RECIPIENTS = [
  { name: 'GGQ', emailMasked: maskDisplayEmail('ggq@gmail.com') },
  { name: 'Mia Zhang', emailMasked: maskDisplayEmail('mia.zhang@udun.com') },
  { name: 'Alex Chen', emailMasked: maskDisplayEmail('alex.chen@udun.com') },
] as const;

function formatAuditRuleNumber(ruleNumber: string): string {
  const trimmed = ruleNumber.trim();
  if (trimmed.startsWith('AR')) return trimmed;
  const digits = trimmed.replace(/\D/g, '');
  return digits ? `AR${digits}` : trimmed;
}

function resolveAuditTxHash(
  row: PaymentEngineRecordRow,
  rowIndex: number,
  detail: RiskControlAmlQueryRecordDetail,
): string {
  const objectKey = detail.queryObjectKey;
  if (objectKey === 'Transaction Hash' && detail.targetValue.trim()) {
    return detail.targetValue.trim();
  }
  return resolveVerifiedTxHashForRow(rowIndex, 'evm');
}

function buildTriggerConditionText(
  detail: RiskControlAmlQueryRecordDetail,
  translate: (key: string) => string,
): string {
  const amount = detail.transactionAmount.trim() || '0';
  const symbol = detail.transactionSymbol.trim() || 'USDT';

  if (detail.isOutflowAutoQuery) {
    return translate('Auto rule per payout amount threshold')
      .replace('{amount}', amount)
      .replace('{symbol}', symbol);
  }

  return translate('AML audit trigger condition receive amount')
    .replace('{amount}', amount)
    .replace('{symbol}', symbol);
}

function resolveRiskHandlingMeasureKey(
  detail: RiskControlAmlQueryRecordDetail,
): string | null {
  if (detail.isOutflowAutoQuery && detail.controlMeasureKey === 'rejected') {
    return 'Rejected';
  }
  if (!detail.isOutflowAutoQuery && detail.riskLabelKey === 'Danger') {
    return 'AML audit address disable measure';
  }
  if (detail.controlMeasureKey === 'alerted') return 'Alerted';
  if (detail.controlMeasureKey === 'rejected') return 'Rejected';
  return null;
}

export function resolveRiskControlAmlAuditLogDetail(
  row: PaymentEngineRecordRow,
  detail: RiskControlAmlQueryRecordDetail,
  translate: (key: string) => string,
): RiskControlAmlAuditLogDetail {
  const rowIndex = resolveRiskControlAmlQueryRowIndex(row);
  const eventTime = detail.queryTime.trim() || row.createdAt?.trim() || '2026-12-08 12:05:11';
  const isAutomatic = detail.triggerModeKey === 'Automatic' || detail.isOutflowAutoQuery;
  const displayRuleName = isAutomatic && !detail.isOutflowAutoQuery
    ? translate('AML demo inflow rule name')
    : detail.ruleName;
  const displayRuleNumber = formatAuditRuleNumber(detail.ruleNumber);
  const alertRecipient = DEMO_ALERT_RECIPIENTS[rowIndex % DEMO_ALERT_RECIPIENTS.length]
    ?? DEMO_ALERT_RECIPIENTS[0]!;
  const riskHandlingMeasureKey = resolveRiskHandlingMeasureKey(detail);
  const receiverForHandling = detail.isOutflowAutoQuery
    ? detail.targetValue
    : detail.targetValue;

  return {
    eventTime,
    transactionTypeKey: detail.isOutflowAutoQuery ? 'Outflow' : 'Inflow',
    txHash: resolveAuditTxHash(row, rowIndex, detail),
    displayRuleName,
    displayRuleNumber,
    triggerConditionText: buildTriggerConditionText(detail, translate),
    riskHandlingMeasureKey,
    riskHandlingAddress: receiverForHandling.trim()
      || '0x742d35Cc6634C0532925a3b844Bc9e7595f3fE12',
    showRiskHandling: riskHandlingMeasureKey != null,
    webhookName: translate('AML demo webhook name'),
    webhookEventKey: 'Dangerous transaction',
    webhookUrl:
      row.logWebhookEndpointUrl?.trim()
      || row.callbackUrl?.trim()
      || 'https://merchant.example.com/webhooks/aml',
    alertRecipientName: alertRecipient.name,
    alertRecipientAvatarName: alertRecipient.name,
    alertRecipientEmailMasked: alertRecipient.emailMasked,
  };
}