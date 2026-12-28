import { ref, shallowRef, type InjectionKey } from 'vue';
import type { AppShellContentModule } from '@/presets/module-menu/udunNavContentMapping';

/**
 * 切到协作模块时优先打开的侧栏 catalog（英文 key）。
 * 避免 `activeModuleTitle` watch 先落默认「待审批」导致列表页重挂、中间态空白。
 */
// @state runtime — 菜单跳转中转
export const pendingTasksModuleMenuItemOverride = ref<string | null>(null);

/** 业务页切换顶栏模块 / 侧栏菜单（catalog 英文 label）。 */
export type AppShellMenuNavigation = {
  selectModule: (moduleTitle: AppShellContentModule) => void;
  selectModuleMenuItem: (catalogLabel: string) => void;
};

export const appShellMenuNavigationKey: InjectionKey<AppShellMenuNavigation> = Symbol(
  'appShellMenuNavigation',
);

/**
 * Popup / Teleport 与 RouterView 同级时 inject 拿不到 AppShell provide；
 * 由 AppShellView 注册，Overlay 内业务调用 `selectAppShellModuleMenuItem`。
 */
// @state runtime — 宿主注册表
export const appShellMenuNavigationRegistry = shallowRef<AppShellMenuNavigation | null>(null);

export function selectAppShellModule(moduleTitle: AppShellContentModule) {
  appShellMenuNavigationRegistry.value?.selectModule(moduleTitle);
}

export function selectAppShellModuleMenuItem(catalogLabel: string) {
  appShellMenuNavigationRegistry.value?.selectModuleMenuItem(catalogLabel);
}

/** 顶栏切协作并直达指定列表菜单（建立信任等我发起的落点）。 */
export function selectAppShellTasksModuleMenuItem(catalogLabel: string) {
  pendingTasksModuleMenuItemOverride.value = catalogLabel;
  selectAppShellModule('Tasks');
  selectAppShellModuleMenuItem(catalogLabel);
}
