/**
 * 预览窗口边缘拖拽缩放（Shell Debug）。
 * document capture 须在 installShellDebugFloatLayerGuard early shield 之前注册，
 * 否则壳层 UI stopImmediate 与业务 outside-dismiss 会吃掉边缘 pointer 序列。
 */
import './shellDebugPreviewResizeChrome.css';
import { developerInspectActive } from './inspect/developerInspectSession';
import { markShellDebugUiInteraction } from './shellDebugFloatInteraction';
import { isShellDebugUiElement } from './shellDebugUiScope';
import {
  applyShellDebugCustomSize,
  clampPreviewSize,
  resolvePreviewRoot,
} from './shellDebugWindowMode';

const nativeDocumentAddEventListener = document.addEventListener.bind(document);
const nativeWindowAddEventListener = window.addEventListener.bind(window);
const nativeWindowRemoveEventListener = window.removeEventListener.bind(window);

type ResizeEdge = 'east' | 'west' | 'north' | 'south';

const shellDebugResizeEnabled = import.meta.env.VITE_SHELL_DEBUG !== 'false';

/** 预览外缘命中厚度（px）；不可见 hit-test。高亮条宽度对齐初版手柄 `--spacing-1`（4px）。 */
const EDGE_HIT_SLOP_PX = 6;
const EDGE_HIGHLIGHT_PX = 4;

/** 贴预览右/下缘的操作钮（如资产「发送」）不得被边缘缩放吃掉 pointerdown。 */
const PREVIEW_INTERACTIVE_SELECTOR =
  'button, a[href], input, textarea, select, summary, [role="button"], [role="link"], [role="tab"], [contenteditable="true"]';

let captureInstalled = false;
let resizing = false;
let hoverCursorActive = false;
let hoverChromeEl: HTMLDivElement | null = null;
let activeResizeEdge: ResizeEdge | null = null;

function readPreviewLayoutSize(preview: HTMLElement): { width: number; height: number } {
  const rect = preview.getBoundingClientRect();
  return {
    width: Math.round(rect.width),
    height: Math.round(rect.height),
  };
}

function ensureHoverChrome(): HTMLDivElement {
  if (hoverChromeEl?.isConnected) return hoverChromeEl;

  const el = document.createElement('div');
  el.className = 'shell-debug-preview-resize-hover desktopTokens';
  el.setAttribute('data-shell-debug-ui', '');
  el.setAttribute('aria-hidden', 'true');
  document.body.appendChild(el);
  hoverChromeEl = el;
  return el;
}

function positionHoverChrome(edge: ResizeEdge, rect: DOMRect) {
  const el = ensureHoverChrome();
  el.classList.add('is-visible');

  if (edge === 'east') {
    el.style.top = `${rect.top}px`;
    el.style.left = `${rect.right - EDGE_HIGHLIGHT_PX}px`;
    el.style.width = `${EDGE_HIGHLIGHT_PX}px`;
    el.style.height = `${rect.height}px`;
    return;
  }
  if (edge === 'west') {
    el.style.top = `${rect.top}px`;
    el.style.left = `${Math.max(rect.left - EDGE_HIGHLIGHT_PX, 0)}px`;
    el.style.width = `${EDGE_HIGHLIGHT_PX}px`;
    el.style.height = `${rect.height}px`;
    return;
  }
  if (edge === 'north') {
    el.style.top = `${Math.max(rect.top - EDGE_HIGHLIGHT_PX, 0)}px`;
    el.style.left = `${rect.left}px`;
    el.style.width = `${rect.width}px`;
    el.style.height = `${EDGE_HIGHLIGHT_PX}px`;
    return;
  }
  el.style.top = `${rect.bottom - EDGE_HIGHLIGHT_PX}px`;
  el.style.left = `${rect.left}px`;
  el.style.width = `${rect.width}px`;
  el.style.height = `${EDGE_HIGHLIGHT_PX}px`;
}

function clearHoverChrome() {
  activeResizeEdge = null;
  if (!hoverChromeEl) return;
  hoverChromeEl.classList.remove('is-visible', 'is-active');
  hoverChromeEl.style.cssText = '';
}

function syncEdgeHighlight(edge: ResizeEdge | null, active: boolean) {
  if (!edge) {
    clearHoverChrome();
    return;
  }

  const preview = resolvePreviewRoot();
  if (!preview) {
    clearHoverChrome();
    return;
  }

  activeResizeEdge = edge;
  positionHoverChrome(edge, preview.getBoundingClientRect());
  const el = ensureHoverChrome();
  el.classList.toggle('is-active', active);
}

function isLauncherOutsidePreview(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  if (!isShellDebugUiElement(target)) return false;
  const preview = resolvePreviewRoot();
  return !preview?.contains(target);
}

function isPreviewBusinessInteractiveTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  const preview = resolvePreviewRoot();
  if (!preview?.contains(target)) return false;
  return target.closest(PREVIEW_INTERACTIVE_SELECTOR) != null;
}

function isPreviewBusinessInteractiveAt(clientX: number, clientY: number): boolean {
  const hit = document.elementFromPoint(clientX, clientY);
  return isPreviewBusinessInteractiveTarget(hit);
}

function hitTestPreviewResizeEdge(clientX: number, clientY: number): ResizeEdge | null {
  if (developerInspectActive.value) return null;

  const preview = resolvePreviewRoot();
  if (!preview) return null;

  const r = preview.getBoundingClientRect();
  const withinX = clientX >= r.left - EDGE_HIT_SLOP_PX && clientX <= r.right + EDGE_HIT_SLOP_PX;
  const withinY = clientY >= r.top - EDGE_HIT_SLOP_PX && clientY <= r.bottom + EDGE_HIT_SLOP_PX;
  if (!withinX || !withinY) return null;

  const dWest = Math.abs(clientX - r.left);
  const dEast = Math.abs(clientX - r.right);
  const dNorth = Math.abs(clientY - r.top);
  const dSouth = Math.abs(clientY - r.bottom);
  const min = Math.min(dWest, dEast, dNorth, dSouth);
  if (min > EDGE_HIT_SLOP_PX) return null;

  if (min === dWest) return 'west';
  if (min === dEast) return 'east';
  if (min === dNorth) return 'north';
  return 'south';
}

function edgeCursor(edge: ResizeEdge): string {
  return edge === 'east' || edge === 'west' ? 'ew-resize' : 'ns-resize';
}

function clearHoverCursor() {
  if (!hoverCursorActive) return;
  hoverCursorActive = false;
  document.body.style.removeProperty('cursor');
  if (!resizing) clearHoverChrome();
}

function syncHoverCursor(clientX: number, clientY: number) {
  if (resizing || developerInspectActive.value) {
    clearHoverCursor();
    return;
  }

  if (isPreviewBusinessInteractiveAt(clientX, clientY)) {
    clearHoverCursor();
    return;
  }

  const edge = hitTestPreviewResizeEdge(clientX, clientY);
  if (!edge) {
    clearHoverCursor();
    return;
  }

  const cursor = edgeCursor(edge);
  if (document.body.style.cursor !== cursor) {
    document.body.style.cursor = cursor;
  }
  hoverCursorActive = true;
  syncEdgeHighlight(edge, false);
}

function stopResizeBodyCursor() {
  document.body.style.removeProperty('cursor');
  document.body.classList.remove('shell-debug-preview-resizing');
  resizing = false;
  clearHoverChrome();
}

function startResizeSession(edge: ResizeEdge, event: PointerEvent) {
  const preview = resolvePreviewRoot();
  if (!preview) return;

  const startSize = readPreviewLayoutSize(preview);
  const startX = event.clientX;
  const startY = event.clientY;
  const pointerId = event.pointerId;
  const cursor = edgeCursor(edge);

  resizing = true;
  hoverCursorActive = false;
  document.body.style.cursor = cursor;
  document.body.classList.add('shell-debug-preview-resizing');
  syncEdgeHighlight(edge, true);

  function applyMove(moveEvent: PointerEvent) {
    if (moveEvent.pointerId !== pointerId) return;

    let nextWidth = startSize.width;
    let nextHeight = startSize.height;

    if (edge === 'east') {
      nextWidth = startSize.width + (moveEvent.clientX - startX);
    } else if (edge === 'west') {
      nextWidth = startSize.width - (moveEvent.clientX - startX);
    } else if (edge === 'south') {
      nextHeight = startSize.height + (moveEvent.clientY - startY);
    } else {
      nextHeight = startSize.height - (moveEvent.clientY - startY);
    }

    const clamped = clampPreviewSize(nextWidth, nextHeight);
    applyShellDebugCustomSize(clamped.width, clamped.height);
    if (activeResizeEdge) {
      const root = resolvePreviewRoot();
      if (root) positionHoverChrome(activeResizeEdge, root.getBoundingClientRect());
    }
    markShellDebugUiInteraction(60_000);
  }

  function endSession(endEvent: PointerEvent) {
    if (endEvent.pointerId !== pointerId) return;

    nativeWindowRemoveEventListener('pointermove', applyMove, true);
    nativeWindowRemoveEventListener('pointerup', endSession, true);
    nativeWindowRemoveEventListener('pointercancel', endSession, true);

    stopResizeBodyCursor();
    markShellDebugUiInteraction(800);
  }

  nativeWindowAddEventListener('pointermove', applyMove, true);
  nativeWindowAddEventListener('pointerup', endSession, true);
  nativeWindowAddEventListener('pointercancel', endSession, true);
}

function onPreviewResizePointerDownCapture(event: PointerEvent) {
  if (!shellDebugResizeEnabled || resizing) return;
  if (event.button !== 0) return;
  if (isLauncherOutsidePreview(event.target)) return;
  if (isPreviewBusinessInteractiveTarget(event.target)) return;

  const edge = hitTestPreviewResizeEdge(event.clientX, event.clientY);
  if (!edge) return;

  event.preventDefault();
  event.stopPropagation();
  event.stopImmediatePropagation();
  markShellDebugUiInteraction(60_000);
  startResizeSession(edge, event);
}

function onPreviewResizePointerMoveCapture(event: PointerEvent) {
  if (!shellDebugResizeEnabled || resizing) return;
  syncHoverCursor(event.clientX, event.clientY);
}

/** 在 early document pointer shield 之前调用（installShellDebugFloatLayerGuard）。 */
export function installShellDebugPreviewResizeCapture(): void {
  if (!shellDebugResizeEnabled || captureInstalled || typeof document === 'undefined') return;
  captureInstalled = true;

  nativeDocumentAddEventListener('pointerdown', onPreviewResizePointerDownCapture, true);
  nativeDocumentAddEventListener('pointermove', onPreviewResizePointerMoveCapture, true);
}