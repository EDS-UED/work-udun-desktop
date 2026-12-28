<script setup lang="ts">
import detailStyles from '@eds/desktop-components/organisms/detail/Detail.module.css';
import { EMPTY_DISPLAY } from '@/utils/formatEmptyDisplay';
</script>

<template>
  <span :class="[detailStyles.itemValueText, detailStyles.itemValueTextNowrap]">
    {{ EMPTY_DISPLAY }}
  </span>
</template>