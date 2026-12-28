<script setup lang="ts">
import { EgIcon, EgTag } from '@eds/desktop-components';
import { useAppI18n } from '@/composables/useAppI18n';
import type { WalletShardMissingDialogVariant } from './establishTrustlineGate';
import { ESTABLISH_TRUSTLINE_DEVICE_MOCK } from './establishTrustlineDeviceMock';
import styles from './WalletShardMissingDialogBody.module.css';

defineProps<{
  variant: WalletShardMissingDialogVariant;
  active: boolean;
}>();

const { ui } = useAppI18n();

const device = ESTABLISH_TRUSTLINE_DEVICE_MOCK;
</script>

<template>
  <div :class="styles.composeBodyInset">
    <div :class="styles.body">
      <div :class="styles.deviceCard">
        <div :class="styles.deviceHead">
          <EgIcon name="eds-wallet" size="md" fit :class="styles.deviceIcon" />
          <div :class="styles.deviceCopy">
            <div :class="styles.deviceTitleRow">
              <span :class="styles.deviceName">{{ device.deviceName }}</span>
              <EgTag family="system" system-type="stroke-subtle" size="sm">
                {{ ui('Online') }}
              </EgTag>
            </div>
            <span :class="styles.deviceMeta">{{ device.appVersion }}</span>
            <span :class="styles.deviceMeta">
              {{ ui('Device ID') }}：{{ device.deviceId }}
            </span>
          </div>
        </div>
      </div>

      <ul :class="styles.steps">
        <li
          v-if="variant === 'creator'"
          :class="styles.stepRow"
        >
          <EgIcon name="eds-enable-fill" size="sm" fit :class="styles.stepIcon" />
          <span :class="styles.stepText">
            {{ ui('No Wallet Shard Step Send To Creator') }}
          </span>
        </li>
        <template v-else>
          <li :class="styles.stepRow">
            <EgIcon name="eds-enable-fill" size="sm" fit :class="styles.stepIcon" />
            <span :class="styles.stepText">
              {{ ui('No Wallet Shard Step Authorize Device') }}
            </span>
          </li>
          <li :class="styles.stepRow">
            <EgIcon name="eds-enable-fill" size="sm" fit :class="styles.stepIcon" />
            <span :class="styles.stepText">
              {{ ui('No Wallet Shard Step Reset Mnemonic') }}
            </span>
          </li>
        </template>
      </ul>
    </div>
  </div>
</template>