function normalizeLabel(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}

/** 钱包发送页底栏确认按钮。 */
export function queryWalletSendConfirmButton(confirmLabel: string): HTMLElement | null {
  const preview = document.querySelector('.app-preview');
  if (!preview) return null;

  const host =
    preview.querySelector('[data-wallet-send-paginer-host]') ?? preview;
  const normalizedTarget = normalizeLabel(confirmLabel);
  for (const button of host.querySelectorAll('button')) {
    const label = normalizeLabel(button.textContent ?? '');
    if (label === normalizedTarget) {
      return button;
    }
  }
  return null;
}

export function queryWalletSendPaginerMountTarget(): HTMLElement | null {
  const preview = document.querySelector('.app-preview');
  if (!preview) return null;
  const host = preview.querySelector('[data-wallet-send-paginer-host]');
  if (host instanceof HTMLElement) return host;
  return preview instanceof HTMLElement ? preview : null;
}