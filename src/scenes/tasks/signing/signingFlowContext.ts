import { shallowRef } from 'vue';
import type { useSigningFlow } from './useSigningFlow';

export type SigningFlowInstance = ReturnType<typeof useSigningFlow>;

// @state runtime — 宿主注册表
export const signingFlowRegistry = shallowRef<SigningFlowInstance | null>(null);

export function registerSigningFlow(flow: SigningFlowInstance | null) {
  signingFlowRegistry.value = flow;
}
