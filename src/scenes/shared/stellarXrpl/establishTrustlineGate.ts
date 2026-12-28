import { nextTick, ref, shallowRef, type Ref } from 'vue';
import { selectAppShellTasksModuleMenuItem } from '@/app/appShellMenuNavigation';
import { showAppEndFeedback } from '@/composables/appEndFeedback';
import {
  publishEstablishTrustlineSigningRow,
  resetEstablishTrustlineSigningRowPublication,
} from './establishTrustlineSigningPublication';
import type { StellarXrplOverlaySession } from './useStellarXrplOverlayFlow';
import {
  consumeTrustlinePublishSession,
  stellarXrplOverlayFlow,
} from './useStellarXrplOverlayFlow';

export type WalletShardMissingDialogVariant = 'creator' | 'self';

export type EstablishTrustlineGateState = {
  hasWalletSendPermission: boolean;
  hasWalletShard: boolean;
  /** false → 单步「发给创建人」；true → 双步 +「授权或重置」。 */
  shardDialogSelfAuthorize: boolean;
};

const defaultGateState = (): EstablishTrustlineGateState => ({
  hasWalletSendPermission: true,
  hasWalletShard: true,
  shardDialogSelfAuthorize: true,
});

/** Shell Debug / mock：完整预设（在默认基线上覆盖，避免场景间残留）。 */
export const ESTABLISH_TRUSTLINE_GATE_PRESETS = {
  baseline: defaultGateState(),
  noWalletSendPermission: {
    hasWalletSendPermission: false,
  },
  noWalletShardSelfAuthorize: {
    hasWalletShard: false,
    shardDialogSelfAuthorize: true,
  },
  noWalletShardNotifyCreator: {
    hasWalletShard: false,
    shardDialogSelfAuthorize: false,
  },
} as const satisfies Record<
  string,
  EstablishTrustlineGateState | Partial<EstablishTrustlineGateState>
>;

export const ESTABLISH_TRUSTLINE_NO_PERMISSION_CATALOG_KEY = 'No Operation Permission';

/** Vite 异步 chunk（Shell Debug QA）可能与业务页各自持有一份模块；gate 真源挂 globalThis 保证单例。 */
const GATE_SINGLETON_KEY = Symbol.for('work-udun-desktop.establishTrustlineGate');

export const ESTABLISH_TRUSTLINE_PERMISSION_TOAST_EVENT =
  'udun:establish-trustline-permission-toast';

type EstablishTrustlinePermissionToastListener = (catalogKey: string) => void;

type EstablishTrustlineGateSingleton = {
  gateState: Ref<EstablishTrustlineGateState>;
  walletShardMissingDialogOpen: Ref<boolean>;
  walletShardMissingDialogVariant: Ref<WalletShardMissingDialogVariant>;
  establishTrustlineGateQaRegistry: ReturnType<typeof shallowRef<EstablishTrustlineGateQaApi | null>>;
  permissionToastMessageKey: Ref<string>;
  permissionToastPulse: Ref<number>;
  permissionToastListeners: Set<EstablishTrustlinePermissionToastListener>;
};

function resolveEstablishTrustlineGateSingleton(): EstablishTrustlineGateSingleton {
  const root = globalThis as typeof globalThis & {
    [GATE_SINGLETON_KEY]?: EstablishTrustlineGateSingleton;
  };
  if (!root[GATE_SINGLETON_KEY]) {
    root[GATE_SINGLETON_KEY] = {
      gateState: ref(defaultGateState()),
      walletShardMissingDialogOpen: ref(false),
      walletShardMissingDialogVariant: ref<WalletShardMissingDialogVariant>('self'),
      establishTrustlineGateQaRegistry: shallowRef<EstablishTrustlineGateQaApi | null>(null),
      permissionToastMessageKey: ref(ESTABLISH_TRUSTLINE_NO_PERMISSION_CATALOG_KEY),
      permissionToastPulse: ref(0),
      permissionToastListeners: new Set<EstablishTrustlinePermissionToastListener>(),
    };
  }
  return root[GATE_SINGLETON_KEY];
}

const gateSingleton = resolveEstablishTrustlineGateSingleton();

// @state runtime — QA 门禁 mock 配置
export const establishTrustlineGateState = gateSingleton.gateState;

// @state runtime — 弹窗开关
export const walletShardMissingDialogOpen = gateSingleton.walletShardMissingDialogOpen;
// @state runtime — 弹窗开关
export const walletShardMissingDialogVariant = gateSingleton.walletShardMissingDialogVariant;

export type EstablishTrustlineGateQaApi = {
  resetEstablishTrustlineGateBaseline: () => void;
  applyGateState: (patch: Partial<EstablishTrustlineGateState>) => void;
};

// @state runtime — 宿主注册表
export const establishTrustlineGateQaRegistry = gateSingleton.establishTrustlineGateQaRegistry;

export function resetEstablishTrustlineGateBaseline() {
  establishTrustlineGateState.value = defaultGateState();
  walletShardMissingDialogOpen.value = false;
  resetEstablishTrustlineSigningRowPublication();
}

/** 以默认基线合并再覆盖，保证「无权限 / 无分片」等互斥场景不串态。 */
export function applyEstablishTrustlineGateState(
  patch: Partial<EstablishTrustlineGateState>,
) {
  establishTrustlineGateState.value = {
    ...defaultGateState(),
    ...patch,
  };
  walletShardMissingDialogOpen.value = false;
}

export function applyEstablishTrustlineGatePreset(
  preset: keyof typeof ESTABLISH_TRUSTLINE_GATE_PRESETS,
) {
  if (preset === 'baseline') {
    resetEstablishTrustlineGateBaseline();
    return;
  }
  applyEstablishTrustlineGateState({
    ...ESTABLISH_TRUSTLINE_GATE_PRESETS[preset],
  });
}

// @state runtime — Toast 播放态（pulse 为 Host 未注册时的兜底）
export const establishTrustlinePermissionToastMessageKey =
  gateSingleton.permissionToastMessageKey;
// @state runtime — Toast 播放态
export const establishTrustlinePermissionToastPulse = gateSingleton.permissionToastPulse;

export function subscribeEstablishTrustlinePermissionToast(
  listener: EstablishTrustlinePermissionToastListener,
) {
  gateSingleton.permissionToastListeners.add(listener);
  return () => {
    gateSingleton.permissionToastListeners.delete(listener);
  };
}

function notifyEstablishTrustlinePermissionToast(catalogKey: string) {
  for (const listener of gateSingleton.permissionToastListeners) {
    listener(catalogKey);
  }
  globalThis.dispatchEvent(
    new CustomEvent(ESTABLISH_TRUSTLINE_PERMISSION_TOAST_EVENT, {
      detail: { catalogKey },
    }),
  );
}

export function showEstablishTrustlineNoPermissionToast(
  catalogKey = ESTABLISH_TRUSTLINE_NO_PERMISSION_CATALOG_KEY,
) {
  establishTrustlinePermissionToastMessageKey.value = catalogKey;
  establishTrustlinePermissionToastPulse.value += 1;
  notifyEstablishTrustlinePermissionToast(catalogKey);
}

/** 权限 / 分片门禁通过后打开信任线 Skid（或 inactive 温馨提示）。 */
export function requestEstablishTrustline(
  payload: Omit<StellarXrplOverlaySession, 'kind'>,
) {
  const gate = establishTrustlineGateState.value;
  if (!gate.hasWalletSendPermission) {
    showEstablishTrustlineNoPermissionToast();
    return;
  }
  if (!gate.hasWalletShard) {
    walletShardMissingDialogVariant.value = gate.shardDialogSelfAuthorize
      ? 'self'
      : 'creator';
    walletShardMissingDialogOpen.value = true;
    return;
  }
  stellarXrplOverlayFlow.openTrustline(payload);
}

/** 协作 · 我发起的（发起方建立信任后落点列表）。 */
export const TASKS_SENT_REQUEST_MENU_ITEM = 'Sent Request';

export async function navigateToTasksSigningAfterTrustlineVerify() {
  publishEstablishTrustlineSigningRow(
    consumeTrustlinePublishSession() ?? stellarXrplOverlayFlow.session.value,
  );
  stellarXrplOverlayFlow.clearSession();
  stellarXrplOverlayFlow.closeTrustlineVerifyPopups();

  selectAppShellTasksModuleMenuItem(TASKS_SENT_REQUEST_MENU_ITEM);
  await nextTick();
  showAppEndFeedback('Success');
}