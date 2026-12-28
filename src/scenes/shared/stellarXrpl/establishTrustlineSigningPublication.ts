import { registerEstablishTrustlineSigningEntry } from '@/scenes/tasks/signing/signingStore';
import type { StellarXrplOverlaySession } from './useStellarXrplOverlayFlow';
import { prependEstablishTrustlineRecord } from './establishTrustlinePublishedRowData';
import { resetEstablishTrustlineSigningFlags } from './establishTrustlineSigningFlags';

export { establishTrustlineRecordsRevision } from './establishTrustlinePublishedRowData';
export { isEstablishTrustlinePublishedRow } from './establishTrustlineSigningFlags';

export function publishEstablishTrustlineSigningRow(
  session: StellarXrplOverlaySession | null | undefined,
) {
  const record = prependEstablishTrustlineRecord(session);
  if (!record) {
    if (import.meta.env.DEV) {
      console.warn(
        '[establish-trustline] publish skipped: no trustline session snapshot',
        session?.kind,
      );
    }
    return;
  }

  registerEstablishTrustlineSigningEntry(record.signingId, record.listRowIndex);
}

export function resetEstablishTrustlineSigningRowPublication() {
  resetEstablishTrustlineSigningFlags();
}