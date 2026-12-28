/** Shell Debug QA · 待签名列表 rowIndex（0-based）；与 `resolveAppMinerFeeQuotes` mock 对齐。 */
export const MINER_FEE_QA_SIGNING_ROW = {
  /** 第 1 条 · USDT / BSC · 代付正常 */
  evmNormal: 0,
  theOpenNetworkNormal: 1,
  /** 第 12 条 · USDT / BSC · 代付 Gas 余额不足（仅此一条） */
  evmGasBalanceInsufficient: 11,
  /** 第 14 条 · USDT / BSC · `evmSponsoredPaymentEnabled=false` */
  evmSponsoredPaymentDisabled: 13,
  tronTeamBalanceInsufficient: 14,
  tronRecipientInactive: 15,
  tronNormal: 16,
  /** 第 20 条 · BTC · 常规档位 */
  bitcoinNormal: 19,
} as const;

export type MinerFeeQaSigningRowKey = keyof typeof MINER_FEE_QA_SIGNING_ROW;