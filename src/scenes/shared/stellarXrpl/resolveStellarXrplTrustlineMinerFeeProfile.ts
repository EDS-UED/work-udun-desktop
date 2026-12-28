import type { GasFeeNetwork } from '@eds/desktop-components';
import type { StellarXrplLedger } from './stellarXrplTypes';

/** 建立资产信任 · EgGasFeePopover 网络（EDS Stellar / XRP Ledger 面板）。 */
export function resolveStellarXrplTrustlineGasFeeNetwork(
  ledger: StellarXrplLedger,
): GasFeeNetwork {
  return ledger === 'stellar' ? 'stellar' : 'xrp-ledger';
}

/** 多币种同批仅一笔链上手续费（勿按代币数叠「共 N 笔交易」）。 */
export const STELLAR_XRPL_TRUSTLINE_MINER_FEE_OPERATION_COUNT = 1;