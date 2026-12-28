<script setup lang="ts">
import { computed, watch } from 'vue';
import { useThemeProvider, type ThemeMode } from '@eds/desktop-components';
import AppShellPreferenceSelect from '@/components/AppShellPreferenceSelect.vue';
import {
  savedAppNavBarStyle,
  type AppNavBarStylePreference,
} from '@/composables/appNavBarStylePreference';
import { savedAppTheme } from '@/composables/appThemePreference';
import { useAppI18n } from '@/composables/useAppI18n';
import { APP_LOCALE_OPTIONS, useAppLocale } from '@/composables/useAppLocale';
import AppToolbarTimezonePickerField from '@/scenes/shared/AppToolbarTimezonePickerField.vue';
import { useAppUserTimezoneSelection } from '@/scenes/shared/appUserTimezoneSession';
import styles from './PreferencePage.module.css';

const { locale, setLocale } = useAppLocale();
const { messages, ui } = useAppI18n();
const { theme, setTheme } = useThemeProvider();
const themeValue = computed(() => theme.value);
watch(savedAppTheme, (next) => {
  if (theme.value !== next) setTheme(next);
});
const { selectedIndex } = useAppUserTimezoneSelection();

const themeOptions = computed(() => [
  { value: 'light', label: messages.value.preferenceLight },
  { value: 'dark', label: messages.value.preferenceDark },
] as const);

const navBarStyleOptions = computed(() => [
  { value: 'concise', label: messages.value.preferenceConcise },
  { value: 'professional', label: messages.value.preferenceProfessional },
] as const);

function onLocaleChange(value: string) {
  if (value === 'zh-CN' || value === 'zh-TW' || value === 'en') {
    setLocale(value);
  }
}

function onThemeChange(value: string) {
  if (value === 'light' || value === 'dark') {
    setTheme(value as ThemeMode);
    savedAppTheme.value = value;
  }
}

function onNavBarStyleChange(value: string) {
  if (value === 'concise' || value === 'professional') {
    savedAppNavBarStyle.value = value as AppNavBarStylePreference;
  }
}
</script>

<template>
  <div class="desktopTokens" :class="styles.page">
    <div :class="styles.panel">
      <AppShellPreferenceSelect
        :model-value="locale"
        :options="APP_LOCALE_OPTIONS"
        :aria-label="messages.preferenceLanguage"
        @update:model-value="onLocaleChange"
      />
      <AppShellPreferenceSelect
        :model-value="themeValue"
        :options="themeOptions"
        :aria-label="messages.preferenceTheme"
        @update:model-value="onThemeChange"
      />
      <AppShellPreferenceSelect
        :model-value="savedAppNavBarStyle"
        :options="navBarStyleOptions"
        :aria-label="messages.preferenceNavBarStyle"
        @update:model-value="onNavBarStyleChange"
      />
      <div :class="styles.timezoneBlock">
        <AppToolbarTimezonePickerField v-model="selectedIndex" variant="md-full" />
        <p :class="['typography-body-small', styles.timezoneHint]">
          {{ ui('Preference Timezone Hint') }}
        </p>
      </div>
    </div>
  </div>
</template>
