<script setup lang="ts">
import { EgIcon } from '@eds/desktop-components';
import { useAppI18n } from '@/composables/useAppI18n';
import detailChromeStyles from '@/scenes/tasks/shared/detailPopupChrome.module.css';
import styles from './RiskControlAmlRecordDetailRiskProfileEmptyPanel.module.css';

const { ui } = useAppI18n();
</script>

<template>
  <section :class="[detailChromeStyles.sectionContent, styles.section]">
    <div :class="styles.emptyState">
      <div :class="styles.emptyInner">
        <EgIcon :class="styles.emptyIcon" name="eds-business-7" fit />
        <p :class="styles.emptyText">{{ ui('No data') }}</p>
      </div>
    </div>
  </section>
</template>