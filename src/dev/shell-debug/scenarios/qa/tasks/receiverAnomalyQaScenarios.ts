import type { ShellDebugScenario } from '../../../registry';
import {
  CURRENCY_DEMO_ROW_TON_AML_TAG_INDEX,
  CURRENCY_DEMO_ROW_WITH_TAGS_INDEX,
} from '@/scenes/tasks/list-field/listFieldCurrencyTagCustomize';
import {
  SIGNING_USDT_STELLAR_DEMO_ROW_INDEX,
  SIGNING_USDT_STELLAR_TRUSTLINE_DEMO_ROW_INDEX,
  SIGNING_XLM_DEMO_ROW_INDEX,
  SIGNING_XLM_INACTIVE_ACTIVATION_OK_ROW_INDEX,
} from '@/scenes/tasks/signing/signingStellarXrplDemoRows';
import { applyTaskSigningReceiverAnomalyQa } from './actions';
import { TASKS_SIGNING_PAGE_KEY } from './pageKeys';

/** 待签名 · 接收方异常演示行。 */
export const TASKS_RECEIVER_ANOMALY_QA_SCENARIOS: ShellDebugScenario[] = [
  {
    id: 'tasks-receiver-blacklist',
    pageKey: TASKS_SIGNING_PAGE_KEY,
    label: '接收方异常 · 黑名单',
    description: '签名 Popover「知道了」· 第 3 条。',
    apply: () => applyTaskSigningReceiverAnomalyQa(CURRENCY_DEMO_ROW_WITH_TAGS_INDEX),
  },
  {
    id: 'tasks-receiver-danger',
    pageKey: TASKS_SIGNING_PAGE_KEY,
    label: '接收方异常 · 危险',
    description: '签名 Popover 可继续 · 第 2 条。',
    apply: () => applyTaskSigningReceiverAnomalyQa(CURRENCY_DEMO_ROW_TON_AML_TAG_INDEX),
  },
  {
    id: 'tasks-receiver-stellar-token-inactive',
    pageKey: TASKS_SIGNING_PAGE_KEY,
    label: 'USDT · XRP Ledger（接收方未激活）',
    description: '列表 XRP Ledger 网络 Tag · 第 8 条。',
    apply: () => applyTaskSigningReceiverAnomalyQa(SIGNING_USDT_STELLAR_DEMO_ROW_INDEX),
  },
  {
    id: 'tasks-receiver-trustline-missing',
    pageKey: TASKS_SIGNING_PAGE_KEY,
    label: 'USDT · XRP Ledger（未建立资产信任）',
    description: '列表 XRP Ledger 网络 Tag · 第 7 条。',
    apply: () => applyTaskSigningReceiverAnomalyQa(SIGNING_USDT_STELLAR_TRUSTLINE_DEMO_ROW_INDEX),
  },
  {
    id: 'tasks-receiver-xlm-inactive-min',
    pageKey: TASKS_SIGNING_PAGE_KEY,
    label: 'XLM · 未激活且金额 < 1',
    description: '0.5 XLM · 第 9 条。',
    apply: () => applyTaskSigningReceiverAnomalyQa(SIGNING_XLM_DEMO_ROW_INDEX),
  },
  {
    id: 'tasks-receiver-xlm-inactive-ok',
    pageKey: TASKS_SIGNING_PAGE_KEY,
    label: 'XLM · 未激活且金额 ≥ 1（可签）',
    description: '2 XLM 可签 · 第 10 条。',
    apply: () => applyTaskSigningReceiverAnomalyQa(SIGNING_XLM_INACTIVE_ACTIVATION_OK_ROW_INDEX),
  },
];