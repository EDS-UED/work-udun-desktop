export const WALLET_ASSETS_MENU_ITEM = 'Assets';
export const WALLET_SEND_MENU_ITEM = 'Send';
export const WALLET_RECEIVE_MENU_ITEM = 'Receive';
export const WALLET_ADDRESS_MENU_ITEM = 'Address';
export const WALLET_SETTINGS_MENU_ITEM = 'Wallet Settings';

export {
  WALLET_TRANSACTION_HISTORY_MENU_ITEM,
  WALLET_TRANSACTION_PROCESSING_MENU_ITEM,
} from './walletTransactionHistoryRecordConfigs';
export {
  isWalletTransactionHistoryMenuItem,
  isWalletTransactionProcessingMenuItem,
  isWalletTransactionRecordListMenuItem,
} from './walletTransactionHistoryRecordData';

export const DEFAULT_WALLET_MENU_ITEM = WALLET_ASSETS_MENU_ITEM;

export function isWalletModuleTitle(title: string): boolean {
  return title === 'Wallet';
}

export function isWalletAssetsMenuItem(menuItem: string): boolean {
  return menuItem === WALLET_ASSETS_MENU_ITEM;
}

export function isWalletReceiveMenuItem(menuItem: string): boolean {
  return menuItem === WALLET_RECEIVE_MENU_ITEM;
}

export function isWalletSendMenuItem(menuItem: string): boolean {
  return menuItem === WALLET_SEND_MENU_ITEM;
}

export function isWalletAddressMenuItem(menuItem: string): boolean {
  return menuItem === WALLET_ADDRESS_MENU_ITEM;
}

export function isWalletSettingsMenuItem(menuItem: string): boolean {
  return menuItem === WALLET_SETTINGS_MENU_ITEM;
}