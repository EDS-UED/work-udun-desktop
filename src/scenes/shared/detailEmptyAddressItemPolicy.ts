import type { DetailItemData } from '@eds/desktop-components';
import { EMPTY_DISPLAY } from '@/utils/formatEmptyDisplay';

export function isEmptyDetailAddressValue(value: string | null | undefined): boolean {
  const trimmed = String(value ?? '').trim();
  return !trimmed || trimmed === '—' || trimmed === '-' || trimmed === EMPTY_DISPLAY;
}

/** 接收方/地址值为空：展示 `--`，收起地址类尾随操作（复制、地址簿等）。 */
export function applyEmptyDetailAddressItemPolicy(item: DetailItemData): DetailItemData {
  if (!isEmptyDetailAddressValue(String(item.value ?? ''))) {
    return item;
  }
  return {
    ...item,
    value: EMPTY_DISPLAY,
    valueType: 'text',
    tag: '',
    showValueCopy: false,
    showValueAddressBook: false,
    showValueAmlSearch: false,
    showValueBrowser: false,
    showValueSymbol: false,
    valueSymbolKind: undefined,
    valueSymbolAvatarName: undefined,
  };
}