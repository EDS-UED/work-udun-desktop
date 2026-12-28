import vue from '@vitejs/plugin-vue';
import { spawn } from 'node:child_process';
import { resolve } from 'node:path';
import type { Plugin } from 'vite';
import { defineConfig } from 'vite';

const EDS_ROOT = resolve(__dirname, '../eds-desktop');
const EDS_COMPONENTS_SRC = resolve(EDS_ROOT, 'packages/components/src/index.ts');
const EDS_COMPONENTS_SRC_DIR = resolve(EDS_ROOT, 'packages/components/src');
const EDS_ANIMATIONS_SRC = resolve(EDS_ROOT, 'packages/animations/src/index.ts');
const EDS_ANIMATIONS_SRC_DIR = resolve(EDS_ROOT, 'packages/animations/src');
const EDS_ICONS_DIR = resolve(EDS_COMPONENTS_SRC_DIR, 'atoms/icons');
const EDS_ICON_REGISTRY = resolve(EDS_ICONS_DIR, 'iconRegistry.ts');
const EDS_TOKENS_SPEC_DIR = resolve(EDS_ROOT, 'packages/tokens/spec');
const EDS_TOKENS_DIST_DIR = resolve(EDS_ROOT, 'packages/tokens/dist');
const EDS_TOKENS_BUILD_SCRIPT = resolve(EDS_ROOT, 'packages/tokens/scripts/build.mjs');

/**
 * EDS → 业务 实时：监听 sibling eds-desktop。
 * - tokens/spec 变更 → build:tokens → full-reload
 * - components 源码 → HMR / full-reload
 * - 仅读取 ../eds-desktop，不写业务代码回 EDS
 */
function watchEdsDesktopPackages(): Plugin {
  let building = false;
  let queued = false;
  let debounceTimer: ReturnType<typeof setTimeout> | undefined;
  let distReloadTimer: ReturnType<typeof setTimeout> | undefined;

  function scheduleFullReload(server: { ws: { send: (payload: unknown) => void } }) {
    clearTimeout(distReloadTimer);
    distReloadTimer = setTimeout(() => {
      server.ws.send({ type: 'full-reload' });
    }, 120);
  }

  function runTokenBuild(server: { ws: { send: (payload: unknown) => void } }) {
    if (building) {
      queued = true;
      return;
    }

    building = true;
    const child = spawn(process.execPath, [EDS_TOKENS_BUILD_SCRIPT], {
      cwd: resolve(EDS_ROOT, 'packages/tokens'),
      stdio: 'inherit',
    });

    child.on('exit', (code) => {
      building = false;
      if (code === 0) {
        scheduleFullReload(server);
      } else {
        console.error('[watch-eds-desktop] token build failed');
      }
      if (queued) {
        queued = false;
        runTokenBuild(server);
      }
    });
  }

  return {
    name: 'watch-eds-desktop-packages',
    configureServer(server) {
      server.watcher.add([
        EDS_COMPONENTS_SRC_DIR,
        EDS_ANIMATIONS_SRC_DIR,
        EDS_TOKENS_SPEC_DIR,
        EDS_TOKENS_DIST_DIR,
      ]);

      server.watcher.on('change', (file) => {
        if (file.startsWith(EDS_TOKENS_SPEC_DIR)) {
          clearTimeout(debounceTimer);
          debounceTimer = setTimeout(() => runTokenBuild(server), 200);
          return;
        }

        if (
          !building &&
          file.startsWith(EDS_TOKENS_DIST_DIR) &&
          (file.endsWith('.css') || file.endsWith('.json'))
        ) {
          scheduleFullReload(server);
          return;
        }

        if (file.startsWith(EDS_COMPONENTS_SRC_DIR) && /\.(vue|css|ts)$/.test(file)) {
          scheduleFullReload(server);
          return;
        }

        if (file.startsWith(EDS_ANIMATIONS_SRC_DIR) && /\.(vue|css|ts)$/.test(file)) {
          scheduleFullReload(server);
          return;
        }

        if (file.startsWith(EDS_ICONS_DIR) && file.endsWith('.svg')) {
          const iconRegistryMod = server.moduleGraph.getModuleById(EDS_ICON_REGISTRY);
          if (iconRegistryMod) {
            server.moduleGraph.invalidateModule(iconRegistryMod);
          }
          scheduleFullReload(server);
        }
      });
    },
  };
}

/** 与 `src/utils/readClipboardPlainText.ts` 保持一致。 */
const DEV_CLIPBOARD_BRIDGE_PATH = '/__dev/clipboard-text';
const DEV_CLIPBOARD_BRIDGE_HEADER = 'x-udun-dev-clipboard';

/**
 * Dev-only 剪贴板桥：内嵌浏览器（Cursor）拒绝 `clipboard-read`，桌面端「粘贴」按钮由原生层读系统剪贴板；
 * dev 下用 `pbpaste` 代替。`host: true` 会暴露到局域网，故仅放行 loopback + 同源 + 自定义头。
 */
function devClipboardBridge(): Plugin {
  const LOOPBACK = new Set(['127.0.0.1', '::1', '::ffff:127.0.0.1']);
  return {
    name: 'dev-clipboard-bridge',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use(DEV_CLIPBOARD_BRIDGE_PATH, (req, res) => {
        const remote = req.socket.remoteAddress ?? '';
        const fetchSite = req.headers['sec-fetch-site'];
        if (
          req.method !== 'GET'
          || !LOOPBACK.has(remote)
          || req.headers[DEV_CLIPBOARD_BRIDGE_HEADER] !== '1'
          || (fetchSite !== undefined && fetchSite !== 'same-origin')
        ) {
          res.statusCode = 403;
          res.end();
          return;
        }
        if (process.platform !== 'darwin') {
          res.statusCode = 501;
          res.end();
          return;
        }
        const child = spawn('pbpaste', [], { stdio: ['ignore', 'pipe', 'ignore'] });
        const chunks: Buffer[] = [];
        child.stdout.on('data', (chunk: Buffer) => chunks.push(chunk));
        child.on('error', () => {
          res.statusCode = 500;
          res.end();
        });
        child.on('close', (code) => {
          if (res.writableEnded) return;
          res.statusCode = code === 0 ? 200 : 500;
          res.setHeader('Content-Type', 'text/plain; charset=utf-8');
          res.setHeader('Cache-Control', 'no-store');
          res.end(code === 0 ? Buffer.concat(chunks) : undefined);
        });
      });
    },
  };
}

const shellDebugEnabled = process.env.VITE_SHELL_DEBUG !== 'false';

const SHIM_ANCHORED_POPOVER = resolve(
  __dirname,
  'src/dev/shell-debug/shim/AnchoredPopover.vue',
);
const SHIM_ANCHORED_TOOLTIP_MANAGER = resolve(
  __dirname,
  'src/dev/shell-debug/shim/anchoredTooltipManager.ts',
);
const EDS_ANCHORED_POPOVER = resolve(
  EDS_COMPONENTS_SRC_DIR,
  'molecules/popovers/AnchoredPopover.vue',
);
const EDS_ANCHORED_TOOLTIP_MANAGER = resolve(
  EDS_COMPONENTS_SRC_DIR,
  'molecules/tooltip/anchoredTooltipManager.ts',
);

/**
 * EDS 内部是相对路径 import（`./anchoredTooltipManager`）。
 * 只匹配绝对路径 / `@eds/...` 拦不住，hover `openNow` 会走到原版 closeAll，把 click Popover 一并关掉。
 */
function aliasEdsAnchoredShims(): Plugin {
  return {
    name: 'alias-eds-anchored-shims',
    enforce: 'pre',
    async resolveId(source, importer, options) {
      const resolved = await this.resolve(source, importer, { ...options, skipSelf: true });
      if (!resolved?.id) {
        return undefined;
      }
      const id = resolved.id.split('?')[0]!;
      if (id === EDS_ANCHORED_POPOVER || id.endsWith('/molecules/popovers/AnchoredPopover.vue')) {
        return SHIM_ANCHORED_POPOVER;
      }
      if (
        id === EDS_ANCHORED_TOOLTIP_MANAGER
        || id.endsWith('/molecules/tooltip/anchoredTooltipManager.ts')
      ) {
        return SHIM_ANCHORED_TOOLTIP_MANAGER;
      }
      return undefined;
    },
  };
}

export default defineConfig({
  base: process.env.VITE_BASE_PATH || '/',
  define: {
    /** Shell Debug Inspect 依赖 DOM 上的 __vueParentComponent；4175 dev 自带，4176 须开 prod devtools。 */
    __VUE_PROD_DEVTOOLS__: shellDebugEnabled,
  },
  plugins: [vue(), aliasEdsAnchoredShims(), watchEdsDesktopPackages(), devClipboardBridge()],
  resolve: {
    alias: [
      {
        find: /^@eds\/desktop-components\/(.+)$/,
        replacement: `${EDS_COMPONENTS_SRC_DIR}/$1`,
      },
      {
        find: '@eds/desktop-components',
        replacement: EDS_COMPONENTS_SRC,
      },
      {
        find: `${EDS_COMPONENTS_SRC_DIR}/molecules/tooltip/anchoredTooltipManager.ts`,
        replacement: resolve(__dirname, 'src/dev/shell-debug/shim/anchoredTooltipManager.ts'),
      },
      {
        find: `${EDS_COMPONENTS_SRC_DIR}/molecules/popovers/AnchoredPopover.vue`,
        replacement: resolve(__dirname, 'src/dev/shell-debug/shim/AnchoredPopover.vue'),
      },
      {
        find: '@eds/desktop-animations',
        replacement: EDS_ANIMATIONS_SRC,
      },
      {
        find: '@',
        replacement: resolve(__dirname, 'src'),
      },
    ],
  },
  optimizeDeps: {
    exclude: ['@eds/desktop-components', '@eds/desktop-animations'],
  },
  server: {
    host: true,
    port: 4175,
    strictPort: true,
    fs: {
      allow: [resolve(__dirname), EDS_ROOT],
    },
    watch: {
      ignored: [
        '**/node_modules/**',
        '!**/packages/components/**',
        '!**/packages/animations/**',
        '!**/packages/tokens/dist/**',
        '!**/packages/tokens/spec/**',
      ],
    },
  },
  preview: {
    host: true,
    port: 4176,
    strictPort: true,
  },
});
