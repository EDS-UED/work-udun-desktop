/** 与 `vite.config.ts` `devClipboardBridge` 保持一致。 */
const DEV_CLIPBOARD_BRIDGE_PATH = '/__dev/clipboard-text';
const DEV_CLIPBOARD_BRIDGE_HEADER = 'x-udun-dev-clipboard';

async function readViaClipboardApi(): Promise<string> {
  try {
    if (navigator.clipboard?.readText) {
      const text = (await navigator.clipboard.readText()).trim();
      if (text) return text;
    }
  } catch {
    // fall through
  }
  try {
    if (navigator.clipboard?.read) {
      const items = await navigator.clipboard.read();
      for (const item of items) {
        if (!item.types.includes('text/plain')) continue;
        const text = (await (await item.getType('text/plain')).text()).trim();
        if (text) return text;
      }
    }
  } catch {
    // fall through
  }
  return '';
}

async function readViaDevBridge(): Promise<string> {
  if (!import.meta.env.DEV) return '';
  try {
    const res = await fetch(DEV_CLIPBOARD_BRIDGE_PATH, {
      cache: 'no-store',
      headers: { [DEV_CLIPBOARD_BRIDGE_HEADER]: '1' },
    });
    if (!res.ok) return '';
    return (await res.text()).trim();
  } catch {
    return '';
  }
}

/** 「粘贴」按钮读系统剪贴板纯文本；浏览器拒绝 `clipboard-read`（内嵌浏览器）时 dev 走本地桥。读不到返回 ''。 */
export async function readClipboardPlainText(): Promise<string> {
  return (await readViaClipboardApi()) || (await readViaDevBridge());
}
