<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import {
  EgAvatar,
  EgButton,
  EgCrypto,
  EgDivider,
  EgFormSubmission,
  EgIcon,
  EgLayout,
  EgLinkButton,
  EgSwitch,
  EgTag,
  EgToolBar,
} from '@eds/desktop-components';
import { useAppI18n } from '@/composables/useAppI18n';
import { useScrollChromeScrim } from '@/scenes/tasks/shared/useScrollChromeScrim';
import ProjectSettingsItem from '@/scenes/project/components/ProjectSettingsItem.vue';
import ProjectSettingsSection from '@/scenes/project/components/ProjectSettingsSection.vue';
import RiskControlFormHintInfoTrigger from '@/scenes/risk-control/RiskControlFormHintInfoTrigger.vue';
import sharedStyles from '@/scenes/waas-project/settings/waasSettings.shared.module.css';
import { formatGroupedNumber } from '@/utils/formatGroupedDisplay';
import {
  WALLET_SETTINGS_AUTH_MEMBERS,
  WALLET_SETTINGS_CURRENCY_ICONS,
  WALLET_SETTINGS_CURRENCY_OVERFLOW_COUNT,
  WALLET_SETTINGS_MEMBER_CHIPS,
  WALLET_SETTINGS_SIGNING_THRESHOLD,
  WALLET_SETTINGS_WALLET_NAME,
  WALLET_SETTINGS_WALLET_NUMBER,
} from './walletSettingsDemoData';
import { walletSettingsHideWallet } from './walletSettingsSessionStore';
import styles from './WalletSettingsPage.module.css';

const { ui } = useAppI18n();

const hideWallet = walletSettingsHideWallet;
const expandedAuthMemberIds = ref<Record<string, boolean>>({});

const scrollRef = ref<HTMLElement | null>(null);
const contentRef = ref<HTMLElement | null>(null);
const { canScroll, topScrim, update } = useScrollChromeScrim(scrollRef, {
  contentRef,
});

const toolbarScrimActive = computed(() => canScroll.value && topScrim.value);

function toggleAuthMember(id: string) {
  expandedAuthMemberIds.value = {
    ...expandedAuthMemberIds.value,
    [id]: !expandedAuthMemberIds.value[id],
  };
}

function authMemberExpandIcon(id: string): string {
  return expandedAuthMemberIds.value[id] ? 'eds-arrow-up-mini-ios' : 'eds-arrow-down-mini-ios';
}

function devicesAuthorizedLabel(count: number): string {
  return `${formatGroupedNumber(count)}${ui('Wallet Settings Devices Authorized Suffix')}`;
}

onMounted(() => {
  update();
});
</script>

<template>
  <div :class="styles.page">
    <EgLayout type="empty" show-toolbar class="eds-layout-chrome-overlay">
      <template #toolbar>
        <EgToolBar
          :title="ui('Settings')"
          :show-operation="false"
          :show-divider="toolbarScrimActive"
          :frosted="toolbarScrimActive"
        />
      </template>

      <div ref="scrollRef" :class="styles.scrollBody">
        <main ref="contentRef" class="desktopTokens" :class="styles.content">
          <div :class="styles.memberStrip">
            <div
              v-for="member in WALLET_SETTINGS_MEMBER_CHIPS"
              :key="member.id"
              :class="styles.memberChip"
            >
              <button
                type="button"
                :class="styles.memberAvatarHost"
                :aria-label="member.displayName"
              >
                <EgAvatar
                  size="xl"
                  :name="member.avatarName"
                  :color-seed="member.id"
                  :color-index="member.colorIndex"
                />
              </button>
              <span :class="styles.memberChipLabelHost">
                <span :class="styles.memberChipLabel">{{ member.displayName }}</span>
              </span>
            </div>
            <div :class="styles.memberActionChip">
              <button
                type="button"
                :class="styles.memberAvatarHost"
                :aria-label="ui('Wallet Settings Add Member')"
              >
                <span :class="styles.memberActionButtonCore">
                  <EgIcon name="eds-add" size="sm" />
                </span>
              </button>
              <span :class="styles.memberChipLabelHost">
                <span :class="styles.memberChipLabel">{{ ui('Wallet Settings Add Member') }}</span>
              </span>
            </div>
            <div :class="styles.memberActionChip">
              <button
                type="button"
                :class="styles.memberAvatarHost"
                :aria-label="ui('Wallet Settings Remove Member')"
              >
                <span :class="styles.memberActionButtonCore">
                  <EgIcon name="eds-recycle" size="sm" />
                </span>
              </button>
              <span :class="styles.memberChipLabelHost">
                <span :class="styles.memberChipLabel">{{ ui('Wallet Settings Remove Member') }}</span>
              </span>
            </div>
          </div>

          <div :class="sharedStyles.sectionDividerWrap">
            <EgDivider type="page" direction="horizontal" />
          </div>

          <div :class="styles.settingsItems">
            <ProjectSettingsItem
              :label="ui('Name')"
              :value="WALLET_SETTINGS_WALLET_NAME"
              show-value-copy
            >
              <template #actions>
                <EgButton tone="brand" variant="solid" size="md">
                  {{ ui('Edit') }}
                </EgButton>
              </template>
            </ProjectSettingsItem>

            <ProjectSettingsItem
              :label="ui('Number')"
              :value="WALLET_SETTINGS_WALLET_NUMBER"
              show-value-copy
            />

            <ProjectSettingsItem :label="ui('Signing Threshold')">
              <template #value>
                <span :class="styles.thresholdValueRow">
                  <span class="typography-body-medium">{{ WALLET_SETTINGS_SIGNING_THRESHOLD }}</span>
                  <RiskControlFormHintInfoTrigger
                    button-label-key="Signing Threshold"
                    :hint-keys="['Wallet Settings Signing Threshold Hint']"
                  />
                </span>
              </template>
            </ProjectSettingsItem>

            <ProjectSettingsItem :label="ui('MPC Shard')" :reserve-actions-space="true">
              <template #value>
                <span :class="styles.shardStatusRow">
                  <span :class="styles.shardStatusDot" aria-hidden="true" />
                  {{ ui('Wallet Settings Shard Authorized Pending Import') }}
                </span>
              </template>
              <template #actions>
                <div :class="styles.shardActions">
                  <EgButton variant="text" tone="brand" size="md" type="button">
                    {{ ui('Import') }}
                  </EgButton>
                  <EgButton tone="brand" variant="solid" size="md">
                    {{ ui('Reset') }}
                  </EgButton>
                </div>
              </template>
            </ProjectSettingsItem>
          </div>

          <div :class="sharedStyles.sectionDividerWrap">
            <EgDivider type="page" direction="horizontal" />
          </div>

          <div :class="[styles.settingsItems, styles.settingsItemsInset]">
            <ProjectSettingsItem
              :label="ui('Currency Management')"
              label-layout="inline"
              :interactive="true"
              :show-chevron="false"
            >
              <template #actions>
                <span :class="styles.currencyIconRow">
                  <span
                    v-for="icon in WALLET_SETTINGS_CURRENCY_ICONS"
                    :key="icon.symbol"
                    :class="styles.currencyIconWrap"
                    aria-hidden="true"
                  >
                    <EgCrypto :name="icon.cryptoName" size="md" fit />
                  </span>
                  <span :class="styles.currencyOverflow">
                    {{ formatGroupedNumber(WALLET_SETTINGS_CURRENCY_OVERFLOW_COUNT) }}
                  </span>
                </span>
              </template>
            </ProjectSettingsItem>

            <ProjectSettingsItem label-layout="inline" :reserve-actions-space="false">
              <template #label>
                <span :class="styles.inlineLabelWithHint">
                  <span class="typography-body-medium">{{ ui('Hide Wallet') }}</span>
                  <RiskControlFormHintInfoTrigger
                    button-label-key="Hide Wallet"
                    :hint-keys="['Wallet Settings Hide Wallet Hint']"
                  />
                </span>
              </template>
              <template #actions>
                <EgSwitch v-model="hideWallet" size="md" />
              </template>
            </ProjectSettingsItem>

            <ProjectSettingsItem
              :label="ui('Message Signature')"
              label-layout="inline"
              :interactive="true"
              :show-chevron="true"
            />
          </div>

          <div :class="sharedStyles.sectionDividerWrap">
            <EgDivider type="page" direction="horizontal" />
          </div>

          <ProjectSettingsSection :title="ui('Authorization Record')" :class="styles.authRecordSection">
            <template #action>
              <EgLinkButton tone="brand" size="md" href="#" @click.prevent>
                + {{ ui('Add Authorization') }}
              </EgLinkButton>
            </template>

            <div :class="styles.authHintShell">
              <EgFormSubmission
                type="notes"
                :show-link="false"
                :text="ui('Wallet Settings Authorization Devices Hint')"
              />
            </div>

            <div
              v-for="member in WALLET_SETTINGS_AUTH_MEMBERS"
              :key="member.id"
              :class="styles.authMemberRow"
            >
              <button
                type="button"
                :class="styles.authMemberInner"
                :aria-expanded="Boolean(expandedAuthMemberIds[member.id])"
                @click="toggleAuthMember(member.id)"
              >
                <div :class="styles.authMemberIdentity">
                  <EgAvatar
                    size="sm"
                    :name="member.avatarName"
                    :color-seed="member.colorSeed ?? member.id"
                    :color-index="member.colorIndex"
                  />
                  <div :class="styles.authMemberTitleRow">
                    <span :class="styles.authMemberName">{{ member.name }}</span>
                    <EgTag v-if="member.isSelf" size="sm" system-type="stroke-solid">
                      {{ ui('Wallet Settings Self Tag') }}
                    </EgTag>
                  </div>
                </div>
                <span :class="styles.authMemberEmail">{{ member.emailMasked }}</span>
                <div :class="styles.authMemberTrailing">
                  <span :class="styles.authMemberTrailingLabel">
                    {{ devicesAuthorizedLabel(member.devicesAuthorizedCount) }}
                  </span>
                  <EgIcon
                    :class="styles.authMemberExpandIcon"
                    :name="authMemberExpandIcon(member.id)"
                    size="md"
                    aria-hidden="true"
                  />
                </div>
              </button>
            </div>
          </ProjectSettingsSection>
        </main>
      </div>
    </EgLayout>
  </div>
</template>