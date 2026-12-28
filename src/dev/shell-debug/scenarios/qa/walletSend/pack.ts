import {
  removeShellDebugScenariosByIds,
  replaceShellDebugScenariosForPage,
  type ShellDebugScenario,
} from '../../../registry';
import { WALLET_SEND_PAGE_KEY } from '../pageKeys';

/**
 * 已删场景 id：仅改 `WALLET_SEND_QA_SCENARIOS` 且 dev 热更新未重跑注册时，内存 registry 会残留旧项。
 * 须在 `replaceShellDebugScenariosForPage` 前显式剔除（对齐 `tasks/pack.ts` · HMR 残留）。
 * Stellar / 建立信任等演示 QA 见 `walletReceive/pack.ts`（接收页保留）。
 */
export const DEPRECATED_WALLET_SEND_QA_SCENARIO_IDS = [
  'wallet-send-baseline',
  'wallet-send-usdt-eth-demo',
  'wallet-send-usdt-eth-paste-pending',
  'wallet-send-xrp-sender-inactive',
  'wallet-send-usdt-xrp-address-book',
  'wallet-send-xlm-sender-inactive',
  'wallet-send-xlm-recipient-inactive-tag',
  'wallet-send-stellar-xrpl-sender-inactive',
  'wallet-send-usdt-stellar-sender-trustline',
  'wallet-send-usdt-stellar-recipient-trustline-tag',
  'wallet-send-btc-address-step',
  'wallet-send-xlm-stellar-sender-inactive',
  'wallet-send-usdt-stellar-recipient-inactive-tag',
  'wallet-send-usdt-stellar-establish-trustline-no-permission',
  'wallet-send-usdt-stellar-establish-trustline-no-shard-creator',
  'wallet-send-usdt-stellar-establish-trustline-no-shard-self',
  'wallet-send-usdt-stellar-address-book',
] as const;

/** 发送页：仅 Tag / 无金额步文案，不再挂 Shell Debug QA 条目。 */
export const WALLET_SEND_QA_SCENARIOS: ShellDebugScenario[] = [];

export function registerWalletSendQaPack() {
  removeShellDebugScenariosByIds([...DEPRECATED_WALLET_SEND_QA_SCENARIO_IDS]);
  replaceShellDebugScenariosForPage(WALLET_SEND_PAGE_KEY, WALLET_SEND_QA_SCENARIOS);
}

registerWalletSendQaPack();