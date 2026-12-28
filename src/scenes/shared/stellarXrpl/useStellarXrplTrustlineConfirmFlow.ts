import { useStellarXrplOverlayFlow } from './useStellarXrplOverlayFlow';

export function useStellarXrplTrustlineConfirmFlow(options: {
  onSettled: () => void;
}) {
  const flow = useStellarXrplOverlayFlow();

  function beginVerify() {
    flow.beginTrustlineVerifyAfterMinerFee(options.onSettled);
  }

  return {
    beginVerify,
  };
}