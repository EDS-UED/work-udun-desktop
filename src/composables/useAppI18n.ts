import { computed } from 'vue';
import { translateAppMessage, type AppMessageKey } from '@/i18n/appMessages';
import { translateUiText } from '@/i18n/translateUiText';
import { useAppLocale } from './useAppLocale';

export function useAppI18n() {
  const { locale } = useAppLocale();

  function t(key: AppMessageKey): string {
    return translateAppMessage(locale.value, key);
  }

  function ui(text: string | undefined | null): string {
    if (text == null) return '';
    return translateUiText(locale.value, String(text));
  }

  const messages = computed(() => ({
    preferenceLanguage: translateAppMessage(locale.value, 'preference.language'),
    preferenceTheme: translateAppMessage(locale.value, 'preference.theme'),
    preferenceTimezone: translateAppMessage(locale.value, 'preference.timezone'),
    preferenceNavBarStyle: translateAppMessage(locale.value, 'preference.navBarStyle'),
    preferenceLight: translateAppMessage(locale.value, 'preference.light'),
    preferenceDark: translateAppMessage(locale.value, 'preference.dark'),
    preferenceConcise: translateAppMessage(locale.value, 'preference.concise'),
    preferenceProfessional: translateAppMessage(locale.value, 'preference.professional'),
    appShellMainHint: translateAppMessage(locale.value, 'appShell.mainHint'),
  }));

  return { t, ui, messages, locale };
}
