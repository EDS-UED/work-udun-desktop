import { onMounted, ref, watch, type Ref } from 'vue';
import { definePersistedState, parseOneOf } from '@/utils/definePersistedState';

export type AppLocale = 'zh-CN' | 'zh-TW' | 'en';

export function isPagesPreviewBuild(): boolean {
  return import.meta.env.VITE_PAGES_PREVIEW === 'true';
}

export const APP_LOCALE_OPTIONS = [
  { value: 'zh-CN', label: '简体中文' },
  { value: 'zh-TW', label: '繁体中文' },
  { value: 'en', label: 'English' },
] as const satisfies readonly { value: AppLocale; label: string }[];

/** Shell debug Model popover value labels (distinct from dropdown item labels). */
export const APP_LOCALE_SHELL_LABELS: Record<AppLocale, string> = {
  'zh-CN': '汉语简体',
  'zh-TW': '汉语繁体',
  en: 'English',
};

export const APP_LOCALE_CYCLE: readonly AppLocale[] = ['zh-CN', 'zh-TW', 'en'];

export function isChineseLocale(locale: AppLocale): boolean {
  return locale === 'zh-CN' || locale === 'zh-TW';
}

/** 账户设置 · 语言偏好；Shell Debug 预览切换不写入。 */
const savedLocale = definePersistedState<AppLocale>({
  id: 'locale',
  tier: 'preference',
  defaults: () => 'zh-CN',
  parse: parseOneOf(APP_LOCALE_CYCLE),
  legacyLocalStorageKeys: ['udun-locale-user-pref-v2', 'cregis-locale-user-pref-v2'],
});

// @state runtime — 当前生效语言（含 Shell Debug 预览）；保存值见 savedLocale
const locale: Ref<AppLocale> = ref('zh-CN');
let initialized = false;

export function applyAppLocale(
  next: AppLocale,
  target: HTMLElement = document.documentElement,
  options?: { persist?: boolean },
) {
  locale.value = next;
  target.lang = next;
  if (options?.persist) {
    savedLocale.value = next;
  }
}

export function initAppLocale() {
  if (initialized || typeof window === 'undefined') return;
  applyAppLocale(savedLocale.value, document.documentElement);
  initialized = true;
  watch(savedLocale, (next) => {
    if (locale.value !== next) applyAppLocale(next, document.documentElement);
  });
}

export function useAppLocale() {
  onMounted(() => {
    initAppLocale();
  });

  /** 账户设置等用户显式选择 — 持久化。 */
  function setLocale(next: AppLocale) {
    applyAppLocale(next, document.documentElement, { persist: true });
  }

  /** Shell Debug 等预览切换 — 仅当前会话，刷新后恢复已保存偏好。 */
  function setLocalePreview(next: AppLocale) {
    applyAppLocale(next, document.documentElement);
  }

  return { locale, setLocale, setLocalePreview };
}
