import type { AppShellContentModule } from '@/presets/module-menu/udunNavContentMapping';

export function isWaasModuleTitle(title: AppShellContentModule | string): boolean {
  return title === 'WaaS';
}

export function isPaymentEngineModuleTitle(title: AppShellContentModule | string): boolean {
  return title === 'Payment Engine';
}

export function isReportModuleTitle(title: AppShellContentModule | string): boolean {
  return title === 'Report';
}
