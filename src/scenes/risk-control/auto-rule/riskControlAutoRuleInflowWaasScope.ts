import type { PaymentEngineRecordRow } from '@/scenes/payment-engine/paymentEngineRecordConfigs';
import { AUTO_RULE_INFLOW_WALLET_PICKER_LABELS } from './riskControlAutoRuleInflowWalletOptions';

/** 创建收款规则钱包下拉（与顶栏 wallet-picker 一致）。 */
export const INFLOW_WAAS_PICKER_LABELS = AUTO_RULE_INFLOW_WALLET_PICKER_LABELS;

const INFLOW_WAAS_PICKER_LABELS_LOWER = new Set(
  INFLOW_WAAS_PICKER_LABELS.map((label) => label.trim().toLowerCase()),
);

/** 种子行占用：首项钱包（Pixel Studio Pr.）演示已占用；其余 picker 项可创建。 */
export const INFLOW_WAAS_SEED_OCCUPIED_PICKER_LABEL =
  (AUTO_RULE_INFLOW_WALLET_PICKER_LABELS[0] ?? 'Pixel Studio Pr.') as string;

export const INFLOW_WAAS_SEED_NON_PICKER_LABELS = [
  'Coinbase. Deposit_3',
  'Coinbase. User_25',
  'WaaS Project',
  'Test_FAT',
  'Gate. Withdraw',
  'Gate. User',
  'Binance. User_2',
  'Binance. User_8',
] as const;

export function isInflowWaasPickerLabel(label: string): boolean {
  const key = label.trim().toLowerCase();
  return INFLOW_WAAS_PICKER_LABELS_LOWER.has(key);
}

export function resolveAutoRuleSeedWaasProjectLabel(rowIndex: number): string {
  if (rowIndex === 0) {
    return INFLOW_WAAS_SEED_OCCUPIED_PICKER_LABEL;
  }
  return INFLOW_WAAS_SEED_NON_PICKER_LABELS[
    (rowIndex - 1) % INFLOW_WAAS_SEED_NON_PICKER_LABELS.length
  ]!;
}

function isUserCreatedAutoRuleRow(row: PaymentEngineRecordRow): boolean {
  return row.id.startsWith('AML');
}

function remapInflowWaasProject(
  row: PaymentEngineRecordRow,
  waasProject: string,
): PaymentEngineRecordRow {
  const snapshot = row.autoRuleDetailSnapshot;
  return {
    ...row,
    autoRuleWaasProject: waasProject,
    ...(snapshot
      ? {
          autoRuleDetailSnapshot: {
            ...snapshot,
            waasProject,
          },
        }
      : {}),
  };
}

/** 演示数据：种子行仅保留一条「首项钱包」占用；其余 picker 标签迁回非下拉演示名。 */
export function rebalanceAutoRuleInflowWaasProjectScopes(
  rows: PaymentEngineRecordRow[],
): PaymentEngineRecordRow[] {
  let nonPickerFallbackIndex = 0;
  let seedOccupiedSlotUsed = false;
  const occupiedKey = INFLOW_WAAS_SEED_OCCUPIED_PICKER_LABEL.trim().toLowerCase();

  return rows.map((row) => {
    if (row.autoRuleDirection !== 'inflow') return row;
    if (isUserCreatedAutoRuleRow(row)) return row;

    const scope = (row.autoRuleWaasProject ?? '').trim();
    if (!isInflowWaasPickerLabel(scope)) return row;

    const key = scope.toLowerCase();
    if (key === occupiedKey && !seedOccupiedSlotUsed) {
      seedOccupiedSlotUsed = true;
      return row;
    }

    const fallback =
      INFLOW_WAAS_SEED_NON_PICKER_LABELS[
        nonPickerFallbackIndex++ % INFLOW_WAAS_SEED_NON_PICKER_LABELS.length
      ]!;
    return remapInflowWaasProject(row, fallback);
  });
}