import { shallowRef } from 'vue';
import type { useTransactionRecordDetailFlow } from './useTransactionRecordDetailFlow';

export type TransactionRecordDetailFlowInstance = ReturnType<
  typeof useTransactionRecordDetailFlow
>;

// @state runtime — 宿主注册表
export const transactionRecordDetailFlowRegistry =
  shallowRef<TransactionRecordDetailFlowInstance | null>(null);

export function registerTransactionRecordDetailFlow(
  flow: TransactionRecordDetailFlowInstance | null,
) {
  transactionRecordDetailFlowRegistry.value = flow;
}
