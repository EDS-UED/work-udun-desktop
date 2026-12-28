import { nextTick, onBeforeUnmount, ref, type Ref } from 'vue';
import { readEdsFlotationLeaveMs } from './useEdsToastMotion';

/**
 * 备注 → 矿工费两步：同一时间仅一层 click 锚定 Popover（对齐 Showcase / motion §3 互斥）。
 * 禁止 EgRemarkPopover 嵌套在 EgGasFeePopover #trigger 内（双层 host + 开层时序错乱，EVM deform 首开像「变矮」）。
 */
export function useMinerFeeRemarkGasAnchoredFlow(skipRemarkStep: Ref<boolean>) {
  const gasFeeLayerActive = ref(false);
  const gasFeePopoverSessionKey = ref(0);
  let remarkToGasTimer: ReturnType<typeof setTimeout> | undefined;

  function clearRemarkToGasTimer() {
    if (remarkToGasTimer !== undefined) {
      clearTimeout(remarkToGasTimer);
      remarkToGasTimer = undefined;
    }
  }

  function bumpGasFeePopoverSession() {
    gasFeePopoverSessionKey.value += 1;
  }

  function resetGasFeeLayer() {
    clearRemarkToGasTimer();
    gasFeeLayerActive.value = false;
    bumpGasFeePopoverSession();
  }

  function openGasFeeAfterRemarkLayerLeft(openGasFee: () => void) {
    clearRemarkToGasTimer();
    const leaveMs = readEdsFlotationLeaveMs();
    remarkToGasTimer = setTimeout(() => {
      remarkToGasTimer = undefined;
      gasFeeLayerActive.value = true;
      void nextTick(() => {
        requestAnimationFrame(() => {
          openGasFee();
        });
      });
    }, leaveMs);
  }

  const showRemarkMinerFeeLayer = () =>
    !skipRemarkStep.value && !gasFeeLayerActive.value;

  const showGasFeeMinerFeeLayer = () =>
    skipRemarkStep.value || gasFeeLayerActive.value;

  onBeforeUnmount(() => {
    clearRemarkToGasTimer();
  });

  return {
    gasFeeLayerActive,
    gasFeePopoverSessionKey,
    resetGasFeeLayer,
    openGasFeeAfterRemarkLayerLeft,
    showRemarkMinerFeeLayer,
    showGasFeeMinerFeeLayer,
    clearRemarkToGasTimer,
  };
}