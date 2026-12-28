import type { StellarXrplAddressContext, StellarXrplTrustlineTokenOption } from './stellarXrplTypes';
import { buildStellarXrplPendingTrustlineTokens } from './stellarXrplTrustlineDemoTokens';

export function resolveEstablishTrustlineToken(
  context: StellarXrplAddressContext,
): StellarXrplTrustlineTokenOption | undefined {
  const symbol = context.symbol.trim().toUpperCase();
  const tokens = buildStellarXrplPendingTrustlineTokens(context.ledger);
  return (
    tokens.find((token) => token.symbol.toUpperCase() === symbol)
    ?? (context.kind === 'token' ? tokens[0] : undefined)
  );
}