import type { UdunModuleMenuBusinessTitle } from '@eds/desktop-components';

/** 侧栏路由真源：与既有 scene 分支（钱包 / 协作 / 支付引擎等）一致。 */
export type AppShellContentModule =
  | 'Wallet'
  | 'Tasks'
  | 'WaaS'
  | 'Payment Engine'
  | 'Report'
  | 'Risk Control'
  | 'Manage'
  | 'Account Settings'
  | 'Auto-Signing';

/** UDun Nav / Module Menu 标题 → 业务壳模块。 */
export const UDUN_NAV_TO_CONTENT_MODULE: Record<
  UdunModuleMenuBusinessTitle,
  AppShellContentModule
> = {
  Wallet: 'Wallet',
  Approval: 'Tasks',
  Developer: 'Payment Engine',
  Bill: 'Report',
  'Risk Control': 'Risk Control',
  Manage: 'Manage',
  'Auto-Signing': 'Auto-Signing',
  'Account Settings': 'Account Settings',
};

export function udunNavModuleToContentModule(
  title: UdunModuleMenuBusinessTitle,
): AppShellContentModule {
  return UDUN_NAV_TO_CONTENT_MODULE[title];
}

/** programmatic 切模块时用于同步 Nav 聚焦（Auto-Signing 无唯一反向项时跳过）。 */
export function contentModuleToUdunNavModule(
  content: AppShellContentModule,
): UdunModuleMenuBusinessTitle | null {
  if (content === 'Account Settings') return null;
  if (content === 'Risk Control') return 'Risk Control';
  if (content === 'WaaS') return 'Developer';
  if (content === 'Auto-Signing') return 'Auto-Signing';

  const entries = Object.entries(UDUN_NAV_TO_CONTENT_MODULE) as [
    UdunModuleMenuBusinessTitle,
    AppShellContentModule,
  ][];
  for (const [udun, mapped] of entries) {
    if (mapped === content) return udun;
  }
  return null;
}