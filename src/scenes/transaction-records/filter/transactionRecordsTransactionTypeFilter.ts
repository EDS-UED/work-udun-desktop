import type { EgFilterFieldCurrencyOption } from '@eds/desktop-components';
import {
  TRANSACTION_RECORD_DETAIL_ESTABLISH_TRUSTLINE,
  TRANSACTION_RECORD_DETAIL_ON_CHAIN_OPERATION,
} from '../transactionRecordDetailTypes';
import type { TransactionRecordRow } from '../transactionRecordTypes';

/** 筛选项级联 · 父级 symbol（`tt-on-chain` → parse 为 `on-chain`）。 */
export const TX_RECORD_FILTER_ON_CHAIN_SYMBOL = 'on-chain';

export const TX_RECORD_ON_CHAIN_SUBTYPE_CONTRACT = '合约授权';
export const TX_RECORD_ON_CHAIN_SUBTYPE_REVOKE = '撤销授权';

export const TX_RECORD_ON_CHAIN_FILTER_NETWORK_KEYS = {
  contractApproval: 'contract-approval',
  revokeApproval: 'revoke-approval',
  establishTrustline: 'establish-trustline',
} as const;

const TX_RECORD_TOP_LEVEL_TRANSACTION_TYPES = [
  '钱包人工转出',
  'API申请转出',
  '归集转出',
  '归集转入',
  '矿工费（归集）转出',
  '矿工费（归集）转入',
  '普通转入',
  '矿工费代付',
  '并行转出',
] as const;

const ON_CHAIN_LIST_SUBTYPES = [
  TX_RECORD_ON_CHAIN_SUBTYPE_CONTRACT,
  TX_RECORD_ON_CHAIN_SUBTYPE_REVOKE,
] as const;

export function isTransactionRecordOnChainFilterFamily(row: TransactionRecordRow): boolean {
  const type = row.transactionType.trim();
  return (
    type === TRANSACTION_RECORD_DETAIL_ON_CHAIN_OPERATION
    || type === TRANSACTION_RECORD_DETAIL_ESTABLISH_TRUSTLINE
  );
}

export function resolveTransactionRecordOnChainListSubtype(rowIndex: number): string {
  return ON_CHAIN_LIST_SUBTYPES[rowIndex % ON_CHAIN_LIST_SUBTYPES.length]!;
}

/** 列表「交易类型」列展示文案（链上操作族展示子类，不展示「链上操作」）。 */
export function resolveTransactionRecordListTransactionTypeLabel(
  row: TransactionRecordRow,
): string {
  if (row.transactionType === TRANSACTION_RECORD_DETAIL_ESTABLISH_TRUSTLINE) {
    return TRANSACTION_RECORD_DETAIL_ESTABLISH_TRUSTLINE;
  }
  if (row.transactionType === TRANSACTION_RECORD_DETAIL_ON_CHAIN_OPERATION) {
    return row.onChainListSubtype?.trim() || TX_RECORD_ON_CHAIN_SUBTYPE_CONTRACT;
  }
  return row.transactionType;
}

function transactionTypeFilterPresetId(label: string): string {
  return `tt-${label}`;
}

/** 交易类型筛选 · 级联（链上操作 → 合约授权 / 撤销授权 / 建立资产信任）。 */
export function buildTransactionRecordsTransactionTypeFilterOptions(): EgFilterFieldCurrencyOption[] {
  const leafOptions: EgFilterFieldCurrencyOption[] =
    TX_RECORD_TOP_LEVEL_TRANSACTION_TYPES.map((label) => ({
      id: transactionTypeFilterPresetId(label),
      label,
      cryptoName: 'eds-ethereum',
    }));

  const onChainOption: EgFilterFieldCurrencyOption = {
    id: transactionTypeFilterPresetId(TX_RECORD_FILTER_ON_CHAIN_SYMBOL),
    label: TRANSACTION_RECORD_DETAIL_ON_CHAIN_OPERATION,
    cryptoName: 'eds-xlm-stellar',
    multiChain: true,
    networks: [
      {
        key: TX_RECORD_ON_CHAIN_FILTER_NETWORK_KEYS.contractApproval,
        label: TX_RECORD_ON_CHAIN_SUBTYPE_CONTRACT,
        cryptoName: 'eds-ethereum',
      },
      {
        key: TX_RECORD_ON_CHAIN_FILTER_NETWORK_KEYS.revokeApproval,
        label: TX_RECORD_ON_CHAIN_SUBTYPE_REVOKE,
        cryptoName: 'eds-ethereum',
      },
      {
        key: TX_RECORD_ON_CHAIN_FILTER_NETWORK_KEYS.establishTrustline,
        label: TRANSACTION_RECORD_DETAIL_ESTABLISH_TRUSTLINE,
        cryptoName: 'eds-xlm-stellar',
      },
    ],
  };

  return [...leafOptions, onChainOption];
}

export function buildTransactionRecordTransactionTypeFilterSnapshot(
  row: TransactionRecordRow,
): {
  transactionType: string;
  transactionTypeFilterSymbol: string;
  transactionTypeFilterNetwork?: string;
} {
  if (isTransactionRecordOnChainFilterFamily(row)) {
    const listLabel = resolveTransactionRecordListTransactionTypeLabel(row);
    return {
      transactionType: TX_RECORD_FILTER_ON_CHAIN_SYMBOL,
      transactionTypeFilterSymbol: TX_RECORD_FILTER_ON_CHAIN_SYMBOL,
      transactionTypeFilterNetwork: listLabel,
    };
  }

  return {
    transactionType: row.transactionType,
    transactionTypeFilterSymbol: row.transactionType,
    transactionTypeFilterNetwork: undefined,
  };
}