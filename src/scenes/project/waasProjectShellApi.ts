import { shallowRef } from 'vue';

export type WaasProjectShellApi = {
  setProjectsEmpty: (empty: boolean) => void;
  activateWaasModule: () => void;
  selectProjectById: (projectId: string) => void;
};

// @state runtime — 宿主注册表
export const waasProjectShellApiRegistry = shallowRef<WaasProjectShellApi | null>(null);

export function registerWaasProjectShellApi(api: WaasProjectShellApi | null) {
  waasProjectShellApiRegistry.value = api;
}
