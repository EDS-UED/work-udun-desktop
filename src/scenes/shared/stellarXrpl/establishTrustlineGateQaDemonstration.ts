import { nextTick } from 'vue';
import { buildDefaultStellarXrplAddressContext } from './stellarXrplCurrencyContext';
import { requestEstablishTrustline } from './establishTrustlineGate';
import { stellarXrplOverlayFlow } from './useStellarXrplOverlayFlow';

const QA_STELLAR_DEPOSIT_DEMO =
  'GBCX26GDFNBEOL2O3UIXEF55AZKUWIUEYFWUWT8DNAF2CT7JYVK6G9F';

/**
 * Shell Debug · 建立信任门禁场景：执行后于 `.app-preview` 内展示业务结果（吐司 / 无分片 Dialog / Skid）。
 * 与收发页用户点「建立资产信任关系」走同一 `requestEstablishTrustline` 分支。
 */
export async function demonstrateEstablishTrustlineGateOutcomeForQa() {
  await nextTick();
  const context = buildDefaultStellarXrplAddressContext('USDT', 'Stellar', {
    activation: 'active',
    trustline: 'missing',
  });
  if (!context) return;
  stellarXrplOverlayFlow.clearSession();
  await nextTick();
  await new Promise<void>((resolve) => {
    requestAnimationFrame(() => {
      requestEstablishTrustline({
        rowId: 'shell-debug-qa:establish-trustline-gate',
        address: QA_STELLAR_DEPOSIT_DEMO,
        context,
      });
      resolve();
    });
  });
}