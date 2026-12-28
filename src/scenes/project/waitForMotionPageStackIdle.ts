/** motion-page 进出场结束（`.is-animating` 卸掉）后再做锚定浮层定位。 */
export async function waitForMotionPageStackIdle(maxMs = 3_000): Promise<void> {
  const deadline = performance.now() + maxMs;
  while (performance.now() < deadline) {
    if (!document.querySelector('.motion-page-stack.is-animating')) {
      await new Promise<void>((resolve) => {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => resolve());
        });
      });
      return;
    }
    await new Promise<void>((resolve) => {
      requestAnimationFrame(() => resolve());
    });
  }
}

export function requestAnchoredLayerPositionRefresh(): void {
  window.dispatchEvent(new Event('resize'));
}