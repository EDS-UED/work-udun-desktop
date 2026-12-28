/**
 * EVM 矿工费 deform shell（`[data-miner-fee-popover]`）首挂：EDS 在同一 task 内写入实测 height 再置
 * `data-shell-ready`，依赖二者之间有一次样式提交，否则 `.motion-layout-deform` 会从占位高度 morph（高→矮）。
 * Showcase 由 corner-smoothing 的 body MutationObserver 顺带提交；`.app-preview`（EgTooltipPanel container）
 * 带 `data-no-corner-smoothing`，该提交缺失——此处在 ready 前对 style 变更补同一次样式读取。
 */
const SHELL_SELECTOR = '[data-miner-fee-popover]';
const SHELL_READY_ATTR = 'data-shell-ready';

let installed = false;

export function installMinerFeeShellMeasureCommit(): void {
  if (installed || typeof MutationObserver === 'undefined' || !document.body) {
    return;
  }
  installed = true;

  const observer = new MutationObserver((records) => {
    for (const record of records) {
      const target = record.target;
      if (
        target instanceof HTMLElement
        && !target.hasAttribute(SHELL_READY_ATTR)
        && target.matches(SHELL_SELECTOR)
      ) {
        void getComputedStyle(target).height;
      }
    }
  });
  observer.observe(document.body, {
    subtree: true,
    attributes: true,
    attributeFilter: ['style'],
  });
}
