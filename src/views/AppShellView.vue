<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, provide, ref, watch } from 'vue';
import { APP_SHELL_CURRENT_USER } from '@/app/appShellCurrentUser';
import {
  appShellMenuNavigationKey,
  appShellMenuNavigationRegistry,
  pendingTasksModuleMenuItemOverride,
  type AppShellMenuNavigation,
} from '@/app/appShellMenuNavigation';
import {
  EgLayout,
  EgUDunNavBar,
  EgUdunModuleMenu,
  type UdunModuleMenuBusinessTitle,
} from '@eds/desktop-components';
import {
  navBarShowModuleLabels,
  savedAppNavBarStyle,
} from '@/composables/appNavBarStylePreference';
import { useUdunShellModuleMenuGroups } from '@/composables/useUdunShellModuleMenuGroups';
import { useAppI18n } from '@/composables/useAppI18n';
import PreferencePage from '@/scenes/account-settings/PreferencePage.vue';
import {
  DEFAULT_UDUN_MODULE_MENU_BUSINESS_TITLE,
  navLabelShouldHideModuleMenu,
  resolveNavBarClickState,
  UDUN_NAV_SETTINGS_LABEL,
} from '@/presets/module-menu/businessModuleTitles';
import {
  contentModuleToUdunNavModule,
  udunNavModuleToContentModule,
  type AppShellContentModule,
} from '@/presets/module-menu/udunNavContentMapping';
import { handleModuleMenuBranchParentSelect } from '@/presets/module-menu/moduleMenuBranchToggleNavigation';
import { resolveFirstSubitemForBranchLabel } from '@/presets/module-menu/resolveModuleMenuBranchDefaultItem';
import {
  readModuleMenuTier2BranchParentFromFocusedSubitem,
  resolveModuleMenuTier2BranchParentEnglish,
  syncModuleMenuItemFocus,
} from '@/presets/module-menu/syncModuleMenuItemFocus';
import {
  resolveDefaultUdunModuleMenuCatalog,
  resolveUdunModuleMenuCatalog,
} from '@/presets/module-menu/udunModuleMenuCatalog';
import { resolveEnglishUiText } from '@/i18n/translateUiText';
import PaymentEngineDataListPage from '@/scenes/payment-engine/PaymentEngineDataListPage.vue';
import {
  DEFAULT_PAYMENT_ENGINE_MENU_ITEM,
  isPaymentEngineDeveloperPlaceholderMenuItem,
  PAYMENT_ENGINE_SETTINGS_MENU_ITEM,
} from '@/scenes/payment-engine/paymentEngineMenuData';
import ManagePlaceholderPage from '@/scenes/manage/ManagePlaceholderPage.vue';
import { usePaymentEngineProjectStore } from '@/scenes/payment-engine/paymentEngineProjectStore';
import {
  isPaymentEngineModuleTitle,
  isReportModuleTitle,
  isWaasModuleTitle,
} from '@/scenes/project/projectModuleTitles';
import { registerWaasProjectShellApi } from '@/scenes/project/waasProjectShellApi';
import { useWaasProjectStore } from '@/scenes/project/waasProjectStore';
import TasksDataListPage from '@/scenes/tasks/TasksDataListPage.vue';
import { setMultiSignCollaborationModuleActive } from '@/scenes/tasks/signing/multiSignInvitation/multiSignInvitationStore';
import TransactionRecordsDataListPage from '@/scenes/transaction-records/TransactionRecordsDataListPage.vue';
import {
  DEFAULT_TASKS_DATA_LIST_MENU_ITEM,
  isTasksDataListMenuItem,
  type TasksDataListMenuItemLabel,
} from '@/scenes/tasks/tasksDataListPageData';
import WaasProjectShell from '@/scenes/waas-project/WaasProjectShell.vue';
import {
  isWaasMenuItemValidForProject,
  isWaasOrderModeProject,
  resolveDefaultWaasMenuItem,
} from '@/scenes/waas-project/waasMenuData';
import PaymentEngineProjectSettingsPage from '@/scenes/payment-engine/PaymentEngineProjectSettingsPage.vue';
import RiskControlAmlQueryPage from '@/scenes/risk-control/RiskControlAmlQueryPage.vue';
import RiskControlDataListPage from '@/scenes/risk-control/RiskControlDataListPage.vue';
import {
  DEFAULT_RISK_CONTROL_MENU_ITEM,
  isRiskControlAmlQueryMenuItem,
  isRiskControlDataListMenuItem,
  isRiskControlModuleMenuItem,
} from '@/scenes/risk-control/riskControlMenuData';
import ManageModuleShell from '@/scenes/manage/ManageModuleShell.vue';
import WalletModuleShell from '@/scenes/wallet/WalletModuleShell.vue';
import AutoSigningModuleShell from '@/scenes/auto-signing/AutoSigningModuleShell.vue';
import { DEFAULT_WALLET_MENU_ITEM, isWalletModuleTitle } from '@/scenes/wallet/walletMenuData';
import { useWalletProjectStore } from '@/scenes/wallet/useWalletProjectStore';
import {
  DEFAULT_MANAGE_MENU_ITEM,
  MANAGE_OVERVIEW_MENU_ITEM,
  isManageModuleMenuItem,
  isManageWebhookMenuItem,
} from '@/scenes/manage/manageMenuData';
import WebhookModuleHost from '@/scenes/manage/webhook/WebhookModuleHost.vue';
import { MANAGE_TEAM_ACCOUNT_BALANCE_MENU_ITEM } from '@/scenes/manage/manageModuleMenuGroupsPatch';

const { messages, ui, locale } = useAppI18n();

const showNavBarModuleLabels = computed(() =>
  navBarShowModuleLabels(savedAppNavBarStyle.value),
);
const {
  hasProjects: waasHasProjects,
  selectedProject: waasSelectedProject,
  shellView: waasShellView,
  titleFlotationItems: waasTitleFlotationItems,
  titleFlotationSelectedIndex: waasTitleFlotationSelectedIndex,
  openCreateProject: openWaasCreateProject,
  syncShellViewFromProjects: syncWaasShellViewFromProjects,
  resetWaasProjectsForDemo,
  clearWaasProjectsForQa,
  selectProject: selectWaasProjectById,
  selectProjectByFlotationIndex: selectWaasProjectByFlotationIndex,
} = useWaasProjectStore();

function translateModuleMenu(text: string) {
  return ui(text);
}

const activeUdunNavModule = ref<UdunModuleMenuBusinessTitle>(
  DEFAULT_UDUN_MODULE_MENU_BUSINESS_TITLE,
);

const activeContentModule = ref<AppShellContentModule>('Wallet');

const activeNavLabel = ref('Wallet');

const activeModuleMenuItem = ref<string | null>(null);

/** tier-2 分支展开前所在菜单 catalog（英文）；收起时恢复。 */
const moduleMenuBranchRestoreBeforeExpand = ref<Record<string, string>>({});

/** 最近一次点击所在分组 title（英文）；用于 UDun Approval 等同名子项分流。 */
const moduleMenuClickGroupTitleEnglish = ref<string | null>(null);

/** 当前展开的 tier-2 父项 catalog（英文）。 */
const moduleMenuTier2BranchParent = ref<string | null>(null);

/** 同一次点击 capture 解析到的 tier-2 父项（优先于 focus 回读，避免 Webhook Push 分流被旧聚焦覆盖）。 */
const moduleMenuClickBranchParentEnglish = ref<string | null>(null);

const isWaasModule = computed(() => isWaasModuleTitle(activeContentModule.value));
const isPaymentEngineModule = computed(() =>
  isPaymentEngineModuleTitle(activeContentModule.value),
);
const isRiskControlModule = computed(() => activeContentModule.value === 'Risk Control');
const isManageModule = computed(() => activeContentModule.value === 'Manage');
const isWalletModule = computed(() => isWalletModuleTitle(activeContentModule.value));
const showReportPage = computed(() => isReportModuleTitle(activeContentModule.value));

const showModuleMenu = computed(() => {
  if (activeContentModule.value === 'Account Settings') return false;
  if (navLabelShouldHideModuleMenu(activeNavLabel.value)) return false;
  if (isPaymentEngineModule.value) return true;
  if (isWaasModule.value) {
    return waasHasProjects.value && waasShellView.value === 'content';
  }
  return true;
});

const showTasksDataList = computed(
  () =>
    activeContentModule.value === 'Tasks' &&
    activeModuleMenuItem.value !== null &&
    isTasksDataListMenuItem(activeModuleMenuItem.value),
);

const showPreferencePage = computed(
  () =>
    activeContentModule.value === 'Account Settings' &&
    activeModuleMenuItem.value === 'Preference',
);

const showPaymentEngineSettings = computed(
  () =>
    isPaymentEngineModule.value &&
    activeModuleMenuItem.value === PAYMENT_ENGINE_SETTINGS_MENU_ITEM,
);

const showPaymentEnginePlaceholder = computed(
  () =>
    isPaymentEngineModule.value &&
    activeModuleMenuItem.value !== null &&
    isPaymentEngineDeveloperPlaceholderMenuItem(activeModuleMenuItem.value),
);

const showPaymentEngineContent = computed(
  () =>
    isPaymentEngineModule.value &&
    activeModuleMenuItem.value !== null &&
    activeModuleMenuItem.value !== PAYMENT_ENGINE_SETTINGS_MENU_ITEM &&
    !isPaymentEngineDeveloperPlaceholderMenuItem(activeModuleMenuItem.value),
);

const showRiskControlAmlQueryPage = computed(
  () =>
    isRiskControlModule.value &&
    activeModuleMenuItem.value !== null &&
    isRiskControlAmlQueryMenuItem(activeModuleMenuItem.value),
);

const showRiskControlDataList = computed(
  () =>
    isRiskControlModule.value &&
    activeModuleMenuItem.value !== null &&
    isRiskControlDataListMenuItem(activeModuleMenuItem.value),
);

const {
  titleFlotationItems: paymentEngineTitleFlotationItems,
  titleFlotationSelectedIndex: paymentEngineTitleFlotationSelectedIndex,
  selectProjectByFlotationIndex,
} = usePaymentEngineProjectStore();
const {
  titleFlotationItems: walletTitleFlotationItems,
  titleFlotationSelectedIndex: walletTitleFlotationSelectedIndex,
  selectWalletByFlotationIndex,
} = useWalletProjectStore();
const moduleMenuGroups = useUdunShellModuleMenuGroups(activeUdunNavModule);

const moduleMenuRemountKey = computed(() => {
  if (isWaasModule.value) {
    const mode = waasSelectedProject.value?.depositMode ?? 'sub-address';
    return `waas:${mode}`;
  }
  if (isPaymentEngineModule.value) {
    return 'payment-engine';
  }
  if (isManageModule.value) {
    return 'manage';
  }
  if (isWalletModule.value) {
    return 'wallet';
  }
  return activeContentModule.value;
});

watch(
  isWaasModule,
  (active) => {
    if (!active) {
      registerWaasProjectShellApi(null);
      return;
    }
    registerWaasProjectShellApi({
      setProjectsEmpty: (empty) => {
        if (empty) {
          clearWaasProjectsForQa();
          return;
        }
        resetWaasProjectsForDemo();
      },
      activateWaasModule: () => {
        activeNavLabel.value = 'Developer';
        activeUdunNavModule.value = 'Developer';
        activeContentModule.value = 'WaaS';
      },
      selectProjectById: selectWaasProjectById,
    });
  },
  { immediate: true },
);

watch(
  activeUdunNavModule,
  (udun) => {
    activeContentModule.value = udunNavModuleToContentModule(udun);
  },
  { immediate: true },
);

watch(activeContentModule, () => {
  moduleMenuBranchRestoreBeforeExpand.value = {};
  moduleMenuTier2BranchParent.value = null;
  moduleMenuClickGroupTitleEnglish.value = null;
});

watch(activeContentModule, (title) => {
  if (title === 'Auto-Signing') {
    const udunDefault = resolveDefaultUdunModuleMenuCatalog('Auto-Signing');
    activeModuleMenuItem.value = udunDefault
      ? resolveUdunModuleMenuCatalog('Auto-Signing', udunDefault, {})
      : 'Rule Configuration';
    return;
  }
  if (title === 'Tasks') {
    const pendingMenu = pendingTasksModuleMenuItemOverride.value;
    if (pendingMenu && isTasksDataListMenuItem(pendingMenu)) {
      pendingTasksModuleMenuItemOverride.value = null;
      activeModuleMenuItem.value = pendingMenu as TasksDataListMenuItemLabel;
      return;
    }
    const udunDefault = resolveDefaultUdunModuleMenuCatalog(activeUdunNavModule.value);
    if (udunDefault) {
      activeModuleMenuItem.value = resolveUdunModuleMenuCatalog(
        activeUdunNavModule.value,
        udunDefault,
        {},
      ) as TasksDataListMenuItemLabel;
      return;
    }
    activeModuleMenuItem.value = DEFAULT_TASKS_DATA_LIST_MENU_ITEM;
    return;
  }
  if (title === 'Account Settings') {
    activeModuleMenuItem.value = 'Preference';
    return;
  }
  if (title === 'WaaS') {
    activeModuleMenuItem.value = resolveDefaultWaasMenuItem(waasSelectedProject.value);
    syncWaasShellViewFromProjects();
    return;
  }
  if (title === 'Payment Engine') {
    const udunDefault = resolveDefaultUdunModuleMenuCatalog(activeUdunNavModule.value);
    activeModuleMenuItem.value = udunDefault
      ? resolveUdunModuleMenuCatalog(activeUdunNavModule.value, udunDefault, {})
      : DEFAULT_PAYMENT_ENGINE_MENU_ITEM;
    return;
  }
  if (title === 'Risk Control') {
    const udunDefault = resolveDefaultUdunModuleMenuCatalog('Risk Control');
    activeModuleMenuItem.value = udunDefault
      ? resolveUdunModuleMenuCatalog('Risk Control', udunDefault, {})
      : DEFAULT_RISK_CONTROL_MENU_ITEM;
    return;
  }
  if (title === 'Manage') {
    const udunDefault = resolveDefaultUdunModuleMenuCatalog('Manage');
    activeModuleMenuItem.value = udunDefault
      ? resolveUdunModuleMenuCatalog('Manage', udunDefault, {})
      : DEFAULT_MANAGE_MENU_ITEM;
    return;
  }
  if (isWalletModuleTitle(title)) {
    const udunDefault = resolveDefaultUdunModuleMenuCatalog('Wallet');
    activeModuleMenuItem.value = udunDefault
      ? resolveUdunModuleMenuCatalog('Wallet', udunDefault, {})
      : DEFAULT_WALLET_MENU_ITEM;
    return;
  }
  if (title === 'Report') {
    activeModuleMenuItem.value = null;
    return;
  }
  activeModuleMenuItem.value = null;
}, { immediate: true });

watch(
  activeContentModule,
  (title) => {
    setMultiSignCollaborationModuleActive(title === 'Tasks');
  },
  { immediate: true },
);

watch(waasSelectedProject, (project, previousProject) => {
  if (!isWaasModule.value || !project) return;

  const previousMode = previousProject?.depositMode ?? 'sub-address';
  const nextMode = project.depositMode;
  const currentItem = activeModuleMenuItem.value;

  if (
    previousMode !== nextMode
    || !isWaasMenuItemValidForProject(currentItem, project)
  ) {
    activeModuleMenuItem.value = resolveDefaultWaasMenuItem(project);
  }
});

function onNavClick(event: MouseEvent) {
  const button = (event.target as HTMLElement | null)?.closest('button');
  if (!button?.closest('.eds-nav-bar')) return;

  const label = button.getAttribute('aria-label') ?? '';
  const settingsLabel = ui(UDUN_NAV_SETTINGS_LABEL);
  if (label === UDUN_NAV_SETTINGS_LABEL || label === settingsLabel) {
    activeNavLabel.value = UDUN_NAV_SETTINGS_LABEL;
    activeContentModule.value = 'Account Settings';
    return;
  }

  const navState = resolveNavBarClickState(label, ui);
  if (navState) {
    activeNavLabel.value = navState.navLabel;
    if (navState.moduleTitle) {
      activeUdunNavModule.value = navState.moduleTitle;
    }
    return;
  }

  const englishLabel = resolveEnglishUiText(locale.value, label);
  if (englishLabel.trim()) activeNavLabel.value = englishLabel;
}

/**
 * EgNavBar 模块聚焦在组件内维护；业务 programmatic 切模块时须同步点击对应 Nav 按钮，
 * 否则会出现侧栏已是钱包、顶栏仍高亮 WaaS 的错位（WaaS 子地址 → 钱包发送等）。
 */
function syncNavBarModuleFocus(moduleTitle: AppShellContentModule) {
  if (typeof document === 'undefined') return;

  const udunNav = contentModuleToUdunNavModule(moduleTitle);
  if (!udunNav) return;

  const nav = document.querySelector('.app-preview .eds-nav-bar');
  if (!nav) return;

  for (const button of nav.querySelectorAll<HTMLButtonElement>('button[aria-label]')) {
    const ariaLabel = button.getAttribute('aria-label') ?? '';
    const navState = resolveNavBarClickState(ariaLabel, ui);
    if (navState?.moduleTitle === udunNav) {
      button.click();
      return;
    }
  }
}

function selectAppShellModule(moduleTitle: AppShellContentModule) {
  activeContentModule.value = moduleTitle;
  const udunNav = contentModuleToUdunNavModule(moduleTitle);
  if (udunNav) {
    activeUdunNavModule.value = udunNav;
    activeNavLabel.value = udunNav;
  } else {
    activeNavLabel.value = moduleTitle;
  }
  void nextTick(() => {
    syncNavBarModuleFocus(moduleTitle);
  });
}

function selectModuleMenuItem(catalogLabel: string) {
  onModuleMenuItemSelect(catalogLabel);
  syncModuleMenuItemFocus(translateModuleMenu(catalogLabel));
}

const appShellMenuNavigation: AppShellMenuNavigation = {
  selectModule: selectAppShellModule,
  selectModuleMenuItem,
};
provide(appShellMenuNavigationKey, appShellMenuNavigation);
appShellMenuNavigationRegistry.value = appShellMenuNavigation;

onBeforeUnmount(() => {
  if (appShellMenuNavigationRegistry.value === appShellMenuNavigation) {
    appShellMenuNavigationRegistry.value = null;
  }
});

function resolveModuleMenuSelectionCatalog(label: string): string {
  const branchParentEnglish =
    moduleMenuClickBranchParentEnglish.value ?? moduleMenuTier2BranchParent.value;
  return resolveUdunModuleMenuCatalog(activeUdunNavModule.value, label, {
    groupTitleEnglish: moduleMenuClickGroupTitleEnglish.value,
    branchParentEnglish,
  });
}

function ensureDeveloperCallbackTier2BranchParent(catalogLabel: string) {
  if (activeUdunNavModule.value !== 'Developer') return;
  if (catalogLabel !== 'Webhook Push' && catalogLabel !== 'API Callback') return;
  if (moduleMenuClickBranchParentEnglish.value || moduleMenuTier2BranchParent.value) return;
  const fromFocus = readModuleMenuTier2BranchParentFromFocusedSubitem(locale.value);
  if (fromFocus) {
    moduleMenuTier2BranchParent.value = fromFocus;
  }
}

function applyModuleMenuCatalogSelection(label: string) {
  ensureDeveloperCallbackTier2BranchParent(label);
  label = resolveModuleMenuSelectionCatalog(label);
  if (moduleMenuClickBranchParentEnglish.value) {
    moduleMenuTier2BranchParent.value = moduleMenuClickBranchParentEnglish.value;
  }
  moduleMenuClickBranchParentEnglish.value = null;

  if (activeContentModule.value === 'Tasks') {
    if (isTasksDataListMenuItem(label)) {
      activeModuleMenuItem.value = label as TasksDataListMenuItemLabel;
    }
    return;
  }

  if (activeContentModule.value === 'Account Settings') {
    activeModuleMenuItem.value = label;
    return;
  }

  if (isWaasModuleTitle(activeContentModule.value)) {
    activeModuleMenuItem.value = label;
    return;
  }

  if (isPaymentEngineModuleTitle(activeContentModule.value)) {
    activeModuleMenuItem.value = label;
    return;
  }

  if (activeContentModule.value === 'Risk Control') {
    if (isRiskControlModuleMenuItem(label)) {
      activeModuleMenuItem.value = label;
    }
    return;
  }

  if (activeContentModule.value === 'Manage') {
    if (label === MANAGE_TEAM_ACCOUNT_BALANCE_MENU_ITEM) {
      activeModuleMenuItem.value = MANAGE_OVERVIEW_MENU_ITEM;
      return;
    }
    if (isManageModuleMenuItem(label)) {
      activeModuleMenuItem.value = label;
    }
    return;
  }

  if (isWalletModuleTitle(activeContentModule.value)) {
    activeModuleMenuItem.value = label;
    return;
  }

  if (activeContentModule.value === 'Auto-Signing') {
    activeModuleMenuItem.value = label;
  }
}

function onModuleMenuClickCapture(event: MouseEvent) {
  const branchParent = resolveModuleMenuTier2BranchParentEnglish(event.target, locale.value);
  moduleMenuClickBranchParentEnglish.value = branchParent;
  if (branchParent) {
    moduleMenuTier2BranchParent.value = branchParent;
  }

  const group = (event.target as HTMLElement | null)?.closest('.eds-module-menu-group');
  if (!group) {
    moduleMenuClickGroupTitleEnglish.value = null;
    return;
  }
  const titleEl = group.querySelector('[class*="sectionTitle"]');
  const displayTitle = titleEl?.textContent?.trim() ?? '';
  if (!displayTitle) {
    moduleMenuClickGroupTitleEnglish.value = null;
    return;
  }
  const english = resolveEnglishUiText(locale.value, displayTitle);
  moduleMenuClickGroupTitleEnglish.value = english || displayTitle;
}

function onModuleMenuItemSelect(label: string) {
  ensureDeveloperCallbackTier2BranchParent(label);
  const groups = moduleMenuGroups.value;
  if (groups && resolveFirstSubitemForBranchLabel(groups, label)) {
    moduleMenuTier2BranchParent.value = label;
    handleModuleMenuBranchParentSelect({
      branchCatalogLabel: label,
      groups,
      activeCatalog: activeModuleMenuItem,
      restoreBeforeExpandByBranch: moduleMenuBranchRestoreBeforeExpand,
      translate: translateModuleMenu,
      applyCatalogSelection: applyModuleMenuCatalogSelection,
    });
    return;
  }

  applyModuleMenuCatalogSelection(label);
}

function onModuleMenuTitleAdd() {
  if (isWaasModuleTitle(activeContentModule.value)) {
    openWaasCreateProject();
  }
}

function onModuleMenuTitleFlotationItemSelect(_label: string, index: number) {
  if (isPaymentEngineModuleTitle(activeContentModule.value)) {
    selectProjectByFlotationIndex(index);
    return;
  }
  if (isWaasModuleTitle(activeContentModule.value)) {
    selectWaasProjectByFlotationIndex(index);
  }
  if (isWalletModuleTitle(activeContentModule.value)) {
    selectWalletByFlotationIndex(index);
  }
}
</script>

<template>
  <EgLayout type="free">
    <template #nav>
      <div class="app-shell-nav" @click.capture="onNavClick">
        <EgUDunNavBar
          :translate="ui"
          :avatar-initials="APP_SHELL_CURRENT_USER.avatarInitials"
          :show-module-labels="showNavBarModuleLabels"
        />
      </div>
    </template>

    <template v-if="showModuleMenu" #moduleMenu>
      <div class="app-shell-module-menu" @click.capture="onModuleMenuClickCapture">
        <EgUdunModuleMenu
          :key="moduleMenuRemountKey"
          :title="activeUdunNavModule"
          :translate="translateModuleMenu"
          :groups="moduleMenuGroups"
          @item-select="onModuleMenuItemSelect"
        />
      </div>
    </template>

    <TasksDataListPage
      v-if="showTasksDataList && activeModuleMenuItem"
      :key="activeModuleMenuItem"
      :toolbar-title="activeModuleMenuItem"
    />
    <PreferencePage v-else-if="showPreferencePage" />

    <WaasProjectShell
      v-else-if="isWaasModule"
      :menu-item="activeModuleMenuItem"
    />

    <template v-else-if="isPaymentEngineModule">
      <PaymentEngineProjectSettingsPage v-if="showPaymentEngineSettings" />
      <ManagePlaceholderPage
        v-else-if="showPaymentEnginePlaceholder && activeModuleMenuItem"
        :menu-item="activeModuleMenuItem"
      />
      <WebhookModuleHost
        v-else-if="
          showPaymentEngineContent
            && activeModuleMenuItem
            && isManageWebhookMenuItem(activeModuleMenuItem)
        "
        :key="activeModuleMenuItem"
        :menu-item="activeModuleMenuItem"
      />
      <PaymentEngineDataListPage
        v-else-if="showPaymentEngineContent && activeModuleMenuItem"
        :key="`${paymentEngineTitleFlotationSelectedIndex}:${activeModuleMenuItem}`"
        :menu-item="activeModuleMenuItem"
      />
    </template>

    <TransactionRecordsDataListPage v-else-if="showReportPage" />

    <RiskControlAmlQueryPage v-else-if="showRiskControlAmlQueryPage" />

    <RiskControlDataListPage
      v-else-if="showRiskControlDataList && activeModuleMenuItem"
      :key="activeModuleMenuItem"
      :menu-item="activeModuleMenuItem"
    />

    <ManageModuleShell
      v-else-if="isManageModule"
      :key="activeModuleMenuItem ?? 'manage-default'"
      :menu-item="activeModuleMenuItem"
    />

    <WalletModuleShell
      v-else-if="isWalletModule"
      :key="activeModuleMenuItem ?? 'wallet-default'"
      :menu-item="activeModuleMenuItem"
    />

    <AutoSigningModuleShell
      v-else-if="activeContentModule === 'Auto-Signing' && activeModuleMenuItem"
      :key="activeModuleMenuItem"
      :menu-item="activeModuleMenuItem"
    />

    <div v-else class="app-shell-main">
      <p class="app-shell-main__hint">{{ messages.appShellMainHint }}</p>
    </div>
  </EgLayout>
</template>

<style scoped>
.app-shell-nav {
  display: contents;
}

.app-shell-main {
  display: flex;
  flex: 1 1 auto;
  align-items: center;
  justify-content: center;
  min-height: 0;
  max-height: 100%;
  overflow: hidden;
}

.app-shell-main__hint {
  margin: 0;
  color: var(--text-base-secondary);
  font-size: var(--eds-body-medium-size);
  font-weight: var(--eds-body-medium-weight);
  line-height: var(--eds-body-medium-line-height);
}
</style>
