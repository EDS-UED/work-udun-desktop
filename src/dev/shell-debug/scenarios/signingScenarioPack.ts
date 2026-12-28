import { replaceShellDebugScenariosForPage } from '../registry';
import {
  applyMultiSignParticipantAutoFlowFailedScenario,
  applyMultiSignParticipantAutoFlowScenario,
  applyMultiSignParticipantReadyScenario,
  applyMultiSignParticipantSignFailedScenario,
  applyMultiSignParticipantSigningScenario,
  applyMultiSignParticipantSuccessScenario,
  applyMultiSignParticipantWaitingScenario,
  applyMultiSignReadyScenario,
  applyMultiSignWaitingScenario,
  applySigningBatchNoEligibleDataScenario,
  applySigningBatchQuotaAlertScenario,
  applySigningFailedScenario,
  applySingleSignSigningScenario,
  applyWalletShardMissingScenario,
} from './signingScenarioActions';

export function registerSigningScenarioPack() {
  replaceShellDebugScenariosForPage('Tasks:Signing', [
    {
      id: 'single-sign-signing',
      pageKey: 'Tasks:Signing',
      label: '单签（签名中）',
      description: '单签进度 · 签名步进行中。',
      apply: applySingleSignSigningScenario,
    },

    {
      id: 'multi-sign-waiting',
      pageKey: 'Tasks:Signing',
      label: '多签签名人（等待）',
      description: '签名人 · 等待室等待态。',
      apply: applyMultiSignWaitingScenario,
    },
    {
      id: 'multi-sign-ready',
      pageKey: 'Tasks:Signing',
      label: '多签签名人（就绪）',
      description: '签名人 · 等待室可开签。',
      apply: applyMultiSignReadyScenario,
    },
    {
      id: 'signing-failed',
      pageKey: 'Tasks:Signing',
      label: '多签签名人（签名失败）',
      description: '签名人 · MPC 网络异常。',
      apply: applySigningFailedScenario,
    },
    {
      id: 'signing-batch-quota',
      pageKey: 'Tasks:Signing',
      label: '多签签名人（额度告警）',
      description: '批签确认 · 提现额度告警。',
      apply: applySigningBatchQuotaAlertScenario,
    },
    {
      id: 'signing-batch-no-eligible',
      pageKey: 'Tasks:Signing',
      label: '批处理（无可处理数据）',
      description: '批处理 Flotation 空态（无单签可批）。',
      apply: applySigningBatchNoEligibleDataScenario,
    },

    {
      id: 'multi-sign-participant-auto-flow',
      pageKey: 'Tasks:Signing',
      label: '多签参与人-全流程（成功）',
      description: '参与人 · 等待→就绪→签完成功反馈。',
      apply: applyMultiSignParticipantAutoFlowScenario,
    },
    {
      id: 'multi-sign-participant-auto-flow-failed',
      pageKey: 'Tasks:Signing',
      label: '多签参与人-全流程（失败）',
      description: '参与人 · 签完失败 + MPC 引导。',
      apply: applyMultiSignParticipantAutoFlowFailedScenario,
    },
    {
      id: 'multi-sign-participant-waiting',
      pageKey: 'Tasks:Signing',
      label: '多签参与人（等待）',
      description: '参与人 · 等待中。',
      apply: applyMultiSignParticipantWaitingScenario,
    },
    {
      id: 'multi-sign-participant-ready',
      pageKey: 'Tasks:Signing',
      label: '多签参与人（就绪）',
      description: '参与人 · 已就绪。',
      apply: applyMultiSignParticipantReadyScenario,
    },
    {
      id: 'multi-sign-participant-signing',
      pageKey: 'Tasks:Signing',
      label: '多签参与人（签名中）',
      description: '参与人 · 签名中。',
      apply: applyMultiSignParticipantSigningScenario,
    },
    {
      id: 'multi-sign-participant-sign-failed',
      pageKey: 'Tasks:Signing',
      label: '多签参与人（签名失败）',
      description: '参与人 · 失败 + MPC Popover。',
      apply: applyMultiSignParticipantSignFailedScenario,
    },
    {
      id: 'multi-sign-participant-success',
      pageKey: 'Tasks:Signing',
      label: '多签参与人（签名成功）',
      description: '仅 EndFeedback 成功态。',
      apply: applyMultiSignParticipantSuccessScenario,
    },

    {
      id: 'multi-sign-shard-missing',
      pageKey: 'Tasks:Signing',
      label: '多签邀请（分片缺失）',
      description: '分片未导入 · 加入浮标。',
      apply: applyWalletShardMissingScenario,
    },
  ]);
}

registerSigningScenarioPack();