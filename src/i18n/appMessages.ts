import type { AppLocale } from '@/composables/useAppLocale';
import { translateUiText } from '@/i18n/translateUiText';

export type AppMessageKey =
  | 'preference.language'
  | 'preference.theme'
  | 'preference.timezone'
  | 'preference.navBarStyle'
  | 'preference.light'
  | 'preference.dark'
  | 'preference.concise'
  | 'preference.professional'
  | 'appShell.mainHint';

const MESSAGE_SOURCE_EN: Record<AppMessageKey, string> = {
  'preference.language': 'Language',
  'preference.theme': 'Theme',
  'preference.timezone': 'Timezone',
  'preference.navBarStyle': 'Navigation Style',
  'preference.light': 'Light',
  'preference.dark': 'Dark',
  'preference.concise': 'Concise',
  'preference.professional': 'Professional',
  'appShell.mainHint': 'Main content area',
};

export function translateAppMessage(locale: AppLocale, key: AppMessageKey): string {
  return translateUiText(locale, MESSAGE_SOURCE_EN[key]);
}
