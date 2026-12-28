/**
 * EDS OverflowText 把表格横向滚动视口裁切当成文本溢出，且滚动后不复测。
 * 单元格内未省略的数据会残留 hover 虚线与 tooltip。此处只保留「单元格内真实溢出 /
 * 语义截断」的交互；EDS 修好测量与 scroll 复测后可撤。
 */
const IDLE_ATTR = 'data-app-overflow-idle';
const OVERFLOW_EPSILON = 1;
const TABLE_ROOT_SELECTOR = '.eds-data-grid, .eds-data-list';
const OVERFLOW_HOST_SELECTOR = [
  '.eds-text-overflow-tooltip-host',
  '[class*="cellOverflowHost"]',
  '[class*="headerOverflowHost"]',
].join(', ');

type VueComponentLike = {
  props?: Record<string, unknown>;
  parent?: VueComponentLike | null;
};

let installed = false;
let syncQueued = false;

function measureTextContentWidth(el: HTMLElement): number {
  const range = document.createRange();
  range.selectNodeContents(el);
  return range.getBoundingClientRect().width;
}

function resolveMeasureElement(host: HTMLElement): HTMLElement {
  return (
    host.querySelector<HTMLElement>('[class*="measure"]')
    ?? host.querySelector<HTMLElement>('[class*="headerOverflowTrigger"]')
    ?? host.querySelector<HTMLElement>('[class*="cellText"]')
    ?? host
  );
}

function isClippedInsideCell(probe: HTMLElement, cell: HTMLElement): boolean {
  const probeRect = probe.getBoundingClientRect();
  let ancestor: HTMLElement | null = probe.parentElement;

  while (ancestor) {
    const overflowX = getComputedStyle(ancestor).overflowX;
    if (overflowX !== 'visible' && overflowX !== 'clip') {
      const clipRect = ancestor.getBoundingClientRect();
      if (
        probeRect.right > clipRect.right + OVERFLOW_EPSILON
        || probeRect.left < clipRect.left - OVERFLOW_EPSILON
      ) {
        return true;
      }
    }
    if (ancestor === cell) break;
    ancestor = ancestor.parentElement;
  }

  return false;
}

function isDisplayedTextOverflowingCell(host: HTMLElement): boolean {
  const measure = resolveMeasureElement(host);
  if (measure.scrollWidth > measure.clientWidth + OVERFLOW_EPSILON) return true;
  if (measureTextContentWidth(measure) > measure.getBoundingClientRect().width + OVERFLOW_EPSILON) {
    return true;
  }

  const cell = host.closest('td, th');
  if (!(cell instanceof HTMLElement)) return false;
  return isClippedInsideCell(host, cell);
}

function readOverflowTooltipProps(host: HTMLElement): Record<string, unknown> | null {
  let component = (host as HTMLElement & { __vueParentComponent?: VueComponentLike })
    .__vueParentComponent;
  while (component) {
    const props = component.props;
    if (props && ('semanticTruncated' in props || 'tooltipText' in props || 'text' in props)) {
      return props;
    }
    component = component.parent ?? undefined;
  }
  return null;
}

function hasSemanticOverflow(host: HTMLElement): boolean {
  const props = readOverflowTooltipProps(host);
  if (!props) return false;
  if (props.semanticTruncated === true) return true;

  const shown = (host.textContent ?? '').trim();
  const full = String(props.tooltipText ?? props.text ?? '').trim();
  return Boolean(full && shown && full !== shown);
}

function hostHasOverflowTrigger(host: HTMLElement): boolean {
  return Boolean(host.querySelector('.eds-hover-tooltip-trigger'));
}

function syncHost(host: HTMLElement): void {
  if (!host.closest(TABLE_ROOT_SELECTOR)) {
    host.removeAttribute(IDLE_ATTR);
    return;
  }

  const idle =
    hostHasOverflowTrigger(host)
    && !isDisplayedTextOverflowingCell(host)
    && !hasSemanticOverflow(host);

  if (idle) host.setAttribute(IDLE_ATTR, '');
  else host.removeAttribute(IDLE_ATTR);
}

function syncAllHosts(): void {
  syncQueued = false;
  document.querySelectorAll<HTMLElement>(OVERFLOW_HOST_SELECTOR).forEach(syncHost);
}

function queueSync(): void {
  if (syncQueued) return;
  syncQueued = true;
  requestAnimationFrame(syncAllHosts);
}

export function installDataTableOverflowInteractionGuard(): void {
  if (installed || typeof document === 'undefined' || !document.body) return;
  installed = true;

  const observer = new MutationObserver(queueSync);
  observer.observe(document.body, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ['class'],
  });

  document.addEventListener('scroll', queueSync, true);
  window.addEventListener('resize', queueSync);
  queueSync();
}
