import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
  type Ref,
} from 'vue';
import { fitMiddleEllipsisText } from './fitMiddleEllipsisText';

const MIN_LAYOUT_WIDTH_PX = 24;

function resolveAddressFitWidth(host: HTMLElement): number {
  const own = host.clientWidth;
  const row = host.parentElement;
  if (!row) return own;

  let siblingsWidth = 0;
  for (const node of row.children) {
    if (node === host || !(node instanceof HTMLElement)) continue;
    siblingsWidth += node.offsetWidth;
  }

  const style = getComputedStyle(row);
  const gap =
    Number.parseFloat(style.columnGap || '0')
    || Number.parseFloat(style.gap || '0')
    || 0;
  const gapTotal = gap * Math.max(0, row.childElementCount - 1);
  const rowBudget = Math.max(0, row.clientWidth - siblingsWidth - gapTotal);

  return Math.max(own, rowBudget);
}

export function useWalletSendEndpointAddressMiddleFit(
  fullText: Ref<string>,
  hostRef: Ref<HTMLElement | null>,
) {
  const displayText = ref('');
  let measureProbe: HTMLSpanElement | null = null;
  let resizeObserver: ResizeObserver | null = null;
  let layoutRetryFrame = 0;

  const needsTooltip = computed(() => {
    const full = fullText.value.trim();
    return full.length > 0 && displayText.value !== full;
  });

  function syncProbeFont(host: HTMLElement) {
    if (!measureProbe) {
      measureProbe = document.createElement('span');
      measureProbe.setAttribute('aria-hidden', 'true');
      Object.assign(measureProbe.style, {
        position: 'fixed',
        visibility: 'hidden',
        whiteSpace: 'nowrap',
        pointerEvents: 'none',
        left: '-9999px',
        top: '0',
        width: 'auto',
        maxWidth: 'none',
        padding: '0',
        border: '0',
      });
      document.body.appendChild(measureProbe);
    }

    const style = getComputedStyle(host);
    Object.assign(measureProbe.style, {
      fontFamily: style.fontFamily,
      fontSize: style.fontSize,
      fontWeight: style.fontWeight,
      fontStyle: style.fontStyle,
      letterSpacing: style.letterSpacing,
      fontVariantNumeric: style.fontVariantNumeric,
      fontFeatureSettings: style.fontFeatureSettings,
    });
  }

  function measureSample(sample: string): number {
    if (!measureProbe) return 0;
    measureProbe.textContent = sample;
    return measureProbe.getBoundingClientRect().width;
  }

  function updateDisplay() {
    const host = hostRef.value;
    const full = fullText.value.trim();
    if (!host || !full) {
      displayText.value = full;
      return;
    }

    const maxWidth = resolveAddressFitWidth(host);
    if (maxWidth < MIN_LAYOUT_WIDTH_PX) {
      displayText.value = full;
      if (layoutRetryFrame < 8) {
        layoutRetryFrame += 1;
        requestAnimationFrame(() => {
          updateDisplay();
        });
      }
      return;
    }

    layoutRetryFrame = 0;
    syncProbeFont(host);
    displayText.value = fitMiddleEllipsisText(full, maxWidth, measureSample);
  }

  function scheduleUpdate() {
    void nextTick(() => {
      updateDisplay();
    });
  }

  function observeHost(host: HTMLElement | null) {
    resizeObserver?.disconnect();
    if (!host) return;
    resizeObserver ??= new ResizeObserver(() => {
      updateDisplay();
    });
    resizeObserver.observe(host);
    const row = host.parentElement;
    if (row) {
      resizeObserver.observe(row);
    }
  }

  onMounted(() => {
    observeHost(hostRef.value);
    scheduleUpdate();
  });

  watch(fullText, scheduleUpdate);

  watch(hostRef, (host) => {
    observeHost(host);
    scheduleUpdate();
  });

  onBeforeUnmount(() => {
    resizeObserver?.disconnect();
    measureProbe?.remove();
    measureProbe = null;
  });

  return {
    displayText,
    needsTooltip,
    scheduleUpdate,
  };
}