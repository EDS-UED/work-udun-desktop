import { maskDisplayEmail } from '@/utils/maskDisplayEmail';

/** 与 EgCregisNavBar / NavBarAvatar 默认同形（avatarInitials · colorIndex 0）。email-display-seed */
export const APP_SHELL_CURRENT_USER = {
  displayName: 'Name',
  email: 'testabc@gmail.com',
  avatarInitials: 'A',
  avatarColorIndex: 0,
} as const;

export function appShellCurrentUserInitiatorListValue(): string {
  return `${APP_SHELL_CURRENT_USER.displayName} (${maskDisplayEmail(APP_SHELL_CURRENT_USER.email)})`;
}