/** 签名成功后的 mock 上链确认时长（进入顶层「交易记录」模块）。 */
export const WALLET_SEND_REPORT_ON_CHAIN_DELAY_MS = 2_000;

/** 演示索引与用户钱包发送行索引的分界（`index = BASE + listRowIndex`）。 */
export const WALLET_SEND_REPORT_TRANSACTION_RECORD_INDEX_BASE = 100_000;