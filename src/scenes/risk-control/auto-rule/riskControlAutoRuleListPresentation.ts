import type { PaymentEngineRecordRow } from '@/scenes/payment-engine/paymentEngineRecordConfigs';
import { formatWebhookCreatorDisplay } from '@/scenes/manage/webhook/webhookMockData';
import { resolveRiskControlLogOperatorShowcaseName } from '@/scenes/risk-control/riskControlLogOperatorShowcase';
import { AUTO_RULE_TEAM_MEMBER_OPTIONS } from './riskControlAutoRuleMemberOptions';

function formatAutoRuleSeedCreatedAt(rowIndex: number): string {
  const day = 23 - rowIndex * 2;
  const hour = 10 + (rowIndex % 5);
  const minute = 8 + rowIndex * 7;
  const clampedDay = Math.max(1, day);
  const hh = String(hour % 24).padStart(2, '0');
  const mm = String(minute % 60).padStart(2, '0');
  const ss = String((17 + rowIndex * 11) % 60).padStart(2, '0');
  return `2027-12-${String(clampedDay).padStart(2, '0')} ${hh}:${mm}:${ss}`;
}

function resolveShowcaseMember(rowIndex: number) {
  return AUTO_RULE_TEAM_MEMBER_OPTIONS[rowIndex % AUTO_RULE_TEAM_MEMBER_OPTIONS.length]!;
}

/** 列表创建人列：与策略/自动化对齐轮换操作人展示名，邮箱用团队成员池轮换。 */
export function hydrateAutoRuleRowListPresentation(
  row: PaymentEngineRecordRow,
  rowIndex: number,
): PaymentEngineRecordRow {
  const isUserCreatedRow = row.id.startsWith('AML');
  const logOperatorName =
    isUserCreatedRow && row.logOperatorName?.trim()
      ? row.logOperatorName.trim()
      : resolveRiskControlLogOperatorShowcaseName(rowIndex);
  const member = resolveShowcaseMember(rowIndex);
  const webhookCreatorEmail =
    row.webhookCreatorEmail?.trim() || member.emailMasked;
  const webhookCreatorDisplay =
    row.webhookCreatorDisplay?.trim()
    || formatWebhookCreatorDisplay(logOperatorName, webhookCreatorEmail);
  const seedCreatedAt = formatAutoRuleSeedCreatedAt(rowIndex);
  const createdAt =
    isUserCreatedRow && row.createdAt?.trim()
      ? row.createdAt
      : seedCreatedAt;

  const snapshot = row.autoRuleDetailSnapshot
    ? {
        ...row.autoRuleDetailSnapshot,
        creatorName: logOperatorName,
        creatorAvatarName: member.avatarName,
        creatorEmailMasked: member.emailMasked,
        createdAt,
      }
    : undefined;

  return {
    ...row,
    logOperatorName,
    webhookCreatorEmail,
    webhookCreatorDisplay,
    createdAt,
    ...(snapshot ? { autoRuleDetailSnapshot: snapshot } : {}),
  };
}