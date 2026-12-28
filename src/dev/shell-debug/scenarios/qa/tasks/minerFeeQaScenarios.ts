import type { ShellDebugScenario } from '../../../registry';
import {
  applyTaskMinerFeeBitcoinNormalSigningQa,
  applyTaskMinerFeeEvmAddressPaymentSigningQa,
  applyTaskMinerFeeEvmGasInsufficientSigningQa,
  applyTaskMinerFeeEvmNormalSigningQa,
  applyTaskMinerFeeTonNormalSigningQa,
  applyTaskMinerFeeTronInactiveRecipientSigningQa,
  applyTaskMinerFeeTronNormalSigningQa,
  applyTaskMinerFeeTronTeamBalanceInsufficientSigningQa,
} from './actions';
import { TASKS_SIGNING_PAGE_KEY } from './pageKeys';

/** 待签名 · 矿工费四网 QA（进详情点「签名」开矿工费）。 */
export const TASKS_MINER_FEE_QA_SCENARIOS: ShellDebugScenario[] = [
  {
    id: 'tasks-miner-fee-bitcoin-normal',
    pageKey: TASKS_SIGNING_PAGE_KEY,
    label: '矿工费 · Bitcoin（正常）',
    description: 'BTC 档位 · 无异常。',
    apply: applyTaskMinerFeeBitcoinNormalSigningQa,
  },
  {
    id: 'tasks-miner-fee-evm-normal',
    pageKey: TASKS_SIGNING_PAGE_KEY,
    label: '矿工费 · EVM（正常）',
    description: '代付 Gas 充足。',
    apply: applyTaskMinerFeeEvmNormalSigningQa,
  },
  {
    id: 'tasks-miner-fee-evm-gas-insufficient',
    pageKey: TASKS_SIGNING_PAGE_KEY,
    label: '矿工费 · EVM（余额不足）',
    description: '行 12 · Gas 代付余额不足。',
    apply: applyTaskMinerFeeEvmGasInsufficientSigningQa,
  },
  {
    id: 'tasks-miner-fee-evm-address-payment',
    pageKey: TASKS_SIGNING_PAGE_KEY,
    label: '矿工费 · EVM（未开启代付）',
    description: '行 14 BSC · 仅地址付档位。',
    apply: applyTaskMinerFeeEvmAddressPaymentSigningQa,
  },
  {
    id: 'tasks-miner-fee-ton-normal',
    pageKey: TASKS_SIGNING_PAGE_KEY,
    label: '矿工费 · The Open Network（正常）',
    description: 'TON 面板 · 无异常。',
    apply: applyTaskMinerFeeTonNormalSigningQa,
  },
  {
    id: 'tasks-miner-fee-tron-normal',
    pageKey: TASKS_SIGNING_PAGE_KEY,
    label: '矿工费 · Tron（正常）',
    description: 'TRON · 无未激活/余额提示。',
    apply: applyTaskMinerFeeTronNormalSigningQa,
  },
  {
    id: 'tasks-miner-fee-tron-inactive-recipient',
    pageKey: TASKS_SIGNING_PAGE_KEY,
    label: '矿工费 · Tron（接收方地址未激活）',
    description: '接收方未激活说明。',
    apply: applyTaskMinerFeeTronInactiveRecipientSigningQa,
  },
  {
    id: 'tasks-miner-fee-tron-team-balance-insufficient',
    pageKey: TASKS_SIGNING_PAGE_KEY,
    label: '矿工费 · Tron（余额不足）',
    description: '团队余额不足 + 充值入口。',
    apply: applyTaskMinerFeeTronTeamBalanceInsufficientSigningQa,
  },
];