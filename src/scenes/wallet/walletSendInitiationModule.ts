import type { WalletSendPublishedRecord } from './walletSendPublishedRecordStore';

/** 用户从哪个顶栏模块发起发送（决定交易记录出现在钱包或 WaaS，协作双方可见）。 */
export type WalletSendInitiationModule = 'wallet' | 'waas';

export function resolveWalletSendInitiationModule(
  record: Pick<WalletSendPublishedRecord, 'initiationModule'> | null | undefined,
): WalletSendInitiationModule {
  return record?.initiationModule === 'waas' ? 'waas' : 'wallet';
}