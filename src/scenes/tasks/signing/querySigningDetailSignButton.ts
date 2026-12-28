function normalizeLabel(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}

/** 待签名详情 ToolBar「签名」按钮（须在 EgDetailPopup 内）。 */
export function querySigningDetailSignButton(signLabel: string): HTMLElement | null {
  const popup = document.querySelector('.eds-popup');
  if (!popup) return null;

  const normalizedTarget = normalizeLabel(signLabel);
  const toolbars = popup.querySelectorAll('.eds-tool-bar, [class*="toolBar"]');
  for (const toolbar of toolbars) {
    for (const button of toolbar.querySelectorAll('button')) {
      const label = normalizeLabel(button.textContent ?? '');
      if (label === normalizedTarget) {
        return button;
      }
    }
  }

  for (const button of popup.querySelectorAll('button')) {
    const label = normalizeLabel(button.textContent ?? '');
    if (label === normalizedTarget) {
      return button;
    }
  }
  return null;
}

export function querySigningDetailSignRiskMountTarget(): HTMLElement | null {
  const host = document.querySelector('[data-signing-detail-sign-risk-host]');
  if (host instanceof HTMLElement) return host;
  const popup = document.querySelector('.eds-popup');
  return popup instanceof HTMLElement ? popup : null;
}