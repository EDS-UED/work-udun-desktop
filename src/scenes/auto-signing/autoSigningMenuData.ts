export const AUTO_SIGNING_RULE_CONFIGURATION_MENU_ITEM = 'Rule Configuration' as const;
export const AUTO_SIGNING_EXECUTION_RECORD_MENU_ITEM = 'Execution Record' as const;
export const AUTO_SIGNING_LOG_MENU_ITEM = 'Log' as const;

export const AUTO_SIGNING_MENU_ITEMS = [
  AUTO_SIGNING_RULE_CONFIGURATION_MENU_ITEM,
  AUTO_SIGNING_EXECUTION_RECORD_MENU_ITEM,
  AUTO_SIGNING_LOG_MENU_ITEM,
] as const;

export type AutoSigningMenuItem = (typeof AUTO_SIGNING_MENU_ITEMS)[number];

export function isAutoSigningMenuItem(menuItem: string): menuItem is AutoSigningMenuItem {
  return (AUTO_SIGNING_MENU_ITEMS as readonly string[]).includes(menuItem);
}

export function isAutoSigningRuleConfigurationMenuItem(menuItem: string): boolean {
  return menuItem === AUTO_SIGNING_RULE_CONFIGURATION_MENU_ITEM;
}
