/** Stellar / XRP Ledger 非 EVM 账户与资产信任（PRD · PC）。 */

export type StellarXrplLedger = 'stellar' | 'xrpl';

export type StellarXrplActivationStatus = 'inactive' | 'active';

export type StellarXrplTrustlineStatus = 'missing' | 'established' | 'notApplicable';

export type StellarXrplCurrencyKind = 'native' | 'token';

export type StellarXrplAddressContext = {
  ledger: StellarXrplLedger;
  kind: StellarXrplCurrencyKind;
  symbol: string;
  networkLabel: string;
  activation: StellarXrplActivationStatus;
  trustline: StellarXrplTrustlineStatus;
};

export type StellarXrplTrustlineTokenOption = {
  symbol: string;
  cryptoName: string;
  trustline: StellarXrplTrustlineStatus;
};

/** 未激活 / 缺信任线等警示才弹温馨提示；已激活正常收款不进该弹层。 */
export function shouldOpenStellarXrplReceiveAlert(context: StellarXrplAddressContext): boolean {
  if (context.activation === 'inactive') return true;
  if (context.kind === 'token' && context.trustline === 'missing') return true;
  return false;
}